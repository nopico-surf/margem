-- Pagamento de consulta pelo link do profissional (/pagar/<slug>), com split do Asaas.
--
-- O paciente paga a Margem por Pix (cartão depois). Na mesma cobrança, o split manda a parte do
-- profissional (11/13 do valor, os 84,62%) para a subconta dele no Asaas, e o servidor transfere esse
-- saldo para a chave Pix dele. A parte da Margem (2/13, os 15,38%) fica na conta principal.
--
-- Nome e CPF do paciente ficam só no Asaas. Aqui fica o id do cliente no Asaas, que serve para saber se
-- é a primeira consulta com aquele profissional (regra de valor dos psicólogos). Como na tabela apoios,
-- nenhuma coluna liga o pagamento a uma sessão da conversa.

-- Subconta do profissional no Asaas. A chave de API da subconta (só vem uma vez, na criação) é gravada
-- criptografada pelo servidor (lib/asaas-subconta.ts); sem ela não dá para transferir o saldo.
alter table profissionais_cadastrados
  add column asaas_subconta_id text unique,
  add column asaas_wallet_id text unique,
  add column asaas_subconta_chave text,
  add column chave_pix text,
  add column chave_pix_tipo text check (chave_pix_tipo in ('CPF', 'CNPJ', 'EMAIL', 'PHONE', 'EVP')),
  add column recebe_pela_margem boolean not null default false;

create type forma_pagamento_consulta as enum ('pix', 'cartao');

-- aguardando: QR code gerado, ainda não pago
-- pago: recebido
-- expirado: QR code venceu sem pagamento (ainda pode ser pago depois e voltar para pago)
-- cancelado: substituído por um Pix mais novo da mesma pessoa
-- estornado: devolvido no painel do Asaas
-- falhou: o Asaas recusou a criação, nenhum QR code chegou a ser mostrado
create type status_pagamento_consulta as enum ('aguardando', 'pago', 'expirado', 'cancelado', 'estornado', 'falhou');

-- pendente: pago, transferência para a chave Pix do profissional ainda não feita
-- feito: transferência pedida e aceita pelo Asaas
-- falhou: o Asaas recusou (ex.: subconta ainda não aprovada); fica para tentar de novo
create type repasse_consulta as enum ('pendente', 'feito', 'falhou');

create table pagamentos_consulta (
  id uuid primary key default gen_random_uuid(),
  profissional_id uuid not null references profissionais_cadastrados (id),
  forma forma_pagamento_consulta not null default 'pix',
  valor_centavos int not null check (valor_centavos > 0),
  repasse_centavos int not null check (repasse_centavos > 0 and repasse_centavos < valor_centavos),
  primeira_consulta boolean not null,
  status status_pagamento_consulta not null default 'aguardando',
  repasse repasse_consulta,
  asaas_cliente_id text,
  asaas_cobranca_id text unique,
  asaas_transferencia_id text unique,
  pago_em timestamptz,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create index pagamentos_consulta_profissional_cliente_idx on pagamentos_consulta (profissional_id, asaas_cliente_id) where status = 'pago';
create index pagamentos_consulta_repasse_idx on pagamentos_consulta (repasse) where repasse in ('pendente', 'falhou');

-- O mesmo registro de eventos do webhook passa a apontar também para o pagamento de consulta.
alter table eventos_asaas add column pagamento_consulta_id uuid references pagamentos_consulta (id) on delete set null;

-- RLS ligado e nenhuma policy, como no resto do banco: só a service role (servidor) lê e escreve.
alter table pagamentos_consulta enable row level security;
