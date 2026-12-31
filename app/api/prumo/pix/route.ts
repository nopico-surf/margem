import { DESCRICAO_FAMILIA, buscarOuCriarCliente, criarCobrancaPix, type ResultadoAsaas } from "@/lib/asaas";
import { normalizarCpfCnpj } from "@/lib/apoio/documento";
import { atualizarApoio, criarApoio } from "@/lib/apoio/registro";
import { naoAutorizado, semLogin, usuarioDaRequisicao } from "@/lib/familia/auth-servidor";
import { validarCompra } from "@/lib/familia/oferta";
import { normalizarEmail } from "@/lib/pacientes/acesso";
import { cancelarPixPendentesDoPrumo, contaDoEmail, temAcessoAoPrumo } from "@/lib/prumo/compra-servidor";
import { LIMITE_PIX_POR_HORA_PRUMO, PRUMO_GRATUITO } from "@/lib/prumo/config";
import { chaveDoLimite, dentroDoLimite, ipDaRequisicao } from "@/lib/prumo/limite-link";
import { avisarPixGerado, guardarAnuncioNoPedido, lerAnuncio } from "@/lib/prumo/meta-eventos";
import { getServerClient } from "@/lib/supabase";
import { after } from "next/server";

// Gera o Pix da compra do Prumo (fila docs/prumo/P2-P4-fila.md, P4-T02). Cópia de app/api/familia/pix com a sessão
// do Prumo: o valor é conferido contra lib/familia/oferta.ts (a mesma régua, sem cópia), e a descrição no extrato é
// só "Margem". Os códigos de erro são os da rota do Fôlego, pra tela reaproveitar as mesmas mensagens. O acesso mora
// em prumo_acessos, e a compra não depende do perfil (que nasce no aceite).
//
// Não precisa de login (30/12/2026): sem ele, a compra vai para a conta do e-mail informado, e o link para entrar
// sai quando o Pix cai. Sem login, a resposta nunca conta se aquele e-mail já tem conta ou acesso (quem compra o
// Prumo diz algo sobre a própria saúde), e nada é cancelado em nome de ninguém.
//
// Nome e CPF só atravessam esta rota a caminho do Asaas: não são gravados, não vão pra log e não voltam na
// resposta. O e-mail vai pro Asaas pra pessoa receber o recibo.

const SEM_CACHE = { "Cache-Control": "no-store" };

function erro(codigo: string, status: number, extra?: Record<string, unknown>) {
  return Response.json({ error: codigo, ...extra }, { status, headers: SEM_CACHE });
}

function erroDoAsaas(resultado: Extract<ResultadoAsaas<unknown>, { ok: false }>) {
  if (resultado.status === 400) return erro("dados_recusados", 422, { codigos: resultado.codigos ?? [] });
  return erro("pagamento_indisponivel", 503, { motivo: resultado.motivo });
}

export async function POST(request: Request) {
  if (PRUMO_GRATUITO) return erro("programa_gratuito", 410);
  const sessao = await usuarioDaRequisicao(request);
  // Veio com token e ele não vale (conta apagada ou login vencido): a tela sai do login e passa a pedir o e-mail.
  if (!sessao && request.headers.has("authorization")) return naoAutorizado();
  const user = sessao && !semLogin(sessao.user) ? sessao.user : null;

  const corpo = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const compra = validarCompra(corpo);
  if (!corpo || !compra) return erro("valor_invalido", 400);

  if (user) {
    const temAcesso = await temAcessoAoPrumo(user.id);
    if (temAcesso === null) return erro("pagamento_indisponivel", 503, { motivo: "banco" });
    if (temAcesso) return erro("acesso_ja_liberado", 409);
  }

  const nome = typeof corpo.nome === "string" ? corpo.nome.trim().replace(/\s+/g, " ") : "";
  if (!nome || nome.length > 100) return erro("nome_invalido", 400);
  const cpfCnpj = normalizarCpfCnpj(corpo.cpfCnpj);
  if (!cpfCnpj) return erro("cpf_cnpj_invalido", 400);

  const email = user ? (user.email ?? undefined) : (normalizarEmail(corpo.email) ?? undefined);
  let userId = user?.id ?? null;
  if (user) {
    if (!(await cancelarPixPendentesDoPrumo(user.id))) return erro("pagamento_indisponivel", 503, { motivo: "pix_anterior" });
  } else {
    if (!email) return erro("email_invalido", 400);
    const banco = getServerClient();
    const ip = ipDaRequisicao(request);
    const chaves = [chaveDoLimite("pix-email", email), ...(ip ? [chaveDoLimite("pix-ip", ip)] : [])];
    if (banco && !(await dentroDoLimite(banco, chaves, LIMITE_PIX_POR_HORA_PRUMO))) return erro("limite", 429);
    userId = await contaDoEmail(email);
  }
  if (!userId) return erro("pagamento_indisponivel", 503, { motivo: "conta" });

  const apoioId = await criarApoio({
    publico: "prumo",
    frequencia: "unico",
    valor: compra.total,
    prumoUserId: userId,
    prumoPlano: compra.plano,
    valorSessao: compra.valorSessao,
  });
  if (!apoioId) return erro("pagamento_indisponivel", 503, { motivo: "banco" });
  await guardarAnuncioNoPedido(apoioId, lerAnuncio(corpo, request.headers.get("user-agent")));

  const cliente = await buscarOuCriarCliente(nome, cpfCnpj, email);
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
