import { sanitizarProblema } from "@/lib/familia/problema";
import { conferirFerramentaDoModulo, marcarItensPorAcao } from "@/lib/prumo/ferramentas-servidor";
import { AVALIACOES_PROBLEMA_PRUMO, sanitizarPensamento } from "@/lib/prumo/problema";

// Resolver um problema em 8 passos e registro de pensamento (fila docs/prumo/P2-P4-fila.md, P3-T13), módulo 6.
// GET devolve o plano mais recente (ou null) e os pensamentos salvos. PATCH { id, avaliacao } guarda como foi o plano. POST { dados } grava um plano; POST { pensamento } grava um
// registro de pensamento (problema e escolhida vazios). O texto nunca vai para a IA nem para o Mixpanel.
const COLUNAS = "id, problema, ideias, riscadas, escolhida, risco, plano_b, quando, avaliacao, criado_em";

export async function GET(request: Request) {
  const conferido = await conferirFerramentaDoModulo(request, 6);
  if ("erro" in conferido) return conferido.erro;
  const { data, error } = await conferido.supabase
    .from("prumo_problemas")
    .select(COLUNAS)
    .eq("user_id", conferido.user.id)
    .not("problema", "is", null)
    .order("criado_em", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) console.error("[prumo] ler problema falhou:", error.message);
  const pensamentos = await conferido.supabase
    .from("prumo_problemas")
    .select("id, pensamento, resposta, criado_em")
    .eq("user_id", conferido.user.id)
    .not("pensamento", "is", null)
    .order("criado_em", { ascending: false })
    .limit(100);
  if (pensamentos.error) console.error("[prumo] ler pensamentos falhou:", pensamentos.error.message);
  return Response.json({ problema: data ?? null, pensamentos: pensamentos.data ?? [] }, { headers: { "Cache-Control": "no-store" } });
}

export async function PATCH(request: Request) {
  const conferido = await conferirFerramentaDoModulo(request, 6);
  if ("erro" in conferido) return conferido.erro;
  const corpo = (await request.json().catch(() => null)) as { id?: unknown; avaliacao?: unknown } | null;
  const id = typeof corpo?.id === "string" ? corpo.id : "";
  const avaliacao = AVALIACOES_PROBLEMA_PRUMO.find((opcao) => opcao === corpo?.avaliacao);
  if (!id || !avaliacao) return Response.json({ error: "pedido_invalido" }, { status: 400 });
  const { error } = await conferido.supabase.from("prumo_problemas").update({ avaliacao }).eq("id", id).eq("user_id", conferido.user.id);
  if (error) {
    console.error("[prumo] avaliar problema falhou:", error.message);
    return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
  }
  return Response.json({ ok: true });
}

export async function POST(request: Request) {
  const conferido = await conferirFerramentaDoModulo(request, 6);
  if ("erro" in conferido) return conferido.erro;
  const { user, supabase } = conferido;
  const corpo = (await request.json().catch(() => null)) as { dados?: unknown; pensamento?: unknown } | null;
  const registro = corpo?.pensamento !== undefined;
  const linha = registro ? sanitizarPensamento(corpo.pensamento) : sanitizarProblema(corpo?.dados);
  if (!linha) return Response.json({ error: registro ? "pensamento_invalido" : "problema_invalido" }, { status: 400 });
  const { error } = await supabase.from("prumo_problemas").insert({ user_id: user.id, ...linha });
  if (error) {
    console.error("[prumo] gravar problema falhou:", error.message);
    return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
  }
  await marcarItensPorAcao(supabase, user.id, [registro ? "pensamento" : "problema"]);
  return Response.json({ ok: true });
}
