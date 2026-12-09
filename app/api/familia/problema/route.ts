import { barrarSemAcessoAFerramentas } from "@/lib/familia/acesso-ferramentas";
import { naoAutorizado, usuarioDaRequisicao } from "@/lib/familia/auth-servidor";
import { ITEM_PROBLEMA_M6, sanitizarProblema } from "@/lib/familia/problema";

// Resolver um problema em 8 passos (briefing M6, C8). Pode ser usado quantas vezes a pessoa quiser.
// GET devolve o plano mais recente (ou null). POST grava um plano novo e conclui o item do módulo 6.
// PATCH { id, avaliacao } guarda o passo 8, que vem do check-in. O texto nunca vai pra IA nem pro Mixpanel.
const COLUNAS = "id, problema, ideias, riscadas, escolhida, risco, plano_b, quando, avaliacao, criado_em";

export async function GET(request: Request) {
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return naoAutorizado();
  const barrado = await barrarSemAcessoAFerramentas(sessao.supabase, sessao.user);
  if (barrado) return barrado;
  const { data, error } = await sessao.supabase
    .from("familia_problemas")
    .select(COLUNAS)
    .eq("user_id", sessao.user.id)
    .order("criado_em", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) console.error("[familia] ler problema falhou:", error.message);
  return Response.json({ problema: data ?? null });
}

export async function POST(request: Request) {
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return naoAutorizado();
  const barrado = await barrarSemAcessoAFerramentas(sessao.supabase, sessao.user);
  if (barrado) return barrado;
  const corpo = (await request.json().catch(() => null)) as { dados?: unknown } | null;
  const dados = sanitizarProblema(corpo?.dados);
  if (!dados) return Response.json({ error: "problema_invalido" }, { status: 400 });
  const { error } = await sessao.supabase.from("familia_problemas").insert({ user_id: sessao.user.id, ...dados });
  if (error) {
    console.error("[familia] gravar problema falhou:", error.message);
    return Response.json({ error: "nao_gravou" }, { status: 500 });
  }
  await sessao.supabase.from("familia_exercicios").upsert({ user_id: sessao.user.id, ...ITEM_PROBLEMA_M6 }, { onConflict: "user_id,modulo,item", ignoreDuplicates: true });
  return Response.json({ ok: true });
}

export async function PATCH(request: Request) {
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return naoAutorizado();
  const barrado = await barrarSemAcessoAFerramentas(sessao.supabase, sessao.user);
  if (barrado) return barrado;
  const corpo = (await request.json().catch(() => null)) as { id?: unknown; avaliacao?: unknown } | null;
  const id = typeof corpo?.id === "string" && /^[0-9a-f-]{36}$/i.test(corpo.id) ? corpo.id : null;
  const avaliacao = typeof corpo?.avaliacao === "string" ? corpo.avaliacao.replace(/\s+/g, " ").trim().slice(0, 300) : null;
  if (!id || !avaliacao) return Response.json({ error: "pedido_invalido" }, { status: 400 });
  const { error } = await sessao.supabase.from("familia_problemas").update({ avaliacao }).eq("id", id).eq("user_id", sessao.user.id);
  if (error) {
    console.error("[familia] gravar avaliação do problema falhou:", error.message);
    return Response.json({ error: "nao_gravou" }, { status: 500 });
  }
  return Response.json({ ok: true });
}
