-- Contrato de indicação com o Asaas (22/12/2026): a Margem guarda por 5 anos o aceite do profissional pra
-- enviar os dados dele. O /receber grava data e versão do texto (lib/consulta/aceite.ts).
alter table profissionais_cadastrados
  add column if not exists asaas_aceite_em timestamptz,
  add column if not exists asaas_aceite_versao text;

-- Quem já tinha conta criada pelo /receber: o Vitor informou em 28/12/2026 que falou com todos pelo
-- WhatsApp e que aceitaram. A data é a do registro, não a de cada conversa.
update profissionais_cadastrados
set asaas_aceite_em = now(),
    asaas_aceite_versao = 'whatsapp, informado pelo Vitor em 2026-12-28'
where asaas_subconta_id is not null
  and asaas_aceite_em is null;
