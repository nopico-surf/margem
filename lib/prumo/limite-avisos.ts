// Limite de cards de aviso no resultado do Prumo (fila docs/prumo/P1b-fila.md, T07). Regra pura, sem tela,
// para o teste rodar direto no Node (só `import type`).
//
// Os avisos de nível 1 ficam sempre abertos, sem limite. O alerta de pensamento de se machucar não passa por
// aqui: ele não é um card da lista de avisos e sempre aparece. Dos demais, no máximo 2 abertos, e o resto vai
// para "Ver outros cuidados". Nunca se fecha um card de nível 1 para caber no limite.
//
// `tolerancia` (P1c-T07) também é nível 1: é o texto de quem volta depois de dias sem usar calmante, NPS ou outra
// substância, e só aparece com a meta de parar ou dar um tempo (no máximo um card a mais, sempre aberto).
//
// `parar_opioide` entra como nível 1 porque o texto dele está marcado assim na fila e porque ele vem no lugar
// do aviso de abstinência quando a pessoa usa opioide todos os dias (T05, item 1): se o de abstinência de
// álcool ou calmante não pode fechar, o que o substitui também não.

import type { IdAviso } from "./diagnostico";

export const AVISOS_NIVEL_1: ReadonlySet<IdAviso> = new Set<IdAviso>([
  "ja_teve",
  "abstinencia",
  "mistura",
  "serotonina",
  "inalante",
  "ghb",
  "poppers",
  "tolerancia",
  "parar_opioide",
]);

export const MAXIMO_DE_OUTROS_ABERTOS = 2;

// Mantém a ordem de entrada nos dois grupos. Os abertos são os de nível 1 mais os 2 primeiros dos demais.
export function limitarAvisos<T extends { id: IdAviso }>(avisos: T[]): { abertos: T[]; outros: T[] } {
  let outrosAbertos = 0;
  const abertos: T[] = [];
  const outros: T[] = [];
  for (const aviso of avisos) {
    if (AVISOS_NIVEL_1.has(aviso.id)) {
      abertos.push(aviso);
    } else if (outrosAbertos < MAXIMO_DE_OUTROS_ABERTOS) {
      outrosAbertos += 1;
      abertos.push(aviso);
    } else {
      outros.push(aviso);
    }
  }
  return { abertos, outros };
}

// A contagem vai no rótulo do acordeão.
export function rotuloOutrosCuidados(quantidade: number) {
  return `Ver outros cuidados (${quantidade})`;
}
