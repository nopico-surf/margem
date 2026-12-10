// O webhook do Asaas atualiza o paciente do pagamento de consulta (fila docs/pacientes/P1-fila.md, T04).
// Chamado por lib/consulta/webhook.ts DEPOIS que o pagamento já mudou em pagamentos_consulta. Só lê o
// pagamento (status, paciente_id, pago_em): valor, taxa e repasse não passam por aqui.
//
// Pago (PAYMENT_CONFIRMED ou PAYMENT_RECEIVED, o primeiro que chegar):
// - status diferente de ativo: mudar_status_paciente(ativo, sistema). Um pagamento confirmado sempre vence,
//   qualquer que seja o status de antes. Já ativo, não chama nada, nem quando o ativo foi marcado pelo
//   profissional (status_definido_por continua profissional; ver o relatório da T04);
// - ultimo_pagamento_em = o maior entre o atual e pago_em; primeiro_pagamento_em = pago_em, se vazio.
//   Status antes das datas: se cair no meio, as datas sem gravar marcam que falta terminar (abaixo).
//
// Aviso repetido de um pagamento que já estava pago (RECEIVED depois de CONFIRMED, ids de evento
// diferentes): não muda nada quando a primeira vez deu certo (ultimo_pagamento_em >= pago_em). Se a
// primeira vez falhou no meio (o webhook responde 200 mesmo assim e o Asaas não reenvia), o segundo aviso
// termina o que faltou. O mesmo evento reenviado (mesmo id) nem chega aqui: eventos_asaas barra antes.
//
// Estorno de um pagamento que estava pago: recalcula as datas com os pagamentos pago que sobraram
// (primeiro = o mais antigo, ultimo = o mais recente; sem nenhum, as duas vazias). O status só muda se
// foi o sistema que definiu o de agora, para não desfazer o que o profissional ou o admin decidiram:
// - sem nenhum pagamento pago: ativo ou inativo vai para aguardando_pagamento;
// - com algum, mas fora do prazo (lib/pacientes/regras.ts): ativo vai para inativo. Com dúvida sobre o
//   fim de uma pausa, não mexe e deixa para a rotina diária (0067), que tem o histórico.
//
// Nunca lança: qualquer erro vira console.error e o webhook segue respondendo 200 ao Asaas. Nome e
// WhatsApp não são lidos aqui; no log vão só os ids e a mensagem do erro.
//
// O banco entra por dependências (DepsPagamentoPaciente), para os testes rodarem sem Supabase
// (scripts/pacientes-pagamento.test.mjs). Sem import de valor neste arquivo: o Node dos testes lê o .ts
// direto. Por isso o prazo chega por parâmetro (prazoDias de lib/pacientes/regras.ts).

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Especialidade } from "../consulta/valores";
import type { QuemMudou, StatusPaciente } from "./regras";

export type PagamentoDoPaciente = {
  status: string;
  paciente_id: string | null;
  pago_em: string | null;
};

export type PacienteDoPagamento = {
  id: string;
  status: StatusPaciente;
  status_definido_por: QuemMudou;
  primeiro_pagamento_em: string | null;
  ultimo_pagamento_em: string | null;
  // Data (AAAA-MM-DD), fica gravada depois que a pausa acaba.
  pausa_ate: string | null;
  // Do profissional do paciente; null sem profissional.
  especialidade: Especialidade | null;
};

export type DepsPagamentoPaciente = {
  // null quando não existe. Todas lançam quando o banco falha.
  buscarPagamento: (pagamentoId: string) => Promise<PagamentoDoPaciente | null>;
  buscarPaciente: (pacienteId: string) => Promise<PacienteDoPagamento | null>;
  // pago_em dos pagamentos do paciente que estão pago agora.
  datasPagas: (pacienteId: string) => Promise<string[]>;
  // Cada parte atômica no banco: ultimo = maior(atual, pagoEm); primeiro = pagoEm só se vazio.
  registrarPagamento: (pacienteId: string, pagoEm: string) => Promise<void>;
  // Grava as duas datas como vieram (estorno).
  definirDatas: (pacienteId: string, datas: { primeiro: string | null; ultimo: string | null }) => Promise<void>;
  mudarStatus: (pacienteId: string, novoStatus: StatusPaciente, quem: "sistema", motivo: string) => Promise<void>;
};

// pago: o pagamento acabou de passar para pago. pago_repetido: outro aviso de pago de um pagamento que já
// estava pago. estornado: o pagamento acabou de passar de pago para estornado.
export type EventoDoPaciente = "pago" | "pago_repetido" | "estornado";

export type OpcoesPagamento = {
  prazoDias: (especialidade: Especialidade) => number;
  agora?: Date;
};

export type ResultadoPagamento =
  | "sem_paciente"
  | "fora_do_estado"
  | "ja_aplicado"
  | "ativou"
  | "datas"
  | "aguardando_pagamento"
  | "inativou"
  | "erro";

