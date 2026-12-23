// Só servidor. Avisos do programa por e-mail (Resend) e WhatsApp (API oficial da Meta), fila P3-T15. Cópia de
// lib/familia/avisos.ts sobre prumo_perfis e prumo_avisos (o Prumo não altera o Fôlego). Dois avisos: o acesso
// liberado (só e-mail, antes de existir perfil) e a leitura da semana, que leva ao painel. Não existe aviso de check-in.
// Os dois canais ficam desligados até AVISOS_EMAIL_ATIVO=1 e AVISOS_WHATSAPP_ATIVO=1. As regras e os textos puros
// estão em avisos-regras.ts, que tem teste.
import { getServerClient } from "@/lib/supabase";
import estilo from "@/lib/familia/avisos-estilo.json";
import { enviarEmailSimples } from "@/lib/familia/avisos";
import { dataDoModulo, moduloChegou } from "@/lib/familia/oferta";
import { HREF_PAINEL_PRUMO, PRUMO_CONTATO_HUMANO_LIGADO } from "./config";
import { liberacaoDaSemana } from "./painel";
import {
  canaisDoPerfil,
  listaDoContato,
  MODELO_WHATSAPP_MODULO,
  mensagemAcessoLiberado,
  mensagemLeituraNova,
  montarEmail,
  parametrosWhatsappLeitura,
  primeiroNome,
  semanaDoContato,
  type Canal,
  type Mensagem,
  type PessoaDoContato,
} from "./avisos-regras";

const SITE = "https://somosmargem.com.br";
const DIA_MS = 24 * 60 * 60 * 1000;
const API_WHATSAPP = process.env.WHATSAPP_API_VERSAO || "v21.0";
// O cron roda todo dia; a leitura só é avisada se chegou há pouco, pra uma leitura antiga não virar fila.
const JANELA_DO_MODULO_MS = 3 * DIA_MS;

export const emailAtivo = () => process.env.AVISOS_EMAIL_ATIVO === "1";
export const whatsappAtivo = () => process.env.AVISOS_WHATSAPP_ATIVO === "1";
const controles = () => ({ emailAtivo: emailAtivo(), whatsappAtivo: whatsappAtivo() });

type PerfilDeAviso = {
  user_id: string;
  email: string | null;
  nome: string | null;
  whatsapp: string | null;
  avisos_email: boolean;
  avisos_whatsapp: boolean;
  autolesao_alerta: boolean;
  token_avisos: string;
};

const COLUNAS = "user_id, email, nome, whatsapp, avisos_email, avisos_whatsapp, autolesao_alerta, token_avisos";

function linkParar(token: string, canal: Canal) {
  return `${SITE}/api/prumo/avisos/parar?token=${token}&canal=${canal}`;
}

async function mandarEmail(para: string | null, mensagem: Mensagem, urlParar: string | null): Promise<boolean> {
  const chave = process.env.RESEND_API_KEY;
  const remetente = process.env.AVISOS_EMAIL_REMETENTE;
  if (!chave || !remetente || !para) {
    console.error("[prumo] aviso por e-mail sem configuração completa");
    return false;
  }
  const { html, texto } = montarEmail(mensagem, urlParar, estilo);
  try {
    const resposta = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${chave}` },
      body: JSON.stringify({
        from: remetente,
        to: [para],
        subject: mensagem.assunto,
        html,
        text: texto,
        ...(urlParar ? { headers: { "List-Unsubscribe": `<${urlParar}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } } : {}),
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!resposta.ok) console.error("[prumo] resend respondeu", resposta.status);
    return resposta.ok;
  } catch (erro) {
    console.error("[prumo] resend falhou:", erro instanceof Error ? erro.message : "erro");
    return false;
  }
}

