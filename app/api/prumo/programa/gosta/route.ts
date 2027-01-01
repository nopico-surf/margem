import { sanitizarGosta } from "@/lib/familia/valorizar";
import { conferirFerramentaDoModulo, marcarItensPorAcao } from "@/lib/prumo/ferramentas-servidor";
import { sanitizarFicha } from "@/lib/prumo/fichas";
import { MAXIMO_GOSTA_PRUMO, SEMANA_DA_LISTA_MAIOR } from "@/lib/prumo/gosta";
import { liberacaoDaSemana, type Concluidos, type PassosFeitos } from "@/lib/prumo/painel";

// "O que te faz bem" (fila docs/prumo/P2-P4-fila.md, P3-T13, item 3): começa no módulo 2 e volta no 7.
// Guarda até 2 coisas; com a semana 7 liberada, até 6. GET devolve o máximo e a lista (ou null). POST { dados: { itens } } grava (uma por pessoa; editar substitui) e marca
// os itens de ação gosta. A lista nunca vai para a IA nem para o Mixpanel.

function maximoDaConta(conta: { testador: boolean; situacao: { concluidos: Concluidos; passos: PassosFeitos; inicio: string | null } }) {
  const { concluidos, passos, inicio } = conta.situacao;
  return liberacaoDaSemana(SEMANA_DA_LISTA_MAIOR, undefined, concluidos, passos, inicio, conta.testador).abre ? MAXIMO_GOSTA_PRUMO : 2;
}

export async function GET(request: Request) {
  const conferido = await conferirFerramentaDoModulo(request, 2);
  if ("erro" in conferido) return conferido.erro;
  const { data, error } = await conferido.supabase.from("prumo_lista_gosta").select("itens").eq("user_id", conferido.user.id).maybeSingle();
  if (error) console.error("[prumo] ler lista falhou:", error.message);
  // O que ela escreveu em "Meus motivos" que o uso dá: aqui é onde procura outro jeito de ter isso.
  const motivos = await conferido.supabase.from("prumo_fichas").select("dados").eq("user_id", conferido.user.id).eq("ficha", "motivos").maybeSingle();
  if (motivos.error) console.error("[prumo] lista: ler motivos falhou:", motivos.error.message);
  const da = sanitizarFicha("motivos", motivos.data?.dados)?.da;
  return Response.json(
    { gosta: data ?? null, maximo: maximoDaConta(conferido), usoDa: typeof da === "string" ? da : "" },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const conferido = await conferirFerramentaDoModulo(request, 2);
  if ("erro" in conferido) return conferido.erro;
  const { user, supabase } = conferido;
  const corpo = (await request.json().catch(() => null)) as { dados?: unknown } | null;
  const gosta = sanitizarGosta(corpo?.dados, maximoDaConta(conferido));
  if (!gosta) return Response.json({ error: "lista_invalida" }, { status: 400 });
  const { error } = await supabase
    .from("prumo_lista_gosta")
    .upsert({ user_id: user.id, ...gosta, atualizado_em: new Date().toISOString() }, { onConflict: "user_id" });
  if (error) {
    console.error("[prumo] gravar lista falhou:", error.message);
    return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
  }
  await marcarItensPorAcao(supabase, user.id, ["gosta"]);
  return Response.json({ ok: true });
}
