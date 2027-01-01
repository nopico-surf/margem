import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cacheLife } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import type { Orientation } from "@/lib/gemini";
import { instituicoesPadrao, servicosPublicosPadrao } from "./default-resources";
import { embaralharComSeed } from "./embaralhar";
import { slugsDosProfissionais } from "./slug-profissional";

let client: SupabaseClient | null = null;

export function getServerClient() {
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}

// Leituras chamadas durante a renderização usam throwOnError: assim o cancelamento do fetch no fim do
// prerender chega aqui como o erro original do Next (com digest) e o unstable_rethrow devolve ao Next,
// sem virar log de falha. Sem throwOnError o supabase-js converte tudo em { error } e o digest se perde.
function mensagemDoErro(erro: unknown) {
  return erro instanceof Error ? erro.message : String(erro);
}

export type AcaoContato = { kind: string; label: string; value: string | null };

export type Formacao = { curso: string; instituicao: string | null; nivel: string | null; conclusao: number | null };

export type ProfissionalCadastrado = {
  abordagem?: string | null;
  formacoes?: Formacao[];
  id: string;
  nome: string;
  especialidade: "psicologo" | "psiquiatra" | "assistente_social";
  especialidade_rotulo: string | null;
  registro_profissional: string | null;
  ano_inicio_experiencia: number | null;
  foto_url: string | null;
  bio: string | null;
  tags: string[];
  whatsapp_link: string | null;
  ativo: boolean;
  categoria_resposta_relevante: string | null;
  // Tem onde receber pelo Pix da Margem: o card oferece "Agendar pelo site".
  recebe_pela_margem?: boolean;
  pronome?: "ela" | "ele" | null;
};

export type NaturezaServico = "saude_drogas" | "saude_mental" | "saude_geral" | "assistencia_social" | "seguranca";

export type ServicoPublico = {
  id: string;
  nome: string;
  descricao: string | null;
  natureza: NaturezaServico;
  endereco: string | null;
  categoria_resposta_relevante: string | null;
  acoes: AcaoContato[];
};

export type InstituicaoApoio = {
  id: string;
  nome: string;
  descricao: string | null;
  tipo: "NA" | "AA" | "grupo_apoio" | "outro";
  categoria_resposta_relevante: string | null;
  contatos: AcaoContato[];
};

// Lista explícita: telefone, email, localizacao, token_apoio e o caminho do cadastro (status, datas,
// observação) existem na tabela mas nunca podem chegar ao navegador.
const COLUNAS_PROFISSIONAL =
  "id, nome, especialidade, especialidade_rotulo, registro_profissional, ano_inicio_experiencia, foto_url, bio, tags, whatsapp_link, ativo, categoria_resposta_relevante, abordagem, formacoes, recebe_pela_margem, pronome";

// Quem aparece no site (docs/apoio-telas.md): quem já estava na Margem antes da cobrança (gratuito), ou
// quem pagou (status ativo ou inadimplente) e ainda está dentro do mês pago (pago_ate) mais 7 dias de
// tolerância. O status entra no filtro pra que recusar ou cancelar na mão tire do ar na hora. O mês pago fica no ar
// inteiro mesmo sem o Pix Automático autorizado; estorno zera pago_ate. A coluna "ativo" continua sendo a
// pausa manual e vale junto. A ordem dos perfis nunca depende do plano.
const DIAS_TOLERANCIA = 7;
function filtroPerfilNoAr() {
  const limite = new Date(Date.now() - DIAS_TOLERANCIA * 24 * 60 * 60 * 1000).toISOString();
  return `status.eq.gratuito,and(status.in.(ativo,inadimplente),pago_ate.gt.${limite})`;
}

export async function buscarProfissionaisPorCategoria(categoria: string, sessaoId?: string) {
  const supabase = getServerClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("profissionais_cadastrados")
    .select(COLUNAS_PROFISSIONAL)
    .eq("categoria_resposta_relevante", categoria)
    .eq("ativo", true)
    .or(filtroPerfilNoAr())
    .order("nome");
  if (error) console.error("[supabase] buscarProfissionaisPorCategoria falhou:", error.message);
  const profissionais = (data ?? []) as ProfissionalCadastrado[];
  return sessaoId ? embaralharComSeed(profissionais, sessaoId) : profissionais;
}

