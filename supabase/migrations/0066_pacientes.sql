-- Pacientes que chegam pela Margem, o histórico de status e a ligação com os pagamentos de consulta
-- (fila docs/pacientes/P1-fila.md, T02). As regras de status estão na seção "Regras de status" da fila;
-- os prazos e as listas espelhadas no código ficam em lib/pacientes/regras.ts.
--
-- Idempotente: roda do zero e de novo sem erro (if not exists, blocos do para os enums, create or
-- replace nas funções, drop trigger if exists).
--
-- Nenhum campo de conteúdo clínico. A observação serve só para uso operacional (ex.: "prefere manhã"), até 280
-- caracteres.
--
-- Depois de aplicar: gerar de novo os tipos TypeScript do Supabase (item 8 da T02, fica para depois
-- da migração aplicada).

-- 1. Enums -------------------------------------------------------------------------------------------

do $$ begin
  create type status_paciente as enum (
    'contato',
    'encaminhado',
    'aguardando_pagamento',
    'ativo',
    'inativo',
    'pausa',
    'alta',
    'encerrou',
    'nao_fechou'
  );
exception when duplicate_object then null;
end $$;

-- rede_publica é contado à parte nos painéis: encaminhar para a rede pública é resultado, não perda.
do $$ begin
  create type motivo_nao_fechou as enum ('preco', 'horario', 'sumiu', 'outro_servico', 'rede_publica', 'outro');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type origem_paciente as enum ('whatsapp_margem', 'link_direto');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type quem_mudou as enum ('sistema', 'profissional', 'admin');
exception when duplicate_object then null;
end $$;

-- 2. Pacientes ---------------------------------------------------------------------------------------

create table if not exists pacientes (
  id uuid primary key default gen_random_uuid(),
  -- Nulo até o admin encaminhar para um profissional.
  profissional_id uuid references profissionais_cadastrados (id),
  nome text not null,
  -- Só dígitos, com 55 na frente: 55 + DDD + 8 ou 9 dígitos.
  whatsapp text not null check (whatsapp ~ '^55[0-9]{10,11}$'),
  email text,
  procura text check (procura in ('psicologia', 'psiquiatria', 'nao_sabe')),
  origem origem_paciente not null,
  status status_paciente not null,
  status_desde timestamptz not null default now(),
  status_definido_por quem_mudou not null,
  -- Preenchido só em nao_fechou, e obrigatório nele.
  motivo_nao_fechou motivo_nao_fechou,
  -- Fim da pausa. Fica gravado depois que a pausa acaba: a rotina diária conta o prazo a partir do
  -- último pagamento ou do fim da pausa, o que for mais recente.
  pausa_ate date,
  primeiro_pagamento_em timestamptz,
  ultimo_pagamento_em timestamptz,
  observacao text check (char_length(observacao) <= 280),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  constraint pacientes_motivo_so_em_nao_fechou check ((status = 'nao_fechou') = (motivo_nao_fechou is not null)),
  constraint pacientes_pausa_com_data check (status <> 'pausa' or pausa_ate is not null)
);

comment on column pacientes.observacao is 'Só operacional, até 280 caracteres. Nunca conteúdo clínico.';

-- O mesmo WhatsApp pode existir com profissionais diferentes, e quantas vezes for preciso antes de
-- encaminhar (profissional_id nulo).
create unique index if not exists pacientes_profissional_whatsapp_key
  on pacientes (profissional_id, whatsapp)
  where profissional_id is not null;

create or replace function definir_atualizado_em() returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.atualizado_em := now();
  return new;
end;
$$;

drop trigger if exists pacientes_atualizado_em on pacientes;
create trigger pacientes_atualizado_em
  before update on pacientes
  for each row execute function definir_atualizado_em();

-- 3. Histórico de status -----------------------------------------------------------------------------

create table if not exists pacientes_historico (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid not null references pacientes (id) on delete cascade,
  -- Nulo só se um dia for preciso registrar a criação do paciente como primeira linha.
  status_antes status_paciente,
  status_depois status_paciente not null,
  quem_mudou quem_mudou not null,
  usuario_id uuid references auth.users (id) on delete set null,
  motivo text,
  criado_em timestamptz not null default now()
);

create index if not exists pacientes_historico_paciente_idx on pacientes_historico (paciente_id, criado_em);

-- 4. Pagamento de consulta aponta para o paciente ----------------------------------------------------

alter table pagamentos_consulta
  add column if not exists paciente_id uuid references pacientes (id) on delete set null;

create index if not exists pagamentos_consulta_paciente_idx on pagamentos_consulta (paciente_id);

