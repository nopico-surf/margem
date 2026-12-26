-- Prumo, fichas: os exercícios que pediam para anotar fora (lib/prumo/fichas.ts). Uma linha por pessoa e ficha;
-- salvar de novo substitui.
--
-- Mesmo padrão da 0080: cascade em auth.users, RLS ligado sem policy e revoke de anon e authenticated. Só a
-- service role lê e grava, pelo route handler. apagar_programa (0074) já alcança a tabela pelo prefixo.
-- Idempotente.

create table if not exists prumo_fichas (
  user_id uuid not null references auth.users (id) on delete cascade,
  ficha text not null check (ficha ~ '^(motivos|ambiente|saude|listas|dividas|continuidade)$'),
  dados jsonb not null check (pg_column_size(dados) <= 20000),
  atualizado_em timestamptz not null default now(),
  primary key (user_id, ficha)
);

alter table prumo_fichas enable row level security;
revoke all on table prumo_fichas from anon, authenticated;
