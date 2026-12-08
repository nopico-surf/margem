import { naoAutorizado, usuarioDaRequisicao } from "@/lib/familia/auth-servidor";
import { buscarPerfil, buscarUltimoDiagnostico } from "@/lib/familia/dados";
import { calcularCautelaDiagnostico, calcularPessoaAutolesao, calcularSafetyMode, diagnosticoCompleto, sanitizarRespostas } from "@/lib/familia/diagnostico";
import { lerBlocosDoResultado } from "@/lib/familia/conteudo";
import { montarResultado } from "@/lib/familia/resultado";
import { buscarFlagsDoCheckin } from "@/lib/familia/checkin-servidor";

// Grava o diagnóstico e devolve o resultado montado com os blocos fixos (sem IA, briefing seção 6).
// O resultado não é gravado: é sempre remontado das respostas, pra pegar o texto mais novo dos blocos.

// `alertaAutolesao`: pessoa_autolesao_alerta (fila N15, T02), que põe o alerta de risco da pessoa no resultado.
async function resposta(respostas: ReturnType<typeof sanitizarRespostas>, safetyMode: boolean, alertaAutolesao: boolean) {
  const blocos = await lerBlocosDoResultado();
  return {
    apelido: respostas.apelido ?? "",
    problemas: respostas.problemas ?? [],
    reacoes: respostas.reacoes ?? [],
    relacao: respostas.relacao ?? null,
    resultado: montarResultado(respostas, blocos, safetyMode, alertaAutolesao),
  };
}

export async function POST(request: Request) {
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return naoAutorizado();
  const { user, supabase } = sessao;

  const perfilAtual = await buscarPerfil(supabase, user.id);
  if (!perfilAtual) return Response.json({ error: "sem_consentimento" }, { status: 403 });

  const corpo = (await request.json().catch(() => null)) as { respostas?: unknown } | null;
  const respostas = sanitizarRespostas(corpo?.respostas);
  if (!diagnosticoCompleto(respostas)) return Response.json({ error: "diagnostico_incompleto" }, { status: 400 });

  // Estados de segurança (fila N15, T01). A cautela do diagnóstico é regravada a cada diagnóstico. O alerta e o
  // histórico de risco da pessoa só ligam aqui: o alerta desliga só pelo check-in e o histórico não desliga.
  // O safety_mode também só liga aqui, nunca é regravado como false: ligado pelo diagnóstico ou pelo check-in
  // (fila N15, T03), refazer o diagnóstico não desliga. Desligar fica com um profissional ([PENDÊNCIA DO
  // FUNDADOR] da fila N15). O familia_diagnosticos guarda o valor calculado deste diagnóstico.
  const safetyMode = calcularSafetyMode(respostas);
  const safetyEfetivo = safetyMode || Boolean(perfilAtual.safety_mode);
  const autolesao = calcularPessoaAutolesao(respostas);
  const estados: Record<string, unknown> = { caution_diagnostico: calcularCautelaDiagnostico(respostas) };
  if (safetyMode) estados.safety_mode = true;
  if (autolesao.alerta) {
    estados.pessoa_autolesao_alerta = true;
    estados.pessoa_autolesao_alerta_em = new Date().toISOString();
  }
  if (autolesao.historico) estados.pessoa_autolesao_historico = true;
  const [diagnostico, perfil] = await Promise.all([
    supabase.from("familia_diagnosticos").insert({ user_id: user.id, respostas, safety_mode: safetyMode }),
    supabase.from("familia_perfis").update(estados).eq("user_id", user.id),
  ]);
  if (diagnostico.error || perfil.error) {
    console.error("[familia] gravar diagnóstico falhou:", diagnostico.error?.message ?? perfil.error?.message);
    return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
  }

  // A tela do resultado busca de novo pelo GET; aqui o alerta é o deste diagnóstico e o modo, o do perfil.
  return Response.json(await resposta(respostas, safetyEfetivo, autolesao.alerta));
}

export async function GET(request: Request) {
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return naoAutorizado();
  const { user, supabase } = sessao;

  const [diagnostico, perfil] = await Promise.all([buscarUltimoDiagnostico(supabase, user.id), buscarPerfil(supabase, user.id)]);
  if (!diagnostico || !perfil) return Response.json({ error: "sem_diagnostico" }, { status: 404 });
  // O modo vem do perfil: o check-in (Fase 3) pode recalcular sem novo diagnóstico.
  // Cautela (caution_mode do check-in ou caution_diagnostico, fila N15 T01): as telas leem daqui pra ligar os
  // blocos cautela=sim dos módulos. Risco da pessoa (fila N15, T02): o alerta entra no resultado e no painel,
  // e o histórico só no painel.
  const flags = await buscarFlagsDoCheckin(supabase, user.id);
  return Response.json({
    ...(await resposta(sanitizarRespostas(diagnostico.respostas), perfil.safety_mode, flags.pessoaAutolesaoAlerta)),
    cautela: flags.cautela,
    pessoaAutolesaoAlerta: flags.pessoaAutolesaoAlerta,
    pessoaAutolesaoHistorico: flags.pessoaAutolesaoHistorico,
  });
}
