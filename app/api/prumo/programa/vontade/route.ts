import { readFile } from "node:fs/promises";
import path from "node:path";
import { naoAutorizado, usuarioDaRequisicao } from "@/lib/familia/auth-servidor";
import { lerBlocos } from "@/lib/familia/resultado";
import { acessoAoPrograma } from "@/lib/prumo/acesso";
import { lerModulo } from "@/lib/prumo/conteudo";
import { rotuloDaOpcao, sanitizarRespostas } from "@/lib/prumo/diagnostico";
import { opcoesNaHora, planoInicial, sanitizarDesfecho, sanitizarPlano, tituloDoGatilho } from "@/lib/prumo/plano-vontade";

// Plano para a vontade forte do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T10). Sempre liberado: confere só o
// acesso ao programa e o aceite, nunca a semana (P3-T05, item 6).
// GET: o plano salvo ou, sem ele, o montado a partir do resultado do diagnóstico; o plano do gatilho (P3-T08),
// se houver; e as opções do campo "O que fazer nos primeiros 15 minutos".
// POST { acao: "salvar", plano }: grava por cima (um por pessoa) e marca o item de ação plano_vontade dos
// módulos já começados. POST { acao: "desfecho", desfechos: [{ desfecho, quando }] }: o "Passou?", um ou
// vários (os que ficaram no aparelho sem rede), em prumo_vontades.
// Respostas: 401 sem sessão; 403 com o erro do acesso ou "sem_perfil" (a tela leva para a primeira entrada).

const semCache = { headers: { "Cache-Control": "no-store" } };

// O mesmo arquivo do resultado, lido uma vez por instância.
let blocosGuardados: ReturnType<typeof lerBlocos> | null = null;
async function blocosDoResultado() {
  blocosGuardados ??= lerBlocos(await readFile(path.join(process.cwd(), "content", "prumo", "resultado-blocos.md"), "utf8"));
  return blocosGuardados;
}

async function conferir(request: Request) {
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return { erro: naoAutorizado() };
  const { user, supabase } = sessao;
  const acesso = await acessoAoPrograma(supabase, user);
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

  const [salvo, gatilho, blocos] = await Promise.all([
    supabase.from("prumo_plano_vontade").select("quando, na_hora, contatos, motivo, frase").eq("user_id", user.id).maybeSingle(),
    supabase.from("prumo_plano_gatilho").select("gatilho, plano").eq("user_id", user.id).maybeSingle(),
    blocosDoResultado(),
  ]);
  if (salvo.error) {
    console.error("[prumo] plano da vontade: ler plano falhou:", salvo.error.message);
    return Response.json({ error: "falha_ao_ler" }, { status: 500 });
  }
  if (gatilho.error) console.error("[prumo] plano da vontade: ler plano do gatilho falhou:", gatilho.error.message);

  const plano = salvo.data
    ? sanitizarPlano(salvo.data)
    : planoInicial(perfil.respostas ? sanitizarRespostas(perfil.respostas) : null, blocos);
  const textoDoGatilho = typeof gatilho.data?.gatilho === "string" ? gatilho.data.gatilho : "";
  const planoDoGatilho = typeof gatilho.data?.plano === "string" ? gatilho.data.plano.trim() : "";

  return Response.json(
    {
      plano,
      salvo: Boolean(salvo.data),
      gatilho: planoDoGatilho && textoDoGatilho ? { titulo: tituloDoGatilho(rotuloDaOpcao("gatilhos", textoDoGatilho)), plano: planoDoGatilho } : null,
      opcoes: opcoesNaHora(blocos),
    },
    semCache,
  );
}

// Os itens com a ação plano_vontade (hoje: módulo 1 "vontade", 3 "plano" e 8 "escorregar") dos módulos já
// começados, lidos do markdown para seguir o conteúdo da P2 sem lista à mão.
async function marcarItens(supabase: NonNullable<Awaited<ReturnType<typeof usuarioDaRequisicao>>>["supabase"], userId: string) {
  const { data, error } = await supabase.from("prumo_progresso").select("modulo").eq("user_id", userId);
  if (error) return console.error("[prumo] plano da vontade: ler progresso falhou:", error.message);
  const linhas: Array<{ user_id: string; modulo: number; item: string }> = [];
  for (const { modulo: numero } of data ?? []) {
    const modulo = await lerModulo(Number(numero));
    for (const bloco of modulo?.blocos ?? []) {
      if (bloco.tipo === "exercicio" && bloco.id && bloco.acoes.includes("plano_vontade")) linhas.push({ user_id: userId, modulo: Number(numero), item: bloco.id });
    }
  }
  if (!linhas.length) return;
  const { error: erroItens } = await supabase.from("prumo_exercicios").upsert(linhas, { onConflict: "user_id,modulo,item", ignoreDuplicates: true });
  if (erroItens) console.error("[prumo] plano da vontade: marcar itens falhou:", erroItens.message);
}

export async function POST(request: Request) {
  const conferido = await conferir(request);
  if ("erro" in conferido) return conferido.erro;
  const { user, supabase } = conferido;
  const corpo = (await request.json().catch(() => null)) as { acao?: unknown; plano?: unknown; desfechos?: unknown } | null;

  if (corpo?.acao === "salvar") {
    const plano = sanitizarPlano(corpo.plano);
    const { error } = await supabase
      .from("prumo_plano_vontade")
      .upsert({ user_id: user.id, ...plano, atualizado_em: new Date().toISOString() }, { onConflict: "user_id" });
    if (error) {
      console.error("[prumo] plano da vontade: gravar falhou:", error.message);
      return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
    }
    await marcarItens(supabase, user.id);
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
