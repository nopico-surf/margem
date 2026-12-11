// Lógica da tela /profissional/pacientes (fila docs/pacientes/P1-fila.md, T09): grupos, resumo do mês,
// ações por status, textos e as leituras e a escrita do profissional.
//
// As leituras usam o cliente da sessão do profissional (RLS da migração 0068), nunca a service role, e
// pedem as colunas pelo nome (select("*") falha em pagamentos_consulta). As escritas são a função
// profissional_mudar_status e a tabela pacientes_cadastro (RLS da migração 0070). Testes em scripts/pacientes-profissional.test.mjs.

import type { SupabaseClient } from "@supabase/supabase-js";
import { PROFISSIONAL_PODE_PARA } from "./acesso";
import {
  COLUNAS_EXTRAS,
  diaDeSaoPaulo,
  extrasDaLinha,
  formatarDia,
  formatarValor,
  limparExtras,
  linhaDosExtras,
  type DadosExtras,
  type LinhaExtras,
} from "./admin";
import { PAUSA_MAX_DIAS, type StatusPaciente } from "./regras";

export type PacienteDoProfissional = {
  id: string;
  nome: string;
  // 55 + DDD + número, como no banco.
  whatsapp: string;
  status: StatusPaciente;
  // "AAAA-MM-DD".
  pausaAte: string | null;
  primeiroPagamentoEm: string | null;
  ultimoPagamentoEm: string | null;
  extras: DadosExtras;
};

// Só pagamentos confirmados (status pago).
export type PagamentoDoProfissional = {
  id: string;
  pagoEm: string | null;
  // Vazio quando o pagamento não tem paciente ligado.
  nome: string;
  valorCentavos: number;
  repasseCentavos: number;
};

export type StatusDoProfissional = (typeof PROFISSIONAL_PODE_PARA)[number];

export type AcoesDoProfissional = {
  // pausaAte "AAAA-MM-DD" na pausa e "" nos outros. false quando não mudou.
  mudarStatus: (pacienteId: string, status: StatusDoProfissional, pausaAte: string) => Promise<boolean>;
  salvarCadastro: (pacienteId: string, extras: DadosExtras) => Promise<boolean>;
};

/* Grupos e ações */

type Grupo = { chave: string; titulo: string; status: readonly StatusPaciente[]; fechado?: boolean };

// Na ordem da fila. contato e nao_fechou não aparecem para o profissional.
export const GRUPOS: readonly Grupo[] = [
  { chave: "ativos", titulo: "Ativos", status: ["ativo"] },
  { chave: "pausa", titulo: "Em pausa", status: ["pausa"] },
  { chave: "aguardando", titulo: "Aguardando pagamento", status: ["aguardando_pagamento"] },
  { chave: "encaminhados", titulo: "Encaminhados pela Margem", status: ["encaminhado"] },
  { chave: "inativos", titulo: "Inativos", status: ["inativo"] },
  { chave: "encerrados", titulo: "Alta e encerrados", status: ["alta", "encerrou"], fechado: true },
];

// Só os grupos com alguém.
export function agrupar(pacientes: PacienteDoProfissional[]) {
  return GRUPOS.map((grupo) => ({ ...grupo, pacientes: pacientes.filter((paciente) => grupo.status.includes(paciente.status)) })).filter(
    (grupo) => grupo.pacientes.length > 0,
  );
}

export type Acao = "alta" | "pausar" | "encerrar" | "reativar";

export const ROTULO_ACAO: Readonly<Record<Acao, string>> = {
  alta: "Marcar alta",
  pausar: "Pausar",
  encerrar: "Encerrar",
  reativar: "Reativar",
};

export const STATUS_DA_ACAO: Readonly<Record<Acao, StatusDoProfissional>> = {
  alta: "alta",
  pausar: "pausa",
  encerrar: "encerrou",
  reativar: "ativo",
};

// Aguardando e encaminhado não têm ação.
export const ACOES_DO_STATUS: Readonly<Partial<Record<StatusPaciente, readonly Acao[]>>> = {
  ativo: ["alta", "pausar", "encerrar"],
  pausa: ["alta", "encerrar", "reativar"],
  inativo: ["reativar", "alta", "encerrar"],
  alta: ["reativar"],
  encerrou: ["reativar"],
};

/* Textos */

