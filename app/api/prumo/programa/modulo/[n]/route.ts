import { naoAutorizado } from "@/lib/familia/auth-servidor";
import type { Problema } from "@/lib/familia/problema";
import { sanitizarFicha } from "@/lib/prumo/fichas";
import { usuarioDoPrograma } from "@/lib/prumo/visitante";
import { dataDoModulo } from "@/lib/familia/oferta";
import { acessoAoPrograma } from "@/lib/prumo/acesso";
import { lerModulo } from "@/lib/prumo/conteudo";
import { sanitizarRespostas } from "@/lib/prumo/diagnostico";
import { familiasDasRespostas } from "@/lib/prumo/familias";
import { textoDeAbstinencia } from "@/lib/prumo/resultado";
import { ID_VISITANTE } from "@/lib/prumo/entrada";
import { ACAO_MARCA_PRUMO } from "@/lib/prumo/modulo";
import { liberacaoDaSemana, metaDoPrograma, type PassosFeitos } from "@/lib/prumo/painel";

// Módulo do programa do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T05). É aqui que o acesso e a liberação
// semanal valem de verdade: a página só leva o título, e o texto sai daqui. Só tabela prumo_*.
// GET: o módulo e o que a tela precisa dele (famílias, meta, alertas, progresso, itens feitos).
// POST { acao: "iniciar" | "concluir" | "marcar", item? }: a primeira data é a que vale.
// Respostas: 401 sem sessão; 403 com o erro do acesso, "sem_perfil", "modulo_nao_chegou" (com chegaEm) ou
// "semana_anterior_pendente" (a semana anterior ainda não tem os 4 passos feitos; conta de teste não tem a trava);
// 404 para módulo que não existe ou ainda não publicado (conta de teste abre todos, publicados ou não).

type Contexto = { params: Promise<{ n: string }> };

const semCache = { headers: { "Cache-Control": "no-store" } };

async function conferir(request: Request, { params }: Contexto) {
  const { n } = await params;
  const modulo = await lerModulo(Number(n));
  if (!modulo) return { erro: Response.json({ error: "modulo_invalido" }, { status: 404 }) };

  const sessao = await usuarioDoPrograma(request);
  if (!sessao) return { erro: naoAutorizado() };
  const { user, supabase } = sessao;
  const acesso = await acessoAoPrograma(supabase, user);
  if (!acesso.ok) return { erro: Response.json({ error: acesso.erro }, { status: 403 }) };

  const [perfil, progresso, passosDaConta] = await Promise.all([
    supabase
      .from("prumo_perfis")
      .select("consentimento_dados_em, respostas, meta, autolesao_alerta, abstinencia_alerta, passou_mal_alerta")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase.from("prumo_progresso").select("modulo, iniciado_em, concluido_em").eq("user_id", user.id),
    supabase.from("prumo_passos").select("modulo, passo").eq("user_id", user.id),
  ]);
  if (perfil.error || progresso.error || passosDaConta.error) {
    console.error("[prumo] módulo: ler perfil, progresso ou passos falhou:", perfil.error?.message ?? progresso.error?.message ?? passosDaConta.error?.message);
    return { erro: Response.json({ error: "falha_ao_ler" }, { status: 500 }) };
  }
  if (!perfil.data?.consentimento_dados_em) return { erro: Response.json({ error: "sem_perfil" }, { status: 403 }) };

  const concluidos: Record<number, string | null> = {};
  for (const linha of progresso.data ?? []) concluidos[Number(linha.modulo)] = (linha.concluido_em as string | null) ?? null;

  const inicio = (progresso.data?.find((linha) => Number(linha.modulo) === 1)?.iniciado_em as string | undefined) ?? null;

  const passos: PassosFeitos = {};
  for (const linha of passosDaConta.data ?? []) (passos[Number(linha.modulo)] ??= []).push(Number(linha.passo));

  // Mesma regra de liberação do painel (liberacaoDaSemana); a conta de teste abre todos.
  const { motivo } = liberacaoDaSemana(modulo.numero, modulo.publicado, concluidos, passos, inicio, acesso.testador);
  if (motivo === "nao_publicada") return { erro: Response.json({ error: "modulo_invalido" }, { status: 404 }) };
  if (motivo === "data") {
    const chegaEm = dataDoModulo(modulo.numero, inicio)?.toISOString() ?? null;
    return { erro: Response.json({ error: "modulo_nao_chegou", chegaEm }, { status: 403 }) };
  }
  if (motivo === "sequencia") return { erro: Response.json({ error: "semana_anterior_pendente" }, { status: 403 }) };
  return { modulo, user, supabase, perfil: perfil.data, concluidos, inicio, passos: passos[modulo.numero] ?? [] };
}

