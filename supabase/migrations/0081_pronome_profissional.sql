-- Pronome usado nas frases sobre o profissional (aviso do /agendar). Vazio: a frase sai sem pronome.
alter table public.profissionais_cadastrados
  add column if not exists pronome text check (pronome in ('ela', 'ele'));

update public.profissionais_cadastrados set pronome = 'ela'
  where nome in ('Cecília Magalhães', 'Lauany Silva', 'Samantha', 'Viviane de Melo Ciza', 'Karoline Ceroni');

update public.profissionais_cadastrados set pronome = 'ele'
  where nome in ('Paulo Victor Melo Lucena', 'Marco Antonio Capelozzi', 'Rodrigo P. Santos Neto');
