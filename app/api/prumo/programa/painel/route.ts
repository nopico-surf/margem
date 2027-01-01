import { naoAutorizado } from "@/lib/familia/auth-servidor";
import { usuarioDoPrograma } from "@/lib/prumo/visitante";
import { checkinPendente } from "@/lib/familia/checkin";
import { acessoAoPrograma } from "@/lib/prumo/acesso";
import { sessaoPendenteDoPrumo } from "@/lib/prumo/compra-servidor";
import { acoesDaSemana, contextoDosExercicios, exerciciosDasSemanas } from "@/lib/prumo/ferramentas-servidor";
import { sanitizarRespostas } from "@/lib/prumo/diagnostico";
import { diasRegistraveis, hojeEmBrasilia, tipoDeQuantidade } from "@/lib/prumo/diario";
import { familiasDasRespostas } from "@/lib/prumo/familias";
import { FICHAS_NO_PAINEL, ferramentasDasAcoes, ferramentasFeitasEm, ferramentasIniciadas, metaDoPrograma, semanaDoConvite, TOTAL_MODULOS_PRUMO, type LeiturasDasFerramentas } from "@/lib/prumo/painel";

// Painel do programa do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T04): leitura única, com tudo o que o painel
// precisa de uma vez. Só tabela prumo_*. A primeira visita grava prumo_perfis.inicio_em (base do check-in).
// Respostas: 401 sem sessão; 403 com o erro do acesso (sem_login, sem_acesso) ou "sem_perfil" quando a conta
// tem acesso mas ainda não aceitou (a tela leva para /prumo/programa/comecar).

const DIAS = new Set(["seg", "ter", "qua", "qui", "sex", "sab", "dom"]);
const DATA = /^\d{4}-\d{2}-\d{2}$/;

function lista(valor: unknown, valida: (item: unknown) => boolean) {
  return Array.isArray(valor) ? valor.filter(valida) : [];
}

