// Testes da espessura do traço dos glifos (fila docs I01-icones, T01). Roda com `npm test`.
// Tamanho -> espessura na tela vem da fila; o que o código devolve é essa espessura na grade de 24.

import { test } from "node:test";
import assert from "node:assert/strict";
import { traco } from "../lib/icones-traco.ts";

function quase(real, esperado) {
  assert.ok(Math.abs(real - esperado) < 1e-3, `esperava ${esperado}, veio ${real}`);
}

test("pontos da tabela: 12, 24, 96 e 512", () => {
  quase(traco(12), 2.2);
  quase(traco(24), 1.75);
  quase(traco(96), 1);
  quase(traco(512), 0.5625);
});

test("na tela o traço mede 1,33 a 16, 1,75 a 24 e 2 a 32", () => {
  quase((traco(16) * 16) / 24, 1.33);
  quase((traco(24) * 24) / 24, 1.75);
  quase((traco(32) * 32) / 24, 2);
  quase(traco(16), 1.995);
  quase(traco(32), 1.5);
});

test("entre dois pontos da tabela interpola a espessura na tela", () => {
  // 28 fica no meio de 24 (1,75) e 32 (2): 1,875 na tela.
  quase((traco(28) * 28) / 24, 1.875);
  // 80 fica no meio de 72 (3,25) e 96 (4), a um terço: 3,5 na tela.
  quase((traco(80) * 80) / 24, 3.5);
});

test("abaixo de 12 repete 1,1 na tela e acima de 512 repete 12", () => {
  quase((traco(8) * 8) / 24, 1.1);
  quase((traco(1) * 1) / 24, 1.1);
  quase((traco(600) * 600) / 24, 12);
  quase((traco(1024) * 1024) / 24, 12);
});
