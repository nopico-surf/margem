// Só servidor. Avisos do Fôlego por e-mail (Resend) e WhatsApp (API oficial da Meta). Fila N13, T06.
// Dois avisos e só dois: o acesso liberado e o módulo da semana. Nada fala de álcool, drogas, apostas
// nem do nome de quem usa. Em modo segurança, nunca WhatsApp. Cada aviso sai uma vez por canal.
// Os dois canais ficam desligados até as variáveis AVISOS_EMAIL_ATIVO=1 e AVISOS_WHATSAPP_ATIVO=1.
import { getServerClient } from "@/lib/supabase";
import estilo from "./avisos-estilo.json";
import { DIAS_PARA_DESISTIR, dataDoModulo, moduloChegou } from "./oferta";

const SITE = "https://somosmargem.com.br";
const DIA_MS = 24 * 60 * 60 * 1000;
const API_WHATSAPP = process.env.WHATSAPP_API_VERSAO || "v21.0";
// O cron roda todo dia; o módulo só é avisado se chegou há pouco, pra um módulo antigo não virar fila.
const JANELA_DO_MODULO_MS = 3 * DIA_MS;

export const emailAtivo = () => process.env.AVISOS_EMAIL_ATIVO === "1";
export const whatsappAtivo = () => process.env.AVISOS_WHATSAPP_ATIVO === "1";

type Canal = "email" | "whatsapp";

type PerfilDeAviso = {
  user_id: string;
  email: string | null;
  nome: string | null;
  whatsapp: string | null;
  safety_mode: boolean;
  avisos_email: boolean;
  avisos_whatsapp: boolean;
  token_avisos: string;
  acesso_liberado_em: string | null;
};

const COLUNAS = "user_id, email, nome, whatsapp, safety_mode, avisos_email, avisos_whatsapp, token_avisos, acesso_liberado_em";

function escapar(texto: string) {
  return texto.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function primeiroNome(nome: string | null) {
  const primeiro = nome?.trim().split(/\s+/)[0];
  return primeiro ? primeiro.slice(0, 40) : null;
}

// DD/MM, no horário de Brasília.
export function dataCurta(data: Date) {
  return data.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "America/Sao_Paulo" });
}

function linkParar(perfil: PerfilDeAviso, canal: Canal) {
  return `${SITE}/api/familia/avisos/parar?token=${perfil.token_avisos}&canal=${canal}`;
}

type Mensagem = { assunto: string; paragrafos: string[]; botao: { rotulo: string; href: string }; depois?: string };

// Visual simples: fundo branco, texto escuro, um botão com a cor primária, rodapé cinza (estilos em avisos-estilo.json).
function montarEmail(mensagem: Mensagem, urlParar: string) {
  const paragrafo = (texto: string) => `<p style="${estilo.paragrafo}">${escapar(texto)}</p>`;
  const html =
    `<!doctype html><html lang="pt-BR"><body>` +
    `<div style="${estilo.corpo}">` +
    mensagem.paragrafos.map(paragrafo).join("") +
    `<p style="${estilo.botaoLinha}"><a href="${escapar(mensagem.botao.href)}" style="${estilo.botao}">${escapar(mensagem.botao.rotulo)}</a></p>` +
    (mensagem.depois ? paragrafo(mensagem.depois) : "") +
    `<p style="${estilo.rodape}">Você recebe este aviso porque está no Fôlego. <a href="${escapar(urlParar)}" style="${estilo.rodapeLink}">Parar de receber estes avisos</a></p>` +
    `</div></body></html>`;
  const texto =
    mensagem.paragrafos.join("\n\n") +
    `\n\n${mensagem.botao.rotulo}: ${mensagem.botao.href}` +
    (mensagem.depois ? `\n\n${mensagem.depois}` : "") +
    `\n\n--\nVocê recebe este aviso porque está no Fôlego.\nParar de receber estes avisos: ${urlParar}`;
  return { html, texto };
}

