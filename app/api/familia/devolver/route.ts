import { barrarSemAcessoAFerramentas } from "@/lib/familia/acesso-ferramentas";
import { naoAutorizado, usuarioDaRequisicao } from "@/lib/familia/auth-servidor";
import { ITEM_DEVOLVER_M6, sanitizarDevolver } from "@/lib/familia/devolver";

// Devolver o que é da pessoa (briefing M6, C7). GET devolve a escolha mais recente (ou null).
// POST grava uma escolha nova ("Escolher outra" também cria uma) e conclui o item do exercício ao salvar o aviso.
// O texto escrito nunca vai pra IA nem pro Mixpanel.
export async function GET(request: Request) {
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return naoAutorizado();
  const barrado = await barrarSemAcessoAFerramentas(sessao.supabase, sessao.user);
  if (barrado) return barrado;
  const { data, error } = await sessao.supabase
    .from("familia_devolver")
    .select("id, item, item_outro, frase, criado_em")
    .eq("user_id", sessao.user.id)
    .order("criado_em", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) console.error("[familia] ler devolver falhou:", error.message);
  return Response.json({ devolver: data ?? null });
}

export async function POST(request: Request) {
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return naoAutorizado();
  const barrado = await barrarSemAcessoAFerramentas(sessao.supabase, sessao.user);
  if (barrado) return barrado;
  const corpo = (await request.json().catch(() => null)) as { dados?: unknown; id?: unknown } | null;
  const dados = sanitizarDevolver(corpo?.dados);
  if (!dados) return Response.json({ error: "devolver_invalido" }, { status: 400 });
  // "Ver e editar" troca a escolha atual; "Escolher outra" cria uma nova.
  const editar = typeof corpo?.id === "string" && /^[0-9a-f-]{36}$/i.test(corpo.id) ? corpo.id : null;
  const { error } = editar
    ? await sessao.supabase.from("familia_devolver").update(dados).eq("id", editar).eq("user_id", sessao.user.id)
    : await sessao.supabase.from("familia_devolver").insert({ user_id: sessao.user.id, ...dados });
  if (error) {
    console.error("[familia] gravar devolver falhou:", error.message);
    return Response.json({ error: "nao_gravou" }, { status: 500 });
  }
  await sessao.supabase.from("familia_exercicios").upsert({ user_id: sessao.user.id, ...ITEM_DEVOLVER_M6 }, { onConflict: "user_id,modulo,item", ignoreDuplicates: true });
  return Response.json({ ok: true });
}