export async function GET(request: Request, contexto: Contexto) {
  const conferido = await conferir(request, contexto);
  if ("erro" in conferido) return conferido.erro;
  const { modulo, user, supabase, perfil, concluidos, inicio, passos } = conferido;
  const respostas = perfil.respostas ? sanitizarRespostas(perfil.respostas) : null;

  const temResumo = modulo.blocos.some((bloco) => bloco.tipo === "resumo");
  const [exercicios, combinado, problema, fichas] = await Promise.all([
    supabase.from("prumo_exercicios").select("item, feito_em").eq("user_id", user.id).eq("modulo", modulo.numero).order("feito_em"),
    // O resumo do módulo 8 mostra o combinado atual.
    temResumo
      ? supabase.from("prumo_combinado").select("semana_inicio, dias, dias_feitos").eq("user_id", user.id).order("semana_inicio", { ascending: false }).limit(1).maybeSingle()
      : null,
    // E o que a pessoa escreveu que, fora daqui, só aparece em Ferramentas: o problema resolvido e as duas fichas.
    temResumo
      ? supabase.from("prumo_problemas").select("problema, escolhida, plano_b, quando").eq("user_id", user.id).not("problema", "is", null).order("criado_em", { ascending: false }).limit(1).maybeSingle()
      : null,
    temResumo ? supabase.from("prumo_fichas").select("ficha, dados").eq("user_id", user.id).in("ficha", ["pedido", "continuidade"]) : null,
  ]);
  if (exercicios.error) console.error("[prumo] módulo: ler exercícios falhou:", exercicios.error.message);
  if (combinado?.error) console.error("[prumo] módulo: ler combinado falhou:", combinado.error.message);

  if (problema?.error) console.error("[prumo] módulo: ler problema falhou:", problema.error.message);
  if (fichas?.error) console.error("[prumo] módulo: ler fichas falhou:", fichas.error.message);
  const ficha = (id: "pedido" | "continuidade") => sanitizarFicha(id, fichas?.data?.find((linha) => linha.ficha === id)?.dados);

  const alertas = [
    perfil.autolesao_alerta === true && "autolesao",
    perfil.abstinencia_alerta === true && "abstinencia",
    perfil.passou_mal_alerta === true && "passou_mal",
  ].filter(Boolean);

  return Response.json(
    {
      // A troca é no texto de todos os blocos de uma vez: a frase aparece em mais de um módulo.
      modulo: JSON.parse(textoDeAbstinencia(JSON.stringify(modulo), familiasDasRespostas(respostas))) as typeof modulo,
      familias: familiasDasRespostas(respostas),
      meta: metaDoPrograma(perfil.meta, respostas),
      alertas,
      // Semana 1 sem saber o que a pessoa usa: a tela pergunta antes do exercício. Visitante não.
      perguntarSeguranca: modulo.numero === 1 && user.id !== ID_VISITANTE && !respostas?.substancias?.length,
      concluidos,
      inicioSemana1: inicio,
      // Passos feitos desta semana: com os 4, a aba de semana concluída abre ao concluir.
      passos,
      feitos: Object.fromEntries((exercicios.data ?? []).map((linha) => [linha.item, linha.feito_em])),
      combinado: combinado?.data
        ? { semanaInicio: String(combinado.data.semana_inicio), dias: combinado.data.dias ?? [], diasFeitos: combinado.data.dias_feitos ?? [] }
        : null,
      problema: (problema?.data as Problema | null | undefined) ?? null,
      pedido: ficha("pedido"),
      continuidade: ficha("continuidade"),
    },
    semCache,
  );
}

export async function POST(request: Request, contexto: Contexto) {
  const conferido = await conferir(request, contexto);
  if ("erro" in conferido) return conferido.erro;
  const { modulo, user, supabase } = conferido;
  const corpo = (await request.json().catch(() => null)) as { acao?: unknown; item?: unknown } | null;
  const linha = { user_id: user.id, modulo: modulo.numero };

  const falhou = (mensagem: string) => {
    console.error("[prumo] módulo: gravar falhou:", mensagem);
    return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
  };

  if (corpo?.acao === "marcar") {
    // Só item deste módulo que se marca com um clique.
    const vale = modulo.blocos.some(
      (bloco) => bloco.tipo === "exercicio" && bloco.id === corpo.item && bloco.acoes.some((acao) => ACAO_MARCA_PRUMO.includes(acao)),
    );
    if (!vale) return Response.json({ error: "item_invalido" }, { status: 400 });
    const { error } = await supabase
      .from("prumo_exercicios")
      .upsert({ ...linha, item: corpo.item as string }, { onConflict: "user_id,modulo,item", ignoreDuplicates: true });
    // Quem já falou com um profissional na semana 1 não precisa marcar o contato de novo na semana 8.
    if (!error && modulo.numero === 1 && (corpo.item as string).startsWith("profissional")) {
      const contato = await supabase
        .from("prumo_exercicios")
        .upsert({ user_id: user.id, modulo: 8, item: "ajuda" }, { onConflict: "user_id,modulo,item", ignoreDuplicates: true });
      if (contato.error) console.error("[prumo] módulo: marcar o contato da semana 8 falhou:", contato.error.message);
    }
    return error ? falhou(error.message) : Response.json({ ok: true });
  }

  if (corpo?.acao !== "iniciar" && corpo?.acao !== "concluir") return Response.json({ error: "acao_invalida" }, { status: 400 });
  const { error } = await supabase.from("prumo_progresso").upsert(linha, { onConflict: "user_id,modulo", ignoreDuplicates: true });
  if (error) return falhou(error.message);
  if (corpo.acao === "concluir") {
    const { error: erroConcluir } = await supabase
      .from("prumo_progresso")
      .update({ concluido_em: new Date().toISOString() })
      .eq("user_id", user.id)
      .eq("modulo", modulo.numero)
      .is("concluido_em", null);
    if (erroConcluir) return falhou(erroConcluir.message);
  }
  return Response.json({ ok: true });
}
