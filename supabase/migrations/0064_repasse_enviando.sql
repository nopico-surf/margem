-- Trava do repasse: antes de pedir a transferência ao Asaas, o pagamento passa de pendente (ou falhou)
-- para enviando, numa atualização condicional. Assim o webhook reentregue e a rotina diária nunca pedem
-- duas transferências do mesmo pagamento. Se o servidor cair no meio, o pagamento fica em enviando e não
-- é tentado de novo sozinho: conferir no painel do Asaas antes de voltar para falhou.
alter type repasse_consulta add value 'enviando' before 'feito';
