-- Admin: a campanha de contato separa terapia e psiquiatria (01/01/2027). Ver 0091.
alter table public.campanhas drop constraint if exists campanhas_origem_check;
alter table public.campanhas add constraint campanhas_origem_check
  check (origem in ('todas', 'prumo', 'terapia', 'psiquiatria'));
