-- Primeira sessão paga do Fôlego com acompanhamento (fila N13, T07).
-- A pessoa paga a sessão junto com o programa e escolhe o psicólogo depois. A central de agendamento
-- combina o horário. Este registro serve para o repasse: se a conta for apagada, user_id fica nulo
-- e o resto continua.
create table familia_primeira_sessao (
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

create index familia_primeira_sessao_user_idx on familia_primeira_sessao (user_id) where user_id is not null;

alter table familia_primeira_sessao enable row level security;

-- Sem tela de administração. Os dois comandos que o fundador usa à mão no Supabase:
--
-- Marcar como realizada (some o card do painel da pessoa):
--   update familia_primeira_sessao set realizada_em = now() where id = '<id>' and realizada_em is null;
--
-- Marcar como repassada ao profissional:
--   update familia_primeira_sessao set repassado_em = now() where id = '<id>' and repassado_em is null;
--
-- Para ver o que está pendente:
--   select s.id, p.nome as profissional, s.valor_sessao, s.escolhido_em, s.realizada_em, s.repassado_em
--   from familia_primeira_sessao s join profissionais_cadastrados p on p.id = s.profissional_id
--   order by s.escolhido_em desc;
