import { normalizarWhatsapp } from "@/lib/pacientes/whatsapp";
import { getServerClient } from "@/lib/supabase";
import type { ContatoDoAgendamento } from "./agendamento";
import type { Especialidade } from "./valores";

// Gravação dos pagamentos de consulta (tabela pagamentos_consulta) e da subconta do profissional.
// Nome e CPF do paciente nunca chegam aqui: só o id do cliente no Asaas e o id do paciente (tabela pacientes).

export type StatusPagamento = "aguardando" | "pago" | "expirado" | "cancelado" | "estornado" | "falhou";
export type Repasse = "pendente" | "enviando" | "feito" | "falhou";

export type AtualizacaoPagamento = {
  status?: StatusPagamento;
  repasse?: Repasse | null;
  repasse_motivo?: string | null;
  asaas_cliente_id?: string;
  asaas_cobranca_id?: string;
  asaas_transferencia_id?: string;
  pago_em?: string;
};

export type ProfissionalQueRecebe = {
  id: string;
  nome: string;
  email: string | null;
  especialidade: Especialidade;
  walletId: string;
};

// O profissional do link, se ele já recebe pela Margem (subconta criada).
export async function buscarProfissionalQueRecebe(profissionalId: string): Promise<ProfissionalQueRecebe | null> {
  const supabase = getServerClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("profissionais_cadastrados")
    .select("id, nome, email, especialidade, asaas_wallet_id, recebe_pela_margem")
    .eq("id", profissionalId)
    .maybeSingle();
  if (error) console.error("[consulta] buscarProfissionalQueRecebe falhou:", error.message);
  if (!data || !data.recebe_pela_margem || !data.asaas_wallet_id) return null;
  return { id: data.id, nome: data.nome, email: data.email, especialidade: data.especialidade, walletId: data.asaas_wallet_id };
}

// Se esse paciente (cliente no Asaas) já pagou alguma consulta a esse profissional. null quando o banco falha.
export async function ehPrimeiraConsulta(profissionalId: string, clienteId: string): Promise<boolean | null> {
  const supabase = getServerClient();
  if (!supabase) return null;
  const { count, error } = await supabase
    .from("pagamentos_consulta")
    .select("id", { count: "exact", head: true })
    .eq("profissional_id", profissionalId)
    .eq("asaas_cliente_id", clienteId)
    .eq("status", "pago");
  if (error) {
    console.error("[consulta] ehPrimeiraConsulta falhou:", error.message);
    return null;
  }
  return (count ?? 0) === 0;
}

export async function criarPagamento(params: {
  profissionalId: string;
  valorCentavos: number;
  repasseCentavos: number;
  primeira: boolean;
  clienteId: string;
  // Paciente identificado pela página (lib/pacientes/identificar.ts). Sem ele, a linha nasce sem paciente.
  pacienteId?: string | null;
}): Promise<string | null> {
  const supabase = getServerClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("pagamentos_consulta")
    .insert({
      profissional_id: params.profissionalId,
      valor_centavos: params.valorCentavos,
      repasse_centavos: params.repasseCentavos,
      primeira_consulta: params.primeira,
      asaas_cliente_id: params.clienteId,
      ...(params.pacienteId ? { paciente_id: params.pacienteId } : {}),
    })
    .select("id")
    .single();
  if (error) console.error("[consulta] criarPagamento falhou:", error.message);
  return (data?.id as string | undefined) ?? null;
}

export async function atualizarPagamento(id: string, campos: AtualizacaoPagamento) {
  const supabase = getServerClient();
  if (!supabase) return false;
  const { error } = await supabase.from("pagamentos_consulta").update({ ...campos, atualizado_em: new Date().toISOString() }).eq("id", id);
  if (error) console.error("[consulta] atualizarPagamento falhou:", error.message);
  return !error;
}

// Muda só se o status ainda for o lido (dois avisos juntos não se atropelam). "nao_mudou" é outro aviso
// que chegou antes; "erro" é o banco que falhou, e o webhook precisa do Asaas reentregando.
export async function atualizarPagamentoSeStatus(
  id: string,
  statusAtual: StatusPagamento,
  campos: AtualizacaoPagamento,
): Promise<"mudou" | "nao_mudou" | "erro"> {
  const supabase = getServerClient();
  if (!supabase) return "erro";
  const { data, error } = await supabase
    .from("pagamentos_consulta")
    .update({ ...campos, atualizado_em: new Date().toISOString() })
    .eq("id", id)
    .eq("status", statusAtual)
    .select("id");
  if (error) {
    console.error("[consulta] atualizarPagamentoSeStatus falhou:", error.message);
    return "erro";
  }
  return (data?.length ?? 0) > 0 ? "mudou" : "nao_mudou";
}

