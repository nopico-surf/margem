import { dataValida, IDS_DIAS, type Dia } from "@/lib/familia/escala";
import {
  acimaDoCombinado,
  combinadoVigente,
  diasDaSemanaDoCheckin,
  mudancasDoCheckinPrumo,
  passosDoCheckin,
  sanitizarCheckinPrumo,
  type CombinadoDoCheckin,
} from "@/lib/prumo/checkin";
import { sanitizarRespostas, segurancaRespondida } from "@/lib/prumo/diagnostico";
import { ID_VISITANTE } from "@/lib/prumo/entrada";
import { hojeEmBrasilia } from "@/lib/prumo/diario";
import { familiasDasRespostas } from "@/lib/prumo/familias";
import { conferirFerramenta, conferirPassoDoPedido } from "@/lib/prumo/ferramentas-servidor";

// Check-in semanal do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T14), em prumo_checkins. Fora da trava semanal:
// confere acesso e aceite. Nada daqui vai para a IA nem para o Mixpanel.
// Com semana (?semana=N no GET, "semana" no corpo do POST), vale a trava do passo 4 da semana (conferirPassoDoPedido):
// 403 "semana_anterior_pendente", "passo_anterior_pendente" ou "modulo_nao_chegou", sem gravar nada.
// GET ?hoje=AAAA-MM-DD: os passos que a pessoa recebe (5b e 5c), o diário dos 7 dias (passo 1), o combinado que
// vale (passo 3 e "acima do combinado") e, do check-in anterior, se ficou acima do combinado e se passou mal
// (as regras de "duas semanas seguidas").
// POST { checkin }: grava e liga ou desliga autolesao_*, abstinencia_alerta e passou_mal_alerta em prumo_perfis
// (regra em mudancasDoCheckinPrumo, lib/prumo/checkin.ts).

type Supabase = Extract<Awaited<ReturnType<typeof conferirFerramenta>>, { supabase: unknown }>["supabase"];

const semCache = { headers: { "Cache-Control": "no-store" } };

function limparCombinado(linha: { semana_inicio: unknown; tipo: unknown; dias: unknown }): CombinadoDoCheckin {
  const dias = Array.isArray(linha.dias) ? IDS_DIAS.filter((dia) => (linha.dias as unknown[]).includes(dia)) : [];
  return { semana_inicio: String(linha.semana_inicio), tipo: String(linha.tipo), dias: dias as Dia[] };
}

async function lerCombinados(supabase: Supabase, userId: string) {
  const { data, error } = await supabase.from("prumo_combinado").select("semana_inicio, tipo, dias").eq("user_id", userId).order("semana_inicio", { ascending: false }).limit(4);
  if (error) console.error("[prumo] check-in: ler combinado falhou:", error.message);
  return (data ?? []).map(limparCombinado);
}

export async function GET(request: Request) {
  const conferido = await conferirFerramenta(request);
  if ("erro" in conferido) return conferido.erro;
  const { user, supabase, perfil, testador } = conferido;
  const parametros = new URL(request.url).searchParams;
  const hoje = parametros.get("hoje");
  if (!dataValida(hoje)) return Response.json({ error: "data_invalida" }, { status: 400 });
  // Aberto pelo passo 4 de uma semana (?semana=N): a semana e o passo anterior precisam estar liberados.
  const recusa = await conferirPassoDoPedido(supabase, user.id, testador, parametros.get("semana"), 4);
  if (recusa) return recusa;

  const semana = diasDaSemanaDoCheckin(hoje);
  const [diario, anterior, combinados] = await Promise.all([
    supabase.from("prumo_diario").select("dia, uso").eq("user_id", user.id).in("dia", semana),
    supabase.from("prumo_checkins").select("criado_em, dias_uso, passou_mal").eq("user_id", user.id).order("criado_em", { ascending: false }).limit(1).maybeSingle(),
    lerCombinados(supabase, user.id),
  ]);
  if (diario.error || anterior.error) {
    console.error("[prumo] check-in: ler falhou:", diario.error?.message ?? anterior.error?.message);
    return Response.json({ error: "falha_ao_ler" }, { status: 500 });
  }

  const respostas = perfil.respostas ? sanitizarRespostas(perfil.respostas) : null;
  // Sem saber o que a pessoa usa, o check-in deixaria de perguntar se o corpo reagiu. Quem não tem conta só vê.
  if (user.id !== ID_VISITANTE && !segurancaRespondida(respostas ?? {})) {
    return Response.json({ perguntarSeguranca: "checkin" }, { headers: { "Cache-Control": "no-store" } });
  }
  const linhas = diario.data ?? [];
  const ultimo = anterior.data;
  const diaDoAnterior = ultimo ? hojeEmBrasilia(new Date(String(ultimo.criado_em))) : null;
  return Response.json(
    {
      passos: passosDoCheckin(familiasDasRespostas(respostas), respostas),
      // Sem nenhum registro nos 7 dias, o passo 1 pergunta os dias (versão sem diário).
      diario: linhas.length ? { diasComUso: linhas.filter((linha) => linha.uso === "sim" || linha.uso === "passou_mal").length } : null,
      combinado: combinadoVigente(combinados, hoje),
      anterior: ultimo
        ? {
            acima: acimaDoCombinado(ultimo.dias_uso as number | null, combinadoVigente(combinados, diaDoAnterior as string)),
            passouMal: ultimo.passou_mal === "sim",
          }
        : null,
    },
    semCache,
  );
}

