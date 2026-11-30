-- Avisos do Fôlego por e-mail e WhatsApp (fila N13, T06): só dois, o do acesso liberado e o do
-- módulo da semana. Cada aviso sai uma vez por canal.

alter table familia_perfis
  add column avisos_email boolean not null default true,
  add column avisos_whatsapp boolean not null default true,
  -- Vai no link "Parar de receber estes avisos", que desliga o canal sem pedir login.
  add column token_avisos uuid not null default gen_random_uuid();

create unique index familia_perfis_token_avisos_idx on familia_perfis (token_avisos);

create table familia_avisos (
  user_id uuid not null references auth.users (id) on delete cascade,
  tipo text not null check (tipo in ('acesso', 'modulo')),
  -- Ex.: 'modulo-3'. Para o aviso do acesso, 'acesso'.
  referencia text not null,
  canal text not null check (canal in ('email', 'whatsapp')),
  enviado_em timestamptz not null default now(),
  primary key (user_id, tipo, referencia, canal)
);

alter table familia_avisos enable row level security;
