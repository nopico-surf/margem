import { conferirFerramentaDoModulo, marcarItensPorAcao } from "@/lib/prumo/ferramentas-servidor";
import { FRASES_PARA_CONCLUIR_PRUMO, LIMITE_DE_FRASES_PRUMO, sanitizarFrasePrumo } from "@/lib/prumo/frases";

// Frases para dizer não do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T12, item 4), no modelo de
// app/api/familia/frases. GET devolve as frases salvas (as mais novas primeiro); POST { frase: { id } | { texto } }
// grava uma e, na segunda, conclui o item "frases" do módulo 5. A frase nunca vai para a IA nem para o Mixpanel.

const CAMPOS = "id, frase_antes_id, frase_nova, criada_em";

export async function GET(request: Request) {
  const conferido = await conferirFerramentaDoModulo(request, 5);
  if ("erro" in conferido) return conferido.erro;
  const { data, error } = await conferido.supabase
    .from("prumo_frases")
    .select(CAMPOS)
    .eq("user_id", conferido.user.id)
    .order("criada_em", { ascending: false })
    .limit(LIMITE_DE_FRASES_PRUMO);
  if (error) console.error("[prumo] ler frases falhou:", error.message);
  return Response.json({ frases: data ?? [] }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const conferido = await conferirFerramentaDoModulo(request, 5);
  if ("erro" in conferido) return conferido.erro;
  const { user, supabase } = conferido;
  const corpo = (await request.json().catch(() => null)) as { frase?: unknown } | null;
  const frase = sanitizarFrasePrumo(corpo?.frase);
  if (!frase) return Response.json({ error: "frase_invalida" }, { status: 400 });

  const { count } = await supabase.from("prumo_frases").select("id", { count: "exact", head: true }).eq("user_id", user.id);
  if ((count ?? 0) >= LIMITE_DE_FRASES_PRUMO) return Response.json({ error: "limite_de_frases" }, { status: 409 });

  const { error } = await supabase.from("prumo_frases").insert({ user_id: user.id, ...frase });
  if (error) {
    console.error("[prumo] gravar frase falhou:", error.message);
    return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
  }
  if ((count ?? 0) + 1 >= FRASES_PARA_CONCLUIR_PRUMO) await marcarItensPorAcao(supabase, user.id, ["frases"]);
  return Response.json({ ok: true });
}
