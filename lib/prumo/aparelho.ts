"use client";

import { apagarRespostasPrumo } from "./respostas-cliente";

// Tira deste aparelho o que o Prumo guardou, ao apagar a conta (fila docs/prumo/P2-P4-fila.md, P3-T16): as
// respostas do diagnóstico, o plano para a vontade com os desfechos que ainda não foram (margem-prumo-plano), a
// data da última abertura do painel (margem-prumo-painel-visto) e qualquer outra chave margem-prumo-. O modo
// discreto (folego_modo_discreto) é do aparelho, das duas áreas, e fica.
const PREFIXO = "margem-prumo-";

export function limparAparelhoPrumo() {
  apagarRespostasPrumo();
  for (const nome of ["localStorage", "sessionStorage"] as const) {
    try {
      const armazenamento = window[nome];
      for (const chave of Object.keys(armazenamento)) {
        if (chave.startsWith(PREFIXO)) armazenamento.removeItem(chave);
      }
    } catch {}
  }
}