// Motivo gravado no histórico, para separar o que veio do pagamento do que veio da rotina.
export const MOTIVO_PAGAMENTO = "pagamento_confirmado";
export const MOTIVO_ESTORNO = "estorno";

function ms(data: string) {
  return new Date(data).getTime();
}

function motivoDoErro(erro: unknown) {
  return erro instanceof Error ? erro.message : String(erro);
}

// Dia de calendário de São Paulo (AAAA-MM-DD), como a mudar_status_paciente e a rotina diária.
export function diaEmSaoPaulo(data: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).format(data);
}

function diasEntre(depois: string, antes: string) {
  return Math.round((Date.parse(`${depois}T00:00:00Z`) - Date.parse(`${antes}T00:00:00Z`)) / 86_400_000);
}

// Mesma conta da rotina 0067: fora do prazo é ter passado MAIS dias que o prazo. Sem prazo (paciente
// sem profissional) ou com a pausa terminando no futuro (reativado antes da data, o fim real está no
// histórico), responde false e a rotina decide à noite.
function foraDoPrazo(paciente: PacienteDoPagamento, ultimo: string, opcoes: OpcoesPagamento) {
  if (!paciente.especialidade) return false;
  const hoje = diaEmSaoPaulo(opcoes.agora ?? new Date());
  let inicio = diaEmSaoPaulo(new Date(ultimo));
  if (paciente.pausa_ate) {
    if (paciente.pausa_ate > hoje) return false;
    if (paciente.pausa_ate > inicio) inicio = paciente.pausa_ate;
  }
  return diasEntre(hoje, inicio) > opcoes.prazoDias(paciente.especialidade);
}

async function pagou(deps: DepsPagamentoPaciente, pagamento: PagamentoDoPaciente & { paciente_id: string; pago_em: string }, repetido: boolean) {
  const paciente = await deps.buscarPaciente(pagamento.paciente_id);
  if (!paciente) return "sem_paciente";
  // A primeira vez já gravou tudo (as datas são gravadas por último).
  if (repetido && paciente.ultimo_pagamento_em && ms(paciente.ultimo_pagamento_em) >= ms(pagamento.pago_em)) return "ja_aplicado";
  let resultado: ResultadoPagamento = "datas";
  if (paciente.status !== "ativo") {
    await deps.mudarStatus(paciente.id, "ativo", "sistema", MOTIVO_PAGAMENTO);
    resultado = "ativou";
  }
  await deps.registrarPagamento(paciente.id, pagamento.pago_em);
  return resultado;
}

async function estornou(deps: DepsPagamentoPaciente, pacienteId: string, opcoes: OpcoesPagamento): Promise<ResultadoPagamento> {
  const paciente = await deps.buscarPaciente(pacienteId);
  if (!paciente) return "sem_paciente";
  const datas = [...(await deps.datasPagas(paciente.id))].sort((a, b) => ms(a) - ms(b));
  const primeiro = datas[0] ?? null;
  const ultimo = datas[datas.length - 1] ?? null;
  await deps.definirDatas(paciente.id, { primeiro, ultimo });

  if (paciente.status_definido_por !== "sistema") return "datas";
  if (!ultimo && (paciente.status === "ativo" || paciente.status === "inativo")) {
    await deps.mudarStatus(paciente.id, "aguardando_pagamento", "sistema", MOTIVO_ESTORNO);
    return "aguardando_pagamento";
  }
  if (ultimo && paciente.status === "ativo" && foraDoPrazo(paciente, ultimo, opcoes)) {
    await deps.mudarStatus(paciente.id, "inativo", "sistema", MOTIVO_ESTORNO);
    return "inativou";
  }
  return "datas";
}

async function aplicar(deps: DepsPagamentoPaciente, pagamentoId: string, evento: EventoDoPaciente, opcoes: OpcoesPagamento): Promise<ResultadoPagamento> {
  // Lê de novo depois da atualização: o status de agora decide, não o que o webhook leu antes.
  const pagamento = await deps.buscarPagamento(pagamentoId);
  if (!pagamento?.paciente_id) return "sem_paciente";
  if (evento === "estornado") {
    if (pagamento.status !== "estornado") return "fora_do_estado";
    return estornou(deps, pagamento.paciente_id, opcoes);
  }
  if (pagamento.status !== "pago" || !pagamento.pago_em) return "fora_do_estado";
  return pagou(deps, { ...pagamento, paciente_id: pagamento.paciente_id, pago_em: pagamento.pago_em }, evento === "pago_repetido");
}

