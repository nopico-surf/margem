-- Check-in semanal do Fôlego (fila N13, T12; briefing M8b).
-- Os campos que o M8b cita e que não existiam:
--  - caution_mode: liga com "Sim, e ficou tenso" na pergunta de adiar e desliga depois de 2 check-ins
--    seguidos sem essa resposta. Os módulos já preveem o efeito (blocos cautela=sim).
--  - self_harm_alert: liga com qualquer "Sim" na pergunta de segurança do check-in e desliga quando um
--    check-in seguinte responde "Não". Enquanto ligado, o painel mostra o card do CVV no topo.
--  - self_harm_history: liga com "Sim, e voltaram várias vezes" e não desliga sozinho.
alter table familia_perfis
  add column caution_mode boolean not null default false,
  add column self_harm_alert boolean not null default false,
  add column self_harm_alerta_em timestamptz,
  add column self_harm_history boolean not null default false;

-- Um registro por check-in. Nunca vai para a IA nem para o Mixpanel.
create table familia_checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  -- Respostas das ferramentas que a pessoa usou (valorizar, adiar, convite, devolver, problema).
  respostas jsonb not null default '{}',
  -- As 4 respostas do PHQ-4, de 0 a 3. O escore nunca aparece na tela.
  phq jsonb,
  -- 'nao' | 'sim_passou' | 'sim_voltou'.
  seguranca text not null check (seguranca in ('nao', 'sim_passou', 'sim_voltou')),
  criado_em timestamptz not null default now()
);
create index familia_checkins_user_idx on familia_checkins (user_id, criado_em desc);

alter table familia_checkins enable row level security;
