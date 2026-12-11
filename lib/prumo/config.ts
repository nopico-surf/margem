// Prumo: programa de 8 semanas para quem quer mudar a relação com o uso (desenho em
// docs/prumo/prumo-desenho.md, fila docs/prumo/P1-fila.md).

// Nome provisório. Trocar aqui e na pasta app/prumo [PENDÊNCIA DO FUNDADOR].
export const NOME_PRUMO = "Prumo";

// Desligada: em produção, toda rota /prumo dá 404. No localhost e nos previews da Vercel abre normal.
// Ligar só depois de criar o canal do WhatsApp e colar o link abaixo (fila P1, T08 e T09).
export const PRUMO_NO_AR = false;

// Canal do WhatsApp do Prumo, não grupo: no canal, o número de quem segue não aparece para as outras
// pessoas. Vazio até o fundador criar o canal [CONFIGURAÇÃO EXTERNA].
export const URL_CANAL_WHATSAPP_PRUMO = "";

if (PRUMO_NO_AR && !URL_CANAL_WHATSAPP_PRUMO) {
  throw new Error("PRUMO_NO_AR ligado sem URL_CANAL_WHATSAPP_PRUMO: cole o link do canal antes de ligar.");
}

export const HREF_LP_PRUMO = "/prumo";

// As respostas do diagnóstico ficam só no aparelho, nesta chave do localStorage. Nada vai para o servidor.
export const CHAVE_RESPOSTAS_PRUMO = "margem-prumo-respostas";

// Só servidor (process.env.VERCEL_ENV não chega ao navegador).
export function prumoVisivel() {
  return PRUMO_NO_AR || process.env.VERCEL_ENV !== "production";
}
