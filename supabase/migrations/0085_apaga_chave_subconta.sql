-- Contrato de indicação com o Asaas (22/12/2026), cláusula 4.5: a Margem não pode guardar a chave de API da
-- conta do profissional. Apaga as chaves gravadas. Aplicar só depois de o código sem repasse estar no ar.
alter table profissionais_cadastrados
  drop column if exists asaas_subconta_chave;
