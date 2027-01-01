import { NextResponse } from "next/server";
import { DESCRICAO_FAMILIA, buscarOuCriarCliente, cancelarCobranca, criarCobrancaPix, type ResultadoAsaas } from "@/lib/asaas";
import { normalizarCpfCnpj } from "@/lib/apoio/documento";
import {
  atualizarPagamento,
  atualizarPagamentoSeStatus,
  buscarPendentesDoPaciente,
  buscarProfissionalQueRecebe,
  criarPagamento,
  ehPrimeiraConsulta,
} from "@/lib/consulta/registro";
import { faixaDaConsulta, repasseEmCentavos, valorValido } from "@/lib/consulta/valores";
import { podePedir } from "@/lib/limite-por-ip";
import { depsDoSupabase, gravarComPaciente, identificarPaciente } from "@/lib/pacientes/identificar";
import { normalizarWhatsapp } from "@/lib/pacientes/whatsapp";
import { buscarProfissionalPorSlug, getServerClient } from "@/lib/supabase";

// Gera o Pix de uma consulta pelo link do profissional (/pagar/<slug>). O paciente escolhe o valor
// dentro da faixa (lib/consulta/valores.ts), conferida aqui. Na mesma cobrança, o split manda a parte do
// profissional pra conta Asaas dele.
//
// CPF só atravessa esta rota a caminho do Asaas: não é gravado, não vai pra log e não volta na resposta.
// Nome e WhatsApp vão pro Asaas (só o nome) e pra tabela pacientes (fila docs/pacientes/P1-fila.md, T03),
// nunca pra log nem pra resposta. O paciente é identificado junto com a criação do cliente no Asaas e
// nunca impede o Pix: sem WhatsApp válido, com o banco fora ou devagar, a cobrança sai sem paciente_id. No extrato do paciente aparece só "Margem" (DESCRICAO_FAMILIA, a mesma discrição do Fôlego:
// o extrato pode ser visto por outras pessoas da casa). Nada aqui lê o id de sessão da conversa.

const SEM_CACHE = { "Cache-Control": "no-store" };
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function erro(codigo: string, status: number, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: codigo, ...extra }, { status, headers: SEM_CACHE });
}

// invalid_action é configuração da conta (ex.: split desligado no Asaas), não dado do paciente.
function erroDoAsaas(resultado: Extract<ResultadoAsaas<unknown>, { ok: false }>) {
  if (resultado.status === 400 && !resultado.codigos?.includes("invalid_action")) return erro("dados_recusados", 422, { codigos: resultado.codigos ?? [] });
  return erro("pagamento_indisponivel", 503, { motivo: resultado.motivo });
}

export async function POST(request: Request) {
  let corpo: Record<string, unknown>;
  try {
    const json = await request.json();
    if (!json || typeof json !== "object") return erro("pedido_invalido", 400);
    corpo = json as Record<string, unknown>;
  } catch {
    return erro("pedido_invalido", 400);
  }

  const slug = typeof corpo.slug === "string" ? corpo.slug : "";
  if (!SLUG.test(slug)) return erro("link_invalido", 404);
  const perfil = await buscarProfissionalPorSlug(slug);
  const profissional = perfil ? await buscarProfissionalQueRecebe(perfil.id) : null;
  if (!profissional) return erro("link_invalido", 404);

  const nome = typeof corpo.nome === "string" ? corpo.nome.trim().replace(/\s+/g, " ") : "";
  if (!nome || nome.length > 100) return erro("nome_invalido", 400);
  const cpfCnpj = normalizarCpfCnpj(corpo.cpfCnpj);
  if (!cpfCnpj) return erro("cpf_cnpj_invalido", 400);

  // A faixa pode depender de ser a primeira consulta (psicólogos), e isso só se sabe com o cliente.
  // Antes de criar o cliente, confere contra a faixa mais larga das duas, pra não criar cliente à toa.
  const primeiraFaixa = faixaDaConsulta(profissional.especialidade, true);
  const seguintes = faixaDaConsulta(profissional.especialidade, false);
  if (!primeiraFaixa || !seguintes) return erro("link_invalido", 404);
  if (!valorValido(corpo.valor, primeiraFaixa) && !valorValido(corpo.valor, seguintes)) return erro("valor_invalido", 400);

  if (!(await podePedir(request, "gerar-pix-ip"))) return erro("limite", 429);

  // A página só deixa seguir com WhatsApp válido; sem ele (página antiga aberta, pedido fora da página)
  // o Pix sai do mesmo jeito, sem paciente. identificarPaciente nunca lança.
  const whatsapp = normalizarWhatsapp(corpo.whatsapp);
  if (!whatsapp) console.error("[pacientes] Pix sem WhatsApp válido; segue sem paciente");
  const paciente = whatsapp
    ? identificarPaciente(depsDoSupabase(getServerClient()), { profissionalId: profissional.id, nome, whatsapp })
    : Promise.resolve(null);

  const cliente = await buscarOuCriarCliente(nome, cpfCnpj);
  if (!cliente.ok) return erroDoAsaas(cliente);
  const clienteId = cliente.dados.id;

  const primeira = await ehPrimeiraConsulta(profissional.id, clienteId);
  if (primeira === null) return erro("pagamento_indisponivel", 503, { motivo: "banco" });
  const faixa = primeira ? primeiraFaixa : seguintes;
  if (!valorValido(corpo.valor, faixa)) return erro("valor_invalido", 400);
  const valorCentavos = corpo.valor * 100;
  const repasseCentavos = repasseEmCentavos(valorCentavos, profissional.especialidade);

  // Pix antigo não pago do mesmo paciente com o mesmo profissional: cancela, pra só o novo valer.
  const pendentes = await buscarPendentesDoPaciente(profissional.id, clienteId);
  if (pendentes === null) return erro("pagamento_indisponivel", 503, { motivo: "banco" });
  for (const pendente of pendentes) {
    if (pendente.asaas_cobranca_id) {
      const cancelamento = await cancelarCobranca(pendente.asaas_cobranca_id);
      // 4xx: cobrança que já não existe ou já foi paga (o webhook resolve). Falha de rede impede o Pix novo.
      if (!cancelamento.ok && !(cancelamento.status && cancelamento.status < 500)) return erro("pagamento_indisponivel", 503, { motivo: "pix_anterior" });
    }
    await atualizarPagamentoSeStatus(pendente.id, "aguardando", { status: "cancelado" });
  }

  const pagamentoId = await gravarComPaciente(
    (pacienteId) => criarPagamento({ profissionalId: profissional.id, valorCentavos, repasseCentavos, primeira, clienteId, pacienteId }),
    await paciente,
  );
  if (!pagamentoId) return erro("pagamento_indisponivel", 503, { motivo: "banco" });

  const cobranca = await criarCobrancaPix({
    clienteId,
    valor: valorCentavos / 100,
    descricao: DESCRICAO_FAMILIA,
    referencia: pagamentoId,
    split: { walletId: profissional.walletId, valor: repasseCentavos / 100 },
  });
  if (!cobranca.ok) {
    await atualizarPagamento(pagamentoId, { status: "falhou" });
    return erroDoAsaas(cobranca);
  }
  await atualizarPagamento(pagamentoId, { asaas_cobranca_id: cobranca.dados.cobrancaId });
  return NextResponse.json({ pagamentoId, qrCode: cobranca.dados.qrCode }, { headers: SEM_CACHE });
}
