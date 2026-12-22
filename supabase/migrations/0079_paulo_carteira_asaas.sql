-- Paulo já tem conta no Asaas: só a carteira dele é gravada, sem subconta nem chave Pix. O split manda a
-- parte dele direto pra essa conta (lib/consulta/repasse.ts).
update profissionais_cadastrados
set asaas_wallet_id = '729a0a92-ee08-4ae4-bc99-9fc47ac458c8',
    recebe_pela_margem = true
where id = '00049e86-105d-4e54-a380-ea9c24027165'
  and asaas_subconta_id is null;
