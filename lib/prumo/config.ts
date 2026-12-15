// Prumo: programa de 8 semanas para quem quer mudar a relação com o uso (desenho em
// docs/prumo/prumo-desenho.md, fila docs/prumo/P1-fila.md).

// Nome provisório. Trocar aqui e na pasta app/prumo [PENDÊNCIA DO FUNDADOR].
export const NOME_PRUMO = "Prumo";

// Ligada em 11/12/2026. Desligada, toda rota /prumo dá 404 em produção (no localhost e nos previews abre normal).
export const PRUMO_NO_AR = true;

// Grupo do WhatsApp do Prumo (decisão do fundador em 11/12/2026, no lugar do canal da fila). Em grupo, quem
// entra vê o número das outras pessoas: por isso nenhuma tela promete sigilo do número.
// Aviso do número visível abaixo do botão (fila P1c, T04).
export const URL_CANAL_WHATSAPP_PRUMO = "https://chat.whatsapp.com/DmU0NSD4D7B2WLvo6A0dyK";

if (PRUMO_NO_AR && !URL_CANAL_WHATSAPP_PRUMO) {
  throw new Error("PRUMO_NO_AR ligado sem URL_CANAL_WHATSAPP_PRUMO: cole o link do canal antes de ligar.");
}

export const HREF_LP_PRUMO = "/prumo";

// As respostas do diagnóstico ficam no aparelho, nesta chave do localStorage, e o resultado é montado a partir
// delas. Para o servidor, só a estatística sem nada da pessoa, ao fechar o diagnóstico (fila P1b, T01).
export const CHAVE_RESPOSTAS_PRUMO = "margem-prumo-respostas";

// Marca (um resumo, não as respostas) de que a estatística destas respostas já foi enviada: fechar de novo com
// as mesmas respostas não manda outra. Sai junto com as respostas quando a pessoa apaga.
export const CHAVE_ESTATISTICA_PRUMO = "margem-prumo-estatistica-enviada";

// Contagem agregada e anônima do diagnóstico (migração 0071, rota /api/prumo/agregado). Desligada até o
// aceite estar na tela e o jurídico revisar o texto; desligada, nada é enviado nem gravado.
export const PRUMO_AGREGADO_LIGADO = false;

// Só servidor (process.env.VERCEL_ENV não chega ao navegador).
export function prumoVisivel() {
  return PRUMO_NO_AR || process.env.VERCEL_ENV !== "production";
}
