-- Plano de segurança do Fôlego (fila N13, T09). Um por pessoa, na conta (nunca no aparelho).
-- dados: sinais, sinal_outro, lugar_fora, lugar_dentro, contatos [{nome, telefone}] até 2, palavra,
-- prontos, criancas ('combinado' | 'vou_combinar' | 'sem_criancas').
create table familia_plano_seguranca (
  user_id uuid primary key references auth.users (id) on delete cascade,
  dados jsonb not null,
  atualizado_em timestamptz not null default now()
);

alter table familia_plano_seguranca enable row level security;
