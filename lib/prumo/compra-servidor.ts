import type { SupabaseClient } from "@supabase/supabase-js";
import { cancelarCobranca } from "@/lib/asaas";
import { atualizarApoioSeStatus, type StatusApoio } from "@/lib/apoio/registro";
import { getServerClient } from "@/lib/supabase";
import { avisarAcessoLiberado } from "@/lib/prumo/avisos";
import type { PlanoFamilia } from "@/lib/familia/oferta";

// Só servidor. Compra do Prumo (fila docs/prumo/P2-P4-fila.md, P4-T02): um apoio com público "prumo" (migração
// 0077), mesma tabela e mesmo webhook do Fôlego. Cópia de lib/familia/compra-servidor.ts (o Prumo não refatora o
// Fôlego), com o acesso numa linha de prumo_acessos (0076) em vez de uma coluna do perfil: a compra acontece antes
// do aceite, quando ainda não existe prumo_perfis. Só tabela prumo_* e apoios: nada aqui lê ou grava familia_*.

// Pix da mesma conta que ainda não foram pagos são cancelados antes de gerar um novo, pra não ficarem dois QR
// pagáveis. Erro 4xx do Asaas é cobrança que já não existe ou já venceu; falha de rede ou do Asaas impede o Pix novo.
export async function cancelarPixPendentesDoPrumo(userId: string) {
  const supabase = getServerClient();
  if (!supabase) return false;
  const { data, error } = await supabase
    .from("apoios")
    .select("id, asaas_cobranca_id")
    .eq("prumo_user_id", userId)
    .eq("status", "aguardando");
  if (error) {
    console.error("[prumo] buscar Pix pendentes falhou:", error.message);
    return false;
  }
  for (const pendente of data ?? []) {
    if (pendente.asaas_cobranca_id) {
      const cancelamento = await cancelarCobranca(pendente.asaas_cobranca_id as string);
      if (!cancelamento.ok && !(cancelamento.status && cancelamento.status < 500)) return false;
    }
    await atualizarApoioSeStatus(pendente.id as string, "aguardando", { status: "cancelado" });
  }
  return true;
}

// A conta já tem acesso ao programa (compra ou gratuidade)? null: não deu pra conferir.
export async function temAcessoAoPrumo(userId: string): Promise<boolean | null> {
  const supabase = getServerClient();
  if (!supabase) return null;
  const { data, error } = await supabase.from("prumo_acessos").select("user_id").eq("user_id", userId).maybeSingle();
  if (error) {
    console.error("[prumo] conferir acesso falhou:", error.message);
    return null;
  }
  return Boolean(data);
}

// O aviso de acesso liberado (P3-T15) mora em lib/prumo/avisos.ts: só e-mail, para o e-mail da conta. É chamado só
// quando a linha de prumo_acessos acabou de nascer, então um webhook repetido não avisa de novo.

// Quem paga não precisa ter entrado (30/12/2026): a compra vai para a conta do e-mail informado. O generateLink
// devolve a conta e cria uma, ainda sem confirmação, quando não existe. Ele não manda e-mail nenhum.
export async function contaDoEmail(email: string): Promise<string | null> {
  const supabase = getServerClient();
  if (!supabase) return null;
  const { data, error } = await supabase.auth.admin.generateLink({ type: "magiclink", email });
  if (error) console.error("[prumo] conta do e-mail falhou:", error.code ?? error.status);
  return data?.user?.id ?? null;
}

const RETORNO_DO_LINK = "https://www.somosmargem.com.br/prumo/conta/retorno";

// O link para entrar sai depois do Pix confirmado, daqui do servidor: vale mesmo se a pessoa fechou a tela do QR
// para pagar no app do banco. Se falhar, ela ainda entra por /prumo/conta com o mesmo e-mail.
export async function enviarLinkDeEntrada(userId: string) {
  const supabase = getServerClient();
  if (!supabase) return;
  const conta = await supabase.auth.admin.getUserById(userId);
  const email = conta.data?.user?.email;
  if (!email) return;
  const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: RETORNO_DO_LINK, shouldCreateUser: false } });
  if (error) console.error("[prumo] link de entrada depois do Pix falhou:", error.code ?? error.status);
}

