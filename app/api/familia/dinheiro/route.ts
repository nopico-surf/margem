import { barrarSemAcessoAFerramentas } from "@/lib/familia/acesso-ferramentas";
import { naoAutorizado, usuarioDaRequisicao } from "@/lib/familia/auth-servidor";
import { ITEM_DINHEIRO_M6, medidaValida, tituloDaMedida } from "@/lib/familia/dinheiro";

// Cuidar do dinheiro da casa (briefing M6, C9). GET devolve a medida mais recente (ou null).
// POST { medida } escolhe uma medida para a semana. PATCH { id } marca como feita (o painel, "Concluir esta
// medida") e só então conclui o item do módulo 6.
export async function GET(request: Request) {
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return naoAutorizado();
  const barrado = await barrarSemAcessoAFerramentas(sessao.supabase, sessao.user);
  if (barrado) return barrado;
  const { data, error } = await sessao.supabase
    .from("familia_dinheiro")
    .select("id, medida, escolhida_em, feita_em")
    .eq("user_id", sessao.user.id)
    .order("escolhida_em", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) console.error("[familia] ler dinheiro falhou:", error.message);
  return Response.json({ dinheiro: data ? { ...data, titulo: tituloDaMedida(data.medida as string) } : null });
}

export async function POST(request: Request) {
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return naoAutorizado();
  const barrado = await barrarSemAcessoAFerramentas(sessao.supabase, sessao.user);
  if (barrado) return barrado;
  const corpo = (await request.json().catch(() => null)) as { medida?: unknown } | null;
  if (!medidaValida(corpo?.medida)) return Response.json({ error: "medida_invalida" }, { status: 400 });
  const { error } = await sessao.supabase.from("familia_dinheiro").insert({ user_id: sessao.user.id, medida: corpo.medida });
  if (error) {
    console.error("[familia] gravar medida falhou:", error.message);
    return Response.json({ error: "nao_gravou" }, { status: 500 });
  }
  return Response.json({ ok: true });
}

export async function PATCH(request: Request) {
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return naoAutorizado();
  const barrado = await barrarSemAcessoAFerramentas(sessao.supabase, sessao.user);
  if (barrado) return barrado;
  const corpo = (await request.json().catch(() => null)) as { id?: unknown } | null;
  const id = typeof corpo?.id === "string" && /^[0-9a-f-]{36}$/i.test(corpo.id) ? corpo.id : null;
  if (!id) return Response.json({ error: "pedido_invalido" }, { status: 400 });
  const { error } = await sessao.supabase.from("familia_dinheiro").update({ feita_em: new Date().toISOString() }).eq("id", id).eq("user_id", sessao.user.id).is("feita_em", null);
  if (error) {
    console.error("[familia] concluir medida falhou:", error.message);
    return Response.json({ error: "nao_gravou" }, { status: 500 });
  }
  await sessao.supabase.from("familia_exercicios").upsert({ user_id: sessao.user.id, ...ITEM_DINHEIRO_M6 }, { onConflict: "user_id,modulo,item", ignoreDuplicates: true });
  return Response.json({ ok: true });
}