export const TITULO = "Seus pacientes";
export const BOTAO_COPIAR_LINK = "Copiar seu link de pagamento";
export const LINK_COPIADO = "Link copiado.";
export const LISTA_VAZIA = "Ainda não tem ninguém aqui. Quando alguém pagar pelo seu link, aparece nesta lista.";
export const PERGUNTA_PAUSA = "Até quando vai a pausa?";
export const AJUDA_PAUSA = "Enquanto durar a pausa, a pessoa não vira inativa.";

export function textoDoStatus(paciente: Pick<PacienteDoProfissional, "status" | "pausaAte">): string {
  switch (paciente.status) {
    case "ativo":
      return "Ativo";
    case "pausa":
      // O banco exige a data na pausa.
      return paciente.pausaAte ? `Em pausa até ${formatarDia(paciente.pausaAte)}` : "";
    case "aguardando_pagamento":
      return "Aguardando pagamento";
    case "encaminhado":
      return "Encaminhado pela Margem";
    case "inativo":
      return "Inativo";
    case "alta":
      return "Alta";
    case "encerrou":
      return "Encerrado";
    default:
      return "";
  }
}

export function textoDeInatividade(prazo: number): string {
  return `Sem pagamento há mais de ${prazo} dias`;
}

export function textoDaConfirmacao(acao: Exclude<Acao, "pausar">, nome: string): { pergunta: string; botao: string } {
  switch (acao) {
    case "alta":
      return { pergunta: `Marcar alta de ${nome}? A pessoa sai dos ativos. Se pagar de novo, volta sozinha.`, botao: "Marcar alta" };
    case "encerrar":
      return {
        pergunta: `Encerrar o acompanhamento de ${nome}? Use quando a pessoa desistiu ou parou de responder.`,
        botao: "Encerrar acompanhamento",
      };
    case "reativar":
      return { pergunta: `Reativar ${nome}? A pessoa volta para a lista de ativos.`, botao: "Reativar acompanhamento" };
  }
}

export function botaoDePausa(data: string): string {
  return `Pausar até ${formatarDia(data)}`;
}

/* Pausa */

// "AAAA-MM-DD" somado de dias, sem fuso.
function somarDias(dia: string, dias: number): string {
  return new Date(Date.parse(dia) + dias * 86_400_000).toISOString().slice(0, 10);
}

// De amanhã até 90 dias, como na função profissional_mudar_status.
export function limitesDaPausa(hoje: string): { min: string; max: string } {
  return { min: somarDias(hoje, 1), max: somarDias(hoje, PAUSA_MAX_DIAS) };
}

export function pausaValida(data: string, hoje: string): boolean {
  const { min, max } = limitesDaPausa(hoje);
  return /^\d{4}-\d{2}-\d{2}$/.test(data) && data >= min && data <= max;
}

/* Resumo do mês, no fuso de São Paulo */

// hoje: "AAAA-MM-DD" em São Paulo.
export function resumoDoMes(
  pacientes: Pick<PacienteDoProfissional, "status" | "primeiroPagamentoEm">[],
  pagamentos: Pick<PagamentoDoProfissional, "pagoEm" | "repasseCentavos">[],
  hoje: string,
) {
  const mes = hoje.slice(0, 7);
  const noMes = (instante: string | null) => instante !== null && diaDeSaoPaulo(instante).slice(0, 7) === mes;
  return {
    ativos: pacientes.filter((paciente) => paciente.status === "ativo").length,
    novos: pacientes.filter((paciente) => noMes(paciente.primeiroPagamentoEm)).length,
    recebidoCentavos: pagamentos.filter((pagamento) => noMes(pagamento.pagoEm)).reduce((soma, pagamento) => soma + pagamento.repasseCentavos, 0),
  };
}

export function textoDoResumo({ ativos, novos, recebidoCentavos }: ReturnType<typeof resumoDoMes>): string {
  return `Este mês: ${ativos} ativos, ${novos} novos, ${formatarValor(recebidoCentavos)} recebidos`;
}

/* Banco */

// O Supabase devolve no máximo 1000 linhas por pedido.
const LOTE = 1000;

type Resposta = { data: unknown; error: { message: string } | null };

// Lança quando o banco falha: uma lista vazia por engano pareceria que a pessoa sumiu.
async function todasAsLinhas<T>(onde: string, pedir: (de: number, ate: number) => PromiseLike<Resposta>): Promise<T[]> {
  const linhas: T[] = [];
  for (let de = 0; ; de += LOTE) {
    const { data, error } = await pedir(de, de + LOTE - 1);
    if (error) throw new Error(`[profissional] ${onde}: ${error.message}`);
    const lote = (data ?? []) as T[];
    linhas.push(...lote);
    if (lote.length < LOTE) return linhas;
  }
}

