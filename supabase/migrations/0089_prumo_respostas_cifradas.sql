-- Prumo: cópia criptografada das respostas do diagnóstico, para a pessoa não responder de novo quando entra no
-- programa em outro aparelho ou navegador. Gravada junto com o contato (/api/prumo/contato), cifrada no
-- servidor (AES-256-GCM, chave PRUMO_RESPOSTAS_CHAVE, fora do banco), e apagada quando as respostas passam
-- para o perfil (/api/prumo/perfil). Não tem relação com prumo_estatisticas, que continua sem vínculo.
alter table prumo_contatos add column if not exists respostas_cifradas text;