// Com cache a lista entra no shell da /profissionais. Edição no Supabase aparece em até 1h: 55 min de
// servidor (expire) mais 5 min em que o navegador reaproveita a página (stale), sem webhook.
export async function buscarTodosProfissionaisAtivos() {
  "use cache";
  const supabase = getServerClient();
  // Falha não pode ficar 1h no cache como lista vazia: o perfil 'seconds' tira a lista do shell e ela
  // volta a ser buscada na requisição até a próxima revalidação dar certo.
  if (!supabase) {
    cacheLife("seconds");
    return [];
  }
  try {
    const { data } = await supabase
      .from("profissionais_cadastrados")
      .select(COLUNAS_PROFISSIONAL)
      .eq("ativo", true)
      .or(filtroPerfilNoAr())
      .order("nome")
      .throwOnError();
    cacheLife({ stale: 300, revalidate: 1800, expire: 3300 });
    return data as ProfissionalCadastrado[];
  } catch (erro) {
    unstable_rethrow(erro);
    console.error("[supabase] buscarTodosProfissionaisAtivos falhou:", mensagemDoErro(erro));
    cacheLife("seconds");
    return [];
  }
}

export async function buscarProfissionalPorSlug(slug: string) {
  const profissionais = await buscarTodosProfissionaisAtivos();
  return slugsDosProfissionais(profissionais).find((item) => item.slug === slug)?.profissional ?? null;
}

export async function buscarServicosPublicosPorCategoria(categoria: string) {
  const supabase = getServerClient();
  if (!supabase) return servicosPublicosPadrao.filter((servico) => servico.categoria_resposta_relevante === categoria);
  const { data, error } = await supabase
    .from("servicos_publicos")
    .select("*")
    .eq("categoria_resposta_relevante", categoria)
    .eq("ativo", true)
    // natureza é enum: o Postgres ordena pela ordem de declaração dos valores, que é a ordem de exibição.
    .order("natureza")
    .order("ordem")
    .order("id");
  if (error) console.error("[supabase] buscarServicosPublicosPorCategoria falhou:", error.message);
  return (data ?? []) as ServicoPublico[];
}

export async function buscarInstituicoesPorCategoria(categoria: string) {
  const supabase = getServerClient();
  if (!supabase) return instituicoesPadrao.filter((instituicao) => instituicao.categoria_resposta_relevante === categoria);
  const { data, error } = await supabase
    .from("instituicoes_apoio")
    .select("*")
    .eq("categoria_resposta_relevante", categoria)
    .eq("ativo", true)
    .order("ordem")
    .order("id");
  if (error) console.error("[supabase] buscarInstituicoesPorCategoria falhou:", error.message);
  return (data ?? []) as InstituicaoApoio[];
}

// As duas listas da /redes-de-apoio. São as mesmas que a /conversa mostra (categoria padrão), com a
// mesma ordem, só que em cache como a lista de profissionais: a tela entra no shell e não depende de
// sessão. Edição no Supabase aparece em até 1h. Falha não pode ficar 1h no cache como lista vazia.
export async function buscarRedesPublicas(categoria: string) {
  "use cache";
  const supabase = getServerClient();
  if (!supabase) {
    cacheLife("seconds");
    return servicosPublicosPadrao.filter((servico) => servico.categoria_resposta_relevante === categoria);
  }
  try {
    const { data } = await supabase
      .from("servicos_publicos")
      .select("*")
      .eq("categoria_resposta_relevante", categoria)
      .eq("ativo", true)
      // natureza é enum: o Postgres ordena pela ordem de declaração dos valores, que é a ordem de exibição.
      .order("natureza")
      .order("ordem")
      .order("id")
      .throwOnError();
    cacheLife({ stale: 300, revalidate: 1800, expire: 3300 });
    return data as ServicoPublico[];
  } catch (erro) {
    unstable_rethrow(erro);
    console.error("[supabase] buscarRedesPublicas falhou:", mensagemDoErro(erro));
    cacheLife("seconds");
    return [];
  }
}

export async function buscarRedesIndependentes(categoria: string) {
  "use cache";
  const supabase = getServerClient();
  if (!supabase) {
    cacheLife("seconds");
    return instituicoesPadrao.filter((instituicao) => instituicao.categoria_resposta_relevante === categoria);
  }
  try {
    const { data } = await supabase
      .from("instituicoes_apoio")
      .select("*")
      .eq("categoria_resposta_relevante", categoria)
      .eq("ativo", true)
      .order("ordem")
      .order("id")
      .throwOnError();
    cacheLife({ stale: 300, revalidate: 1800, expire: 3300 });
    return data as InstituicaoApoio[];
  } catch (erro) {
    unstable_rethrow(erro);
    console.error("[supabase] buscarRedesIndependentes falhou:", mensagemDoErro(erro));
    cacheLife("seconds");
    return [];
  }
}

