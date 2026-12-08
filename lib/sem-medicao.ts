// Rotas onde nenhuma ferramenta de medição carrega (Mixpanel, GTM e o que vem por ele: GA, Meta e
// Clarity): a página de pagamento do profissional (/plano), a do paciente pagar a consulta (/pagar) e
// a do profissional cadastrar onde recebe (/receber). O pagamento nunca se liga à sessão da conversa,
// e o endereço do /pagar leva o nome do profissional: a Meta não pode saber quem paga qual psiquiatra.
// Ver docs/apoio-telas.md.
export const ROTA_SEM_MEDICAO = /^\/(plano|pagar|receber)(\/|$)/;
