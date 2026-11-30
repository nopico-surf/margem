import { naoAutorizado, usuarioDaRequisicao } from "@/lib/familia/auth-servidor";

// Apagar a conta e tudo o que a pessoa guardou no Fôlego (fila N13, T10). Não tem volta.
// As tabelas familia_* apagam em cascata com o usuário (migração 0040 em diante); apoios.familia_user_id e
// familia_primeira_sessao.user_id ficam nulos, e o registro do pagamento continua, sem ligação com a conta.
// Nada de dado pessoal no log.
export async function POST(request: Request) {
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return naoAutorizado();
  const { error } = await sessao.supabase.auth.admin.deleteUser(sessao.user.id);
  if (error) {
    console.error("[familia] apagar conta falhou:", error.message);
    return Response.json({ error: "nao_apagou" }, { status: 500 });
  }
  return Response.json({ ok: true });
}