async function mandarWhatsapp(perfil: PerfilDeAviso, modelo: string, parametros: string[]): Promise<boolean> {
  const token = process.env.WHATSAPP_TOKEN;
  const numeroId = process.env.WHATSAPP_NUMERO_ID;
  if (!token || !numeroId || !perfil.whatsapp) {
    console.error("[prumo] aviso por WhatsApp sem configuração completa");
    return false;
  }
  try {
    const resposta = await fetch(`https://graph.facebook.com/${API_WHATSAPP}/${numeroId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: perfil.whatsapp.replace(/\D/g, ""),
        type: "template",
        template: {
          name: modelo,
          language: { code: "pt_BR" },
          components: [{ type: "body", parameters: parametros.map((text) => ({ type: "text", text })) }],
        },
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!resposta.ok) console.error("[prumo] whatsapp respondeu", resposta.status);
    return resposta.ok;
  } catch (erro) {
    console.error("[prumo] whatsapp falhou:", erro instanceof Error ? erro.message : "erro");
    return false;
  }
}

// Reserva o registro antes de enviar: com dois webhooks ao mesmo tempo, só um passa. Se o envio falha, a reserva
// sai e o próximo cron tenta de novo.
async function enviarUmaVez(userId: string, tipo: "acesso" | "modulo", referencia: string, canal: Canal, enviar: () => Promise<boolean>) {
  const supabase = getServerClient();
  if (!supabase) return;
  const { error } = await supabase.from("prumo_avisos").insert({ user_id: userId, tipo, referencia, canal });
  if (error) {
    if (error.code !== "23505") console.error("[prumo] registrar aviso falhou:", error.message);
    return;
  }
  const enviado = await enviar();
  if (!enviado) await supabase.from("prumo_avisos").delete().eq("user_id", userId).eq("tipo", tipo).eq("referencia", referencia).eq("canal", canal);
}

async function buscarPerfilDeAviso(userId: string): Promise<PerfilDeAviso | null> {
  const supabase = getServerClient();
  if (!supabase) return null;
  const { data, error } = await supabase.from("prumo_perfis").select(COLUNAS).eq("user_id", userId).maybeSingle();
  if (error) {
    console.error("[prumo] ler perfil para aviso falhou:", error.message);
    return null;
  }
  return (data as PerfilDeAviso | null) ?? null;
}

// Aviso do acesso: logo depois que o Pix confirma e a linha de prumo_acessos nasce. Nessa hora ainda não há perfil
// (ele nasce no aceite), então vai só por e-mail, para o e-mail da conta, sem WhatsApp e sem link de parar.
export async function avisarAcessoLiberado(userId: string) {
  try {
    if (!emailAtivo()) {
      console.log("[prumo] avisos por e-mail desligados, aviso de acesso não enviado");
      return;
    }
    const supabase = getServerClient();
    if (!supabase) return;
    const { data, error } = await supabase.auth.admin.getUserById(userId);
    const usuario = data?.user;
    if (error || !usuario?.email) {
      if (error) console.error("[prumo] ler conta para aviso falhou:", error.message);
      return;
    }
    const meta = (usuario.user_metadata ?? {}) as { full_name?: unknown; name?: unknown };
    const nome = primeiroNome(typeof meta.full_name === "string" ? meta.full_name : typeof meta.name === "string" ? meta.name : null);
    const mensagem = mensagemAcessoLiberado(nome, `${SITE}${HREF_PAINEL_PRUMO}`);
    await enviarUmaVez(userId, "acesso", "acesso", "email", () => mandarEmail(usuario.email as string, mensagem, null));
  } catch (erro) {
    console.error("[prumo] aviso de acesso falhou:", erro instanceof Error ? erro.message : "erro");
  }
}

// Aviso da leitura nova, do cron: leva ao painel, que mostra o check-in pendente. Devolve se mandou por algum canal.
export async function avisarLeituraNova(perfil: PerfilDeAviso, numero: number) {
  const link = `${SITE}${HREF_PAINEL_PRUMO}`;
  let mandou = false;
  for (const canal of canaisDoPerfil(perfil, controles())) {
    mandou = true;
    if (canal === "email") {
      await enviarUmaVez(perfil.user_id, "modulo", `modulo-${numero}`, "email", () =>
        mandarEmail(perfil.email, mensagemLeituraNova(primeiroNome(perfil.nome), numero, link), linkParar(perfil.token_avisos, "email")),
      );
    } else {
      await enviarUmaVez(perfil.user_id, "modulo", `modulo-${numero}`, "whatsapp", () =>
        mandarWhatsapp(perfil, MODELO_WHATSAPP_MODULO, parametrosWhatsappLeitura(numero, link)),
      );
    }
  }
  return mandou;
}

// A mesma regra da tela (liberacaoDaSemana). Falha ao ler: não avisa.
async function semanaAbriu(userId: string, numero: number, modulo1ConcluidoEm: string, agora: number) {
  const supabase = getServerClient();
  if (!supabase) return false;
  const [progresso, feitos] = await Promise.all([
    supabase.from("prumo_progresso").select("modulo, concluido_em").eq("user_id", userId),
    supabase.from("prumo_passos").select("modulo, passo").eq("user_id", userId),
  ]);
  if (progresso.error || feitos.error) {
    console.error("[prumo] ler passos para aviso falhou:", (progresso.error ?? feitos.error)?.message);
    return false;
  }
  const concluidos: Record<number, string | null> = { 1: modulo1ConcluidoEm };
  for (const linha of progresso.data ?? []) concluidos[Number(linha.modulo)] = (linha.concluido_em as string | null) ?? null;
  const passos: Record<number, number[]> = {};
  for (const linha of feitos.data ?? []) (passos[Number(linha.modulo)] ??= []).push(Number(linha.passo));
  return liberacaoDaSemana(numero, undefined, concluidos, passos, false, agora).abre;
}

// Percorre quem tem a leitura 1 concluída e avisa a leitura mais recente que chegou (de 2 a 8), só se chegou há
// poucos dias e ainda não houve aviso.
export async function avisarLeiturasDaSemana(agora = Date.now()) {
  const resumo = { perfis: 0, avisados: 0 };
  if (!emailAtivo() && !whatsappAtivo()) return resumo;
  const supabase = getServerClient();
  if (!supabase) return resumo;
  const { data: progresso, error } = await supabase.from("prumo_progresso").select("user_id, concluido_em").eq("modulo", 1).not("concluido_em", "is", null);
  if (error) {
    console.error("[prumo] ler progresso para aviso falhou:", error.message);
    return resumo;
  }
  for (const linha of progresso ?? []) {
    const concluido = linha.concluido_em as string;
    let numero = 0;
    for (let n = 8; n >= 2; n -= 1) {
      if (moduloChegou(n, concluido, agora)) {
        numero = n;
        break;
      }
    }
    if (!numero) continue;
    const chegou = dataDoModulo(numero, concluido)?.getTime() ?? 0;
    if (agora - chegou > JANELA_DO_MODULO_MS) continue;
    // Só avisa a semana que abre de verdade: quem não terminou os passos da anterior não recebe nada.
    if (!(await semanaAbriu(linha.user_id as string, numero, concluido, agora))) continue;
    const perfil = await buscarPerfilDeAviso(linha.user_id as string);
    if (!perfil) continue;
    resumo.perfis += 1;
    if (await avisarLeituraNova(perfil, numero)) resumo.avisados += 1;
  }
  return resumo;
}

// Contato humano breve (item 3): uma vez por dia, manda à caixa AVISOS_EMAIL_MARGEM a lista de quem completou 7 ou 21
// dias desde a primeira entrada e pediu o contato. Desligado por PRUMO_CONTATO_HUMANO_LIGADO. Grava prumo_avisos com
// tipo contato_humano e referencia semana-1 ou semana-3 para não repetir.
export async function listarContatoHumano(agora = Date.now()) {
  const resumo = { semana1: 0, semana3: 0 };
  if (!PRUMO_CONTATO_HUMANO_LIGADO || !emailAtivo()) return resumo;
  const caixa = process.env.AVISOS_EMAIL_MARGEM;
  const supabase = getServerClient();
  if (!supabase || !caixa) return resumo;
  const { data, error } = await supabase
    .from("prumo_perfis")
    .select("user_id, nome, email, whatsapp, avisos_whatsapp, autolesao_alerta, inicio_em")
    .eq("contato_humano", true)
    .not("inicio_em", "is", null);
  if (error) {
    console.error("[prumo] ler contatos para a lista falhou:", error.message);
    return resumo;
  }
  for (const semana of [1, 3] as const) {
    const referencia = `semana-${semana}`;
    const candidatos = (data ?? []).filter((linha) => semanaDoContato(linha.inicio_em as string, agora) === semana);
    const novos: Array<{ userId: string; pessoa: PessoaDoContato }> = [];
    for (const linha of candidatos) {
      const { error: erroRegistro } = await supabase
        .from("prumo_avisos")
        .insert({ user_id: linha.user_id, tipo: "contato_humano", referencia, canal: "email" });
      if (erroRegistro) {
        if (erroRegistro.code !== "23505") console.error("[prumo] registrar contato falhou:", erroRegistro.message);
        continue;
      }
      novos.push({ userId: linha.user_id as string, pessoa: linha as unknown as PessoaDoContato });
    }
    if (novos.length === 0) continue;
    const lista = listaDoContato(semana, novos.map((item) => item.pessoa));
    const enviado = await enviarEmailSimples(caixa, lista.assunto, lista.paragrafos);
    if (enviado) {
      resumo[semana === 1 ? "semana1" : "semana3"] = novos.length;
    } else {
      await supabase
        .from("prumo_avisos")
        .delete()
        .eq("tipo", "contato_humano")
        .eq("referencia", referencia)
        .in("user_id", novos.map((item) => item.userId));
    }
  }
  return resumo;
}

export async function pararAvisos(token: string, canal: Canal) {
  const supabase = getServerClient();
  if (!supabase) return false;
  const coluna = canal === "email" ? "avisos_email" : "avisos_whatsapp";
  const { data, error } = await supabase.from("prumo_perfis").update({ [coluna]: false }).eq("token_avisos", token).select("user_id");
  if (error) {
    console.error("[prumo] parar avisos falhou:", error.message);
    return false;
  }
  return (data ?? []).length > 0;
}
