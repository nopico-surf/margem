import { condicoesBatem } from "@/lib/familia/markdown";
import { sanitizarRespostas } from "@/lib/prumo/diagnostico";
import { familiasDasRespostas } from "@/lib/prumo/familias";
import { metaDoPrograma } from "@/lib/prumo/painel";
import { contarExercicios, exercicioFeito, exercicioOpcional } from "./passos-modulo";
import { naoAutorizado } from "@/lib/familia/auth-servidor";
import { usuarioDoPrograma } from "@/lib/prumo/visitante";
import { dataDoModulo } from "@/lib/familia/oferta";
import { acessoAoPrograma } from "./acesso";
import { lerModulo } from "./conteudo";
import { liberacaoDaSemana, passoLiberado, passosFeitosDaSemana, TOTAL_MODULOS_PRUMO, type Concluidos, type ExerciciosDasSemanas, type Iniciados, type PassosFeitos } from "./painel";

// Só servidor. O que as rotas das ferramentas do programa têm em comum (app/api/prumo/programa/*).

type Supabase = NonNullable<Awaited<ReturnType<typeof usuarioDoPrograma>>>["supabase"];

// Ferramenta fora da trava semanal: confere o acesso e o aceite, nunca a semana.
// Respostas: 401 sem sessão; 403 com o erro do acesso ou "sem_perfil".
export async function conferirFerramenta(request: Request, { crise = false } = {}) {
  const sessao = await usuarioDoPrograma(request);
  if (!sessao) return { erro: naoAutorizado() };
  const { user, supabase } = sessao;
  const acesso = await acessoAoPrograma(supabase, user, { crise });
  if (!acesso.ok) return { erro: Response.json({ error: acesso.erro }, { status: 403 }) };
  const { data: perfil, error } = await supabase
    .from("prumo_perfis")
    .select("consentimento_dados_em, respostas, meta, abstinencia_alerta")
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) {
    console.error("[prumo] ferramenta: buscar perfil falhou:", error.message);
    return { erro: Response.json({ error: "falha_ao_ler" }, { status: 500 }) };
  }
  if (!perfil?.consentimento_dados_em) return { erro: Response.json({ error: "sem_perfil" }, { status: 403 }) };
  return { user, supabase, perfil, testador: acesso.testador };
}

// Ferramenta de um módulo (treino e frases do módulo 5, P3-T12): além do acesso e do aceite, o módulo tem de ter
// chegado, pela mesma regra da rota do módulo (conta de teste abre todos). Respostas como as de conferirFerramenta,
// mais 403 "modulo_nao_chegou".
export async function conferirFerramentaDoModulo(request: Request, numero: number) {
  const sessao = await usuarioDoPrograma(request);
  if (!sessao) return { erro: naoAutorizado() };
  const { user, supabase } = sessao;
  const acesso = await acessoAoPrograma(supabase, user);
  if (!acesso.ok) return { erro: Response.json({ error: acesso.erro }, { status: 403 }) };
  const [perfil, situacao] = await Promise.all([
    supabase.from("prumo_perfis").select("consentimento_dados_em, consentimento_ia, respostas, meta, abstinencia_alerta").eq("user_id", user.id).maybeSingle(),
    situacaoDasSemanas(supabase, user.id),
  ]);
  if (perfil.error || !situacao) {
    console.error("[prumo] ferramenta do módulo: ler perfil ou progresso falhou:", perfil.error?.message);
    return { erro: Response.json({ error: "falha_ao_ler" }, { status: 500 }) };
  }
  if (!perfil.data?.consentimento_dados_em) return { erro: Response.json({ error: "sem_perfil" }, { status: 403 }) };
  // A ferramenta do módulo abre com a semana dele liberada (data e sequência; a publicação não entra aqui).
  const liberacao = liberacaoDaSemana(numero, undefined, situacao.concluidos, situacao.passos, situacao.inicio, acesso.testador);
  if (!liberacao.abre) {
    return { erro: Response.json({ error: liberacao.motivo === "sequencia" ? "semana_anterior_pendente" : "modulo_nao_chegou" }, { status: 403 }) };
  }
  return { user, supabase, perfil: perfil.data, testador: acesso.testador, situacao };
}