export async function GET(request: Request) {
  const sessao = await usuarioDoPrograma(request);
  if (!sessao) return naoAutorizado();
  const { user, supabase } = sessao;
  const acesso = await acessoAoPrograma(supabase, user);
  if (!acesso.ok) return Response.json({ error: acesso.erro }, { status: 403 });

  const { data: perfil, error } = await supabase
    .from("prumo_perfis")
    .select("consentimento_dados_em, respostas, inicio_em, meta, meta_em, autolesao_alerta, abstinencia_alerta, passou_mal_alerta")
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) {
    console.error("[prumo] painel: buscar perfil falhou:", error.message);
    return Response.json({ error: "falha_ao_ler" }, { status: 500 });
  }
  if (!perfil?.consentimento_dados_em) return Response.json({ error: "sem_perfil" }, { status: 403 });

  // Primeira visita: só grava se ainda não tem, para dois carregamentos juntos não trocarem a data.
  let inicioEm = (perfil.inicio_em as string | null) ?? null;
  if (!inicioEm) {
    inicioEm = new Date().toISOString();
    const { error: erroInicio } = await supabase.from("prumo_perfis").update({ inicio_em: inicioEm }).eq("user_id", user.id).is("inicio_em", null);
    if (erroInicio) console.error("[prumo] painel: gravar inicio_em falhou:", erroInicio.message);
  }

  const diasDoDiario = diasRegistraveis(hojeEmBrasilia());
  const [progresso, passosDaConta, ultimoCheckin, combinado, diario, metaSemana, sessaoPendente] = await Promise.all([
    supabase.from("prumo_progresso").select("modulo, iniciado_em, concluido_em").eq("user_id", user.id),
    supabase.from("prumo_passos").select("modulo, passo, concluido_em").eq("user_id", user.id),
    supabase.from("prumo_checkins").select("criado_em").eq("user_id", user.id).order("criado_em", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("prumo_combinado").select("semana_inicio, tipo, dias, limite, dias_feitos").eq("user_id", user.id).order("semana_inicio", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("prumo_diario").select("dia").eq("user_id", user.id).in("dia", diasDoDiario),
    supabase.from("prumo_meta_semana").select("area, texto, dias, semana_inicio, dias_feitos").eq("user_id", user.id).eq("status", "ativa").maybeSingle(),
    sessaoPendenteDoPrumo(supabase, user.id),
  ]);
  // Hub de ferramentas: a presença de dado em cada ferramenta (regra em ferramentasIniciadas) e a última data.
  const ultimo = (tabela: string, colunas: string, data: string) =>
    supabase.from(tabela).select(colunas).eq("user_id", user.id).order(data, { ascending: false }).limit(1);
  const [planoVontade, planoGatilho, frases, rede, gosta, problema, pensamento, algumDiario, algumCombinado, cuidado, fichas] = await Promise.all([
    supabase.from("prumo_plano_vontade").select("quando, na_hora, contatos, motivo, frase").eq("user_id", user.id).maybeSingle(),
    supabase.from("prumo_plano_gatilho").select("gatilho, plano, atualizado_em").eq("user_id", user.id).maybeSingle(),
    ultimo("prumo_frases", "criada_em", "criada_em"),
    supabase.from("prumo_rede").select("nomes, mensagens, grupos, atualizado_em").eq("user_id", user.id).maybeSingle(),
    supabase.from("prumo_lista_gosta").select("itens, atualizado_em").eq("user_id", user.id).maybeSingle(),
    supabase.from("prumo_problemas").select("criado_em").eq("user_id", user.id).is("pensamento", null).order("criado_em", { ascending: false }).limit(1),
    supabase.from("prumo_problemas").select("criado_em").eq("user_id", user.id).not("pensamento", "is", null).order("criado_em", { ascending: false }).limit(1),
    ultimo("prumo_diario", "dia", "dia"),
    ultimo("prumo_combinado", "criado_em", "semana_inicio"),
    ultimo("prumo_meta_semana", "atualizado_em", "atualizado_em"),
    supabase.from("prumo_fichas").select("ficha, atualizado_em").eq("user_id", user.id),
  ]);
  type Lista = { data: unknown[] | null; error: unknown };
  const daLista = (leitura: Lista, data: string) => {
    const linha = leitura.data?.[0] as Record<string, unknown> | undefined;
    return { falhou: !!leitura.error, dado: !!linha, em: (linha?.[data] as string | undefined) ?? null };
  };
  const daLinha = (leitura: { data: Record<string, unknown> | null; error: unknown }) => ({
    falhou: !!leitura.error,
    dado: leitura.data,
    em: (leitura.data?.atualizado_em as string | undefined) ?? null,
  });
  const leituras = {
    vontade: { falhou: !!planoVontade.error, dado: planoVontade.data },
    mapa: daLinha(planoGatilho),
    combinado: daLista(algumCombinado, "criado_em"),
    meta: { falhou: false, dado: typeof perfil.meta === "string" && perfil.meta.length > 0, em: (perfil.meta_em as string | null) ?? null },
    frases: daLista(frases, "criada_em"),
    // O diário tem o selo próprio ("Último registro").
    diario: { falhou: !!algumDiario.error, dado: (algumDiario.data ?? []).length > 0 },
    checkin: { falhou: !!ultimoCheckin.error, dado: !!ultimoCheckin.data, em: (ultimoCheckin.data?.criado_em as string | undefined) ?? null },
    rede: daLinha(rede),
    gosta: daLinha(gosta),
    problema: daLista(problema, "criado_em"),
    pensamento: daLista(pensamento, "criado_em"),
    cuidado: daLista(cuidado, "atualizado_em"),
    ...Object.fromEntries(
      FICHAS_NO_PAINEL.map((id) => {
        const linha = (fichas.data ?? []).find((ficha) => ficha.ficha === id);
        return [id, { falhou: !!fichas.error, dado: !!linha, em: (linha?.atualizado_em as string | undefined) ?? null }];
      }),
    ),
  } as LeiturasDasFerramentas;
  const iniciadas = ferramentasIniciadas(leituras);
  for (const [nome, leitura] of [["progresso", progresso], ["passos", passosDaConta], ["check-in", ultimoCheckin], ["combinado", combinado], ["diário", diario], ["meta da semana", metaSemana]] as const) {
    if (leitura.error) console.error(`[prumo] painel: ler ${nome} falhou:`, leitura.error.message);
  }

  const concluidos: Record<number, string | null> = {};
  for (const linha of progresso.data ?? []) {
    const modulo = Number(linha.modulo);
    if (Number.isInteger(modulo) && modulo >= 1 && modulo <= TOTAL_MODULOS_PRUMO) concluidos[modulo] = (linha.concluido_em as string | null) ?? null;
  }

  // Os 7 dias de cada semana contam do dia em que a semana 1 foi começada.
  const inicioSemana1 = (progresso.data?.find((linha) => Number(linha.modulo) === 1)?.iniciado_em as string | undefined) ?? null;

  // Passos feitos de cada semana (redesenho do painel). Falha na leitura vira lista vazia, já registrada acima.
  const passos: Record<number, number[]> = {};
  const passosEm: Record<number, Record<number, string>> = {};
  for (const linha of passosDaConta.data ?? []) {
    const modulo = Number(linha.modulo);
    const passo = Number(linha.passo);
    if (Number.isInteger(modulo) && modulo >= 1 && modulo <= TOTAL_MODULOS_PRUMO && Number.isInteger(passo) && passo >= 1 && passo <= 4) {
      (passos[modulo] ??= []).push(passo);
      (passosEm[modulo] ??= {})[passo] = linha.concluido_em as string;
    }
  }

  // O combinado mais recente: a tela, com a data do aparelho, mostra só o da semana de hoje.
  const ultimoCombinado = combinado.data
    ? {
        semanaInicio: String(combinado.data.semana_inicio),
        tipo: String(combinado.data.tipo),
        limite: typeof combinado.data.limite === "string" ? combinado.data.limite : null,
        dias: lista(combinado.data.dias, (dia) => typeof dia === "string" && DIAS.has(dia)),
        diasFeitos: lista(combinado.data.dias_feitos, (data) => typeof data === "string" && DATA.test(data)),
      }
    : null;

  const respostas = perfil.respostas ? sanitizarRespostas(perfil.respostas) : null;

  return Response.json(
    {
      testador: acesso.testador,
      inicioSemana1,
      autolesaoAlerta: perfil.autolesao_alerta === true,
      abstinenciaAlerta: perfil.abstinencia_alerta === true,
      familias: familiasDasRespostas(respostas),
      // P4-T03: comprou o acompanhamento e ainda não escolheu o psicólogo da primeira sessão.
      sessaoPendente,
      meta: metaDoPrograma(perfil.meta, respostas),
      // Sem a leitura do check-in, ninguém tem check-in pendente.
      checkinPendente: !ultimoCheckin.error && checkinPendente(inicioEm, (ultimoCheckin.data?.criado_em as string | null) ?? null),
      concluidos,
      // Começo de cada semana, para saber quando dá para contar a semana.
      iniciados: Object.fromEntries((progresso.data ?? []).map((linha) => [Number(linha.modulo), linha.iniciado_em as string])),
      passos,
      exercicios: await exerciciosDasSemanas(supabase, user.id, contextoDosExercicios(perfil)),
      iniciadas,
      feitasEm: ferramentasFeitasEm(leituras),
      daSemana: ferramentasDasAcoes(await acoesDaSemana(semanaDoConvite(concluidos, passos, inicioSemana1), contextoDosExercicios(perfil))),
      passosEm,
      // O dia mais recente do diário, para o selo "Feito hoje / ontem / dia X".
      ultimoRegistro: algumDiario.data?.[0] ? String((algumDiario.data[0] as unknown as { dia: string }).dia) : null,
      combinado: ultimoCombinado,
      metaSemana: metaSemana.data ?? null,
      // Cartão 8 (P3-T06): a pergunta de quantidade pela família principal e os dias já registrados.
      diario: {
        tipo: tipoDeQuantidade(familiasDasRespostas(respostas)[0] ?? null),
        registrados: (diario.data ?? []).map((linha) => String(linha.dia)).filter((dia) => diasDoDiario.includes(dia)),
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
