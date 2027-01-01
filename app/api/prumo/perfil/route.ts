import type { User } from "@supabase/supabase-js";
import { naoAutorizado, semLogin, usuarioDaRequisicao } from "@/lib/familia/auth-servidor";
import { normalizarWhatsapp } from "@/lib/familia/whatsapp";
import { acessoAoPrograma } from "@/lib/prumo/acesso";
import {
  PRUMO_CONTATO_HUMANO_LIGADO,
  TEXTO_CONSENTIMENTO_COMUNICACOES_PRUMO,
  TEXTO_CONSENTIMENTO_DADOS_PRUMO,
  TEXTO_CONSENTIMENTO_IA_PRUMO,
} from "@/lib/prumo/config";
import { mudancaDaPreferencia } from "@/lib/prumo/configuracoes";
import { diagnosticoAbreResultado, sanitizarRespostas, segurancaRespondida } from "@/lib/prumo/diagnostico";
import { alertasDasRespostas, alertasParaLigar, respostasDoAparelho } from "@/lib/prumo/perfil";

// Perfil do programa do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T03), no padrão de /api/familia/perfil. Nasce
// no aceite da primeira entrada (/prumo/programa/comecar), com o consentimento de dados obrigatório e os textos
// aceitos gravados com a data. Só tabela prumo_*: nada é lido nem gravado em familia_*.

// Tudo menos o token_avisos, que só vai no link de parar os avisos (P3-T15).
const COLUNAS_DO_PERFIL = [
  "nome",
  "email",
  "whatsapp",
  "consentimento_dados_em",
  "consentimento_ia",
  "consentimento_ia_em",
  "consentimento_comunicacoes",
  "consentimento_comunicacoes_em",
  "contato_humano",
  "contato_humano_em",
  "avisos_email",
  "avisos_whatsapp",
  "respostas",
  "inicio_em",
  "meta",
  "meta_em",
  "autolesao_alerta",
  "autolesao_alerta_em",
  "autolesao_historico",
  "abstinencia_alerta",
  "passou_mal_alerta",
  "criado_em",
].join(", ");

// Nome completo que o provedor mandar (Google ou Facebook). Pelo link no e-mail não vem nome.
function nomeDoProvedor(user: User) {
  const nomeCompleto = (user.user_metadata?.full_name ?? user.user_metadata?.name) as string | undefined;
  return nomeCompleto?.trim().replace(/\s+/g, " ").slice(0, 100) || null;
}

export async function GET(request: Request) {
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return naoAutorizado();
  const { user, supabase } = sessao;
  const acesso = await acessoAoPrograma(supabase, user);
  const { data: perfil, error } = await supabase.from("prumo_perfis").select(COLUNAS_DO_PERFIL).eq("user_id", user.id).maybeSingle();
  if (error) console.error("[prumo] buscar perfil falhou:", error.message);
  return Response.json(
    { perfil: perfil ?? null, acesso: acesso.ok, motivo: acesso.ok ? undefined : acesso.erro, testador: acesso.ok && acesso.testador },
    { headers: { "Cache-Control": "no-store" } },
  );
}

// Com as respostas já no perfil, a cópia criptografada que veio do contato não serve mais.
async function apagarCopia(supabase: NonNullable<Awaited<ReturnType<typeof usuarioDaRequisicao>>>["supabase"], user: User) {
  const email = user.email?.trim().toLowerCase();
  if (!email || !user.email_confirmed_at) return;
  const { error } = await supabase.from("prumo_contatos").update({ respostas_cifradas: null }).eq("email", email);
  if (error) console.error("[prumo] apagar cópia das respostas falhou:", error.message);
}