async function mandarEmail(perfil: PerfilDeAviso, mensagem: Mensagem): Promise<boolean> {
  const chave = process.env.RESEND_API_KEY;
  const remetente = process.env.AVISOS_EMAIL_REMETENTE;
  if (!chave || !remetente || !perfil.email) {
    console.error("[familia] aviso por e-mail sem configuração completa");
    return false;
  }
  const urlParar = linkParar(perfil, "email");
  const { html, texto } = montarEmail(mensagem, urlParar);
  try {
    const resposta = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${chave}` },
      body: JSON.stringify({
        from: remetente,
        to: [perfil.email],
        subject: mensagem.assunto,
        html,
        text: texto,
        headers: { "List-Unsubscribe": `<${urlParar}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!resposta.ok) console.error("[familia] resend respondeu", resposta.status);
    return resposta.ok;
  } catch (erro) {
    console.error("[familia] resend falhou:", erro instanceof Error ? erro.message : "erro");
    return false;
  }
}

async function mandarWhatsapp(perfil: PerfilDeAviso, modelo: string, parametros: string[]): Promise<boolean> {
  const token = process.env.WHATSAPP_TOKEN;
  const numeroId = process.env.WHATSAPP_NUMERO_ID;
  if (!token || !numeroId || !perfil.whatsapp) {
    console.error("[familia] aviso por WhatsApp sem configuração completa");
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
    if (!resposta.ok) console.error("[familia] whatsapp respondeu", resposta.status);
    return resposta.ok;
  } catch (erro) {
    console.error("[familia] whatsapp falhou:", erro instanceof Error ? erro.message : "erro");
    return false;
  }
}

// Reserva o registro antes de enviar: com dois webhooks ao mesmo tempo, só um passa. Se o envio falha,
// a reserva sai e o próximo cron tenta de novo.
async function enviarUmaVez(perfil: PerfilDeAviso, tipo: "acesso" | "modulo", referencia: string, canal: Canal, enviar: () => Promise<boolean>) {
  const supabase = getServerClient();
  if (!supabase) return;
  const { error } = await supabase.from("familia_avisos").insert({ user_id: perfil.user_id, tipo, referencia, canal });
  if (error) {
    if (error.code !== "23505") console.error("[familia] registrar aviso falhou:", error.message);
    return;
  }
  const enviado = await enviar();
  if (!enviado) await supabase.from("familia_avisos").delete().eq("user_id", perfil.user_id).eq("tipo", tipo).eq("referencia", referencia).eq("canal", canal);
}

function canaisDoPerfil(perfil: PerfilDeAviso) {
  const canais: Canal[] = [];
  if (emailAtivo() && perfil.avisos_email && perfil.email) canais.push("email");
  // Em modo segurança, nunca WhatsApp.
  if (whatsappAtivo() && perfil.avisos_whatsapp && perfil.whatsapp && !perfil.safety_mode) canais.push("whatsapp");
  return canais;
}

async function buscarPerfilDeAviso(userId: string): Promise<PerfilDeAviso | null> {
  const supabase = getServerClient();
  if (!supabase) return null;
  const { data, error } = await supabase.from("familia_perfis").select(COLUNAS).eq("user_id", userId).maybeSingle();
  if (error) {
    console.error("[familia] ler perfil para aviso falhou:", error.message);
    return null;
  }
  return (data as PerfilDeAviso | null) ?? null;
}

// Aviso do acesso: logo depois que o Pix confirma e o acesso é gravado pela primeira vez.
export async function avisarAcessoLiberado(userId: string) {
  try {
    if (!emailAtivo() && !whatsappAtivo()) {
      console.log("[familia] avisos desligados, aviso de acesso não enviado");
      return;
    }
    const perfil = await buscarPerfilDeAviso(userId);
    if (!perfil) return;
    const nome = primeiroNome(perfil.nome);
    const fim = perfil.acesso_liberado_em ? dataCurta(new Date(new Date(perfil.acesso_liberado_em).getTime() + DIAS_PARA_DESISTIR * DIA_MS)) : null;
    const link = `${SITE}/familia/programa`;
    for (const canal of canaisDoPerfil(perfil)) {
      if (canal === "email") {
        await enviarUmaVez(perfil, "acesso", "acesso", "email", () =>
          mandarEmail(perfil, {
            assunto: "Seu acesso ao Fôlego está liberado",
            paragrafos: [
              nome ? `Oi, ${nome}!` : "Oi!",
              "O pagamento foi confirmado e o seu acesso ao Fôlego está liberado. Para entrar, use o mesmo login que você usou na compra.",
            ],
            botao: { rotulo: "Abrir o Fôlego", href: link },
            depois: fim ? `Um módulo novo chega a cada semana. Se não for para você, dá para pedir o dinheiro de volta até ${fim}, pelo painel.` : undefined,
          }),
        );
      } else {
        await enviarUmaVez(perfil, "acesso", "acesso", "whatsapp", () => mandarWhatsapp(perfil, "folego_acesso_liberado", [link]));
      }
    }
  } catch (erro) {
    console.error("[familia] aviso de acesso falhou:", erro instanceof Error ? erro.message : "erro");
  }
}

