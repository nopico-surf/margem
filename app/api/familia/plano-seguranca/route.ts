import { naoAutorizado, usuarioDaRequisicao } from "@/lib/familia/auth-servidor";
import { sanitizarPlano } from "@/lib/familia/plano-seguranca";

// Plano de segurança (fila N13, T09). Fica na conta: a tela nunca guarda no aparelho. Nada do conteúdo
// vai para o log nem para o Mixpanel.
export async function GET(request: Request) {
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return naoAutorizado();
  const { data, error } = await sessao.supabase.from("familia_plano_seguranca").select("dados").eq("user_id", sessao.user.id).maybeSingle();
  if (error) console.error("[familia] ler plano de segurança falhou:", error.message);
  return Response.json({ plano: data ? sanitizarPlano(data.dados) : null });
}

export async function PUT(request: Request) {
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return naoAutorizado();
  const corpo = (await request.json().catch(() => null)) as { dados?: unknown } | null;
  const dados = sanitizarPlano(corpo?.dados);
  const { error } = await sessao.supabase
    .from("familia_plano_seguranca")
    .upsert({ user_id: sessao.user.id, dados, atualizado_em: new Date().toISOString() }, { onConflict: "user_id" });
  if (error) {
    console.error("[familia] gravar plano de segurança falhou:", error.message);
    return Response.json({ error: "nao_gravou" }, { status: 500 });
  }
  return Response.json({ ok: true, plano: dados });
}
