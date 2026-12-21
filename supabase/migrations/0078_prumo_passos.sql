-- Prumo, passos de cada semana do programa (redesenho do painel, etapa 1). Os 4 passos de cada semana (ler o
-- módulo, fazer o exercício, anotar, check-in) ficam marcados na conta, não no aparelho, para a pessoa ver o mesmo
-- em qualquer dispositivo. A conclusão da semana continua sendo prumo_progresso.concluido_em.
--
-- Mesmo padrão da 0076: user_id references auth.users (id) on delete cascade, RLS ligado sem policy e revoke all
-- de anon e authenticated. Só a service role lê e grava, pelo route handler, depois de acessoAoPrograma.
-- Idempotente.

create table if not exists prumo_passos (
  user_id uuid not null references auth.users (id) on delete cascade,
  modulo int not null check (modulo between 1 and 8),
  passo int not null check (passo between 1 and 4),
  concluido_em timestamptz not null default now(),
  primary key (user_id, modulo, passo)
);

alter table prumo_passos enable row level security;
revoke all on table prumo_passos from anon, authenticated;
