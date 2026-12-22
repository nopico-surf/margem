// Página de cuidados do Prumo (fila docs/prumo/P1b-fila.md, T08). Regra pura, sem tela, para o teste rodar
// direto no Node (só `import type`).
//
// Cada família marcada mostra o bloco CUIDADOS_* dela, na ordem da tabela das 14 famílias da fila. Família
// sem bloco de cuidados (álcool, calmante, remédio que não sabe qual, maconha, cigarro, apostas, outra) não
// entra. Estimulante tem dois blocos (o segundo só com metanfetamina) e dissociativo tem dois, um por
// substância (só cetamina mostra só o de cetamina).

import type { Familia, QualDroga } from "./diagnostico";

type SecaoDeCuidados = { familia: Familia; bloco: string; droga?: QualDroga };

// Na ordem da tabela da fila: opioide, estimulante, empatogeno, psicodelico, dissociativo, inalante, nps.
const SECOES: SecaoDeCuidados[] = [
  { familia: "calmante", bloco: "CUIDADOS_GHB", droga: "ghb" },
  { familia: "opioide", bloco: "CUIDADOS_OPIOIDE" },
  { familia: "estimulante", bloco: "CUIDADOS_ESTIMULANTE" },
  { familia: "estimulante", bloco: "CUIDADOS_METANFETAMINA", droga: "metanfetamina" },
  { familia: "empatogeno", bloco: "CUIDADOS_MDMA" },
  { familia: "psicodelico", bloco: "CUIDADOS_PSICODELICO" },
  { familia: "dissociativo", bloco: "CUIDADOS_CETAMINA", droga: "cetamina" },
  { familia: "dissociativo", bloco: "CUIDADOS_OXIDO_NITROSO", droga: "oxido_nitroso" },
  { familia: "inalante", bloco: "CUIDADOS_INALANTE" },
  { familia: "nitrito", bloco: "CUIDADOS_POPPERS" },
  { familia: "nps", bloco: "CUIDADOS_NPS" },
];

// A lista completa, para quem abre a página sem diagnóstico.
export const TODOS_OS_CUIDADOS: string[] = SECOES.map((secao) => secao.bloco);

// Os blocos de cuidados das famílias marcadas, sem repetir e na ordem da tabela. `qualDroga` é a resposta
// da Q-C: separa metanfetamina de cocaína dentro de estimulante e cetamina de balão dentro de dissociativo.
export function blocosDeCuidados(familias: readonly Familia[], qualDroga: readonly QualDroga[] = []): string[] {
  return SECOES.filter((secao) => familias.includes(secao.familia) && (!secao.droga || qualDroga.includes(secao.droga))).map(
    (secao) => secao.bloco,
  );
}
