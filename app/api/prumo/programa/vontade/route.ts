import { telefoneParaGravar } from "@/lib/telefone";
import { comTelefones } from "@/lib/prumo/telefones";
import { sanitizarGosta } from "@/lib/familia/valorizar";
import { sanitizarFicha } from "@/lib/prumo/fichas";
import { MAXIMO_GOSTA_PRUMO } from "@/lib/prumo/gosta";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { naoAutorizado } from "@/lib/familia/auth-servidor";
import { usuarioDoPrograma } from "@/lib/prumo/visitante";
import { lerBlocos } from "@/lib/familia/resultado";
import { acessoAoPrograma } from "@/lib/prumo/acesso";
import { sanitizarRespostas } from "@/lib/prumo/diagnostico";
import { rotuloDaSituacao } from "@/lib/prumo/diario";
import { marcarItensPorAcao } from "@/lib/prumo/ferramentas-servidor";
import { opcoesNaHora, planoInicial, respondeuQuando, sanitizarDesfecho, sanitizarPlano, semFraseInventada, tituloDoGatilho } from "@/lib/prumo/plano-vontade";

const paraOBanco = (contatos: { nome: string; telefone: string }[]) => contatos.map((contato) => ({ ...contato, telefone: telefoneParaGravar(contato.telefone) }));

// Plano para a vontade forte do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T10). Sempre liberado: confere só o
// acesso ao programa e o aceite, nunca a semana (P3-T05, item 6).
// GET: o plano salvo ou, sem ele, o montado a partir do resultado do diagnóstico; o plano do gatilho (P3-T08),
// se houver; e as opções do campo "O que fazer nos primeiros 15 minutos".
// POST { acao: "salvar", plano }: grava por cima (um por pessoa) e marca o item de ação plano_vontade dos
// módulos já começados. POST { acao: "desfecho", desfechos: [{ desfecho, quando }] }: o "Passou?", um ou
// vários (os que ficaram no aparelho sem rede), em prumo_vontades. POST { acao: "contatos", contatos }: troca só
// as pessoas do plano (usado por "Quem me apoia"), e { acao: "escolhas", escolhas }, o que ela tocou num passo na
// hora da vontade; os dois sem marcar o item de ação do plano.
// Respostas: 401 sem sessão; 403 com o erro do acesso ou "sem_perfil" (a tela leva para a primeira entrada).

const semCache = { headers: { "Cache-Control": "no-store" } };

// O mesmo arquivo do resultado, lido uma vez por instância.
let blocosGuardados: ReturnType<typeof lerBlocos> | null = null;
async function blocosDoResultado() {
  blocosGuardados ??= lerBlocos(comTelefones(await readFile(path.join(process.cwd(), "content", "prumo", "resultado-blocos.md"), "utf8")));
  return blocosGuardados;
}

async function conferir(request: Request) {
  const sessao = await usuarioDoPrograma(request);
  if (!sessao) return { erro: naoAutorizado() };
  const { user, supabase } = sessao;
  const acesso = await acessoAoPrograma(supabase, user, { crise: true });
  if (!acesso.ok) return { erro: Response.json({ error: acesso.erro }, { status: 403 }) };
  const { data: perfil, error } = await supabase.from("prumo_perfis").select("consentimento_dados_em, respostas").eq("user_id", user.id).maybeSingle();
  if (error) {
    console.error("[prumo] plano da vontade: buscar perfil falhou:", error.message);
    return { erro: Response.json({ error: "falha_ao_ler" }, { status: 500 }) };
  }
  if (!perfil?.consentimento_dados_em) return { erro: Response.json({ error: "sem_perfil" }, { status: 403 }) };
  return { user, supabase, perfil };
}

