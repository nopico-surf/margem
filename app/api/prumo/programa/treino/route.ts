import { SIMULADOR_LIMITE_POR_DIA, SIMULADOR_MAX_MENSAGENS } from "@/lib/familia/config";
import { historicoValido, responderComoPersonagem } from "@/lib/familia/simulador";
import { lerCenario, lerPrompt } from "@/lib/prumo/conteudo";
import { sanitizarRespostas } from "@/lib/prumo/diagnostico";
import { familiasDasRespostas } from "@/lib/prumo/familias";
import { conferirFerramentaDoModulo } from "@/lib/prumo/ferramentas-servidor";
import { metaDoPrograma } from "@/lib/prumo/painel";
import { temTermoDeRisco } from "@/lib/prumo/risco";
import { gerarFeedbackPrumo } from "@/lib/prumo/simulador";
import { cenarioDoTreino, MODULO_DO_TREINO, promptDoFeedbackPrumo, promptDoPersonagemPrumo } from "@/lib/prumo/treino";

// Treino de recusa do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T12), cópia de app/api/familia/simulador:
// - GET ?cenario=: se a pessoa aceitou o uso de IA (sem aceite, a tela mostra as frases prontas);
// - POST iniciar: confere o aceite de IA e o limite do dia, cria a linha em prumo_simulacoes;
// - POST mensagem: confere risco na mensagem de quem treina (camada nossa, antes da IA) e pede a fala do personagem;
// - POST terminar: pede o retorno, grava só ele e conclui o item do módulo 5 (menos o pedido).
// Sem o aceite de IA (prumo_perfis.consentimento_ia), nenhuma chamada ao Gemini sai. A conversa nunca é gravada
// nem logada; para a IA vão só as famílias e a meta. Não existe treino grátis no Prumo.

type Corpo = { acao?: unknown; cenario?: unknown; simulacaoId?: unknown; historico?: unknown };

const semCache = { headers: { "Cache-Control": "no-store" } };

function erro(codigo: string, status: number) {
  return Response.json({ error: codigo }, { status });
}

export async function GET(request: Request) {
  const conferido = await conferirFerramentaDoModulo(request, MODULO_DO_TREINO);
  if ("erro" in conferido) return conferido.erro;
  if (!cenarioDoTreino(new URL(request.url).searchParams.get("cenario"))) return erro("cenario_invalido", 404);
  return Response.json({ ia: conferido.perfil.consentimento_ia === true }, semCache);
}

