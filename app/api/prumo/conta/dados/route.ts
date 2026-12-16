import { naoAutorizado, usuarioDaRequisicao } from "@/lib/familia/auth-servidor";
import { TABELAS_DA_CONTA_PRUMO } from "@/lib/prumo/configuracoes";

// "Baixar meus dados" do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T16; LGPD art. 18): um .json com tudo o que é
// da conta nas tabelas prumo_* com user_id, sem o token_avisos. Não depende de ter acesso ao programa. Leitura
// que falha devolve erro: nunca um arquivo pela metade.

const PAGINA = 1000;

export async function GET(request: Request) {
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return naoAutorizado();
  const { user, supabase } = sessao;

  const tabelas: Record<string, unknown[]> = {};
  for (const [tabela, ordem] of TABELAS_DA_CONTA_PRUMO) {
    const linhas: unknown[] = [];
    for (let de = 0; ; de += PAGINA) {
      let consulta = supabase.from(tabela).select("*").eq("user_id", user.id);
      for (const coluna of ordem) consulta = consulta.order(coluna);
      const { data, error } = await consulta.range(de, de + PAGINA - 1);
      if (error) {
        console.error(`[prumo] baixar dados: ler ${tabela} falhou:`, error.message);
        return Response.json({ error: "falha_ao_ler" }, { status: 500 });
      }
      for (const linha of (data ?? []) as Array<Record<string, unknown>>) {
        const { token_avisos: _token, ...resto } = linha;
        linhas.push(resto);
      }
      if ((data?.length ?? 0) < PAGINA) break;
    }
    tabelas[tabela] = linhas;
  }

  return new Response(JSON.stringify({ gerado_em: new Date().toISOString(), tabelas }, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="meus-dados.json"',
      "Cache-Control": "no-store",
    },
  });
}
