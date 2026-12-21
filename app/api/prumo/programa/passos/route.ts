import { naoAutorizado, usuarioDaRequisicao } from "@/lib/familia/auth-servidor";
import { dataDoModulo, moduloChegou } from "@/lib/familia/oferta";
import { acessoAoPrograma } from "@/lib/prumo/acesso";
import { lerModulo } from "@/lib/prumo/conteudo";
import { PASSOS_DA_SEMANA, TOTAL_MODULOS_PRUMO } from "@/lib/prumo/painel";

// Passos de cada semana do programa do Prumo (redesenho do painel, etapa 1). Só tabela prumo_passos.
// POST { modulo, passo, feito }: marca (feito true) ou desmarca (feito false) um dos 4 passos da semana.
// A regra de liberação é a do módulo: sem ser conta de teste, o módulo precisa estar publicado e ter chegado.
// Respostas: 401 sem sessão; 403 com o erro do acesso, "sem_perfil" ou "modulo_nao_chegou"; 400 corpo inválido.

const semCache = { headers: { "Cache-Control": "no-store" } };

export async function POST(request: Request) {
  const corpo = (await request.json().catch(() => null)) as { modulo?: unknown; passo?: unknown; feito?: unknown } | null;
  const modulo = Number(corpo?.modulo);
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

  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return naoAutorizado();
  const { user, supabase } = sessao;
  const acesso = await acessoAoPrograma(supabase, user);
  if (!acesso.ok) return Response.json({ error: acesso.erro }, { status: 403, ...semCache });

  const [perfil, progresso] = await Promise.all([
    supabase.from("prumo_perfis").select("consentimento_dados_em").eq("user_id", user.id).maybeSingle(),
    supabase.from("prumo_progresso").select("modulo, concluido_em").eq("user_id", user.id),
  ]);
  if (perfil.error || progresso.error) {
    console.error("[prumo] passos: ler perfil ou progresso falhou:", perfil.error?.message ?? progresso.error?.message);
    return Response.json({ error: "falha_ao_ler" }, { status: 500, ...semCache });
  }
  if (!perfil.data?.consentimento_dados_em) return Response.json({ error: "sem_perfil" }, { status: 403, ...semCache });

  if (!acesso.testador) {
    const conteudo = await lerModulo(modulo);
    if (!conteudo?.publicado) return Response.json({ error: "modulo_invalido" }, { status: 404, ...semCache });
    const primeiro = (progresso.data ?? []).find((linha) => Number(linha.modulo) === 1)?.concluido_em as string | null | undefined;
    if (!moduloChegou(modulo, primeiro ?? null)) {
      const chegaEm = dataDoModulo(modulo, primeiro ?? null)?.toISOString() ?? null;
      return Response.json({ error: "modulo_nao_chegou", chegaEm }, { status: 403, ...semCache });
    }
  }

  // A primeira data de conclusão é a que vale: marcar de novo não troca a data.
  const resultado = corpo.feito
    ? await supabase.from("prumo_passos").upsert({ user_id: user.id, modulo, passo }, { onConflict: "user_id,modulo,passo", ignoreDuplicates: true })
    : await supabase.from("prumo_passos").delete().eq("user_id", user.id).eq("modulo", modulo).eq("passo", passo);
  if (resultado.error) {
    console.error("[prumo] passos: gravar falhou:", resultado.error.message);
    return Response.json({ error: "falha_ao_gravar" }, { status: 500, ...semCache });
  }
  return Response.json({ ok: true }, semCache);
}
