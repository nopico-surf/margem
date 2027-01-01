import { comTelefones } from "@/lib/prumo/telefones";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { lerBlocos } from "@/lib/familia/resultado";
import { diagnosticoAbreResultado, sanitizarRespostas } from "@/lib/prumo/diagnostico";
import { ID_VISITANTE } from "@/lib/prumo/entrada";
import { ANTES, type Registro } from "@/lib/prumo/diario";
import { conferirFerramenta, marcarItensPorAcao, situacaoDasSemanas } from "@/lib/prumo/ferramentas-servidor";
import { liberacaoDaSemana } from "@/lib/prumo/painel";
import { inicioDoMapa, montarMapa, resumoDeVontades, sanitizarPlanoGatilho, sanitizarUltimaVez } from "@/lib/prumo/mapa";

// Mapa do uso e plano para um gatilho do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T08).
// GET: as respostas do mapa do começo, quando completas (a tela monta o mesmo mapa de depois do cadastro),
// se a semana 2 já abriu (quem não respondeu completa a partir dela), o mapa (diário dos últimos 14 dias, a "última vez" e o diagnóstico), o plano salvo (ou null) e, por
// gatilho, o exemplo tirado dos blocos NA_HORA_* do resultado.
// POST { acao: "ultima_vez", respostas }: grava em prumo_exercicios (módulo 2, item ultima_vez, coluna dados),
// marca o item de ação ultima_vez e devolve o mapa. POST { acao: "plano", plano }: grava por cima em
// prumo_plano_gatilho (um por pessoa) e marca o item de ação plano_gatilho.
// Respostas: 401 sem sessão; 403 com o erro do acesso ou "sem_perfil" (a tela leva para a primeira entrada).

const semCache = { headers: { "Cache-Control": "no-store" } };

type Conferido = Extract<Awaited<ReturnType<typeof conferirFerramenta>>, { user: unknown }>;

async function exemplosPorGatilho() {
  const blocos = lerBlocos(comTelefones(await readFile(path.join(process.cwd(), "content", "prumo", "resultado-blocos.md"), "utf8")));
  return Object.fromEntries(ANTES.map((gatilho) => [gatilho, (blocos.get(`NA_HORA_${gatilho.toUpperCase()}`) ?? []).join(" ")]));
}

async function lerMapa({ supabase, user, perfil }: Conferido) {
  const agora = new Date();
  const [diario, ultima] = await Promise.all([
    supabase.from("prumo_diario").select("dia, uso, quantidade, vontade, contexto").eq("user_id", user.id).gte("dia", inicioDoMapa(agora)),
    supabase.from("prumo_exercicios").select("dados").eq("user_id", user.id).eq("modulo", 2).eq("item", "ultima_vez").maybeSingle(),
  ]);
  if (diario.error || ultima.error) {
    console.error("[prumo] mapa: ler falhou:", diario.error?.message ?? ultima.error?.message);
    return null;
  }
  const respostas = perfil.respostas ? sanitizarRespostas(perfil.respostas) : null;
  return montarMapa(respostas, (diario.data ?? []) as Registro[], agora, sanitizarUltimaVez(ultima.data?.dados));
}

const falhaAoLer = () => Response.json({ error: "falha_ao_ler" }, { status: 500 });
const falhaAoSalvar = (mensagem: string) => {
  console.error("[prumo] mapa: gravar falhou:", mensagem);
  return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
};

export async function GET(request: Request) {
  const conferido = await conferirFerramenta(request);
  if ("erro" in conferido) return conferido.erro;
  const { user, supabase } = conferido;
  const [mapa, plano, exemplos, vontades] = await Promise.all([
    lerMapa(conferido),
    supabase.from("prumo_plano_gatilho").select("gatilho, plano, dificuldade").eq("user_id", user.id).maybeSingle(),
    exemplosPorGatilho(),
    // Os desfechos do "Como foi?" do plano da vontade, dos últimos 30 dias.
    supabase.from("prumo_vontades").select("desfecho").eq("user_id", user.id).gte("quando", new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()),
  ]);
  if (vontades.error) console.error("[prumo] mapa: ler desfechos da vontade falhou:", vontades.error.message);
  if (plano.error) console.error("[prumo] mapa: ler plano do gatilho falhou:", plano.error.message);
  if (!mapa) return falhaAoLer();
  const salvas = conferido.perfil.respostas ? sanitizarRespostas(conferido.perfil.respostas) : null;
  const situacao = await situacaoDasSemanas(conferido.supabase, user.id);
  const semana2 = Boolean(situacao && liberacaoDaSemana(2, undefined, situacao.concluidos, situacao.passos, situacao.inicio, conferido.testador).abre);
  return Response.json(
    {
      mapa,
      plano: sanitizarPlanoGatilho(plano.data),
      exemplos,
      vontades: resumoDeVontades(vontades.data ?? []),
      respostas: salvas && diagnosticoAbreResultado(salvas) ? salvas : null,
      semana2,
      visitante: user.id === ID_VISITANTE,
    },
    semCache,
  );
}

export async function POST(request: Request) {
  const conferido = await conferirFerramenta(request);
  if ("erro" in conferido) return conferido.erro;
  const { user, supabase } = conferido;
  const corpo = (await request.json().catch(() => null)) as { acao?: unknown; respostas?: unknown; plano?: unknown } | null;

  if (corpo?.acao === "ultima_vez") {
    const dados = sanitizarUltimaVez(corpo.respostas);
    // Sem nada marcado, não grava por cima da anterior: a tela segue para o mapa.
    if (dados) {
      const { error } = await supabase
        .from("prumo_exercicios")
        .upsert({ user_id: user.id, modulo: 2, item: "ultima_vez", dados }, { onConflict: "user_id,modulo,item" });
      if (error) return falhaAoSalvar(error.message);
      await marcarItensPorAcao(supabase, user.id, ["ultima_vez"]);
    }
    const mapa = await lerMapa(conferido);
    return mapa ? Response.json({ mapa }, semCache) : falhaAoLer();
  }

  if (corpo?.acao === "plano") {
    const plano = sanitizarPlanoGatilho(corpo.plano);
    if (!plano) return Response.json({ error: "plano_invalido" }, { status: 400 });
    const { error } = await supabase
      .from("prumo_plano_gatilho")
      // `jeito` saiu da tela em 01/01/2027: a coluna fica vazia.
      .upsert({ user_id: user.id, ...plano, jeito: null, atualizado_em: new Date().toISOString() }, { onConflict: "user_id" });
    if (error) return falhaAoSalvar(error.message);
    await marcarItensPorAcao(supabase, user.id, ["plano_gatilho"]);
    return Response.json({ ok: true, plano });
  }

  return Response.json({ error: "acao_invalida" }, { status: 400 });
}