// Progresso e passos da conta, no formato das regras de lib/prumo/painel.ts. `null` quando a leitura falha.
export async function situacaoDasSemanas(supabase: Supabase, userId: string) {
  const [progresso, passosDaConta] = await Promise.all([
    supabase.from("prumo_progresso").select("modulo, iniciado_em, concluido_em").eq("user_id", userId),
    supabase.from("prumo_passos").select("modulo, passo").eq("user_id", userId),
  ]);
  if (progresso.error || passosDaConta.error) {
    console.error("[prumo] situação das semanas: ler falhou:", progresso.error?.message ?? passosDaConta.error?.message);
    return null;
  }
  const concluidos: Concluidos = {};
  for (const linha of progresso.data ?? []) concluidos[Number(linha.modulo)] = (linha.concluido_em as string | null) ?? null;
  const passos: PassosFeitos = {};
  for (const linha of passosDaConta.data ?? []) (passos[Number(linha.modulo)] ??= []).push(Number(linha.passo));
  const inicio = (progresso.data?.find((linha) => Number(linha.modulo) === 1)?.iniciado_em as string | undefined) ?? null;
  const iniciados: Iniciados = Object.fromEntries((progresso.data ?? []).map((linha) => [Number(linha.modulo), linha.iniciado_em as string]));
  return { concluidos, passos, inicio, iniciados };
}

// A semana que a tela manda (?semana=N ou corpo): ausente vale null (aberto fora de um passo), inválida vale "invalida".
export function semanaDoPedido(valor: unknown): number | null | "invalida" {
  if (valor === undefined || valor === null || valor === "") return null;
  const numero = Number(valor);
  return Number.isInteger(numero) && numero >= 1 && numero <= TOTAL_MODULOS_PRUMO ? numero : "invalida";
}

// Diário (passo 3) e check-in (passo 4) abertos por um passo da semana: confere a semana e o passo anterior com a
// mesma regra de conferirSemanaDoPasso. Sem semana no pedido, não confere nada (as telas também abrem como ferramenta).
export async function conferirPassoDoPedido(supabase: Supabase, userId: string, testador: boolean, semana: unknown, passo: number) {
  const numero = semanaDoPedido(semana);
  if (numero === null) return null;
  if (numero === "invalida") return Response.json({ error: "semana_invalida" }, { status: 400 });
  return conferirSemanaDoPasso(supabase, userId, testador, numero, passo);
}

// Semana (e, com `passo`, o passo) que a conta pode usar agora: a mesma regra do painel (liberacaoDaSemana e
// passoLiberado). Devolve a resposta de erro, ou null quando está liberado. Conta de teste passa sempre.
// 404 "modulo_invalido" (não publicado), 403 "modulo_nao_chegou" (com chegaEm), "semana_anterior_pendente" e
// "passo_anterior_pendente"; 500 "falha_ao_ler".
export async function conferirSemanaDoPasso(supabase: Supabase, userId: string, testador: boolean, semana: number, passo?: number) {
  if (testador) return null;
  const situacao = await situacaoDasSemanas(supabase, userId);
  if (!situacao) return Response.json({ error: "falha_ao_ler" }, { status: 500 });
  const { concluidos, passos, inicio, iniciados } = situacao;
  const publicado = (await lerModulo(semana))?.publicado === true;
  const liberacao = liberacaoDaSemana(semana, publicado, concluidos, passos, inicio, false);
  if (liberacao.motivo === "nao_publicada") return Response.json({ error: "modulo_invalido" }, { status: 404 });
  if (liberacao.motivo === "data") {
    const chegaEm = dataDoModulo(semana, inicio)?.toISOString() ?? null;
    return Response.json({ error: "modulo_nao_chegou", chegaEm }, { status: 403 });
  }
  if (liberacao.motivo === "sequencia") return Response.json({ error: "semana_anterior_pendente" }, { status: 403 });
  if (passo !== undefined && !passoLiberado(passosFeitosDaSemana(semana, concluidos, passos), passo, iniciados[semana] ?? null)) {
    return Response.json({ error: "passo_anterior_pendente" }, { status: 403 });
  }
  return null;
}

// Marca os itens ":::exercicio" com uma das ações, nos módulos já começados, lidos do markdown para seguir o
// conteúdo da P2 sem lista à mão. A primeira data é a que vale.
export async function marcarItensPorAcao(supabase: Supabase, userId: string, acoes: string[]) {
  const { data, error } = await supabase.from("prumo_progresso").select("modulo").eq("user_id", userId);
  if (error) return console.error("[prumo] marcar itens: ler progresso falhou:", error.message);
  const linhas: Array<{ user_id: string; modulo: number; item: string }> = [];
  for (const { modulo: numero } of data ?? []) {
    const modulo = await lerModulo(Number(numero));
    for (const bloco of modulo?.blocos ?? []) {
      if (bloco.tipo === "exercicio" && bloco.id && !exercicioOpcional(bloco.id) && bloco.acoes.some((acao) => acoes.includes(acao))) linhas.push({ user_id: userId, modulo: Number(numero), item: bloco.id });
    }
  }
  if (!linhas.length) return;
  const { error: erroItens } = await supabase.from("prumo_exercicios").upsert(linhas, { onConflict: "user_id,modulo,item", ignoreDuplicates: true });
  if (erroItens) return console.error("[prumo] marcar itens falhou:", erroItens.message);
  for (const numero of new Set(linhas.map((linha) => linha.modulo))) await marcarPassoDoExercicio(supabase, userId, numero);
}

