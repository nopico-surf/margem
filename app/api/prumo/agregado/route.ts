import { PRUMO_AGREGADO_LIGADO } from "@/lib/prumo/config";
import { diagnosticoCompleto, itensAgregados, sanitizarRespostas } from "@/lib/prumo/diagnostico";
import { getServerClient } from "@/lib/supabase";

// Soma 1 nos contadores do dia (tabela prumo_agregados). Sem sessão, sem IP, sem log do corpo. Responde 204
// mesmo se falhar: a pessoa nunca vê erro por causa da contagem.
export async function POST(request: Request) {
  if (!PRUMO_AGREGADO_LIGADO) return new Response(null, { status: 204 });
  try {
    const corpo = await request.json();
    const respostas = sanitizarRespostas(corpo?.respostas);
    // Só diagnóstico completo conta, pra não inflar os números com quem desistiu no meio.
    if (!diagnosticoCompleto(respostas)) return new Response(null, { status: 204 });
    const supabase = getServerClient();
    if (!supabase) return new Response(null, { status: 204 });
    const dia = new Date().toISOString().slice(0, 10);
    const { error } = await supabase.rpc("prumo_contar", { p_dia: dia, p_itens: itensAgregados(respostas) });
    if (error) console.error("[prumo] agregado falhou:", error.message);
  } catch (err) {
    console.error("[prumo] agregado falhou:", err instanceof Error ? err.message : "erro");
  }
  return new Response(null, { status: 204 });
}
