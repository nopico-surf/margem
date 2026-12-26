import { alternarDiaFeito, dataValida, sanitizarMeta, segundaDaSemana, type Meta } from "@/lib/familia/escala";
import { conferirFerramenta, marcarItensPorAcao } from "@/lib/prumo/ferramentas-servidor";

// Meta pequena da semana do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T07), em prumo_meta_semana. Mesmas regras
// da /api/familia/meta. A meta do programa é outra rota (../meta).
// GET: a meta ativa (ou null). POST { meta, hoje }: cria a da semana de `hoje` ou edita a ativa, e marca os
// itens de ação escala e meta_pequena. PATCH { data, hoje }: marca ou desmarca um dia; numa semana nova, fecha a
// linha antiga e abre outra com o mesmo cuidado.

const CAMPOS = "id, area, texto, dias, momento, confianca, obstaculo_plano, semana_inicio, status, dias_feitos";

type Conferido = Extract<Awaited<ReturnType<typeof conferirFerramenta>>, { user: unknown }>;

async function metaAtiva({ supabase, user }: Conferido) {
  const { data, error } = await supabase.from("prumo_meta_semana").select(CAMPOS).eq("user_id", user.id).eq("status", "ativa").maybeSingle();
  if (error) console.error("[prumo] ler meta da semana falhou:", error.message);
  return { meta: (data as Meta | null) ?? null, falhou: Boolean(error) };
}

const falhaAoLer = () => Response.json({ error: "falha_ao_ler" }, { status: 500 });
const falhaAoSalvar = (mensagem: string) => {
  console.error("[prumo] gravar meta da semana falhou:", mensagem);
  return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
};

export async function GET(request: Request) {
  const conferido = await conferirFerramenta(request);
  if ("erro" in conferido) return conferido.erro;
  const { meta, falhou } = await metaAtiva(conferido);
  return falhou ? falhaAoLer() : Response.json({ meta }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const conferido = await conferirFerramenta(request);
  if ("erro" in conferido) return conferido.erro;
  const { user, supabase } = conferido;
  const corpo = (await request.json().catch(() => null)) as { meta?: unknown; hoje?: unknown } | null;
  const meta = sanitizarMeta(corpo?.meta);
  if (!meta || !dataValida(corpo?.hoje)) return Response.json({ error: "meta_invalida" }, { status: 400 });

  const atual = await metaAtiva(conferido);
  if (atual.falhou) return falhaAoLer();
  const { error } = atual.meta
    ? await supabase.from("prumo_meta_semana").update({ ...meta, atualizado_em: new Date().toISOString() }).eq("id", atual.meta.id).eq("user_id", user.id)
    : await supabase.from("prumo_meta_semana").insert({ user_id: user.id, ...meta, semana_inicio: segundaDaSemana(corpo.hoje as string) });
  if (error) return falhaAoSalvar(error.message);

  await marcarItensPorAcao(supabase, user.id, ["escala", "meta_pequena"]);
  return Response.json({ meta: (await metaAtiva(conferido)).meta });
}

export async function PATCH(request: Request) {
  const conferido = await conferirFerramenta(request);
  if ("erro" in conferido) return conferido.erro;
  const { user, supabase } = conferido;
  const corpo = (await request.json().catch(() => null)) as { hoje?: unknown; data?: unknown } | null;
  if (!dataValida(corpo?.hoje) || !dataValida(corpo?.data)) return Response.json({ error: "data_invalida" }, { status: 400 });
  let atual = await metaAtiva(conferido);
  if (atual.falhou) return falhaAoLer();
  if (!atual.meta) return Response.json({ error: "sem_meta" }, { status: 404 });
  const semana = segundaDaSemana(corpo.hoje as string);
  if (atual.meta.semana_inicio < semana) {
    const { id, area, texto, dias, momento, confianca, obstaculo_plano, dias_feitos: feitos } = atual.meta;
    const fechada = await supabase
      .from("prumo_meta_semana")
      .update({ status: feitos.length ? "parcial" : "nao_deu", atualizado_em: new Date().toISOString() })
      .eq("id", id)
      .eq("user_id", user.id);
    if (fechada.error) return falhaAoSalvar(fechada.error.message);
    const aberta = await supabase.from("prumo_meta_semana").insert({ user_id: user.id, area, texto, dias, momento, confianca, obstaculo_plano, semana_inicio: semana });
    if (aberta.error) return falhaAoSalvar(aberta.error.message);
    atual = await metaAtiva(conferido);
    if (atual.falhou || !atual.meta) return falhaAoLer();
  }
  const dias_feitos = alternarDiaFeito(atual.meta, corpo.data as string, corpo.hoje as string);
  if (!dias_feitos) return Response.json({ error: "dia_fora_da_semana" }, { status: 400 });
  const { error } = await supabase
    .from("prumo_meta_semana")
    .update({ dias_feitos, atualizado_em: new Date().toISOString() })
    .eq("id", atual.meta.id)
    .eq("user_id", user.id);
  if (error) return falhaAoSalvar(error.message);
  return Response.json({ meta: (await metaAtiva(conferido)).meta });
}
