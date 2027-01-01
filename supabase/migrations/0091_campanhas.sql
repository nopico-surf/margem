-- Admin: campanhas de contato feitas à mão (01/01/2027), com os cadastros do Prumo e os pacientes da terapia.
-- Quem entra em cada campanha é calculado na tela a partir do público e da origem; aqui fica só o que o admin
-- marca. A pessoa é o WhatsApp só com números (o e-mail em minúsculas quando não há número).
-- Sem policy: só a service role (tela /admin/pessoas) lê e escreve.
create table if not exists public.campanhas (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (char_length(nome) between 1 and 80),
  publico text not null check (publico in ('nao_entrou', 'nao_concluiu', 'nao_pagou', 'todos')),
  origem text not null check (origem in ('todas', 'prumo', 'terapia')),
  criado_em timestamptz not null default now()
);

create table if not exists public.campanha_contatos (
  campanha_id uuid not null references public.campanhas (id) on delete cascade,
  pessoa text not null check (pessoa = lower(pessoa)),
  contatado_em date,
  aceitou boolean not null default false,
  anotacao text check (char_length(anotacao) <= 280),
  primary key (campanha_id, pessoa)
);

alter table public.campanhas enable row level security;
alter table public.campanha_contatos enable row level security;
revoke all on public.campanhas, public.campanha_contatos from anon, authenticated;
