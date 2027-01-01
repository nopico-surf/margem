import { sanitizarGosta } from "@/lib/familia/valorizar";
import { sanitizarFicha } from "@/lib/prumo/fichas";
import { MAXIMO_GOSTA_PRUMO } from "@/lib/prumo/gosta";
import { segundaDaSemana } from "@/lib/familia/escala";
import { sanitizarRespostas } from "@/lib/prumo/diagnostico";
import { hojeEmBrasilia } from "@/lib/prumo/diario";
import {
  alertasDoEstado,
  avisosDaEscorregada,
  ID_UUID,
  sanitizarAntes,
  sanitizarCombinado,
  sanitizarEstado,
} from "@/lib/prumo/escorregar";
import { familiasDasRespostas } from "@/lib/prumo/familias";
import { conferirFerramenta, marcarItensPorAcao } from "@/lib/prumo/ferramentas-servidor";
import { sanitizarPlano } from "@/lib/prumo/plano-vontade";

// "Se escorregar" do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T11). Sempre liberado: confere só o acesso ao
// programa e o aceite, nunca a semana (P3-T05, item 6).
// GET: os avisos pela família (versão de apostas do passo 2 e tolerância do passo 3), os contatos do plano para a
// vontade e se há combinado nesta semana (o passo 5 só aparece com ele).
// POST { acao: "estado", estado, id? }: o passo 1. Sem id, cria a linha em prumo_escorregadas e devolve o id; com
// id, troca o estado dela. "Estou passando mal" liga passou_mal_alerta; "Estou pensando em me machucar" liga
// autolesao_alerta (com a data, se ainda não estava ligado) e autolesao_historico.
// POST { acao: "antes", id, antes }: o passo 4. Grava os gatilhos (lista vazia: "Prefiro não contar agora") e
// registra hoje no diário como uso "sim", se ainda não houver registro do dia. Se já houver um com uso, os gatilhos
// se juntam a ele; um dia marcado sem uso não muda.
// POST { acao: "combinado", id, combinado }: o passo 5 ("menos" ou "manter").
// Respostas: 401 sem sessão; 403 com o erro do acesso ou "sem_perfil" (a tela leva para a primeira entrada).

const semCache = { headers: { "Cache-Control": "no-store" } };

const falhaAoSalvar = (mensagem: string) => {
  console.error("[prumo] se escorregar: gravar falhou:", mensagem);
  return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
};

export async function GET(request: Request) {
  const conferido = await conferirFerramenta(request, { crise: true });
  if ("erro" in conferido) return conferido.erro;
  const { user, supabase, perfil } = conferido;

  const [plano, combinado, gosta, fichas] = await Promise.all([
    supabase.from("prumo_plano_vontade").select("contatos").eq("user_id", user.id).maybeSingle(),
    supabase.from("prumo_combinado").select("semana_inicio").eq("user_id", user.id).eq("semana_inicio", segundaDaSemana(hojeEmBrasilia())).maybeSingle(),
    supabase.from("prumo_lista_gosta").select("itens").eq("user_id", user.id).maybeSingle(),
    supabase.from("prumo_fichas").select("ficha, dados").eq("user_id", user.id).in("ficha", ["escorregar", "motivos"]),
  ]);
  if (fichas.error) console.error("[prumo] se escorregar: ler fichas falhou:", fichas.error.message);
  const ficha = (id: "escorregar" | "motivos") => sanitizarFicha(id, fichas.data?.find((linha) => linha.ficha === id)?.dados) ?? {};
  if (gosta.error) console.error("[prumo] se escorregar: ler lista do que faz bem falhou:", gosta.error.message);
  if (plano.error) console.error("[prumo] se escorregar: ler plano da vontade falhou:", plano.error.message);
  if (combinado.error) console.error("[prumo] se escorregar: ler combinado falhou:", combinado.error.message);

  const familias = familiasDasRespostas(perfil.respostas ? sanitizarRespostas(perfil.respostas) : null);
  return Response.json(
    {
      ...avisosDaEscorregada(familias),
      contatos: sanitizarPlano({ contatos: plano.data?.contatos }).contatos,
      combinado: Boolean(combinado.data),
      lugar: ficha("escorregar").lugar,
      mensagem: ficha("escorregar").mensagem,
      forca: ficha("motivos").forca,
      gosta: sanitizarGosta({ itens: gosta.data?.itens }, MAXIMO_GOSTA_PRUMO)?.itens ?? [],
    },
    semCache,
  );
}

