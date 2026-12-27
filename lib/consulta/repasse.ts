import { nomeDoCliente, transferirParaPix, type TipoChavePix } from "@/lib/asaas";
import { codigoDoPagamento, nomeDoAtendimento } from "./agendamento";
import { descriptografar } from "./cripto";
import { atualizarPagamento, buscarDadosDoRepasse, buscarProfissionalQueRecebe, travarRepasse, type PagamentoEncontrado } from "./registro";

// Repasse: a parte do profissional chega na subconta dele pelo split, e daqui sai pra chave Pix dele.
// Chamado pelo webhook quando o Pix cai e pela rotina diária (app/api/consulta/repasses/cron) pros que
// falharam (ex.: subconta ainda sem os documentos aprovados). Quem tem conta própria no Asaas não tem
// transferência: o split já deixa o dinheiro na conta dele, e o repasse é marcado como feito.

const TIPOS: TipoChavePix[] = ["CPF", "CNPJ", "EMAIL", "PHONE", "EVP"];

export async function fazerRepasse(pagamentoId: string): Promise<"feito" | "conta_propria" | "falhou" | "incerto" | "ignorado"> {
  // Só um pedido de transferência por pagamento, mesmo com aviso repetido e rotina rodando juntos.
  if (!(await travarRepasse(pagamentoId))) return "ignorado";

  const dados = await buscarDadosDoRepasse(pagamentoId);
  if (dados?.contaPropria) {
    await atualizarPagamento(pagamentoId, { repasse: "feito", repasse_motivo: null });
    return "conta_propria";
  }
  const chave = dados?.chaveCriptografada ? descriptografar(dados.chaveCriptografada) : null;
  const tipo = TIPOS.find((t) => t === dados?.tipoChavePix);
  if (!dados || !chave || !dados.chavePix || !tipo) {
    console.error("[consulta] repasse sem chave da subconta ou sem chave Pix");
    await atualizarPagamento(pagamentoId, { repasse: "falhou", repasse_motivo: "sem chave da subconta ou sem chave Pix" });
    return "falhou";
  }

  const transferencia = await transferirParaPix({
    chaveDaSubconta: chave,
    valor: dados.repasseCentavos / 100,
    chavePix: dados.chavePix,
    tipoChavePix: tipo,
    referencia: pagamentoId,
  });
  if (!transferencia.ok) {
    // Só uma recusa clara (4xx: saldo insuficiente, chave inválida) garante que a transferência não foi
    // criada; essa volta pra falhou e a rotina tenta de novo. Tempo esgotado, erro de rede, 5xx ou
    // resposta sem id podem ter transferido mesmo assim: fica em enviando, que nada tenta de novo, até
    // alguém conferir no painel do Asaas (docs/apoio-operacao.md). Reenviar aqui pagaria duas vezes.
    // sem_chave: o pedido nem saiu daqui.
    const recusado =
      transferencia.motivo === "sem_chave" || (transferencia.status !== undefined && transferencia.status >= 400 && transferencia.status < 500);
    const detalhe = `${transferencia.motivo} ${transferencia.status ?? ""} ${(transferencia.codigos ?? []).join(",")} ${transferencia.frase ?? ""}`.trim();
    if (!recusado) {
      await atualizarPagamento(pagamentoId, { repasse_motivo: detalhe });
      console.error(`[consulta] repasse incerto, conferir no Asaas (pagamento ${pagamentoId}): ${detalhe}`);
      return "incerto";
    }
    console.error(`[consulta] repasse recusado: ${detalhe}`);
    await atualizarPagamento(pagamentoId, { repasse: "falhou", repasse_motivo: detalhe });
    return "falhou";
  }
  await atualizarPagamento(pagamentoId, { repasse: "feito", asaas_transferencia_id: transferencia.dados.transferenciaId, repasse_motivo: null });
  return "feito";
}

const DESTINO: Partial<Record<Awaited<ReturnType<typeof fazerRepasse>>, string>> = {
  feito: ", enviado para a sua chave Pix",
  conta_propria: ", direto na sua conta do Asaas",
};

function reais(centavos: number) {
  return (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Aviso por e-mail ao profissional de que uma consulta foi paga: quem pagou (nome lido no Asaas, não
// gravado), o valor e quanto vai pra ele. Só diz que o repasse foi enviado quando o Asaas aceitou. Falha no aviso não desfaz o pagamento.
export async function avisarProfissional(pagamento: PagamentoEncontrado, repasse: Awaited<ReturnType<typeof fazerRepasse>>) {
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
    `Seu repasse: ${reais(pagamento.repasse_centavos)}${DESTINO[repasse] ?? ""}.\n` +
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