type LinhaPaciente = {
  id: string;
  nome: string;
  whatsapp: string;
  status: StatusPaciente;
  pausa_ate: string | null;
  primeiro_pagamento_em: string | null;
  ultimo_pagamento_em: string | null;
  pacientes_cadastro?: LinhaExtras | null;
};

// supabase: o cliente da sessão. O filtro por profissional repete o que a RLS já garante.
export async function lerPacientes(supabase: SupabaseClient, profissionalId: string): Promise<PacienteDoProfissional[]> {
  const linhas = await todasAsLinhas<LinhaPaciente>("pacientes", (de, ate) =>
    supabase
      .from("pacientes")
      .select(`id, nome, whatsapp, status, pausa_ate, primeiro_pagamento_em, ultimo_pagamento_em, pacientes_cadastro (${COLUNAS_EXTRAS})`)
      .eq("profissional_id", profissionalId)
      .order("nome")
      .order("id")
      .range(de, ate),
  );
  return linhas.map((linha) => ({
    id: linha.id,
    nome: linha.nome,
    whatsapp: linha.whatsapp,
    status: linha.status,
    pausaAte: linha.pausa_ate,
    primeiroPagamentoEm: linha.primeiro_pagamento_em,
    ultimoPagamentoEm: linha.ultimo_pagamento_em,
    extras: extrasDaLinha(linha.pacientes_cadastro),
  }));
}

type LinhaPagamento = {
  id: string;
  paciente_id: string | null;
  valor_centavos: number;
  repasse_centavos: number;
  pago_em: string | null;
};

// Do mais novo para o mais antigo. O nome vem dos pacientes que a sessão já enxerga.
export async function lerPagamentos(
  supabase: SupabaseClient,
  profissionalId: string,
  pacientes: Pick<PacienteDoProfissional, "id" | "nome">[],
): Promise<PagamentoDoProfissional[]> {
  const linhas = await todasAsLinhas<LinhaPagamento>("pagamentos", (de, ate) =>
    supabase
      .from("pagamentos_consulta")
      .select("id, paciente_id, valor_centavos, repasse_centavos, pago_em")
      .eq("profissional_id", profissionalId)
      .eq("status", "pago")
      .order("pago_em", { ascending: false, nullsFirst: false })
      .order("id")
      .range(de, ate),
  );
  const nomes = new Map(pacientes.map((paciente) => [paciente.id, paciente.nome]));
  return linhas.map((linha) => ({
    id: linha.id,
    pagoEm: linha.pago_em,
    nome: (linha.paciente_id && nomes.get(linha.paciente_id)) || "",
    valorCentavos: linha.valor_centavos,
    repasseCentavos: linha.repasse_centavos,
  }));
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// supabase: o cliente da sessão. Quem confere o dono do paciente é a RLS.
export async function salvarCadastroPeloProfissional(supabase: SupabaseClient, pacienteId: unknown, extras: DadosExtras): Promise<boolean> {
  if (typeof pacienteId !== "string" || !UUID.test(pacienteId) || !extras) return false;
  const { error } = await supabase.from("pacientes_cadastro").upsert(linhaDosExtras(pacienteId, limparExtras(extras)));
  if (error) console.error("[profissional] salvar cadastro falhou:", error.message);
  return !error;
}

// supabase: o cliente da sessão. Quem confere o dono do paciente e as mudanças permitidas é a função do
// banco; aqui só barra o que nem vale mandar.
export async function mudarStatusPeloProfissional(
  supabase: SupabaseClient,
  pacienteId: unknown,
  status: unknown,
  pausaAte: unknown,
  hoje: string,
): Promise<boolean> {
  const novo = PROFISSIONAL_PODE_PARA.find((valor) => valor === status);
  if (typeof pacienteId !== "string" || !UUID.test(pacienteId) || !novo) return false;
  if (novo === "pausa" && (typeof pausaAte !== "string" || !pausaValida(pausaAte, hoje))) return false;
  const { error } = await supabase.rpc("profissional_mudar_status", {
    p_paciente_id: pacienteId,
    p_novo_status: novo,
    p_pausa_ate: novo === "pausa" ? (pausaAte as string) : null,
  });
  // Só a mensagem (um código curto da função): nada de nome ou id de paciente em log.
  if (error) console.error("[profissional] mudar status falhou:", error.message);
  return !error;
}
