import { naoAutorizado, usuarioDaRequisicao } from "@/lib/familia/auth-servidor";

// Apagar a conta e tudo o que a pessoa guardou no Fôlego (fila N13, T10). Não tem volta.
// O Fôlego e o Prumo dividem o auth.users: quem entra com a mesma conta nos dois tem o mesmo user_id, e as
// tabelas familia_* e prumo_* apagam em cascata com o usuário. Por isso apaga por programa (fila P1c, T03,
// migração 0074): apagar_programa apaga as linhas familia_*, deixa apoios.familia_user_id e
// familia_primeira_sessao.user_id nulos (o registro do pagamento continua, sem ligação com a conta) e diz se
// o Prumo ainda tem dados. Se tiver, o usuário fica no Auth; se não, sai do Auth como antes da 0074.
// Erro na função: nada é apagado. Nada de dado pessoal no log.
export async function POST(request: Request) {
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return naoAutorizado();
  const { data: outroTemDados, error: erroPrograma } = await sessao.supabase.rpc("apagar_programa", {
    p_user: sessao.user.id,
    p_programa: "familia",
  });
  if (erroPrograma || typeof outroTemDados !== "boolean") {
    console.error("[familia] apagar conta falhou:", erroPrograma?.message ?? "resposta fora do formato");
    return Response.json({ error: "nao_apagou" }, { status: 500 });
  }
  if (outroTemDados) return Response.json({ ok: true });
  const { error } = await sessao.supabase.auth.admin.deleteUser(sessao.user.id);
  if (error) {
    console.error("[familia] apagar conta falhou:", error.message);
    return Response.json({ error: "nao_apagou" }, { status: 500 });
  }
  return Response.json({ ok: true });
}
