import { conferirFerramenta } from "@/lib/prumo/ferramentas-servidor";

// Rascunho das telas em passos do programa (tabela prumo_rascunhos, 0080): o que já foi respondido e o passo
// atual, para atualizar a página não voltar ao começo. GET ?tela= devolve o rascunho (ou null), PUT
// { tela, dados } grava, DELETE ?tela= apaga. Nada vai para a IA nem para o Mixpanel.
const TELA = /^(checkin|combinado|problema|escala|mapa|modulo-[1-8])$/;
const TAMANHO_MAXIMO = 16_000;

const telaDaUrl = (request: Request) => {
  const tela = new URL(request.url).searchParams.get("tela") ?? "";
  return TELA.test(tela) ? tela : null;
};

export async function GET(request: Request) {
  const conferido = await conferirFerramenta(request);
  if ("erro" in conferido) return conferido.erro;
  const tela = telaDaUrl(request);
  if (!tela) return Response.json({ error: "tela_invalida" }, { status: 400 });
  const { data, error } = await conferido.supabase
    .from("prumo_rascunhos")
    .select("dados")
    .eq("user_id", conferido.user.id)
    .eq("tela", tela)
    .maybeSingle();
  if (error) console.error("[prumo] ler rascunho falhou:", error.message);
  return Response.json({ rascunho: data?.dados ?? null }, { headers: { "Cache-Control": "no-store" } });
}

export async function PUT(request: Request) {
  const conferido = await conferirFerramenta(request);
  if ("erro" in conferido) return conferido.erro;
  const corpo = (await request.json().catch(() => null)) as { tela?: unknown; dados?: unknown } | null;
  const { tela, dados } = corpo ?? {};
  const valido = typeof tela === "string" && TELA.test(tela) && typeof dados === "object" && dados !== null && JSON.stringify(dados).length <= TAMANHO_MAXIMO;
  if (!valido) return Response.json({ error: "rascunho_invalido" }, { status: 400 });
  const { error } = await conferido.supabase
    .from("prumo_rascunhos")
    .upsert({ user_id: conferido.user.id, tela, dados, atualizado_em: new Date().toISOString() }, { onConflict: "user_id,tela" });
  if (error) {
    console.error("[prumo] gravar rascunho falhou:", error.message);
    return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
  }
  return Response.json({ ok: true });
}

export async function DELETE(request: Request) {
  const conferido = await conferirFerramenta(request);
  if ("erro" in conferido) return conferido.erro;
  const tela = telaDaUrl(request);
  if (!tela) return Response.json({ error: "tela_invalida" }, { status: 400 });
  const { error } = await conferido.supabase.from("prumo_rascunhos").delete().eq("user_id", conferido.user.id).eq("tela", tela);
  if (error) console.error("[prumo] apagar rascunho falhou:", error.message);
  return Response.json({ ok: true });
}
