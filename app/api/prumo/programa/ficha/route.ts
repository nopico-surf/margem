import { CAMPO_DE_PESSOA, ehFicha, sanitizarFicha } from "@/lib/prumo/fichas";
import { conferirFerramenta, marcarItensPorAcao } from "@/lib/prumo/ferramentas-servidor";
import { sanitizarPlano } from "@/lib/prumo/plano-vontade";
import type { ContatoDoPlano } from "@/lib/familia/plano-seguranca";

// Fichas do programa (lib/prumo/fichas.ts). GET ?id= devolve o que a pessoa salvou (ou null). POST { id, dados }
// grava (uma por ficha; editar substitui) e marca os itens de ação ficha_<id>. O texto nunca vai para a IA nem
// para o Mixpanel. Nas fichas que citam uma
// pessoa, o GET devolve também as pessoas do plano (quem grava é a rota da vontade).

export async function GET(request: Request) {
  const conferido = await conferirFerramenta(request);
  if ("erro" in conferido) return conferido.erro;
  const id = new URL(request.url).searchParams.get("id");
  if (!ehFicha(id)) return Response.json({ error: "ficha_invalida" }, { status: 400 });
  const { data, error } = await conferido.supabase.from("prumo_fichas").select("dados").eq("user_id", conferido.user.id).eq("ficha", id).maybeSingle();
  if (error) {
    // Sem a leitura, a tela não abre: salvar por cima de um formulário vazio apagaria a ficha.
    console.error("[prumo] ler ficha falhou:", error.message);
    return Response.json({ error: "falha_ao_ler" }, { status: 500 });
  }
  let contatos: ContatoDoPlano[] | undefined;
  if (CAMPO_DE_PESSOA[id] || id === "continuidade" || id === "escorregar") {
    const plano = await conferido.supabase.from("prumo_plano_vontade").select("contatos").eq("user_id", conferido.user.id).maybeSingle();
    if (plano.error) {
      console.error("[prumo] ficha: ler contatos do plano falhou:", plano.error.message);
      return Response.json({ error: "falha_ao_ler" }, { status: 500 });
    }
    contatos = sanitizarPlano({ contatos: plano.data?.contatos }).contatos;
  }
  return Response.json({ dados: data?.dados ?? null, contatos }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const conferido = await conferirFerramenta(request);
  if ("erro" in conferido) return conferido.erro;
  const { user, supabase } = conferido;
  const corpo = (await request.json().catch(() => null)) as { id?: unknown; dados?: unknown } | null;
  const id = corpo?.id;
  if (!ehFicha(id)) return Response.json({ error: "ficha_invalida" }, { status: 400 });
  const dados = sanitizarFicha(id, corpo?.dados);
  if (!dados) return Response.json({ error: "ficha_vazia" }, { status: 400 });
  const { error } = await supabase
    .from("prumo_fichas")
    .upsert({ user_id: user.id, ficha: id, dados, atualizado_em: new Date().toISOString() }, { onConflict: "user_id,ficha" });
  if (error) {
    console.error("[prumo] gravar ficha falhou:", error.message);
    return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
  }
  await marcarItensPorAcao(supabase, user.id, [`ficha_${id}`]);
  return Response.json({ ok: true });
}
