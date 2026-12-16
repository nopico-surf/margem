import { sanitizarGosta } from "@/lib/familia/valorizar";
import { conferirFerramentaDoModulo, marcarItensPorAcao } from "@/lib/prumo/ferramentas-servidor";

// "O que te faz bem" (fila docs/prumo/P2-P4-fila.md, P3-T13, item 3): começa no módulo 2 e volta no 7.
// GET devolve a lista (ou null). POST { dados: { itens } } grava (uma por pessoa; editar substitui) e marca
// os itens de ação gosta. A lista nunca vai para a IA nem para o Mixpanel.

export async function GET(request: Request) {
  const conferido = await conferirFerramentaDoModulo(request, 2);
  if ("erro" in conferido) return conferido.erro;
  const { data, error } = await conferido.supabase.from("prumo_lista_gosta").select("itens").eq("user_id", conferido.user.id).maybeSingle();
  if (error) console.error("[prumo] ler lista falhou:", error.message);
  return Response.json({ gosta: data ?? null }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const conferido = await conferirFerramentaDoModulo(request, 2);
  if ("erro" in conferido) return conferido.erro;
  const { user, supabase } = conferido;
  const corpo = (await request.json().catch(() => null)) as { dados?: unknown } | null;
  const gosta = sanitizarGosta(corpo?.dados);
  if (!gosta) return Response.json({ error: "lista_invalida" }, { status: 400 });
  const { error } = await supabase
    .from("prumo_lista_gosta")
    .upsert({ user_id: user.id, ...gosta, atualizado_em: new Date().toISOString() }, { onConflict: "user_id" });
  if (error) {
    console.error("[prumo] gravar lista falhou:", error.message);
    return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
  }
  await marcarItensPorAcao(supabase, user.id, ["gosta"]);
  return Response.json({ ok: true });
}