export async function POST(request: Request) {
  const conferido = await conferirFerramenta(request);
  if ("erro" in conferido) return conferido.erro;
  const { user, supabase, perfil, testador } = conferido;
  const corpo = (await request.json().catch(() => null)) as { checkin?: unknown; semana?: unknown } | null;
  const recusa = await conferirPassoDoPedido(supabase, user.id, testador, corpo?.semana, 4);
  if (recusa) return recusa;
  const respostas = perfil.respostas ? sanitizarRespostas(perfil.respostas) : null;
  const familias = familiasDasRespostas(respostas);
  const checkin = sanitizarCheckinPrumo(corpo?.checkin, passosDoCheckin(familias, respostas));
  if (!checkin) return Response.json({ error: "seguranca_invalida" }, { status: 400 });

  const { data: flags, error: erroFlags } = await supabase.from("prumo_perfis").select("autolesao_alerta").eq("user_id", user.id).maybeSingle();
  if (erroFlags) console.error("[prumo] check-in: ler alertas falhou:", erroFlags.message);

  // Duplo toque ou reenvio: o mesmo check-in nos últimos 2 minutos não grava de novo. Não há chave única por semana
  // de propósito: quem responde "nao" no começo e "sim_voltou" depois precisa ter as duas respostas guardadas.
  const { data: recente, error: erroRecente } = await supabase
    .from("prumo_checkins")
    .select("dias_uso, vontade, confianca, phq, seguranca, corpo_reagiu, passou_mal")
    .eq("user_id", user.id)
    .gte("criado_em", new Date(Date.now() - 2 * 60 * 1000).toISOString())
    .order("criado_em", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (erroRecente) console.error("[prumo] check-in: ler recente falhou:", erroRecente.message);
  const repetido = recente && JSON.stringify(recente) === JSON.stringify({ dias_uso: checkin.dias_uso ?? null, vontade: checkin.vontade ?? null, confianca: checkin.confianca ?? null, phq: checkin.phq ?? null, seguranca: checkin.seguranca, corpo_reagiu: checkin.corpo_reagiu ?? null, passou_mal: checkin.passou_mal ?? null });
  if (repetido) return Response.json({ ok: true });

  const { error } = await supabase.from("prumo_checkins").insert({ user_id: user.id, ...checkin });
  if (error) {
    console.error("[prumo] check-in: gravar falhou:", error.message);
    return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
  }

  const mudancas = mudancasDoCheckinPrumo(checkin, { autolesaoAlerta: flags?.autolesao_alerta === true }, familias);
  if (Object.keys(mudancas).length > 0) {
    const { error: erroMudancas } = await supabase.from("prumo_perfis").update(mudancas).eq("user_id", user.id);
    if (erroMudancas) console.error("[prumo] check-in: atualizar alertas falhou:", erroMudancas.message);
  }
  return Response.json({ ok: true });
}
