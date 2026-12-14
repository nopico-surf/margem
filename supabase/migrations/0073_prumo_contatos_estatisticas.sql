-- Prumo: contato e respostas do diagnóstico em duas tabelas que não se encontram (fila
-- docs/prumo/P1b-fila.md, T01; decisão do fundador em 14/12/2026). Substitui, no código, a prumo_diagnosticos
-- (0072), que gravava nome, e-mail, WhatsApp e respostas na mesma linha. Esta migração não mexe na 0072 nem
-- apaga nada: as linhas antigas são da T02.
--
-- prumo_contatos: quem deixa o contato para saber das vagas (rota /api/prumo/contato). Nome, e-mail, WhatsApp
-- e data, nenhuma resposta do diagnóstico. Uma linha por conta do Supabase Auth (anônima ou Google/Facebook),
-- como era na 0072: mandar de novo atualiza.
--
-- prumo_estatisticas: as respostas do diagnóstico, que o navegador manda ao fechar a última pergunta, antes e
-- fora do clique do contato, por uma rota sem sessão e sem cookie (/api/prumo/estatistica).
-- Nenhuma coluna desta tabela permite chegar a uma pessoa:
--   id         uuid aleatório (gen_random_uuid, versão 4), só para a linha ter chave. Não é sequencial, não
--              carrega hora e não sai do banco: a rota não devolve o id, e ele não vai para o contato, para o
--              navegador nem para o Mixpanel.
--   mes        só o mês, sempre no dia 1, no fuso de São Paulo. Sem dia e sem hora: com pouco volume, o dia
--              já ligaria uma linha a um contato.
--   respostas  as respostas limpas por sanitizarRespostas (lib/prumo/diagnostico.ts): só as chaves e os
--              valores das opções do diagnóstico, nenhum texto livre. A de autolesão fica fora até a revisão jurídica.
-- Não existe coluna de user_id, sessão, nome, e-mail, telefone, IP, user agent nem created_at. Duas pessoas
-- com as mesmas respostas no mesmo mês geram linhas iguais, a não ser pelo id aleatório.
--
-- Fora do alcance das colunas [PENDÊNCIA DO FUNDADOR, com o jurídico]: o Postgres guarda a ordem em que as
-- linhas entram (a coluna de sistema xmin e a posição física da linha), e o contato costuma chegar segundos
-- depois do diagnóstico. Comparar essa ordem nas duas tabelas pode aproximar uma estatística de um contato.
-- Ler as estatísticas sempre por mês e por resposta, nunca pela ordem das linhas.
--
-- Só a service role lê e escreve: RLS ligado, sem policy. Idempotente.

create table if not exists prumo_contatos (
  user_id uuid primary key references auth.users (id) on delete cascade,
  nome text not null check (char_length(nome) <= 100),
  email text not null check (char_length(email) <= 254),
  whatsapp text not null check (char_length(whatsapp) <= 20),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

alter table prumo_contatos enable row level security;
revoke all on table prumo_contatos from anon, authenticated;

create table if not exists prumo_estatisticas (
  id uuid primary key default gen_random_uuid(),
  mes date not null check (extract(day from mes) = 1),
  respostas jsonb not null check (jsonb_typeof(respostas) = 'object')
);

alter table prumo_estatisticas enable row level security;
revoke all on table prumo_estatisticas from anon, authenticated;
