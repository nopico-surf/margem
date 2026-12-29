import { DESCRICAO_FAMILIA, buscarOuCriarCliente, criarCobrancaPix, type ResultadoAsaas } from "@/lib/asaas";
import { normalizarCpfCnpj } from "@/lib/apoio/documento";
import { atualizarApoio, criarApoio } from "@/lib/apoio/registro";
import { naoAutorizado, semLogin, usuarioDaRequisicao } from "@/lib/familia/auth-servidor";
import { validarCompra } from "@/lib/familia/oferta";
import { cancelarPixPendentesDoPrumo, temAcessoAoPrumo } from "@/lib/prumo/compra-servidor";
import { avisarPixGerado, guardarAnuncioNoPedido, lerAnuncio } from "@/lib/prumo/meta-eventos";
import { after } from "next/server";

// Gera o Pix da compra do Prumo (fila docs/prumo/P2-P4-fila.md, P4-T02). Cópia de app/api/familia/pix com a sessão
// do Prumo: só pra conta com login, o valor é conferido contra lib/familia/oferta.ts (a mesma régua, sem cópia), e a
// descrição no extrato é só "Margem". Os códigos de erro são os da rota do Fôlego, pra tela reaproveitar as mesmas
// mensagens. Diferença: o acesso mora em prumo_acessos, e a compra não depende do perfil (que nasce no aceite).
//
// Nome e CPF só atravessam esta rota a caminho do Asaas: não são gravados, não vão pra log e não voltam na
// resposta. O e-mail da conta vai pro Asaas pra pessoa receber o recibo.

const SEM_CACHE = { "Cache-Control": "no-store" };

function erro(codigo: string, status: number, extra?: Record<string, unknown>) {
  return Response.json({ error: codigo, ...extra }, { status, headers: SEM_CACHE });
}

function erroDoAsaas(resultado: Extract<ResultadoAsaas<unknown>, { ok: false }>) {
  if (resultado.status === 400) return erro("dados_recusados", 422, { codigos: resultado.codigos ?? [] });
  return erro("pagamento_indisponivel", 503, { motivo: resultado.motivo });
}

export async function POST(request: Request) {
  const sessao = await usuarioDaRequisicao(request);
  // Pagar exige conta com login (link por e-mail, Google ou Facebook): a tela manda pra /prumo/conta e volta.
  if (!sessao || semLogin(sessao.user)) return naoAutorizado();
  const { user } = sessao;

  const corpo = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const compra = validarCompra(corpo);
  if (!corpo || !compra) return erro("valor_invalido", 400);

  const temAcesso = await temAcessoAoPrumo(user.id);
  if (temAcesso === null) return erro("pagamento_indisponivel", 503, { motivo: "banco" });
  if (temAcesso) return erro("acesso_ja_liberado", 409);

  const nome = typeof corpo.nome === "string" ? corpo.nome.trim().replace(/\s+/g, " ") : "";
  if (!nome || nome.length > 100) return erro("nome_invalido", 400);
  const cpfCnpj = normalizarCpfCnpj(corpo.cpfCnpj);
  if (!cpfCnpj) return erro("cpf_cnpj_invalido", 400);

  if (!(await cancelarPixPendentesDoPrumo(user.id))) return erro("pagamento_indisponivel", 503, { motivo: "pix_anterior" });

  const apoioId = await criarApoio({
    publico: "prumo",
    frequencia: "unico",
    valor: compra.total,
    prumoUserId: user.id,
    prumoPlano: compra.plano,
    valorSessao: compra.valorSessao,
  });
  if (!apoioId) return erro("pagamento_indisponivel", 503, { motivo: "banco" });
  await guardarAnuncioNoPedido(apoioId, lerAnuncio(corpo, request.headers.get("user-agent")));

  const cliente = await buscarOuCriarCliente(nome, cpfCnpj, user.email ?? undefined);
  if (!cliente.ok) {
    await atualizarApoio(apoioId, { status: "falhou" });
    return erroDoAsaas(cliente);
  }

  const cobranca = await criarCobrancaPix({ clienteId: cliente.dados.id, valor: compra.total, descricao: DESCRICAO_FAMILIA, referencia: apoioId });
  if (!cobranca.ok) {
    await atualizarApoio(apoioId, { status: "falhou", asaas_cliente_id: cliente.dados.id });
    return erroDoAsaas(cobranca);
  }
  await atualizarApoio(apoioId, { asaas_cliente_id: cliente.dados.id, asaas_cobranca_id: cobranca.dados.cobrancaId });
  after(() => avisarPixGerado(apoioId, compra.total));
  return Response.json({ apoioId, qrCode: cobranca.dados.qrCode }, { headers: SEM_CACHE });
}
