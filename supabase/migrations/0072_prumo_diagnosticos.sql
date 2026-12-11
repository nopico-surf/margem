-- Prumo: contato de quem fez o diagnóstico, para a Margem falar com a pessoa depois (decisão do fundador em
-- 11/12/2026).
--
-- Uma linha por pessoa (user_id do Supabase Auth, que pode ser conta anônima ou Google/Facebook). Refazer o
-- diagnóstico atualiza a linha. As respostas ficam em jsonb, na mesma forma do Fôlego (familia_diagnosticos).
-- Só a service role lê e escreve: RLS ligado, sem policy. Idempotente.

create table if not exists prumo_diagnosticos (
  user_id uuid primary key references auth.users (id) on delete cascade,
  nome text not null check (char_length(nome) <= 100),
  email text not null check (char_length(email) <= 254),
  whatsapp text not null check (char_length(whatsapp) <= 20),
  respostas jsonb not null,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

alter table prumo_diagnosticos enable row level security;
revoke all on table prumo_diagnosticos from anon, authenticated;