export async function GET(request: Request) {
  const conferido = await conferir(request);
  if ("erro" in conferido) return conferido.erro;
  const { user, supabase, perfil } = conferido;

  const [salvo, gatilho, gosta, blocos, motivos] = await Promise.all([
    supabase.from("prumo_plano_vontade").select("quando, na_hora, contatos, motivo, frase, escolhas").eq("user_id", user.id).maybeSingle(),
    supabase.from("prumo_plano_gatilho").select("gatilho, plano").eq("user_id", user.id).maybeSingle(),
    supabase.from("prumo_lista_gosta").select("itens").eq("user_id", user.id).maybeSingle(),
    blocosDoResultado(),
    supabase.from("prumo_fichas").select("dados").eq("user_id", user.id).eq("ficha", "motivos").maybeSingle(),
  ]);
  if (motivos.error) console.error("[prumo] plano da vontade: ler motivos falhou:", motivos.error.message);
  if (gosta.error) console.error("[prumo] plano da vontade: ler lista do que faz bem falhou:", gosta.error.message);
  if (salvo.error) {
    console.error("[prumo] plano da vontade: ler plano falhou:", salvo.error.message);
    return Response.json({ error: "falha_ao_ler" }, { status: 500 });
  }
  if (gatilho.error) console.error("[prumo] plano da vontade: ler plano do gatilho falhou:", gatilho.error.message);

  const respostas = perfil.respostas ? sanitizarRespostas(perfil.respostas) : null;
  const plano = salvo.data ? semFraseInventada(sanitizarPlano(salvo.data), respostas, blocos) : planoInicial(respostas, blocos);
  // O que ela quer proteger, escrito em "Meus motivos", já entra como motivo: não se pede duas vezes.
  const ficha = sanitizarFicha("motivos", motivos.data?.dados);
  const proteger = ficha?.proteger;
  if (!plano.motivo && typeof proteger === "string") plano.motivo = proteger;
  // O que ela preparou em outras semanas e serve na hora.
  const [outras, pensado, ditas] = await Promise.all([
    supabase.from("prumo_fichas").select("ficha, dados").eq("user_id", user.id).in("ficha", ["decisao", "dia_bom"]),
    supabase.from("prumo_problemas").select("pensamento, resposta").eq("user_id", user.id).not("pensamento", "is", null).order("criado_em", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("prumo_frases").select("frase_nova").eq("user_id", user.id).order("criada_em", { ascending: false }).limit(3),
  ]);
  if (ditas.error) console.error("[prumo] plano da vontade: ler frases falhou:", ditas.error.message);
  if (outras.error) console.error("[prumo] plano da vontade: ler fichas falhou:", outras.error.message);
  if (pensado.error) console.error("[prumo] plano da vontade: ler pensamento falhou:", pensado.error.message);
  const daFicha = (id: "decisao" | "dia_bom") => sanitizarFicha(id, outras.data?.find((linha) => linha.ficha === id)?.dados);
  const comRotulo = (rotulo: string, valor: unknown) => (typeof valor === "string" && valor ? `${rotulo}: ${valor}` : "");
  const juntar = (partes: unknown[]) => partes.filter((parte) => typeof parte === "string" && parte).join(". ");
  const preparou = [
    { rotulo: "Se o pensamento vier", texto: pensado.data?.pensamento && pensado.data?.resposta ? `“${pensado.data.pensamento}”. Você responde: “${pensado.data.resposta}”` : "" },
    { rotulo: "A decisão para ficar de olho", texto: juntar([daFicha("decisao")?.decisao, daFicha("decisao")?.fazer]) },
    { rotulo: "Se for um dia bom", texto: juntar([comRotulo("comemorar com", daFicha("dia_bom")?.quem), comRotulo("onde", daFicha("dia_bom")?.onde), comRotulo("em vez de usar", daFicha("dia_bom")?.fazer)]) },
  ].filter((item) => item.texto);
  const textoDoGatilho = typeof gatilho.data?.gatilho === "string" ? gatilho.data.gatilho : "";
  const planoDoGatilho = typeof gatilho.data?.plano === "string" ? gatilho.data.plano.trim() : "";

  return Response.json(
    {
      plano,
      salvo: Boolean(salvo.data),
      respondeuQuando: respondeuQuando(respostas),
      preparou,
      frases: [...new Set((ditas.data ?? []).map((linha) => linha.frase_nova as string))],
      // O resto de "Meus motivos" que ajuda na hora: aparece junto do motivo.
      motivos: {
        tira: typeof ficha?.tira === "string" ? ficha.tira : "",
        melhor: typeof ficha?.melhor === "string" ? ficha.melhor : "",
      },
      gatilho: planoDoGatilho && textoDoGatilho ? { titulo: tituloDoGatilho(rotuloDaSituacao(textoDoGatilho)), plano: planoDoGatilho } : null,
      opcoes: opcoesNaHora(blocos),
      gosta: sanitizarGosta({ itens: gosta.data?.itens }, MAXIMO_GOSTA_PRUMO)?.itens ?? [],
    },
    semCache,
  );
}

export async function POST(request: Request) {
  const conferido = await conferir(request);
  if ("erro" in conferido) return conferido.erro;
  const { user, supabase, perfil } = conferido;
  const corpo = (await request.json().catch(() => null)) as { acao?: unknown; plano?: unknown; desfechos?: unknown } | null;

  if (corpo?.acao === "salvar") {
    const plano = sanitizarPlano(corpo.plano);
    const { error } = await supabase
      .from("prumo_plano_vontade")
      .upsert({ user_id: user.id, ...plano, contatos: paraOBanco(plano.contatos), atualizado_em: new Date().toISOString() }, { onConflict: "user_id" });
    if (error) {
      console.error("[prumo] plano da vontade: gravar falhou:", error.message);
      return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
    }
    // Hoje: módulo 1 "vontade", 3 "plano" e 8 "escorregar".
    await marcarItensPorAcao(supabase, user.id, ["plano_vontade"]);
    return Response.json({ ok: true, plano });
  }

  // "contatos" e "escolhas" trocam só uma parte do plano, sem marcar o item de ação dele.
  if (corpo?.acao === "contatos" || corpo?.acao === "escolhas") {
    const salvo = await supabase.from("prumo_plano_vontade").select("quando, na_hora, contatos, motivo, frase, escolhas").eq("user_id", user.id).maybeSingle();
    // Sem ler o que já existe, gravar apagaria o plano.
    if (salvo.error) {
      console.error("[prumo] plano da vontade: ler plano falhou:", salvo.error.message);
      return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
    }
    const atual = salvo.data ?? planoInicial(perfil.respostas ? sanitizarRespostas(perfil.respostas) : null, await blocosDoResultado());
    const { contatos, escolhas } = corpo as { contatos?: unknown; escolhas?: unknown };
    const plano = sanitizarPlano({ ...atual, ...(corpo.acao === "contatos" ? { contatos } : { escolhas }) });
    const { error } = await supabase
      .from("prumo_plano_vontade")
      .upsert({ user_id: user.id, ...plano, contatos: paraOBanco(plano.contatos), atualizado_em: new Date().toISOString() }, { onConflict: "user_id" });
    if (error) {
      console.error("[prumo] plano da vontade: gravar parte do plano falhou:", error.message);
      return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
    }
    return Response.json({ ok: true, plano });
  }

  if (corpo?.acao === "desfecho") {
    const desfechos = (Array.isArray(corpo.desfechos) ? corpo.desfechos : []).slice(0, 50).flatMap((item) => {
      const desfecho = sanitizarDesfecho(item);
      return desfecho ? [{ user_id: user.id, ...desfecho }] : [];
    });
    if (!desfechos.length) return Response.json({ error: "desfecho_invalido" }, { status: 400 });
    const { error } = await supabase.from("prumo_vontades").insert(desfechos);
    if (error) {
      console.error("[prumo] plano da vontade: gravar desfecho falhou:", error.message);
      return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
    }
    return Response.json({ ok: true });
  }

  return Response.json({ error: "acao_invalida" }, { status: 400 });
}