export async function POST(request: Request) {
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return naoAutorizado();
  const { user, supabase } = sessao;
  const acesso = await acessoAoPrograma(supabase, user);
  if (!acesso.ok) return Response.json({ error: acesso.erro }, { status: 403 });

  const corpo = (await request.json().catch(() => null)) as {
    consentimentoDados?: unknown;
    consentimentoIa?: unknown;
    consentimentoComunicacoes?: unknown;
    contatoHumano?: unknown;
    avisosWhatsapp?: unknown;
    whatsapp?: unknown;
    respostas?: unknown;
    seguranca?: unknown;
  } | null;
  const respostas = corpo?.respostas === undefined ? null : respostasDoAparelho(corpo.respostas);
  const agora = new Date().toISOString();

  const { data: existente, error: erroBusca } = await supabase
    .from("prumo_perfis")
    .select("user_id, respostas")
    .eq("user_id", user.id)
    .maybeSingle();
  if (erroBusca) {
    console.error("[prumo] buscar perfil falhou:", erroBusca.message);
    return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
  }

  const salvas = existente?.respostas ? sanitizarRespostas(existente.respostas) : null;

  // Só as perguntas de segurança da semana 1 (/prumo/diagnostico?volta=programa): juntam com o que já houver.
  // O aceite já cobre as respostas. Os alertas só ligam.
  if (corpo?.seguranca !== undefined) {
    if (!existente) return Response.json({ error: "sem_perfil" }, { status: 403 });
    const novas = sanitizarRespostas(corpo.seguranca);
    if (!segurancaRespondida(novas)) return Response.json({ error: "respostas_incompletas" }, { status: 400 });
    const juntas = { ...salvas, ...novas };
    const { error } = await supabase.from("prumo_perfis").update({ respostas: juntas, ...alertasParaLigar(juntas, agora) }).eq("user_id", user.id);
    if (error) {
      console.error("[prumo] gravar respostas falhou:", error.message);
      return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
    }
    return Response.json({ ok: true });
  }

  // Perfil que já existe: só recebe o diagnóstico completo, e só se ainda não tem um.
  if (existente) {
    if (respostas && !(salvas && diagnosticoAbreResultado(salvas))) {
      const { error } = await supabase
        .from("prumo_perfis")
        .update({ respostas, ...alertasParaLigar(respostas, agora) })
        .eq("user_id", user.id);
      if (error) {
        console.error("[prumo] gravar respostas falhou:", error.message);
        return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
      }
      await apagarCopia(supabase, user);
    }
    return Response.json({ ok: true });
  }

  if (corpo?.consentimentoDados !== true) return Response.json({ error: "sem_consentimento" }, { status: 400 });

  // O WhatsApp só entra se a pessoa ligar o aviso por WhatsApp. Ligado, o número é obrigatório.
  const avisosWhatsapp = corpo.avisosWhatsapp === true;
  const whatsapp = avisosWhatsapp ? normalizarWhatsapp(corpo.whatsapp) : null;
  if (avisosWhatsapp && !whatsapp) return Response.json({ error: "whatsapp_invalido" }, { status: 400 });

  const ia = corpo.consentimentoIa === true;
  const comunicacoes = corpo.consentimentoComunicacoes === true;
  // Caixa 4 (P3-T15): com a chave desligada, o servidor ignora o campo.
  const contatoHumano = PRUMO_CONTATO_HUMANO_LIGADO && corpo.contatoHumano === true;
  const alertas = respostas ? alertasDasRespostas(respostas) : null;
  const { error } = await supabase.from("prumo_perfis").insert({
    user_id: user.id,
    nome: nomeDoProvedor(user),
    email: user.email?.trim().toLowerCase() || null,
    whatsapp,
    consentimento_dados_em: agora,
    consentimento_dados_texto: TEXTO_CONSENTIMENTO_DADOS_PRUMO,
    consentimento_ia: ia,
    consentimento_ia_em: ia ? agora : null,
    consentimento_ia_texto: ia ? TEXTO_CONSENTIMENTO_IA_PRUMO : null,
    consentimento_comunicacoes: comunicacoes,
    consentimento_comunicacoes_em: comunicacoes ? agora : null,
    consentimento_comunicacoes_texto: comunicacoes ? TEXTO_CONSENTIMENTO_COMUNICACOES_PRUMO : null,
    avisos_whatsapp: avisosWhatsapp,
    contato_humano: contatoHumano,
    contato_humano_em: contatoHumano ? agora : null,
    respostas,
    autolesao_alerta: alertas?.autolesao_alerta ?? false,
    autolesao_alerta_em: alertas?.autolesao_alerta ? agora : null,
    abstinencia_alerta: alertas?.abstinencia_alerta ?? false,
    passou_mal_alerta: alertas?.passou_mal_alerta ?? false,
  });
  // Dois cliques no botão: o segundo esbarra no perfil que o primeiro criou.
  if (error && error.code !== "23505") {
    console.error("[prumo] criar perfil falhou:", error.message);
    return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
  }
  if (respostas) await apagarCopia(supabase, user);
  return Response.json({ ok: true });
}

// Uma preferência por vez, da tela de configurações (P3-T16). Só precisa da conta e do perfil, não do acesso ao
// programa: retirar um consentimento é direito de quem tem a conta (LGPD art. 8º, §5º).
export async function PATCH(request: Request) {
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return naoAutorizado();
  const { user, supabase } = sessao;
  if (semLogin(user)) return Response.json({ error: "sem_login" }, { status: 403 });

  const mudanca = mudancaDaPreferencia(await request.json().catch(() => null), new Date().toISOString(), PRUMO_CONTATO_HUMANO_LIGADO);
  if (!mudanca.ok) return Response.json({ error: mudanca.erro }, { status: 400 });

  if (mudanca.precisaDeNumero) {
    const { data: perfil, error } = await supabase.from("prumo_perfis").select("whatsapp").eq("user_id", user.id).maybeSingle();
    if (error) {
      console.error("[prumo] buscar perfil falhou:", error.message);
      return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
    }
    if (!perfil?.whatsapp) return Response.json({ error: "whatsapp_invalido" }, { status: 400 });
  }

  const { data, error } = await supabase.from("prumo_perfis").update(mudanca.dados).eq("user_id", user.id).select("user_id");
  if (error) {
    console.error("[prumo] gravar preferência falhou:", error.message);
    return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
  }
  if (!data?.length) return Response.json({ error: "sem_perfil" }, { status: 403 });
  return Response.json({ ok: true });
}
