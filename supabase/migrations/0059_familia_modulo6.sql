-- Ferramentas do módulo 6 do Fôlego (fila N13, T08): devolver, resolver um problema em 8 passos e
-- cuidar do dinheiro. RLS ligado sem policy: só o servidor lê e grava, e tudo apaga em cascata com a conta.

create table familia_devolver (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  -- id do chip (lib/familia/devolver.ts) ou 'outro'.
  item text not null,
  item_outro text,
  frase text not null,
  criado_em timestamptz not null default now()
);
create index familia_devolver_user_idx on familia_devolver (user_id, criado_em desc);

create table familia_problemas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  problema text not null,
  ideias jsonb not null default '[]',
  riscadas jsonb not null default '[]',
  escolhida text not null,
  risco text not null default '',
  plano_b text not null default '',
  quando timestamptz,
  -- Passo 8, respondido no check-in.
  avaliacao text,
  criado_em timestamptz not null default now()
);
create index familia_problemas_user_idx on familia_problemas (user_id, criado_em desc);

create table familia_dinheiro (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  -- id da medida (lib/familia/dinheiro.ts).
  medida text not null,
  escolhida_em timestamptz not null default now(),
  feita_em timestamptz
);
create index familia_dinheiro_user_idx on familia_dinheiro (user_id, escolhida_em desc);

alter table familia_devolver enable row level security;
alter table familia_problemas enable row level security;
alter table familia_dinheiro enable row level security;