// O que a pessoa vê nos ":::se" dos exercícios, para o servidor contar os mesmos itens que a tela mostra.
export function contextoDosExercicios(perfil: { respostas?: unknown; meta?: unknown; autolesao_alerta?: unknown; abstinencia_alerta?: unknown; passou_mal_alerta?: unknown } | null | undefined) {
  const respostas = perfil?.respostas ? sanitizarRespostas(perfil.respostas) : null;
  return {
    principal: "",
    problemas: [],
    seguranca: false,
    cautela: false,
    reacao: "",
    escolhas: {},
    familias: familiasDasRespostas(respostas),
    meta: metaDoPrograma(perfil?.meta, respostas) ?? undefined,
    alertas: [
      perfil?.autolesao_alerta === true && "autolesao",
      perfil?.abstinencia_alerta === true && "abstinencia",
      perfil?.passou_mal_alerta === true && "passou_mal",
    ].filter((alerta): alerta is string => Boolean(alerta)),
  };
}

function exerciciosDoModulo(modulo: NonNullable<Awaited<ReturnType<typeof lerModulo>>>, contexto: ReturnType<typeof contextoDosExercicios>) {
  return modulo.blocos.flatMap((bloco) => (bloco.tipo === "exercicio" && condicoesBatem(bloco.condicoes, contexto) ? [bloco] : []));
}

// Ações dos exercícios que a pessoa vê numa semana (o hub de ferramentas convida para elas).
export async function acoesDaSemana(numero: number, contexto: ReturnType<typeof contextoDosExercicios>) {
  const modulo = await lerModulo(numero);
  const acoes = modulo ? exerciciosDoModulo(modulo, contexto).flatMap((bloco) => bloco.acoes) : [];
  // A meta do programa é escolhida dentro da leitura da semana 1, não num exercício.
  return numero === 1 ? [...acoes, "meta_programa"] : acoes;
}

// Exercícios feitos de cada semana que já tem algum (painel do programa).
export async function exerciciosDasSemanas(supabase: Supabase, userId: string, contexto: ReturnType<typeof contextoDosExercicios>) {
  const { data, error } = await supabase.from("prumo_exercicios").select("modulo, item").eq("user_id", userId);
  if (error) console.error("[prumo] painel: ler exercícios falhou:", error.message);
  const porModulo = new Map<number, Record<string, true>>();
  for (const linha of data ?? []) {
    const numero = Number(linha.modulo);
    porModulo.set(numero, { ...porModulo.get(numero), [String(linha.item)]: true });
  }
  const saida: ExerciciosDasSemanas = {};
  for (const [numero, feitos] of porModulo) {
    const modulo = await lerModulo(numero);
    if (!modulo) continue;
    const conta = contarExercicios(exerciciosDoModulo(modulo, contexto), feitos);
    if (conta.feitos > 0) saida[numero] = conta;
  }
  return saida;
}

// Passo 2 da semana: a mesma regra da página do módulo (leitura concluída e exercícios feitos), para quem faz o
// último exercício numa ferramenta e não volta à semana.
async function marcarPassoDoExercicio(supabase: Supabase, userId: string, numero: number) {
  const [situacao, modulo, perfil, feitos] = await Promise.all([
    situacaoDasSemanas(supabase, userId),
    lerModulo(numero),
    supabase.from("prumo_perfis").select("respostas, meta, autolesao_alerta, abstinencia_alerta, passou_mal_alerta").eq("user_id", userId).maybeSingle(),
    supabase.from("prumo_exercicios").select("item").eq("user_id", userId).eq("modulo", numero),
  ]);
  if (!situacao || !modulo || perfil.error || feitos.error || !situacao.concluidos[numero]) return;
  if (!liberacaoDaSemana(numero, undefined, situacao.concluidos, situacao.passos, situacao.inicio, false).abre) return;
  const itens = exerciciosDoModulo(modulo, contextoDosExercicios(perfil.data));
  if (!itens.length || !exercicioFeito(itens, Object.fromEntries((feitos.data ?? []).map((linha) => [linha.item, "feito"])))) return;
  const { error } = await supabase.from("prumo_passos").upsert({ user_id: userId, modulo: numero, passo: 2 }, { onConflict: "user_id,modulo,passo", ignoreDuplicates: true });
  if (error) console.error("[prumo] marcar passo dos exercícios falhou:", error.message);
}
