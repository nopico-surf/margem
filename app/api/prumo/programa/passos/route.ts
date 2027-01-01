import { naoAutorizado } from "@/lib/familia/auth-servidor";
import { usuarioDoPrograma } from "@/lib/prumo/visitante";
import { acessoAoPrograma } from "@/lib/prumo/acesso";
import { conferirSemanaDoPasso, situacaoDasSemanas } from "@/lib/prumo/ferramentas-servidor";
import { PASSOS_DA_SEMANA, passoLiberado, passosFeitosDaSemana, semanaCompleta, TOTAL_MODULOS_PRUMO } from "@/lib/prumo/painel";

// Passos de cada semana do programa do Prumo (redesenho do painel, etapa 1). Só tabela prumo_passos.
// POST { modulo, passo, feito }: marca (feito true) ou desmarca (feito false) um dos 4 passos da semana. Marcando
// com modulo null (diário e check-in abertos fora da semana), vale a semana atual.
// A regra de liberação é a da semana (liberacaoDaSemana, lib/prumo/painel.ts): sem ser conta de teste, o módulo precisa
// estar publicado e ter chegado, a semana anterior com os 4 passos feitos e, para marcar o passo P, o P-1 feito.
// Respostas: 401 sem sessão; 403 com o erro do acesso, "sem_perfil", "modulo_nao_chegou", "semana_anterior_pendente"
// ou "passo_anterior_pendente"; 404 "modulo_invalido"; 400 corpo inválido.
// 200 { ok, semana, completa, nova }: `completa` diz se a semana ficou com os 4 passos feitos; `nova`, se o passo foi marcado
// agora (e não já estava).

const semCache = { headers: { "Cache-Control": "no-store" } };

export async function POST(request: Request) {
  const corpo = (await request.json().catch(() => null)) as { modulo?: unknown; passo?: unknown; feito?: unknown } | null;
  const semanaAtual = corpo?.modulo === null && corpo.feito === true;
  let modulo = semanaAtual ? 1 : Number(corpo?.modulo);
  const passo = Number(corpo?.passo);
  if (
    !Number.isInteger(modulo) ||
    modulo < 1 ||
    modulo > TOTAL_MODULOS_PRUMO ||
    !Number.isInteger(passo) ||
    passo < 1 ||
    passo > PASSOS_DA_SEMANA.length ||
    typeof corpo?.feito !== "boolean"
  ) {
    return Response.json({ error: "corpo_invalido" }, { status: 400, ...semCache });
  }

  const sessao = await usuarioDoPrograma(request);
  if (!sessao) return naoAutorizado();
  const { user, supabase } = sessao;
  const acesso = await acessoAoPrograma(supabase, user);
  if (!acesso.ok) return Response.json({ error: acesso.erro }, { status: 403, ...semCache });

  const perfil = await supabase.from("prumo_perfis").select("consentimento_dados_em").eq("user_id", user.id).maybeSingle();
  if (perfil.error) {
    console.error("[prumo] passos: ler perfil falhou:", perfil.error.message);
    return Response.json({ error: "falha_ao_ler" }, { status: 500, ...semCache });
  }
  if (!perfil.data?.consentimento_dados_em) return Response.json({ error: "sem_perfil" }, { status: 403, ...semCache });

  if (semanaAtual) {
    const antes = await situacaoDasSemanas(supabase, user.id);
    if (!antes) return Response.json({ error: "falha_ao_ler" }, { status: 500, ...semCache });
    while (modulo < TOTAL_MODULOS_PRUMO && semanaCompleta(passosFeitosDaSemana(modulo, antes.concluidos, antes.passos))) modulo += 1;
    // Conta de teste passa por qualquer trava, mas aqui a ordem dos passos vale para todos.
    if (!passoLiberado(passosFeitosDaSemana(modulo, antes.concluidos, antes.passos), passo, antes.iniciados[modulo] ?? null)) {
      return Response.json({ error: "passo_anterior_pendente" }, { status: 403, ...semCache });
    }
  }

  // Desmarcar não exige o passo anterior; marcar exige.
  const recusa = await conferirSemanaDoPasso(supabase, user.id, acesso.testador, modulo, corpo.feito ? passo : undefined);
  if (recusa) return recusa;

  // O primeiro passo feito começa a semana (o registro do dia pode vir antes da leitura): é dela que contam os 7 dias.
  if (corpo.feito) {
    const { error } = await supabase.from("prumo_progresso").upsert({ user_id: user.id, modulo }, { onConflict: "user_id,modulo", ignoreDuplicates: true });
    if (error) console.error("[prumo] passos: começar a semana falhou:", error.message);
  }

  // A primeira data de conclusão é a que vale: marcar de novo não troca a data.
  const resultado = corpo.feito
    ? await supabase.from("prumo_passos").upsert({ user_id: user.id, modulo, passo }, { onConflict: "user_id,modulo,passo", ignoreDuplicates: true }).select("passo")
    : await supabase.from("prumo_passos").delete().eq("user_id", user.id).eq("modulo", modulo).eq("passo", passo);
  if (resultado.error) {
    console.error("[prumo] passos: gravar falhou:", resultado.error.message);
    return Response.json({ error: "falha_ao_gravar" }, { status: 500, ...semCache });
  }
  const situacao = await situacaoDasSemanas(supabase, user.id);
  const completa = !!situacao && semanaCompleta(passosFeitosDaSemana(modulo, situacao.concluidos, situacao.passos));
  // Com ignoreDuplicates, o banco só devolve a linha que entrou agora.
  const nova = corpo.feito && !!resultado.data?.length;
  return Response.json({ ok: true, semana: modulo, completa, nova }, semCache);
}
