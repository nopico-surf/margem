import { sanitizarRespostas } from "@/lib/prumo/diagnostico";
import { familiasDasRespostas } from "@/lib/prumo/familias";
import { conferirFerramentaDoModulo, marcarItensPorAcao } from "@/lib/prumo/ferramentas-servidor";
import { sanitizarPlano } from "@/lib/prumo/plano-vontade";
import { aplicarRedePrumo, REDE_VAZIA_PRUMO, type RedePrumo } from "@/lib/prumo/rede";

// Rede de apoio do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T13, item 4), módulo 7.
// GET devolve a rede (ou null), as famílias do diagnóstico, que escolhem os grupos, e as pessoas do plano para
// a vontade, que é a única lista (quem grava é /api/prumo/programa/vontade, acao "contatos").
// POST { tipo: "mensagem" | "grupo", ... } grava o passo e marca os itens de ação rede.
// Os nomes nunca vão para a IA nem para o Mixpanel.

type Conferido = Exclude<Awaited<ReturnType<typeof conferirFerramentaDoModulo>>, { erro: Response }>;

async function lerRede({ supabase, user }: Conferido) {
  const { data, error } = await supabase.from("prumo_rede").select("mensagens, grupos").eq("user_id", user.id).maybeSingle();
  if (error) console.error("[prumo] ler rede falhou:", error.message);
  return { rede: (data as RedePrumo | null) ?? null, error };
}

export async function GET(request: Request) {
  const conferido = await conferirFerramentaDoModulo(request, 7);
  if ("erro" in conferido) return conferido.erro;
  const { rede } = await lerRede(conferido);
  const plano = await conferido.supabase.from("prumo_plano_vontade").select("contatos").eq("user_id", conferido.user.id).maybeSingle();
  // Sem a leitura, a tela não abre: salvar campos vazios apagaria as pessoas do plano.
  if (plano.error) {
    console.error("[prumo] rede: ler contatos do plano falhou:", plano.error.message);
    return Response.json({ error: "falha_ao_ler" }, { status: 500 });
  }
  const respostas = conferido.perfil.respostas ? sanitizarRespostas(conferido.perfil.respostas) : null;
  const contatos = sanitizarPlano({ contatos: plano.data?.contatos }).contatos;
  return Response.json({ rede, contatos, familias: familiasDasRespostas(respostas) }, { headers: { "Cache-Control": "no-store" } });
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
  await marcarItensPorAcao(supabase, user.id, ["rede"]);
  return Response.json({ rede: nova });
}