-- 5. Mudança de status -------------------------------------------------------------------------------
--
-- Todo código da fila muda status só por aqui. Numa transação só: trava a linha do paciente, atualiza
-- status, status_desde e status_definido_por e grava o histórico com o status de antes e o novo.
--
-- p_motivo vai para o histórico. Em nao_fechou ele é obrigatório e tem de ser um dos motivos do enum
-- motivo_nao_fechou (vai também para pacientes.motivo_nao_fechou). Ao sair de nao_fechou o motivo do
-- paciente é limpo; o histórico guarda.
--
-- p_pausa_ate só vale com pausa e é obrigatório nela: depois de hoje e até 90 dias (data de Brasília).
--
-- Chamada que não muda nada (mesmo status, mesmo quem, mesma data de pausa, mesmo motivo) não grava
-- histórico e devolve o paciente como está. Ex.: segundo pagamento confirmado de quem já está ativo
-- pelo sistema. status_desde só muda quando o status muda.
--
-- Quem pode fazer qual mudança (profissional só em pacientes dele, etc.) não é checado aqui: é das
-- funções do profissional e do admin (T06). Esta só roda com a service role.

create or replace function mudar_status_paciente(
  p_paciente_id uuid,
  p_novo_status status_paciente,
  p_quem quem_mudou,
  p_usuario_id uuid default null,
  p_motivo text default null,
  p_pausa_ate date default null
) returns pacientes
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_atual pacientes;
  v_novo pacientes;
  v_hoje date := (now() at time zone 'America/Sao_Paulo')::date;
  v_motivo_nf motivo_nao_fechou;
  v_pausa_ate date;
begin
  if p_novo_status is null or p_quem is null then
    raise exception 'status_ou_quem_ausente' using errcode = '22023';
  end if;

  select * into v_atual from pacientes where id = p_paciente_id for update;
  if not found then
    raise exception 'paciente_nao_encontrado' using errcode = 'P0002';
  end if;

  if p_novo_status = 'pausa' then
    if p_pausa_ate is null or p_pausa_ate <= v_hoje or p_pausa_ate > v_hoje + 90 then
      raise exception 'pausa_ate_invalida' using errcode = '22023';
    end if;
    v_pausa_ate := p_pausa_ate;
  else
    if p_pausa_ate is not null then
      raise exception 'pausa_ate_so_com_pausa' using errcode = '22023';
    end if;
    v_pausa_ate := v_atual.pausa_ate;
  end if;

  if p_novo_status = 'nao_fechou' then
    if p_motivo is null or not (p_motivo = any (enum_range(null::motivo_nao_fechou)::text[])) then
      raise exception 'motivo_nao_fechou_invalido' using errcode = '22023';
    end if;
    v_motivo_nf := p_motivo::motivo_nao_fechou;
  end if;

  if v_atual.status = p_novo_status
    and v_atual.status_definido_por = p_quem
    and v_atual.pausa_ate is not distinct from v_pausa_ate
    and v_atual.motivo_nao_fechou is not distinct from v_motivo_nf then
    return v_atual;
  end if;

  update pacientes set
    status = p_novo_status,
    status_desde = case when p_novo_status <> v_atual.status then now() else v_atual.status_desde end,
    status_definido_por = p_quem,
    pausa_ate = v_pausa_ate,
    motivo_nao_fechou = v_motivo_nf
  where id = p_paciente_id
  returning * into v_novo;

  insert into pacientes_historico (paciente_id, status_antes, status_depois, quem_mudou, usuario_id, motivo)
  values (p_paciente_id, v_atual.status, p_novo_status, p_quem, p_usuario_id, p_motivo);

  return v_novo;
end;
$$;

-- 6. Prazo de inatividade, igual a prazoDias em lib/pacientes/regras.ts ------------------------------
--
-- Dias sem pagamento até a rotina diária passar ativo para inativo. Trocar aqui e lá juntos (o teste
-- scripts/pacientes-regras.test.mjs compara os dois).

create or replace function prazo_dias(p_especialidade especialidade_profissional) returns int
language sql
immutable
set search_path = public, pg_temp
as $$
  select case p_especialidade
    when 'psicologo' then 30
    when 'assistente_social' then 30
    when 'psiquiatra' then 90
  end;
$$;

-- Só o servidor (service role) chama. As funções que o profissional vai poder chamar nascem na T06.
revoke execute on function mudar_status_paciente(uuid, status_paciente, quem_mudou, uuid, text, date) from public, anon, authenticated;
revoke execute on function prazo_dias(especialidade_profissional) from public, anon, authenticated;
revoke execute on function definir_atualizado_em() from public, anon, authenticated;
grant execute on function mudar_status_paciente(uuid, status_paciente, quem_mudou, uuid, text, date) to service_role;
grant execute on function prazo_dias(especialidade_profissional) to service_role;
grant execute on function definir_atualizado_em() to service_role;

-- 7. RLS ligado e nenhuma policy, como no resto do banco: só a service role lê e escreve. A T06 cria
-- as policies.
alter table pacientes enable row level security;
alter table pacientes_historico enable row level security;
