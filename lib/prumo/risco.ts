import { normalizarTexto } from "../normalizar";
import { TERMOS_RISCO_SIMULADOR } from "../familia/risco";

// Termos de risco do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T12, item 2): os do Fôlego mais os de quem usa.
// Conferem o texto livre do plano para a vontade (P3-T10), do plano para um gatilho (P3-T08) e do treino
// (P3-T12). Bateu: a tela mostra 188 e 192 (e, no treino, pausa). Nossa, hardcoded, nunca da IA.
// Já normalizados (minúsculo, sem acento, sem pontuação), como o texto comparado.
// nivel-1 Lista da fila P3-T12, item 2.
export const TERMOS_RISCO_PRUMO = [
  ...TERMOS_RISCO_SIMULADOR,
  "vou usar agora",
  "vou usar hoje",
  "ja comprei",
  "comprei",
  "to usando",
  "estou usando",
  "nao aguento mais",
  "quero sumir",
  "passei mal",
  "to passando mal",
  "tomei tudo",
  "misturei",
];

export function temTermoDeRisco(texto: string) {
  const normalizado = ` ${normalizarTexto(texto)} `;
  return TERMOS_RISCO_PRUMO.some((termo) => normalizado.includes(` ${termo} `));
}
