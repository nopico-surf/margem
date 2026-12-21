-- Prumo: compra pelo Pix (fila docs/prumo/P2-P4-fila.md, P4-T02) e primeira sessão paga (P4-T03).
-- A fila pedia 0076; a 0076 já existia (prumo_programa), por isso este arquivo é a 0077.
--
-- No molde da 0043: a compra é um apoio como os do Fôlego (mesma tabela, mesmo webhook), com público 'prumo' e
-- o user_id da conta, que é o único jeito de o webhook saber de quem liberar o acesso (prumo_acessos, 0076).
-- Nome e CPF ficam só no Asaas. Nada aqui liga a compra a uma sessão da conversa anônima nem ao diagnóstico.
--
-- O valor novo do enum não pode ser usado na mesma transação em que nasce: por isso as restrições abaixo
-- comparam o público como texto.
--
-- Roteiro manual (Supabase de preview, SQL editor; não roda em npm test). <id> é um usuário de teste.
--   1. insert into apoios (publico, frequencia, valor, prumo_user_id, prumo_plano) values ('prumo', 'unico', 97, '<id>', 'programa');
--   2. insert into apoios (publico, frequencia, valor, prumo_user_id, prumo_plano) values ('prumo', 'unico', 97, '<id>', 'acompanhamento');
--      -- erro: com acompanhamento precisa de valor_sessao
--   3. select apagar_programa('<id>', 'prumo');  -- o apoio do passo 1 fica com prumo_user_id nulo
--
-- Idempotente: roda duas vezes sem erro.

alter type publico_apoio add value if not exists 'prumo';

alter table apoios
  -- Conta que comprou. Se a conta for apagada, o registro do pagamento fica, sem dono.
  add column if not exists prumo_user_id uuid references auth.users (id) on delete set null,
  add column if not exists prumo_plano text check (prumo_plano in ('programa', 'acompanhamento'));

alter table apoios drop constraint if exists apoios_check;
alter table apoios add constraint apoios_check check (publico::text in ('geral', 'familia', 'prumo') or frequencia = 'mensal');

alter table apoios drop constraint if exists apoios_plano_base_check;
alter table apoios add constraint apoios_plano_base_check check ((publico::text in ('geral', 'familia', 'prumo')) = (plano_base is null));

alter table apoios drop constraint if exists apoios_profissional_check;
alter table apoios add constraint apoios_profissional_check check ((publico::text in ('geral', 'familia', 'prumo')) = (profissional_id is null));

-- Compra do Prumo sempre tem plano; sessão só no plano com acompanhamento, do Fôlego ou do Prumo.
alter table apoios drop constraint if exists apoios_prumo_publico_check;
alter table apoios add constraint apoios_prumo_publico_check check ((publico::text = 'prumo') = (prumo_plano is not null));
alter table apoios drop constraint if exists apoios_sessao_so_acompanhamento_check;
alter table apoios add constraint apoios_sessao_so_acompanhamento_check
  check ((coalesce(familia_plano, prumo_plano) = 'acompanhamento') = (valor_sessao is not null));

create index if not exists apoios_prumo_user_idx on apoios (prumo_user_id) where prumo_user_id is not null;

-- Primeira sessão paga do Prumo com acompanhamento (P4-T03). Igual a familia_primeira_sessao (0057): a pessoa
-- paga a sessão junto com o programa e escolhe o psicólogo depois. Serve para o repasse: se a conta for apagada,
-- user_id fica nulo e o resto continua (por isso apagar_programa não apaga esta tabela, só tira o dono).
create table if not exists prumo_primeira_sessao (
  id uuid primary key default gen_random_uuid(),
  apoio_id uuid not null unique references apoios (id),
  user_id uuid references auth.users (id) on delete set null,
  profissional_id uuid not null references profissionais_cadastrados (id),
  valor_sessao numeric(10, 2) not null,
  escolhido_em timestamptz not null default now(),
  avisado_em timestamptz,
  realizada_em timestamptz,
  repassado_em timestamptz
);

create index if not exists prumo_primeira_sessao_user_idx on prumo_primeira_sessao (user_id) where user_id is not null;

alter table prumo_primeira_sessao enable row level security;
revoke all on table prumo_primeira_sessao from anon, authenticated;

-- Os mesmos comandos da 0057, para o Prumo:
--   update prumo_primeira_sessao set realizada_em = now() where id = '<id>' and realizada_em is null;
--   update prumo_primeira_sessao set repassado_em = now() where id = '<id>' and repassado_em is null;

-- apagar_programa (0074), com o ramo do Prumo: o apoio e a primeira sessão ficam, sem dono.
create or replace function apagar_programa(p_user uuid, p_programa text)
returns boolean  -- true: o outro programa ainda tem dados; não apagar o usuário do Auth
language plpgsql
security definer
set search_path = public
as $$
declare
  tabela text;
  outro text := case p_programa when 'familia' then 'prumo' when 'prumo' then 'familia' end;
  sobrou boolean := false;
  achou boolean;
begin
  if outro is null then raise exception 'programa invalido'; end if;
  if p_programa = 'familia' then
    update apoios set familia_user_id = null where familia_user_id = p_user;
    update familia_primeira_sessao set user_id = null where user_id = p_user;
  end if;
  if p_programa = 'prumo' then
    update apoios set prumo_user_id = null where prumo_user_id = p_user;
    update prumo_primeira_sessao set user_id = null where user_id = p_user;
  end if;
  for tabela in
    select c.table_name from information_schema.columns c
    join information_schema.tables t on t.table_schema = c.table_schema and t.table_name = c.table_name
    where c.table_schema = 'public' and c.column_name = 'user_id' and c.table_name like p_programa || '\_%'
      and t.table_type = 'BASE TABLE'
      and c.table_name not in ('familia_primeira_sessao', 'prumo_primeira_sessao')
  loop
    execute format('delete from %I where user_id = $1', tabela) using p_user;
  end loop;
  for tabela in
    select c.table_name from information_schema.columns c
    join information_schema.tables t on t.table_schema = c.table_schema and t.table_name = c.table_name
    where c.table_schema = 'public' and c.column_name = 'user_id' and c.table_name like outro || '\_%'
      and t.table_type = 'BASE TABLE'
  loop
    execute format('select exists (select 1 from %I where user_id = $1)', tabela) into achou using p_user;
    sobrou := sobrou or achou;
  end loop;
  return sobrou;
end;
$$;

revoke all on function apagar_programa(uuid, text) from public, anon, authenticated;
grant execute on function apagar_programa(uuid, text) to service_role;