export async function POST(request: Request) {
  const conferido = await conferirFerramentaDoModulo(request, MODULO_DO_TREINO);
  if ("erro" in conferido) return conferido.erro;
  const { user, supabase, perfil } = conferido;
  // Antes de qualquer outra coisa: sem o aceite de IA, nada segue.
  if (perfil.consentimento_ia !== true) return erro("sem_ia", 403);
  const corpo = ((await request.json().catch(() => null)) ?? {}) as Corpo;

  if (corpo.acao === "iniciar") {
    const treino = cenarioDoTreino(corpo.cenario);
    if (!treino) return erro("cenario_invalido", 404);
    const inicioDoDia = new Date();
    inicioDoDia.setHours(0, 0, 0, 0);
    const { count } = await supabase
      .from("prumo_simulacoes")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .gte("criado_em", inicioDoDia.toISOString());
    if ((count ?? 0) >= SIMULADOR_LIMITE_POR_DIA) return erro("limite_diario", 429);
    const { data, error } = await supabase.from("prumo_simulacoes").insert({ user_id: user.id, cenario: treino.id }).select("id").single();
    if (error || !data) {
      console.error("[prumo] iniciar treino falhou:", error?.message);
      return erro("falha_ao_salvar", 500);
    }
    return Response.json({ simulacaoId: data.id });
  }

  if (typeof corpo.simulacaoId !== "string" || !/^[0-9a-f-]{36}$/.test(corpo.simulacaoId)) return erro("simulacao_invalida", 404);
  const { data: simulacao } = await supabase
    .from("prumo_simulacoes")
    .select("id, cenario, concluido_em, parou_por_seguranca, turnos")
    .eq("id", corpo.simulacaoId)
    .eq("user_id", user.id)
    .maybeSingle();
  const treino = cenarioDoTreino(simulacao?.cenario);
  if (!simulacao || !treino) return erro("simulacao_invalida", 404);
  if (simulacao.concluido_em || simulacao.parou_por_seguranca) return erro("simulacao_encerrada", 409);

  const cenario = await lerCenario(treino.id);
  if (!cenario) return erro("cenario_invalido", 404);
  const respostas = perfil.respostas ? sanitizarRespostas(perfil.respostas) : null;
  const dados = { familias: familiasDasRespostas(respostas), meta: metaDoPrograma(perfil.meta, respostas) };
  const doPrompt = { id: treino.id, contexto: cenario.contexto, notaDoPersonagem: cenario.notaDoPersonagem, focoDoFeedback: cenario.focoDoFeedback };

  if (corpo.acao === "mensagem") {
    const historico = historicoValido(corpo.historico, true);
    if (!historico) return erro("historico_invalido", 400);
    // A contagem é a do banco: o histórico vem do navegador e poderia vir sempre com uma mensagem só.
    const noBanco = simulacao.turnos ?? 0;
    const turnos = Math.max(noBanco + 1, historico.filter((fala) => fala.autor === "familiar").length);
    if (turnos > SIMULADOR_MAX_MENSAGENS) return erro("limite_de_mensagens", 400);

    // Primeira camada de segurança, antes da IA: os termos do Prumo (P3-T12, item 2).
    if (temTermoDeRisco(historico[historico.length - 1].texto)) {
      await supabase.from("prumo_simulacoes").update({ parou_por_seguranca: true, turnos }).eq("id", simulacao.id);
      return Response.json({ tipo: "seguranca", mensagem: null });
    }

    // Reserva o turno antes da IA, para pedidos ao mesmo tempo não passarem juntos.
    const { data: reservado } = await supabase.from("prumo_simulacoes").update({ turnos }).eq("id", simulacao.id).eq("turnos", noBanco).select("id");
    if (!reservado?.length) return erro("simulacao_ocupada", 409);

    const resposta = await responderComoPersonagem(promptDoPersonagemPrumo(await lerPrompt("personagem"), doPrompt, dados), historico);
    if (!resposta.ok) {
      console.error("[prumo] treino falhou:", resposta.motivo, "detalhe" in resposta ? resposta.detalhe : "");
      // A fala não saiu: devolve o turno.
      await supabase.from("prumo_simulacoes").update({ turnos: noBanco }).eq("id", simulacao.id).eq("turnos", turnos);
      return Response.json({ error: "ia_indisponivel", motivo: resposta.motivo }, { status: 503 });
    }
    if (resposta.tipo === "seguranca") {
      await supabase.from("prumo_simulacoes").update({ parou_por_seguranca: true }).eq("id", simulacao.id);
      return Response.json({ tipo: "seguranca", mensagem: resposta.mensagem });
    }
    return Response.json({ tipo: "fala", texto: resposta.texto, turnos, ultima: turnos >= SIMULADOR_MAX_MENSAGENS });
  }

  if (corpo.acao === "terminar") {
    const historico = historicoValido(corpo.historico, false);
    if (!historico) return erro("historico_invalido", 400);
    const resultado = await gerarFeedbackPrumo(promptDoFeedbackPrumo(await lerPrompt("feedback"), doPrompt, dados), historico);
    if (!resultado.ok) {
      console.error("[prumo] retorno do treino falhou:", resultado.motivo, "detalhe" in resultado ? resultado.detalhe : "");
      return Response.json({ error: "ia_indisponivel", motivo: resultado.motivo }, { status: 503 });
    }
    const turnos = Math.max(simulacao.turnos ?? 0, historico.filter((fala) => fala.autor === "familiar").length);
    const { error } = await supabase
      .from("prumo_simulacoes")
      .update({ feedback: resultado.feedback, turnos, concluido_em: new Date().toISOString() })
      .eq("id", simulacao.id);
    if (error) console.error("[prumo] gravar retorno do treino falhou:", error.message);
    // O item do cenário conclui quando o retorno aparece (o pedido não: conclui pelo "Marcar como concluído").
    if (treino.conclui) {
      const marcado = await supabase
        .from("prumo_exercicios")
        .upsert({ user_id: user.id, modulo: MODULO_DO_TREINO, item: treino.item }, { onConflict: "user_id,modulo,item", ignoreDuplicates: true });
      if (marcado.error) console.error("[prumo] marcar item do treino falhou:", marcado.error.message);
    }
    return Response.json({ feedback: resultado.feedback });
  }

  return erro("acao_invalida", 400);
}