// Aviso do módulo novo, do cron. Devolve se mandou por algum canal.
export async function avisarModuloNovo(perfil: PerfilDeAviso, numero: number) {
  const link = `${SITE}/familia/programa/modulo/${numero}`;
  let mandou = false;
  for (const canal of canaisDoPerfil(perfil)) {
    mandou = true;
    if (canal === "email") {
      await enviarUmaVez(perfil, "modulo", `modulo-${numero}`, "email", () =>
        mandarEmail(perfil, {
          assunto: "O seu módulo da semana chegou",
          paragrafos: [`O módulo ${numero} do Fôlego já está liberado. Leva de 5 a 7 minutos, para ler ou ouvir.`],
          botao: { rotulo: `Abrir o módulo ${numero}`, href: link },
        }),
      );
    } else {
      await enviarUmaVez(perfil, "modulo", `modulo-${numero}`, "whatsapp", () => mandarWhatsapp(perfil, "folego_modulo_novo", [String(numero), link]));
    }
  }
  return mandou;
}

// Percorre quem tem acesso e o módulo 1 concluído e avisa o módulo mais recente que chegou (de 2 a 8),
// só se chegou há poucos dias e ainda não houve aviso.
export async function avisarModulosDaSemana(agora = Date.now()) {
  const resumo = { perfis: 0, avisados: 0 };
  if (!emailAtivo() && !whatsappAtivo()) return resumo;
  const supabase = getServerClient();
  if (!supabase) return resumo;
  const { data: progresso, error } = await supabase.from("familia_progresso").select("user_id, concluido_em").eq("modulo", 1).not("concluido_em", "is", null);
  if (error) {
    console.error("[familia] ler progresso para aviso falhou:", error.message);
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
    const perfil = await buscarPerfilDeAviso(linha.user_id as string);
    if (!perfil?.acesso_liberado_em) continue;
    resumo.perfis += 1;
    if (await avisarModuloNovo(perfil, numero)) resumo.avisados += 1;
  }
  return resumo;
}

export async function pararAvisos(token: string, canal: Canal) {
  const supabase = getServerClient();
  if (!supabase) return false;
  const coluna = canal === "email" ? "avisos_email" : "avisos_whatsapp";
  const { data, error } = await supabase.from("familia_perfis").update({ [coluna]: false }).eq("token_avisos", token).select("user_id");
  if (error) {
    console.error("[familia] parar avisos falhou:", error.message);
    return false;
  }
  return (data ?? []).length > 0;
}

// E-mail interno ou para o profissional (T07): só texto, sem botão e sem link de parar, porque não é
// aviso do programa para a pessoa. Respeita AVISOS_EMAIL_ATIVO. Devolve se mandou.
export async function enviarEmailSimples(para: string | null | undefined, assunto: string, paragrafos: string[]): Promise<boolean> {
  if (!emailAtivo()) {
    console.log("[familia] avisos por e-mail desligados, e-mail não enviado");
    return false;
  }
  const chave = process.env.RESEND_API_KEY;
  const remetente = process.env.AVISOS_EMAIL_REMETENTE;
  if (!chave || !remetente || !para) {
    console.error("[familia] e-mail simples sem configuração completa");
    return false;
  }
  const html =
    `<!doctype html><html lang="pt-BR"><body><div style="${estilo.corpo}">` +
    paragrafos.map((texto) => `<p style="${estilo.paragrafo}">${escapar(texto)}</p>`).join("") +
    `</div></body></html>`;
  try {
    const resposta = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${chave}` },
      body: JSON.stringify({ from: remetente, to: [para], subject: assunto, html, text: paragrafos.join("\n\n") }),
      signal: AbortSignal.timeout(15000),
    });
    if (!resposta.ok) console.error("[familia] resend respondeu", resposta.status);
    return resposta.ok;
  } catch (erro) {
    console.error("[familia] resend falhou:", erro instanceof Error ? erro.message : "erro");
    return false;
  }
}
