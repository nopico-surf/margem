-- Prumo, rascunho das telas em passos: o que a pessoa já respondeu e em que passo está, na conta, para
-- atualizar a página ou trocar de aparelho não voltar ao começo. Uma linha por tela; some ao concluir.
--
-- Mesmo padrão da 0078: cascade em auth.users, RLS ligado sem policy e revoke de anon e authenticated. Só a
-- service role lê e grava, pelo route handler. apagar_programa (0074) já alcança a tabela pelo prefixo.
-- Idempotente.

create table if not exists prumo_rascunhos (
  user_id uuid not null references auth.users (id) on delete cascade,
  tela text not null check (tela ~ '^(checkin|combinado|problema|escala|mapa|modulo-[1-8])$'),
  dados jsonb not null check (pg_column_size(dados) <= 20000),
  atualizado_em timestamptz not null default now(),
  primary key (user_id, tela)
);

alter table prumo_rascunhos enable row level security;
revoke all on table prumo_rascunhos from anon, authenticated;
