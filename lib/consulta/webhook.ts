import { NextResponse } from "next/server";
import { removerEvento } from "@/lib/apoio/registro";
import { avisarProfissional, fazerRepasse } from "./repasse";
import { atualizarPagamentoSeStatus, buscarPagamentoPor, registrarEventoConsulta, type AtualizacaoPagamento, type PagamentoEncontrado, type StatusPagamento } from "./registro";

// Avisos do Asaas sobre pagamento de consulta. O webhook dos apoios (app/api/apoio/webhook) chama isto
// primeiro: se o aviso for de uma cobrança de consulta, é tratado aqui; senão segue pros apoios.
// A cobrança leva o id do pagamento como externalReference, e o id da cobrança fica gravado.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type EventoPagamento = { payment?: { id?: unknown; externalReference?: unknown } | null };

function texto(valor: unknown) {
  return typeof valor === "string" && valor ? valor : null;
}

async function encontrar(evento: EventoPagamento): Promise<PagamentoEncontrado | null | "erro"> {
  const referencia = texto(evento.payment?.externalReference);
  if (referencia && UUID.test(referencia)) {
    const porReferencia = await buscarPagamentoPor("id", referencia);
    if (porReferencia) return porReferencia;
  }
  const cobranca = texto(evento.payment?.id);
  return cobranca ? buscarPagamentoPor("asaas_cobranca_id", cobranca) : null;
}

function mudancaPara(tipo: string): { de: StatusPagamento[]; campos: AtualizacaoPagamento } | null {
  const agora = new Date().toISOString();
  switch (tipo) {
    case "PAYMENT_RECEIVED":
    case "PAYMENT_CONFIRMED":
      // Expirado ainda pode ser pago (o Pix vence no fim do dia); cancelado também, se o QR antigo foi
      // pago antes do cancelamento chegar ao banco do paciente.
      return { de: ["aguardando", "expirado", "cancelado"], campos: { status: "pago", pago_em: agora, repasse: "pendente" } };
    case "PAYMENT_OVERDUE":
      return { de: ["aguardando"], campos: { status: "expirado" } };
    case "PAYMENT_DELETED":
      return { de: ["aguardando", "expirado"], campos: { status: "cancelado" } };
    // Estorno feito no painel do Asaas. Se o repasse já saiu, o Asaas tira a parte do profissional da
    // subconta dele; conferir no painel quando o saldo dela não cobrir.
    case "PAYMENT_REFUNDED":
    case "PAYMENT_PARTIALLY_REFUNDED":
      return { de: ["pago", "aguardando", "expirado", "cancelado"], campos: { status: "estornado" } };
    default:
      return null;
  }
}

export async function tratarEventoConsulta(eventoId: string, tipo: string, evento: EventoPagamento): Promise<NextResponse | null> {
  if (!evento.payment) return null;
  const pagamento = await encontrar(evento);
  // Banco fora: 503 sem registrar nada, pra o Asaas reentregar (e o aviso não cair nos apoios).
  if (pagamento === "erro") return NextResponse.json({ error: "indisponivel" }, { status: 503 });
  if (!pagamento) return null;

  const registro = await registrarEventoConsulta(eventoId, tipo, pagamento.id);
  if (registro === "repetido") return NextResponse.json({ ok: true });
  if (registro === "erro") return NextResponse.json({ error: "indisponivel" }, { status: 503 });

  const mudanca = mudancaPara(tipo);
  if (!mudanca || !mudanca.de.includes(pagamento.status)) return NextResponse.json({ ok: true });

  // Mudou ou outro aviso já mudou: os dois casos terminam bem. A trava do repasse impede transferir duas vezes.
  const resultado = await atualizarPagamentoSeStatus(pagamento.id, pagamento.status, mudanca.campos);
  if (resultado === "erro") {
    // Sem isso o reenvio do Asaas cairia como repetido e a consulta paga ficaria em aguardando pra sempre.
    await removerEvento(eventoId);
    return NextResponse.json({ error: "indisponivel" }, { status: 503 });
  }
  if (resultado === "mudou" && mudanca.campos.status === "pago") {
    // Falha no repasse fica marcada e a rotina diária tenta de novo; o aviso do Asaas não volta pra fila.
    await fazerRepasse(pagamento.id);
    await avisarProfissional(pagamento);
  }
  return NextResponse.json({ ok: true });
}
