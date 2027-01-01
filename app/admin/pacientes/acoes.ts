"use server";

// Server Actions da tela /admin/pacientes (fila docs/pacientes/P1-fila.md, T07). Cada uma confere o admin
// de novo com exigirAdmin: a action pode ser chamada por POST direto, sem passar pela tela. A service role
// vem de lá, e o usuario_id do histórico é o da sessão, nunca o que o navegador mandar.
//
// Nada de nome ou WhatsApp em log.

import { refresh } from "next/cache";
import {
  aguardarPagamentoDoPaciente,
  cadastrarPaciente,
  depsDoAdmin,
  editarPaciente,
  encaminharPaciente,
  limparExtras,
  ROTULO_CONSULTA,
  mudarStatusDoPaciente,
  naoFechouPaciente,
  type DepsAdmin,
  type DetalhesPaciente,
  type NovoContato,
  type Resultado,
  type ResultadoConsulta,
} from "@/lib/pacientes/admin";
import { OBSERVACAO_MAX, PROCURAS, type MotivoNaoFechou, type StatusPaciente } from "@/lib/pacientes/regras";
import { exigirAdmin } from "@/lib/pacientes/sessao";
import { normalizarWhatsapp } from "@/lib/pacientes/whatsapp";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function ehId(valor: unknown): valor is string {
  return typeof valor === "string" && UUID.test(valor);
}

// O mesmo corte do check do banco, pra um colar longo não derrubar o cadastro.
function texto(valor: unknown, maximo = OBSERVACAO_MAX): string {
  return typeof valor === "string" ? valor.trim().slice(0, maximo) : "";
}

type Admin = Awaited<ReturnType<typeof exigirAdmin>>;

// Roda a ação e atualiza a tela, mesmo na falha: o que está nela pode estar velho. Recebe o admin já
// conferido por quem chamou.
async function executar(admin: Admin, nome: string, acao: (deps: DepsAdmin, usuarioId: string) => Promise<Resultado>): Promise<Resultado> {
  let resultado: Resultado;
  try {
    resultado = await acao(depsDoAdmin(admin.supabase), admin.usuarioId);
  } catch (erro) {
    console.error(`[admin] ${nome} falhou:`, erro instanceof Error ? erro.message : String(erro));
    resultado = { ok: false };
  }
  refresh();
  return resultado;
}

// Dados do formulário já limpos, ou null quando falta nome ou o número não vale.
function contato(dados: NovoContato): NovoContato | null {
  const nome = texto(dados?.nome, 120);
  const whatsapp = normalizarWhatsapp(dados?.whatsapp);
  if (!nome || !whatsapp) return null;
  const procura = PROCURAS.find((valor) => valor === dados.procura) ?? null;
  const consultaEm = /^\d{4}-\d{2}-\d{2}$/.test(texto(dados.consultaEm)) ? texto(dados.consultaEm) : null;
  const marcado = texto(dados.consultaResultado);
  const consultaResultado = Object.hasOwn(ROTULO_CONSULTA, marcado) ? (marcado as ResultadoConsulta) : null;
  return { nome, whatsapp, procura, observacao: texto(dados.observacao), extras: dados.extras && limparExtras(dados.extras), consultaEm, consultaResultado };
}

export async function cadastrarContato(dados: NovoContato): Promise<Resultado> {
  const admin = await exigirAdmin();
  const limpos = contato(dados);
  if (!limpos) return { ok: false };
  return executar(admin, "cadastrar", (deps, usuarioId) => cadastrarPaciente(deps, usuarioId, limpos));
}

export async function editarCadastro(pacienteId: string, dados: NovoContato): Promise<Resultado> {
  const admin = await exigirAdmin();
  const limpos = contato(dados);
  if (!ehId(pacienteId) || !limpos) return { ok: false };
  return executar(admin, "editar", (deps) => editarPaciente(deps, pacienteId, limpos));
}

export async function encaminhar(pacienteId: string, profissionalId: string): Promise<Resultado> {
  const admin = await exigirAdmin();
  if (!ehId(pacienteId) || !ehId(profissionalId)) return { ok: false };
  return executar(admin, "encaminhar", (deps, usuarioId) => encaminharPaciente(deps, usuarioId, pacienteId, profissionalId));
}

export async function aguardarPagamento(pacienteId: string): Promise<Resultado> {
  const admin = await exigirAdmin();
  if (!ehId(pacienteId)) return { ok: false };
  return executar(admin, "aguardar pagamento", (deps, usuarioId) => aguardarPagamentoDoPaciente(deps, usuarioId, pacienteId));
}

export async function marcarNaoFechou(pacienteId: string, motivo: MotivoNaoFechou, observacao: string): Promise<Resultado> {
  const admin = await exigirAdmin();
  if (!ehId(pacienteId)) return { ok: false };
  return executar(admin, "não fechou", (deps, usuarioId) =>
    naoFechouPaciente(deps, usuarioId, pacienteId, texto(motivo), texto(observacao)),
  );
}

export async function mudarStatus(pacienteId: string, status: StatusPaciente, motivo: string, pausaAte: string): Promise<Resultado> {
  const admin = await exigirAdmin();
  if (!ehId(pacienteId)) return { ok: false };
  return executar(admin, "mudar status", (deps, usuarioId) =>
    mudarStatusDoPaciente(deps, usuarioId, pacienteId, texto(status), texto(motivo), texto(pausaAte)),
  );
}

// Arquivado sai das listas e dos totais sem ser apagado. Não muda status nem grava histórico.
export async function arquivarPaciente(pacienteId: string, arquivar: boolean): Promise<Resultado> {
  const { supabase } = await exigirAdmin();
  if (!ehId(pacienteId)) return { ok: false };
  const { error } = await supabase
    .from("pacientes")
    .update({ arquivado_em: arquivar === true ? new Date().toISOString() : null })
    .eq("id", pacienteId);
  if (error) console.error("[admin] arquivar falhou:", error.message);
  refresh();
  return { ok: !error };
}

// Histórico e pagamentos de um paciente, pedidos quando o admin abre a linha dele.
export async function detalhesDoPaciente(pacienteId: string): Promise<DetalhesPaciente | null> {
  const { supabase } = await exigirAdmin();
  if (!ehId(pacienteId)) return null;
  const [historico, pagamentos] = await Promise.all([
    supabase
      .from("pacientes_historico")
      .select("id, status_antes, status_depois, quem_mudou, motivo, criado_em")
      .eq("paciente_id", pacienteId)
      .order("criado_em", { ascending: false })
      .order("id"),
    supabase
      .from("pagamentos_consulta")
      .select("id, valor_centavos, status, criado_em, pago_em")
      .eq("paciente_id", pacienteId)
      .order("criado_em", { ascending: false })
      .order("id"),
  ]);
  const erro = historico.error ?? pagamentos.error;
  if (erro) {
    console.error("[admin] detalhes falhou:", erro.message);
    return null;
  }
  return {
    historico: (historico.data ?? []).map((linha) => ({
      id: linha.id,
      statusAntes: linha.status_antes,
      statusDepois: linha.status_depois,
      quemMudou: linha.quem_mudou,
      motivo: linha.motivo,
      criadoEm: linha.criado_em,
    })),
    pagamentos: (pagamentos.data ?? []).map((linha) => ({
      id: linha.id,
      valorCentavos: linha.valor_centavos,
      status: linha.status,
      criadoEm: linha.criado_em,
      pagoEm: linha.pago_em,
    })),
  };
}
