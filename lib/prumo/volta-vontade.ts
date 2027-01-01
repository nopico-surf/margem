// Do passo da vontade para o plano da situação e de volta: o plano salvo deixa a marca, e a vontade abre o passo
// seguinte. A marca vale uma vez só.
export const PARAM_VOLTA_VONTADE = "volta=vontade";
const CHAVE = "margem-prumo-vontade-avancar";

export function marcarAvancoNaVontade() {
  try {
    window.sessionStorage.setItem(CHAVE, "1");
  } catch {}
}

export function lerAvancoNaVontade() {
  try {
    const marcado = window.sessionStorage.getItem(CHAVE) === "1";
    window.sessionStorage.removeItem(CHAVE);
    return marcado;
  } catch {
    return false;
  }
}
