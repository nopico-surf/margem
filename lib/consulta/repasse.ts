import { nomeDoCliente } from "@/lib/asaas";
import { codigoDoPagamento, nomeDoAtendimento } from "./agendamento";
import { buscarProfissionalQueRecebe, type PagamentoEncontrado } from "./registro";

// Repasse: o split da cobrança (lib/asaas.ts) já entrega a parte do profissional na conta Asaas dele, e é
// ele quem transfere pro banco. A Margem não movimenta a conta de ninguém (contrato de indicação com o
// Asaas, cláusula 4.5). Aqui fica só o aviso de que a consulta foi paga.

function reais(centavos: number) {
  return (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Aviso por e-mail ao profissional de que uma consulta foi paga: quem pagou (nome lido no Asaas, não
// gravado), o valor e quanto vai pra ele. Falha no aviso não desfaz o pagamento.
export async function avisarProfissional(pagamento: PagamentoEncontrado) {
  const chave = process.env.RESEND_API_KEY;
  const remetente = process.env.AVISOS_EMAIL_REMETENTE;
  const profissional = await buscarProfissionalQueRecebe(pagamento.profissional_id);
  if (!chave || !remetente || !profissional?.email) {
    console.error("[consulta] aviso ao profissional sem configuração completa");
    return false;
  }
  const cliente = pagamento.asaas_cliente_id ? await nomeDoCliente(pagamento.asaas_cliente_id) : null;
  const quem = cliente?.ok ? cliente.dados.nome : "Um paciente";
  const atendimento = nomeDoAtendimento(profissional.especialidade);
  const texto =
    `${quem} pagou uma ${atendimento} pela Margem.\n\n` +
    `Valor pago: ${reais(pagamento.valor_centavos)}\n` +
    `Seu repasse: ${reais(pagamento.repasse_centavos)}, direto na sua conta do Asaas.\n` +
    `Código do pagamento: ${codigoDoPagamento(pagamento.id)}\n\n` +
    `Equipe Margem`;
  try {
    const resposta = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${chave}` },
      body: JSON.stringify({ from: remetente, to: [profissional.email], subject: `${atendimento === "consulta" ? "Consulta" : "Sessão"} paga: ${quem}`, text: texto }),
      signal: AbortSignal.timeout(15000),
    });
    if (!resposta.ok) console.error("[consulta] resend respondeu", resposta.status);
    return resposta.ok;
  } catch (erro) {
    console.error("[consulta] resend falhou:", erro instanceof Error ? erro.message : "erro");
    return false;
  }
}
