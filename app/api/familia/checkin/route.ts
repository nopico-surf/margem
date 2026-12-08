import { naoAutorizado, usuarioDaRequisicao } from "@/lib/familia/auth-servidor";
import { checkinPendente, mudancasDoCheckin, sanitizarCasa, sanitizarPhq, sanitizarRespostasCheckin, segurancaValida, sinalDeCautela, type RespostasCheckin } from "@/lib/familia/checkin";
import { buscarFlagsDoCheckin } from "@/lib/familia/checkin-servidor";

// Check-in semanal (briefing M8b; fila N13, T12; perguntas sobre a casa, fila N15, T03).
// GET devolve { pendente, cautela, selfHarmAlert }: se há check-in a fazer (7 dias depois do último, ou do
// início do programa), a cautela somada e o alerta do familiar.
// POST { respostas, phq, seguranca } grava o check-in e atualiza os modos (regra em mudancasDoCheckin,
// lib/familia/checkin.ts). As 4 perguntas da casa (casa_*) vêm em `respostas` e são obrigatórias.
//  - self_harm_alert (do familiar) liga com qualquer "Sim" na pergunta de segurança e desliga num check-in
//    seguinte com "Não"; "Sim, e voltaram várias vezes" liga também self_harm_history, que não desliga sozinho;
//  - safety_mode liga com agressão física "Sim" ou medo "Sim" e não desliga pelo check-in;
//  - pessoa_autolesao_alerta (da pessoa) liga com "Sim" na última pergunta da casa, junto com
//    pessoa_autolesao_alerta_em e pessoa_autolesao_historico; "Não" desliga o alerta e mantém o histórico.
// Duas fontes de cautela (fila N15): caution_mode, deste check-in, e caution_diagnostico, do diagnóstico. As
// telas leem a soma das duas. caution_mode liga com "Sim, e ficou tenso" na pergunta de adiar, medo "Às vezes"
// ou ameaças "Sim", e desliga depois de 2 check-ins seguidos sem nenhum desses sinais. caution_diagnostico não
// muda aqui: só quando o diagnóstico é refeito.
// Nada daqui vai pra IA nem pro Mixpanel. Sem e-mail e sem notificação: o card no painel é o lembrete.

export async function GET(request: Request) {
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return naoAutorizado();
  const { user, supabase } = sessao;

  const [perfil, ultimo, progresso, flags] = await Promise.all([
    supabase.from("familia_perfis").select("acesso_liberado_em").eq("user_id", user.id).maybeSingle(),
    supabase.from("familia_checkins").select("criado_em").eq("user_id", user.id).order("criado_em", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("familia_progresso").select("iniciado_em").eq("user_id", user.id).order("iniciado_em", { ascending: true }).limit(1).maybeSingle(),
    buscarFlagsDoCheckin(supabase, user.id),
  ]);
  // Sem a tabela (migração ainda não aplicada), ninguém tem check-in pendente.
  const inicio = (perfil.data?.acesso_liberado_em as string | null) ?? (progresso.data?.iniciado_em as string | null) ?? null;
  const pendente = !ultimo.error && checkinPendente(inicio, (ultimo.data?.criado_em as string | null) ?? null);
  return Response.json({ pendente, cautela: flags.cautela, selfHarmAlert: flags.selfHarmAlert });
}

export async function POST(request: Request) {
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return naoAutorizado();
  const { user, supabase } = sessao;

  const corpo = (await request.json().catch(() => null)) as { respostas?: unknown; phq?: unknown; seguranca?: unknown } | null;
  if (!segurancaValida(corpo?.seguranca)) return Response.json({ error: "seguranca_invalida" }, { status: 400 });
  // As 4 perguntas da casa são obrigatórias (fila N15, T03) e ficam junto das outras respostas, sem coluna nova.
  const casa = sanitizarCasa(corpo.respostas);
  if (!casa) return Response.json({ error: "casa_invalida" }, { status: 400 });
  const respostas: RespostasCheckin = { ...sanitizarRespostasCheckin(corpo.respostas), ...casa };
  // O PHQ-4 só é guardado quando vem completo.
  const phq = sanitizarPhq(corpo.phq);
  const seguranca = corpo.seguranca;

  const { data: anterior } = await supabase.from("familia_checkins").select("respostas").eq("user_id", user.id).order("criado_em", { ascending: false }).limit(1).maybeSingle();
  const { error } = await supabase.from("familia_checkins").insert({ user_id: user.id, respostas, phq, seguranca });
  if (error) {
    console.error("[familia] gravar check-in falhou:", error.message);
    return Response.json({ error: "nao_gravou" }, { status: 500 });
  }

  // O passo 8 do problema (avaliar depois) volta aqui, como pergunta do check-in.
  if (respostas.problema) await supabase.from("familia_problemas").update({ avaliacao: respostas.problema.avaliacao }).eq("id", respostas.problema.id).eq("user_id", user.id);

  const flags = await buscarFlagsDoCheckin(supabase, user.id);
  const mudancas = mudancasDoCheckin(respostas, seguranca, (anterior?.respostas as RespostasCheckin | undefined) ?? null, flags);

  if (Object.keys(mudancas).length > 0) {
    const { error: erroFlags } = await supabase.from("familia_perfis").update(mudancas).eq("user_id", user.id);
    if (erroFlags) console.error("[familia] atualizar modos do check-in falhou:", erroFlags.message);
  }

  return Response.json({
    ok: true,
    cautela: sinalDeCautela(respostas) || flags.cautelaDiagnostico || (mudancas.caution_mode === false ? false : flags.cautelaCheckin),
    selfHarmAlert: seguranca !== "nao" ? true : false,
  });
}