export async function registrarConsentimento(sessaoId: string) {
  const supabase = getServerClient();
  if (!supabase) return;
  // Uma de cada vez: a linha de auditoria aponta para a sessão, que precisa existir antes.
  const sessao = await supabase.from("sessoes").upsert({ id: sessaoId, consentimento_lgpd: true });
  const auditoria = await supabase.from("auditoria_sessoes").insert({ sessao_id: sessaoId, acao: "criada" });
  if (sessao.error) console.error("[supabase] registrarConsentimento (sessoes) falhou:", sessao.error.message);
  if (auditoria.error) console.error("[supabase] registrarConsentimento (auditoria_sessoes) falhou:", auditoria.error.message);
}

// Com cache a resposta do card entra no prerender de /conversa/[slug] e chega pronta no HTML (antes
// chegava no fim do arquivo, depois do "Preparando informações"). Edição no Supabase aparece em até
// 1h, como a dos profissionais. Falha ou resposta ausente não ficam no cache: o perfil 'seconds'
// tira do prerender e a busca volta a acontecer na requisição.
export async function buscarRespostaPorChave(chaveBusca: string) {
  "use cache";
  const supabase = getServerClient();
  if (!supabase) {
    cacheLife("seconds");
    return null;
  }
  try {
    const { data } = await supabase.from("respostas").select("*").eq("chave_busca", chaveBusca).maybeSingle().throwOnError();
    if (data) cacheLife({ stale: 300, revalidate: 1800, expire: 3300 });
    else cacheLife("seconds");
    return data as (Orientation & { id: string }) | null;
  } catch (erro) {
    unstable_rethrow(erro);
    console.error("[supabase] buscarRespostaPorChave falhou:", mensagemDoErro(erro));
    cacheLife("seconds");
    return null;
  }
}

// Resposta do Gemini é gravada sem chave_busca: o campo livre não reaproveita resposta salva (a chave é
// única e só os cards buscam por ela). O texto que gerou a resposta fica em historico_interacoes.
export async function salvarRespostaGerada(orientation: Orientation) {
  const supabase = getServerClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("respostas")
    .insert({
      origem: "gerada_gemini",
      chave_busca: null,
      acolhimento: orientation.acolhimento,
      orientacao: orientation.orientacao,
      pilula_espiritual: orientation.pilula_espiritual,
      checklist_agora: orientation.checklist_agora,
      checklist_proximo: orientation.checklist_proximo,
      perguntas_aprofundamento: orientation.perguntas_aprofundamento,
    })
    .select("id")
    .single();
  if (error) console.error("[supabase] salvarRespostaGerada falhou:", error.message);
  return data?.id as string | undefined;
}

// Quando o Gemini falha, a interação é registrada com resposta_id vazio e sem "recebeu_orientacao" na auditoria.
// tempoGeminiMs/geminiFalhou/motivoFalha ficam vazios quando a interação veio de card ou de cache (não chamou o Gemini).
export async function registrarInteracao(params: {
  sessaoId: string;
  tipo: "card" | "campo_aberto" | "pergunta_aprofundamento";
  texto: string;
  respostaId?: string | null;
  foiCacheHit: boolean;
  recebeuOrientacao?: boolean;
  tempoGeminiMs?: number | null;
  geminiFalhou?: boolean | null;
  motivoFalha?: string | null;
}) {
  const supabase = getServerClient();
  if (!supabase) return;
  // garante que a sessão existe mesmo se o consentimento não tiver sido gravado antes (ex: localStorage antigo).
  // Nasce com false: só registrarConsentimento (o clique em Aceitar) grava true, pra coluna valer como prova de aceite.
  const sessao = await supabase.from("sessoes").upsert({ id: params.sessaoId, consentimento_lgpd: false }, { onConflict: "id", ignoreDuplicates: true });
  if (sessao.error) console.error("[supabase] registrarInteracao (sessoes) falhou:", sessao.error.message);
  const [historico, auditoria] = await Promise.all([
    supabase.from("historico_interacoes").insert({
      sessao_id: params.sessaoId,
      tipo: params.tipo,
      texto_original: params.texto,
      resposta_id: params.respostaId ?? null,
      foi_cache_hit: params.foiCacheHit,
      tempo_gemini_ms: params.tempoGeminiMs ?? null,
      gemini_falhou: params.geminiFalhou ?? null,
      motivo_falha: params.motivoFalha ?? null,
    }),
    params.recebeuOrientacao === false ? null : supabase.from("auditoria_sessoes").insert({ sessao_id: params.sessaoId, acao: "recebeu_orientacao" }),
  ]);
  if (historico.error) console.error("[supabase] registrarInteracao (historico_interacoes) falhou:", historico.error.message);
  if (auditoria?.error) console.error("[supabase] registrarInteracao (auditoria_sessoes) falhou:", auditoria.error.message);
}