export async function POST(request: Request) {
  const conferido = await conferirFerramenta(request, { crise: true });
  if ("erro" in conferido) return conferido.erro;
  const { user, supabase } = conferido;
  const corpo = (await request.json().catch(() => null)) as { acao?: unknown; id?: unknown; estado?: unknown; antes?: unknown; combinado?: unknown } | null;
  const id = typeof corpo?.id === "string" && ID_UUID.test(corpo.id) ? corpo.id : null;

  if (corpo?.acao === "estado") {
    const estado = sanitizarEstado(corpo.estado);
    if (!estado) return Response.json({ error: "estado_invalido" }, { status: 400 });
    let idGravado = id;
    if (id) {
      const { error } = await supabase.from("prumo_escorregadas").update({ estado }).eq("id", id).eq("user_id", user.id);
      if (error) return falhaAoSalvar(error.message);
    } else {
      const { data, error } = await supabase.from("prumo_escorregadas").insert({ user_id: user.id, estado }).select("id").single();
      if (error) return falhaAoSalvar(error.message);
      idGravado = String(data.id);
    }
    const alertas = alertasDoEstado(estado);
    if (alertas) {
      // A data do alerta de autolesão é a primeira: só entra quando ele ainda estava desligado.
      if (estado === "autolesao") {
        const { error } = await supabase
          .from("prumo_perfis")
          .update({ autolesao_alerta_em: new Date().toISOString() })
          .eq("user_id", user.id)
          .eq("autolesao_alerta", false);
        if (error) console.error("[prumo] se escorregar: gravar data do alerta falhou:", error.message);
      }
      const { error } = await supabase.from("prumo_perfis").update(alertas).eq("user_id", user.id);
      if (error) console.error("[prumo] se escorregar: ligar alerta falhou:", error.message);
    }
    await marcarItensPorAcao(supabase, user.id, ["escorregar"]);
    return Response.json({ ok: true, id: idGravado });
  }

  if (corpo?.acao === "antes") {
    if (!id) return Response.json({ error: "id_invalido" }, { status: 400 });
    const antes = sanitizarAntes(corpo.antes);
    const { error } = await supabase.from("prumo_escorregadas").update({ antes: antes.length ? antes : null }).eq("id", id).eq("user_id", user.id);
    if (error) return falhaAoSalvar(error.message);
    const dia = hojeEmBrasilia();
    const { data: registro, error: erroLeitura } = await supabase.from("prumo_diario").select("uso, contexto").eq("user_id", user.id).eq("dia", dia).maybeSingle();
    if (erroLeitura) return falhaAoSalvar(erroLeitura.message);
    const contexto = (registro?.contexto ?? { com_quem: [], onde: [], antes: [], resolveu: [] }) as { antes?: string[] };
    const juntos = { ...contexto, antes: [...new Set([...(contexto.antes ?? []), ...antes])] };
    if (!registro) {
      const { error: erroDiario } = await supabase
        .from("prumo_diario")
        .upsert({ user_id: user.id, dia, uso: "sim", contexto: antes.length ? juntos : null }, { onConflict: "user_id,dia", ignoreDuplicates: true });
      if (erroDiario) return falhaAoSalvar(erroDiario.message);
    } else if (registro.uso !== "nao" && antes.length) {
      const { error: erroDiario } = await supabase.from("prumo_diario").update({ contexto: juntos }).eq("user_id", user.id).eq("dia", dia);
      if (erroDiario) return falhaAoSalvar(erroDiario.message);
    }
    return Response.json({ ok: true });
  }

  if (corpo?.acao === "combinado") {
    const combinado = sanitizarCombinado(corpo.combinado);
    if (!id || !combinado) return Response.json({ error: "combinado_invalido" }, { status: 400 });
    const { error } = await supabase.from("prumo_escorregadas").update({ combinado }).eq("id", id).eq("user_id", user.id);
    if (error) return falhaAoSalvar(error.message);
    return Response.json({ ok: true });
  }

  return Response.json({ error: "acao_invalida" }, { status: 400 });
}