// Pix ainda não pagos do mesmo paciente com o mesmo profissional: quem gera um novo invalida os antigos.
export async function buscarPendentesDoPaciente(profissionalId: string, clienteId: string): Promise<{ id: string; asaas_cobranca_id: string | null }[] | null> {
  const supabase = getServerClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("pagamentos_consulta")
    .select("id, asaas_cobranca_id")
    .eq("profissional_id", profissionalId)
    .eq("asaas_cliente_id", clienteId)
    .eq("status", "aguardando");
  if (error) {
    console.error("[consulta] buscarPendentesDoPaciente falhou:", error.message);
    return null;
  }
  return data ?? [];
}

export type PagamentoEncontrado = {
  id: string;
  status: StatusPagamento;
  repasse: Repasse | null;
  profissional_id: string;
  valor_centavos: number;
  repasse_centavos: number;
  asaas_cliente_id: string | null;
};

const COLUNAS_ENCONTRADO = "id, status, repasse, profissional_id, valor_centavos, repasse_centavos, asaas_cliente_id";

// null é "não é pagamento de consulta"; "erro" é o banco que falhou (o webhook não pode tratar como null,
// senão o aviso segue pros apoios e se perde).
export async function buscarPagamentoPor(campo: "id" | "asaas_cobranca_id", valor: string): Promise<PagamentoEncontrado | null | "erro"> {
  const supabase = getServerClient();
  if (!supabase) return "erro";
  const { data, error } = await supabase.from("pagamentos_consulta").select(COLUNAS_ENCONTRADO).eq(campo, valor).maybeSingle();
  if (error) {
    console.error("[consulta] buscarPagamentoPor falhou:", error.message);
    return "erro";
  }
  return (data as PagamentoEncontrado | null) ?? null;
}

export async function buscarStatusPagamento(id: string): Promise<{ status: StatusPagamento; pago: boolean } | null> {
  const supabase = getServerClient();
  if (!supabase) return null;
  const { data, error } = await supabase.from("pagamentos_consulta").select("status").eq("id", id).maybeSingle();
  if (error) console.error("[consulta] buscarStatusPagamento falhou:", error.message);
  if (!data) return null;
  return { status: data.status as StatusPagamento, pago: data.status === "pago" };
}

// WhatsApp do profissional de um pagamento confirmado (app/api/consulta/[id]/contato).
export async function buscarContatoDoPagamento(id: string, profissionalId: string): Promise<ContatoDoAgendamento | null> {
  const supabase = getServerClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("pagamentos_consulta")
    .select("valor_centavos, pago_em, profissionais_cadastrados (telefone)")
    .eq("id", id)
    .eq("profissional_id", profissionalId)
    .eq("status", "pago")
    .maybeSingle();
  if (error) console.error("[consulta] buscarContatoDoPagamento falhou:", error.message);
  if (!data) return null;
  const profissional = (Array.isArray(data.profissionais_cadastrados) ? data.profissionais_cadastrados[0] : data.profissionais_cadastrados) as
    | { telefone: string | null }
    | null;
  const telefone = normalizarWhatsapp(profissional?.telefone);
  if (!telefone) return null;
  return { telefone, valorCentavos: data.valor_centavos, pagoEm: data.pago_em };
}

// Mesmo registro de eventos dos apoios (eventos_asaas), apontando pro pagamento de consulta.
export async function registrarEventoConsulta(id: string, tipo: string, pagamentoId: string): Promise<"novo" | "repetido" | "erro"> {
  const supabase = getServerClient();
  if (!supabase) return "erro";
  const { error } = await supabase.from("eventos_asaas").insert({ id, tipo, pagamento_consulta_id: pagamentoId });
  if (!error) return "novo";
  if (error.code === "23505") return "repetido";
  console.error("[consulta] registrarEventoConsulta falhou:", error.message);
  return "erro";
}

// Trava do repasse (migração 0064): passa pra enviando só se ainda estiver pendente ou falhou.
export async function travarRepasse(id: string): Promise<boolean> {
  const supabase = getServerClient();
  if (!supabase) return false;
  const { data, error } = await supabase
    .from("pagamentos_consulta")
    .update({ repasse: "enviando", atualizado_em: new Date().toISOString() })
    .eq("id", id)
    .eq("status", "pago")
    .in("repasse", ["pendente", "falhou"])
    .select("id");
  if (error) console.error("[consulta] travarRepasse falhou:", error.message);
  return !error && (data?.length ?? 0) > 0;
}

