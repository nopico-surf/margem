// Identifica o paciente quando ele gera o Pix pelo link do profissional (/pagar/<slug>), antes de a
// cobrança ser criada (fila docs/pacientes/P1-fila.md, T03):
// - procura por (profissional_id, whatsapp);
// - não achou: cria com origem link_direto e status aguardando_pagamento (definido pelo sistema);
// - achou em contato ou encaminhado: passa para aguardando_pagamento pela mudar_status_paciente (quem =
//   sistema); em qualquer outro status não mexe (ativo continua ativo; quem atualiza a data é a T04).
//
// Nunca impede a cobrança: qualquer falha (banco fora, erro inesperado, demora acima do limite) vira
// null e um console.error, e a rota segue sem paciente_id. Nome e WhatsApp não vão pra log.
//
// O banco entra por dependências (DepsPaciente), pra os testes rodarem sem Supabase
// (scripts/pacientes-identificar.test.mjs). depsDoSupabase monta as de verdade com o cliente do servidor.
// Sem import de valor neste arquivo: o Node dos testes lê o .ts direto.

import type { SupabaseClient } from "@supabase/supabase-js";
import type { StatusPaciente } from "./regras";

export type PacienteEncontrado = { id: string; status: StatusPaciente };

export type DepsPaciente = {
  // null quando não existe. Lança quando o banco falha.
  buscar: (profissionalId: string, whatsapp: string) => Promise<PacienteEncontrado | null>;
  // "duplicado": outro pedido criou o mesmo paciente no mesmo instante (índice único). Lança quando o banco falha.
  criar: (dados: { profissionalId: string; nome: string; whatsapp: string }) => Promise<{ id: string } | "duplicado">;
  // Chama mudar_status_paciente. Lança quando o banco falha.
  mudarStatus: (pacienteId: string, novoStatus: StatusPaciente, quem: "sistema") => Promise<void>;
};

export type EntradaIdentificar = {
  profissionalId: string;
  nome: string;
  // Já normalizado (lib/pacientes/whatsapp.ts).
  whatsapp: string;
};

// O Asaas costuma levar mais que isso pra criar o cliente, e a rota roda as duas coisas juntas: na
// prática o paciente não atrasa o Pix. Passou do limite, o Pix segue sem paciente_id.
export const LIMITE_IDENTIFICAR_MS = 3000;

const STATUS_QUE_PASSAM_A_AGUARDAR: ReadonlySet<StatusPaciente> = new Set<StatusPaciente>(["contato", "encaminhado"]);

function motivoDoErro(erro: unknown) {
  return erro instanceof Error ? erro.message : String(erro);
}

async function aguardarPagamentoSePreciso(deps: DepsPaciente, paciente: PacienteEncontrado) {
  if (!STATUS_QUE_PASSAM_A_AGUARDAR.has(paciente.status)) return;
  try {
    await deps.mudarStatus(paciente.id, "aguardando_pagamento", "sistema");
  } catch (erro) {
    // O paciente é esse mesmo: a ligação com o pagamento continua valendo, só o status ficou pra trás.
    console.error("[pacientes] mudar para aguardando_pagamento falhou:", motivoDoErro(erro));
  }
}

async function identificar(deps: DepsPaciente, entrada: EntradaIdentificar): Promise<string | null> {
  const existente = await deps.buscar(entrada.profissionalId, entrada.whatsapp);
  if (existente) {
    await aguardarPagamentoSePreciso(deps, existente);
    return existente.id;
  }
  const criado = await deps.criar(entrada);
  if (criado !== "duplicado") return criado.id;
  // Dois Pix gerados juntos: o outro pedido criou primeiro. Vale o dele.
  const doOutroPedido = await deps.buscar(entrada.profissionalId, entrada.whatsapp);
  if (!doOutroPedido) throw new Error("paciente duplicado e não encontrado");
  await aguardarPagamentoSePreciso(deps, doOutroPedido);
  return doOutroPedido.id;
}

// O id do paciente, ou null se não deu pra identificar. Nunca lança.
export async function identificarPaciente(
  deps: DepsPaciente | null,
  entrada: EntradaIdentificar,
  limiteMs: number = LIMITE_IDENTIFICAR_MS,
): Promise<string | null> {
  if (!deps) {
    console.error("[pacientes] identificar sem banco configurado");
    return null;
  }
  let relogio: ReturnType<typeof setTimeout> | undefined;
  const estourou = new Promise<"estourou">((resolver) => {
    relogio = setTimeout(() => resolver("estourou"), limiteMs);
  });
  try {
    const resultado = await Promise.race([identificar(deps, entrada), estourou]);
    if (resultado === "estourou") {
      console.error(`[pacientes] identificar passou de ${limiteMs} ms; o Pix segue sem paciente`);
      return null;
    }
    return resultado;
  } catch (erro) {
    console.error("[pacientes] identificar falhou:", motivoDoErro(erro));
    return null;
  } finally {
    clearTimeout(relogio);
  }
}

// Grava o pagamento com o paciente e, se a gravação com ele falhar (ex.: paciente apagado no meio), grava
// de novo sem ele: o paciente nunca impede a cobrança. null só quando a gravação sem paciente também falha.
export async function gravarComPaciente<T>(gravar: (pacienteId: string | null) => Promise<T | null>, pacienteId: string | null): Promise<T | null> {
  const gravado = await gravar(pacienteId);
  if (gravado !== null || !pacienteId) return gravado;
  console.error("[pacientes] pagamento com paciente_id não gravou; gravando sem paciente");
  return gravar(null);
}

// Dependências de verdade, com o cliente do servidor (service role). null sem cliente configurado.
// Só a mensagem do erro sobe: o detalhe do Postgres pode trazer a linha (nome e WhatsApp).
export function depsDoSupabase(supabase: SupabaseClient | null): DepsPaciente | null {
  if (!supabase) return null;
  return {
    async buscar(profissionalId, whatsapp) {
      const { data, error } = await supabase
        .from("pacientes")
        .select("id, status")
        .eq("profissional_id", profissionalId)
        .eq("whatsapp", whatsapp)
        .maybeSingle();
      if (error) throw new Error(`buscar: ${error.message}`);
      return (data as PacienteEncontrado | null) ?? null;
    },
    async criar({ profissionalId, nome, whatsapp }) {
      const { data, error } = await supabase
        .from("pacientes")
        .insert({
          profissional_id: profissionalId,
          nome,
          whatsapp,
          origem: "link_direto",
          status: "aguardando_pagamento",
          status_definido_por: "sistema",
        })
        .select("id")
        .single();
      if (error?.code === "23505") return "duplicado";
      if (error || !data) throw new Error(`criar: ${error?.message ?? "sem linha"}`);
      return { id: data.id as string };
    },
    async mudarStatus(pacienteId, novoStatus, quem) {
      // Só muda se ainda estiver em contato ou encaminhado: um pagamento confirmado no meio do caminho
      // não pode ser desfeito (0069).
      const { error } = await supabase.rpc("mudar_status_paciente_se", {
        p_paciente_id: pacienteId,
        p_status_esperados: [...STATUS_QUE_PASSAM_A_AGUARDAR],
        p_novo_status: novoStatus,
        p_quem: quem,
      });
      if (error) throw new Error(`mudar_status_paciente_se: ${error.message}`);
    },
  };
}
