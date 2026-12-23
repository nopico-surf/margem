import { sanitizarRespostas } from "@/lib/prumo/diagnostico";
import { familiasDasRespostas } from "@/lib/prumo/familias";
import { conferirFerramentaDoModulo, marcarItensPorAcao } from "@/lib/prumo/ferramentas-servidor";
import { aplicarRedePrumo, REDE_VAZIA_PRUMO, type RedePrumo } from "@/lib/prumo/rede";

// Rede de apoio do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T13, item 4), módulo 7.
// GET devolve a rede (ou null) e as famílias do diagnóstico, que escolhem os grupos.
// POST { tipo: "mensagem" | "grupo", nomes, ... } grava o passo e marca os itens de ação rede.
// POST { tipo: "nomes", nomes } só guarda os nomes, sem marcar ação.
// Os nomes nunca vão para a IA nem para o Mixpanel.

type Conferido = Exclude<Awaited<ReturnType<typeof conferirFerramentaDoModulo>>, { erro: Response }>;

async function lerRede({ supabase, user }: Conferido) {
  const { data, error } = await supabase.from("prumo_rede").select("nomes, mensagens, grupos").eq("user_id", user.id).maybeSingle();
  if (error) console.error("[prumo] ler rede falhou:", error.message);
  return { rede: (data as RedePrumo | null) ?? null, error };
}

export async function GET(request: Request) {
  const conferido = await conferirFerramentaDoModulo(request, 7);
  if ("erro" in conferido) return conferido.erro;
  const { rede } = await lerRede(conferido);
  const respostas = conferido.perfil.respostas ? sanitizarRespostas(conferido.perfil.respostas) : null;
  return Response.json({ rede, familias: familiasDasRespostas(respostas) }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const conferido = await conferirFerramentaDoModulo(request, 7);
  if ("erro" in conferido) return conferido.erro;
  const { user, supabase } = conferido;
  const corpo = await request.json().catch(() => null);
  const atual = await lerRede(conferido);
  // Sem ler o que já existe, gravar apagaria o histórico.
  if (atual.error) return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
  const agora = new Date().toISOString();
  const nova = aplicarRedePrumo(atual.rede ?? REDE_VAZIA_PRUMO, corpo, agora);
  if (!nova) return Response.json({ error: "passo_invalido" }, { status: 400 });
  const { error } = await supabase.from("prumo_rede").upsert({ user_id: user.id, ...nova, atualizado_em: agora }, { onConflict: "user_id" });
  if (error) {
    console.error("[prumo] gravar rede falhou:", error.message);
    return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
  }
  if ((corpo as { tipo?: unknown }).tipo !== "nomes") await marcarItensPorAcao(supabase, user.id, ["rede"]);
  return Response.json({ rede: nova });
}
