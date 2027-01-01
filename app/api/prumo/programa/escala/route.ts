import { sanitizarNotas, type OrigemEscala } from "@/lib/familia/escala";
import { sanitizarFicha } from "@/lib/prumo/fichas";
import { conferirFerramenta, marcarItensPorAcao } from "@/lib/prumo/ferramentas-servidor";

// Escala "Como está a sua vida" do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T07), em prumo_escala_vida.
// GET: as duas últimas (a do módulo 7 compara com a anterior). POST { origem, notas, corrigir }: grava uma, ou,
// com corrigir ("Editar notas"), troca as notas da última. No módulo 7,
// gravar a escala marca o item; no módulo 1, o item só fica feito quando a meta é salva (rota meta-semana).

const ORIGENS: OrigemEscala[] = ["modulo1", "modulo7", "painel"];

export async function GET(request: Request) {
  const conferido = await conferirFerramenta(request);
  if ("erro" in conferido) return conferido.erro;
  const { user, supabase } = conferido;
  const { data, error } = await supabase
    .from("prumo_escala_vida")
    .select("id, origem, notas, criado_em")
    .eq("user_id", user.id)
    .order("criado_em", { ascending: false })
    .limit(2);
  if (error) {
    console.error("[prumo] ler escala falhou:", error.message);
    return Response.json({ error: "falha_ao_ler" }, { status: 500 });
  }
  // "Daqui a um ano, se nada mudar", de "Meus motivos": volta quando ela dá as notas de novo.
  const motivos = await supabase.from("prumo_fichas").select("dados").eq("user_id", user.id).eq("ficha", "motivos").maybeSingle();
  if (motivos.error) console.error("[prumo] escala: ler motivos falhou:", motivos.error.message);
  const umAno = sanitizarFicha("motivos", motivos.data?.dados)?.um_ano;
  return Response.json({ escalas: data ?? [], umAno: typeof umAno === "string" ? umAno : "" }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const conferido = await conferirFerramenta(request);
  if ("erro" in conferido) return conferido.erro;
  const { user, supabase } = conferido;
  const corpo = (await request.json().catch(() => null)) as { origem?: unknown; notas?: unknown; corrigir?: unknown } | null;
  const origem = ORIGENS.find((item) => item === corpo?.origem);
  const notas = sanitizarNotas(corpo?.notas);
  if (!origem || !notas) return Response.json({ error: "escala_invalida" }, { status: 400 });
  const ultima =
    corpo?.corrigir === true
      ? await supabase.from("prumo_escala_vida").select("id").eq("user_id", user.id).order("criado_em", { ascending: false }).limit(1).maybeSingle()
      : null;
  const { error } = ultima?.data
    ? await supabase.from("prumo_escala_vida").update({ notas }).eq("id", ultima.data.id).eq("user_id", user.id)
    : await supabase.from("prumo_escala_vida").insert({ user_id: user.id, origem, notas });
  if (error) {
    console.error("[prumo] gravar escala falhou:", error.message);
    return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
  }
  if (origem === "modulo7") await marcarItensPorAcao(supabase, user.id, ["refazer_escala"]);
  return Response.json({ ok: true });
}
