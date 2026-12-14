import { linhaEstatistica } from "@/lib/prumo/diagnostico";
import { getServerClient } from "@/lib/supabase";

// Estatística do diagnóstico do Prumo (tabela prumo_estatisticas, migração 0073; fila docs/prumo/P1b-fila.md,
// T01). O navegador manda só as respostas, ao fechar a última pergunta, sem sessão e sem cookie. Esta rota não
// confere quem é a pessoa, não lê header, cookie nem IP, não loga o corpo e não devolve o id da linha: grava o
// mês e as respostas limpas. Não tem nada em comum com o contato (/api/prumo/contato).
export async function POST(request: Request) {
  const corpo = (await request.json().catch(() => null)) as { respostas?: unknown } | null;
  const linha = linhaEstatistica(corpo?.respostas, new Date());
  if (!linha) return Response.json({ error: "diagnostico_incompleto" }, { status: 400 });

  const supabase = getServerClient();
  if (!supabase) return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
  const { error } = await supabase.from("prumo_estatisticas").insert(linha);
  if (error) {
    // A mensagem do Postgres aqui não traz valores da linha; o corpo nunca vai para o log.
    console.error("[prumo] gravar estatística falhou:", error.message);
    return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
  }
  return new Response(null, { status: 204 });
}
