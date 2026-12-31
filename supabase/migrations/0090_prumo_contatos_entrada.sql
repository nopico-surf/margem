-- De qual botão veio o contato do Prumo (31/12/2026). Fica o primeiro: um reenvio não troca.
alter table public.prumo_contatos add column if not exists entrada text;
