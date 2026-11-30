-- Áudio dos módulos do Fôlego (fila N13, T05).
-- Um arquivo por versão do texto: o hash vem da versão, da voz e do texto já com as condições aplicadas.
-- Não há dado pessoal no arquivo nem na tabela.
create table familia_audios (
  hash text primary key,
  modulo int not null,
  url text not null,
  criado_em timestamptz not null default now()
);

alter table familia_audios enable row level security;

-- Bucket público só de leitura: o arquivo é uma narração do conteúdo do programa.
insert into storage.buckets (id, name, public)
values ('familia-audio', 'familia-audio', true)
on conflict (id) do nothing;