// O que o aviso do Asaas significa para o paciente, ou null quando não significa nada. Usada pelo
// lib/consulta/webhook.ts com:
// - statusPedido: o status que o aviso pede para o pagamento (pago, estornado, expirado...);
// - statusLido: o status do pagamento lido antes de atualizar;
// - resultado: o da atualização condicional, ou null quando nem tentou (o status lido não permite).
// "nao_mudou" com pago é outro aviso de pago que chegou junto e mudou primeiro: só confere.
export function eventoDoPaciente(statusPedido: string | undefined, statusLido: string, resultado: "mudou" | "nao_mudou" | null): EventoDoPaciente | null {
  if (statusPedido === "pago") {
    if (resultado === "mudou") return "pago";
    if (resultado === "nao_mudou" || statusLido === "pago") return "pago_repetido";
    return null;
  }
  if (statusPedido === "estornado" && resultado === "mudou" && statusLido === "pago") return "estornado";
  return null;
}

// Atualiza o paciente do pagamento. Nunca lança: erro vira "erro" e um console.error.
export async function atualizarPacienteDoPagamento(
  deps: DepsPagamentoPaciente | null,
  pagamentoId: string,
  evento: EventoDoPaciente,
  opcoes: OpcoesPagamento,
): Promise<ResultadoPagamento> {
  if (!deps) {
    console.error(`[pacientes] pagamento ${pagamentoId} (${evento}): sem banco configurado`);
    return "erro";
  }
  try {
    return await aplicar(deps, pagamentoId, evento, opcoes);
  } catch (erro) {
    console.error(`[pacientes] pagamento ${pagamentoId} (${evento}) não atualizou o paciente:`, motivoDoErro(erro));
    return "erro";
  }
}

type LinhaPaciente = Omit<PacienteDoPagamento, "especialidade"> & {
  profissionais_cadastrados: { especialidade: Especialidade } | { especialidade: Especialidade }[] | null;
};

// Dependências de verdade, com o cliente do servidor (service role). null sem cliente configurado.
// Só a mensagem do erro sobe.
export function depsDoSupabase(supabase: SupabaseClient | null): DepsPagamentoPaciente | null {
  if (!supabase) return null;
  return {
    async buscarPagamento(pagamentoId) {
      const { data, error } = await supabase.from("pagamentos_consulta").select("status, paciente_id, pago_em").eq("id", pagamentoId).maybeSingle();
      if (error) throw new Error(`buscarPagamento: ${error.message}`);
      return (data as PagamentoDoPaciente | null) ?? null;
    },
    async buscarPaciente(pacienteId) {
      const { data, error } = await supabase
        .from("pacientes")
        .select("id, status, status_definido_por, primeiro_pagamento_em, ultimo_pagamento_em, pausa_ate, profissionais_cadastrados (especialidade)")
        .eq("id", pacienteId)
        .maybeSingle();
      if (error) throw new Error(`buscarPaciente: ${error.message}`);
      if (!data) return null;
      const { profissionais_cadastrados: profissional, ...paciente } = data as unknown as LinhaPaciente;
      const especialidade = (Array.isArray(profissional) ? profissional[0] : profissional)?.especialidade ?? null;
      return { ...paciente, especialidade };
    },
    async datasPagas(pacienteId) {
      const { data, error } = await supabase
        .from("pagamentos_consulta")
        .select("pago_em")
        .eq("paciente_id", pacienteId)
        .eq("status", "pago")
        .not("pago_em", "is", null)
        .order("pago_em");
      if (error) throw new Error(`datasPagas: ${error.message}`);
      return (data ?? []).map((linha) => linha.pago_em as string);
    },
    async registrarPagamento(pacienteId, pagoEm) {
      // Duas condições em vez de ler e gravar: dois avisos juntos nunca deixam a data menor.
      const vazio = await supabase.from("pacientes").update({ ultimo_pagamento_em: pagoEm }).eq("id", pacienteId).is("ultimo_pagamento_em", null);
      if (vazio.error) throw new Error(`registrarPagamento: ${vazio.error.message}`);
      const menor = await supabase.from("pacientes").update({ ultimo_pagamento_em: pagoEm }).eq("id", pacienteId).lt("ultimo_pagamento_em", pagoEm);
      if (menor.error) throw new Error(`registrarPagamento: ${menor.error.message}`);
      const primeiro = await supabase.from("pacientes").update({ primeiro_pagamento_em: pagoEm }).eq("id", pacienteId).is("primeiro_pagamento_em", null);
      if (primeiro.error) throw new Error(`registrarPagamento: ${primeiro.error.message}`);
    },
    async definirDatas(pacienteId, { primeiro, ultimo }) {
      const { error } = await supabase.from("pacientes").update({ primeiro_pagamento_em: primeiro, ultimo_pagamento_em: ultimo }).eq("id", pacienteId);
      if (error) throw new Error(`definirDatas: ${error.message}`);
    },
    async mudarStatus(pacienteId, novoStatus, quem, motivo) {
      const { error } = await supabase.rpc("mudar_status_paciente", {
        p_paciente_id: pacienteId,
        p_novo_status: novoStatus,
        p_quem: quem,
        p_motivo: motivo,
      });
      if (error) throw new Error(`mudar_status_paciente: ${error.message}`);
    },
  };
}
