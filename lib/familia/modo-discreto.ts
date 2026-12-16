// Modo discreto (fila N13, T10): preferência do aparelho, não da conta. Troca o nome e o ícone da aba por
// "Anotações" e cobre a tela com uma capa quando a pessoa abre ou volta depois de um tempo fora.
// Fica em localStorage (folego_modo_discreto), sempre dentro de try/catch.
export const CHAVE_MODO_DISCRETO = "folego_modo_discreto";
export const SEGUNDOS_FORA_PARA_CAPA = 30;
export const EVENTO_MODO_DISCRETO = "folego-modo-discreto";

export function modoDiscretoLigado() {
  try {
    return window.localStorage.getItem(CHAVE_MODO_DISCRETO) === "1";
  } catch {
    return false;
  }
}

export function guardarModoDiscreto(ligado: boolean) {
  try {
    if (ligado) window.localStorage.setItem(CHAVE_MODO_DISCRETO, "1");
    else window.localStorage.removeItem(CHAVE_MODO_DISCRETO);
  } catch {}
  window.dispatchEvent(new Event(EVENTO_MODO_DISCRETO));
}

// Telas em que o modo vale: todo o programa e o plano de segurança.
// O programa do Prumo também (fila P3, T01): a chave do aparelho é a mesma, folego_modo_discreto, porque o
// modo é do aparelho, e o nome "folego" não aparece na tela.
export function rotaComModoDiscreto(caminho: string) {
  return caminho.startsWith("/familia/programa") || caminho.startsWith("/familia/seguranca/plano") || caminho.startsWith("/familia/conta-apagada") || caminho.startsWith("/prumo/programa");
}