export type DadosDoRepasse = {
  repasseCentavos: number;
  chaveCriptografada: string | null;
  chavePix: string | null;
  tipoChavePix: string | null;
  // Profissional que já tinha conta no Asaas: só a carteira, sem subconta. O split já entrega a parte dele.
  contaPropria: boolean;
};

export async function buscarDadosDoRepasse(pagamentoId: string): Promise<DadosDoRepasse | null> {
  const supabase = getServerClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("pagamentos_consulta")
    .select("repasse_centavos, profissionais_cadastrados (asaas_wallet_id, asaas_subconta_id, asaas_subconta_chave, chave_pix, chave_pix_tipo)")
    .eq("id", pagamentoId)
    .maybeSingle();
  if (error) console.error("[consulta] buscarDadosDoRepasse falhou:", error.message);
  if (!data) return null;
  const profissional = (Array.isArray(data.profissionais_cadastrados) ? data.profissionais_cadastrados[0] : data.profissionais_cadastrados) as
    | { asaas_wallet_id: string | null; asaas_subconta_id: string | null; asaas_subconta_chave: string | null; chave_pix: string | null; chave_pix_tipo: string | null }
    | null;
  return {
    repasseCentavos: data.repasse_centavos,
    chaveCriptografada: profissional?.asaas_subconta_chave ?? null,
    chavePix: profissional?.chave_pix ?? null,
    tipoChavePix: profissional?.chave_pix_tipo ?? null,
    contaPropria: Boolean(profissional?.asaas_wallet_id) && !profissional?.asaas_subconta_id,
  };
}

// Repasses pra tentar de novo (rotina diária): pendentes ou que falharam.
export async function buscarRepassesParaTentar(): Promise<string[]> {
  const supabase = getServerClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("pagamentos_consulta")
    .select("id")
    .eq("status", "pago")
    .in("repasse", ["pendente", "falhou"])
    .order("pago_em")
    .limit(50);
  if (error) console.error("[consulta] buscarRepassesParaTentar falhou:", error.message);
  return (data ?? []).map((linha) => linha.id as string);
}

// Repasses parados em enviando há mais de 1 hora: resposta incerta do Asaas ou servidor que caiu no meio.
export async function contarRepassesTravados(): Promise<number> {
  const supabase = getServerClient();
  if (!supabase) return 0;
  const { count, error } = await supabase
    .from("pagamentos_consulta")
    .select("id", { count: "exact", head: true })
    .eq("repasse", "enviando")
    .lt("atualizado_em", new Date(Date.now() - 60 * 60 * 1000).toISOString());
  if (error) console.error("[consulta] contarRepassesTravados falhou:", error.message);
  return count ?? 0;
}

// Subconta do profissional. A chave de API já chega criptografada.
export async function salvarSubconta(
  profissionalId: string,
  campos: { subcontaId: string; walletId: string; chaveCriptografada: string; chavePix: string; tipoChavePix: string },
) {
  const supabase = getServerClient();
  if (!supabase) return false;
  const { error } = await supabase
    .from("profissionais_cadastrados")
    .update({
      asaas_subconta_id: campos.subcontaId,
      asaas_wallet_id: campos.walletId,
      asaas_subconta_chave: campos.chaveCriptografada,
      chave_pix: campos.chavePix,
      chave_pix_tipo: campos.tipoChavePix,
      recebe_pela_margem: true,
    })
    .eq("id", profissionalId);
  if (error) console.error("[consulta] salvarSubconta falhou:", error.message);
  return !error;
}

export async function situacaoDaSubconta(profissionalId: string): Promise<{ temSubconta: boolean } | null> {
  const supabase = getServerClient();
  if (!supabase) return null;
  const { data, error } = await supabase.from("profissionais_cadastrados").select("asaas_subconta_id, asaas_wallet_id").eq("id", profissionalId).maybeSingle();
  if (error) console.error("[consulta] situacaoDaSubconta falhou:", error.message);
  if (!data) return null;
  // Carteira própria também conta: o cadastro pelo /receber criaria outra conta e trocaria a carteira.
  return { temSubconta: Boolean(data.asaas_subconta_id || data.asaas_wallet_id) };
}
