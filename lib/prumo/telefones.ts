// O aviso dos telefones de emergência, num lugar só: toda tela do Prumo que mostrar este aviso lê daqui.
// Regra do Vitor (30/12/2026): quem já se machucou liga 192; quem não se machucou liga 188.
export const AVISO_SAMU = "Se machucou, está passando mal ou em perigo agora? Ligue 192 (SAMU).";
export const AVISO_CVV =
  "Está sofrendo, pensa em se machucar ou quer conversar? Ligue 188 (CVV, Centro de Valorização da Vida): apoio emocional de graça a qualquer hora.";
export const AVISO_TELEFONES = `${AVISO_SAMU} ${AVISO_CVV}`;

// Os textos em markdown não importam constante: usam estas marcas.
export function comTelefones(markdown: string) {
  return markdown
    .replaceAll("{{aviso_telefones}}", AVISO_TELEFONES)
    .replaceAll("{{aviso_samu}}", AVISO_SAMU)
    .replaceAll("{{aviso_cvv}}", AVISO_CVV);
}
