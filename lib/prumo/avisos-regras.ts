// Regras e textos puros dos avisos do programa (fila docs/prumo/P2-P4-fila.md, P3-T15). Sem banco, sem rede e sem
// alias "@/", para o teste rodar direto no Node. Quem envia é lib/prumo/avisos.ts.
// Dois avisos e só dois: o acesso liberado e a leitura da semana. Nenhum texto fala do nome do programa, de uso,
// de álcool, de drogas nem de apostas, porque o e-mail e a prévia do WhatsApp aparecem para quem estiver olhando.

export type Canal = "email" | "whatsapp";

export type ControlesDeAviso = { emailAtivo: boolean; whatsappAtivo: boolean };

export type PerfilParaCanais = {
  email: string | null;
  whatsapp: string | null;
  avisos_email: boolean;
  avisos_whatsapp: boolean;
  autolesao_alerta: boolean;
};

// E-mail: com a chave ligada, a pessoa não ter parado os avisos e ter e-mail. WhatsApp: com a chave ligada, só se a
// própria pessoa ligou (começa desligado), só com número e nunca com o alerta de autolesão.
export function canaisDoPerfil(perfil: PerfilParaCanais, controles: ControlesDeAviso): Canal[] {
  const canais: Canal[] = [];
  if (controles.emailAtivo && perfil.avisos_email && perfil.email) canais.push("email");
  if (controles.whatsappAtivo && perfil.avisos_whatsapp && perfil.whatsapp && !perfil.autolesao_alerta) canais.push("whatsapp");
  return canais;
}

export type Mensagem = { assunto: string; paragrafos: string[]; botao: { rotulo: string; href: string } };

export const ROTULO_PARAR_AVISOS = "Para não receber mais estes avisos, toque aqui.";
// O trecho do rodapé que vira link.
export const TRECHO_LINK_PARAR = "toque aqui";

export const MODELO_WHATSAPP_MODULO = "margem_leitura_nova";

export function primeiroNome(nome: string | null | undefined) {
  const primeiro = nome?.trim().split(/\s+/)[0];
  return primeiro ? primeiro.slice(0, 40) : null;
}

function saudacao(nome: string | null) {
  return nome ? `Oi, ${nome}.` : "Oi.";
}

export function mensagemAcessoLiberado(nome: string | null, href: string): Mensagem {
  return {
    assunto: "Seu acesso está liberado",
    paragrafos: [saudacao(nome), "O seu acesso está liberado. Para começar, tem um texto de uns 8 minutos."],
    botao: { rotulo: "Abrir programa", href },
  };
}

export function mensagemLeituraNova(nome: string | null, numero: number, href: string): Mensagem {
  return {
    assunto: `A semana ${numero} já abriu`,
    paragrafos: [saudacao(nome), `Já dá para ler o texto da semana ${numero}. Leva uns 8 minutos.`],
    botao: { rotulo: "Abrir programa", href },
  };
}

// Parâmetros do modelo margem_leitura_nova: "A leitura {{1}} já está disponível: {{2}}".
export function parametrosWhatsappLeitura(numero: number, href: string) {
  return [String(numero), href];
}

function escapar(texto: string) {
  return texto.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export type EstiloDoEmail = { corpo: string; paragrafo: string; botaoLinha: string; botao: string; rodape: string; rodapeLink: string };

// urlParar nulo: sem rodapé com link (o aviso de acesso sai antes de existir perfil, então ainda não há token).
export function montarEmail(mensagem: Mensagem, urlParar: string | null, estilo: EstiloDoEmail) {
  const paragrafo = (texto: string) => `<p style="${estilo.paragrafo}">${escapar(texto)}</p>`;
  const rodape = urlParar
    ? `<p style="${estilo.rodape}">${escapar(ROTULO_PARAR_AVISOS).replace(
        TRECHO_LINK_PARAR,
        `<a href="${escapar(urlParar)}" style="${estilo.rodapeLink}">${TRECHO_LINK_PARAR}</a>`,
      )}</p>`
    : "";
  const html =
    `<!doctype html><html lang="pt-BR"><body>` +
    `<div style="${estilo.corpo}">` +
    mensagem.paragrafos.map(paragrafo).join("") +
    `<p style="${estilo.botaoLinha}"><a href="${escapar(mensagem.botao.href)}" style="${estilo.botao}">${escapar(mensagem.botao.rotulo)}</a></p>` +
    rodape +
    `</div></body></html>`;
  const texto =
    mensagem.paragrafos.join("\n\n") +
    `\n\n${mensagem.botao.rotulo}: ${mensagem.botao.href}` +
    (urlParar ? `\n\n--\nPara não receber mais estes avisos: ${urlParar}` : "");
  return { html, texto };
}

// Contato humano breve (P3-T15, item 3): quem completou 7 ou 21 dias desde a primeira entrada no painel. O cron
// roda todo dia, então a janela é de 3 dias, pra um dia de falha não perder a pessoa e uma data antiga não virar fila.
const DIA_MS = 24 * 60 * 60 * 1000;
export const JANELA_CONTATO_DIAS = 3;

export function semanaDoContato(inicioEm: string | null | undefined, agora = Date.now()): 1 | 3 | null {
  if (!inicioEm) return null;
  const inicio = new Date(inicioEm).getTime();
  if (!Number.isFinite(inicio)) return null;
  const dias = (agora - inicio) / DIA_MS;
  if (dias >= 7 && dias < 7 + JANELA_CONTATO_DIAS) return 1;
  if (dias >= 21 && dias < 21 + JANELA_CONTATO_DIAS) return 3;
  return null;
}

export type PessoaDoContato = {
  nome: string | null;
  email: string | null;
  avisos_whatsapp: boolean;
  whatsapp: string | null;
  autolesao_alerta: boolean;
};

// O canal da mensagem: e-mail; WhatsApp só se a pessoa ligou os avisos por WhatsApp, e nunca com o alerta.
export function canalDoContato(pessoa: PessoaDoContato): string {
  const whatsapp = pessoa.avisos_whatsapp && pessoa.whatsapp && !pessoa.autolesao_alerta;
  return whatsapp ? "e-mail e WhatsApp" : "e-mail";
}

// A lista da caixa da equipe: só primeiro nome, e-mail e canal. Nada sobre uso, meta ou alertas.
export function listaDoContato(semana: 1 | 3, pessoas: PessoaDoContato[]) {
  return {
    assunto: `Mensagem da semana ${semana}`,
    paragrafos: [
      `Estas pessoas pediram a mensagem da equipe na semana ${semana}.`,
      ...pessoas.map((pessoa) => `${primeiroNome(pessoa.nome) ?? "Sem nome"}, ${pessoa.email ?? "sem e-mail"}, ${canalDoContato(pessoa)}`),
    ],
  };
}