// Pix pago: libera as 8 semanas. A primeira liberação vale (um segundo pagamento não muda a data, que conta o
// prazo pra pedir o dinheiro de volta), e quem já tinha acesso pela gratuidade continua como estava.
export async function liberarAcessoDoPrumo(userId: string, apoioId: string) {
  const supabase = getServerClient();
  if (!supabase) return false;
  const { data, error } = await supabase
    .from("prumo_acessos")
    .upsert({ user_id: userId, liberado_em: new Date().toISOString(), origem: "compra", apoio_id: apoioId }, { onConflict: "user_id", ignoreDuplicates: true })
    .select("user_id");
  if (error) console.error("[prumo] liberar acesso falhou:", error.message);
  // Só avisa quando a linha nasceu agora: com a linha já existente, o upsert não devolve nada.
  if (!error && (data ?? []).length > 0) await avisarAcessoLiberado(userId);
  if (!error && (data ?? []).length > 0) await enviarLinkDeEntrada(userId);
  return !error;
}

// Estorno (a devolução pedida no prazo, feita à mão no painel do Asaas): o acesso sai na hora.
export async function retirarAcessoDoPrumo(userId: string) {
  const supabase = getServerClient();
  if (!supabase) return false;
  const { error } = await supabase.from("prumo_acessos").delete().eq("user_id", userId);
  if (error) console.error("[prumo] retirar acesso falhou:", error.message);
  return !error;
}

// Chamada pelo webhook (app/api/apoio/webhook) com a mesma regra do Fôlego: Pix pago libera, estorno retira.
export async function sincronizarPrumo(userId: string, apoioId: string, novoStatus: StatusApoio | undefined) {
  if (novoStatus === "pago") return liberarAcessoDoPrumo(userId, apoioId);
  if (novoStatus === "estornado") return retirarAcessoDoPrumo(userId);
  return true;
}

export type CompraDoPrumo = { plano: PlanoFamilia; pagoEm: string };

// A compra paga mais recente da conta. Quem tem acesso sem compra recebeu acesso gratuito.
export async function buscarCompraDoPrumo(userId: string): Promise<CompraDoPrumo | null> {
  const supabase = getServerClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("apoios")
    .select("prumo_plano, ultimo_pagamento_em")
    .eq("prumo_user_id", userId)
    .eq("status", "pago")
    .order("ultimo_pagamento_em", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) console.error("[prumo] buscar compra falhou:", error.message);
  if (!data?.prumo_plano || !data.ultimo_pagamento_em) return null;
  return { plano: data.prumo_plano as PlanoFamilia, pagoEm: data.ultimo_pagamento_em as string };
}

// P4-T03: a compra paga do tipo acompanhamento, que dá direito à primeira sessão com psicólogo parceiro.
export type ApoioDaSessao = { id: string; valor_sessao: number };

export async function apoioDaSessaoDoPrumo(supabase: SupabaseClient, userId: string): Promise<ApoioDaSessao | null> {
  const { data, error } = await supabase
    .from("apoios")
    .select("id, valor_sessao")
    .eq("prumo_user_id", userId)
    .eq("prumo_plano", "acompanhamento")
    .eq("status", "pago")
    .order("ultimo_pagamento_em", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) console.error("[prumo] buscar apoio da sessão falhou:", error.message);
  if (!data || data.valor_sessao == null) return null;
  return { id: data.id as string, valor_sessao: Number(data.valor_sessao) };
}

// Tem direito à sessão e ainda não escolheu o psicólogo: o cartão do painel.
export async function sessaoPendenteDoPrumo(supabase: SupabaseClient, userId: string) {
  const apoio = await apoioDaSessaoDoPrumo(supabase, userId);
  if (!apoio) return false;
  const { data, error } = await supabase.from("prumo_primeira_sessao").select("id").eq("apoio_id", apoio.id).maybeSingle();
  if (error) {
    console.error("[prumo] buscar escolha da sessão falhou:", error.message);
    return false;
  }
  return !data;
}
