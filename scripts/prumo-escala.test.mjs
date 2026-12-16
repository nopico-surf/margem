// Textos da escala e das metas do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T07): nada da outra pessoa do Fôlego.

import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

registerHooks({
  resolve(especificador, contexto, proximo) {
    const alvo = /^\.{1,2}\//.test(especificador) && !/\.[a-z]+$/.test(especificador) ? `${especificador}.ts` : especificador;
    return proximo(alvo, contexto);
  },
});

const { TEXTOS_ESCALA_PRUMO, TEXTOS_META_PRUMO, TEXTOS_TELA_META_PRUMO, OPCOES_META_PRUMO } = await import("../lib/prumo/escala.ts");
const { AREAS, exemplosDaArea } = await import("../lib/familia/escala.ts");

test("nenhum texto fala de outra pessoa, usa apelido ou travessão", () => {
  const textos = JSON.stringify([
    TEXTOS_ESCALA_PRUMO,
    TEXTOS_META_PRUMO,
    TEXTOS_TELA_META_PRUMO,
    AREAS,
    AREAS.map((area) => exemplosDaArea(area.id, [])),
  ]);
  for (const proibido of ["{{apelido}}", "pessoa que você ama", "Quem cuida de alguém", "—", "–"]) {
    assert.ok(!textos.includes(proibido), proibido);
  }
});

test("as 4 opções da meta do programa", () => {
  assert.deepEqual(OPCOES_META_PRUMO, ["entender", "menos_risco", "diminuir", "parar"]);
});
