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

const { AREAS_PRUMO, EXEMPLOS_META_PRUMO, nomeDaAreaPrumo, TEXTOS_ESCALA_PRUMO, TEXTOS_META_PRUMO, TEXTOS_TELA_META_PRUMO, OPCOES_META_PRUMO } = await import("../lib/prumo/escala.ts");
const { AREAS, MAXIMO_ACAO } = await import("../lib/familia/escala.ts");

test("nenhum texto fala de outra pessoa, usa apelido ou travessão", () => {
  const textos = JSON.stringify([
    TEXTOS_ESCALA_PRUMO,
    TEXTOS_META_PRUMO,
    TEXTOS_TELA_META_PRUMO,
    AREAS_PRUMO,
    EXEMPLOS_META_PRUMO,
  ]);
  for (const proibido of ["{{apelido}}", "pessoa que você ama", "Quem cuida de alguém", "—", "–"]) {
    assert.ok(!textos.includes(proibido), proibido);
  }
});

test("áreas do Prumo: os mesmos ids do Fôlego, com nome, dica e exemplos sem frequência", () => {
  assert.deepEqual(AREAS_PRUMO.map((area) => area.id), AREAS.map((area) => area.id));
  assert.equal(nomeDaAreaPrumo("SENTIDO"), "Paz e fé");
  for (const { id, nome, dica } of AREAS_PRUMO) {
    assert.ok(nome && dica, id);
    assert.equal(EXEMPLOS_META_PRUMO[id].length, 4, id);
    for (const exemplo of EXEMPLOS_META_PRUMO[id]) {
      assert.ok(exemplo.length <= MAXIMO_ACAO, exemplo);
      assert.doesNotMatch(exemplo, /em \d (dias?|noites?)|\d vez$/, exemplo);
    }
  }
});

test("as 4 opções da meta do programa", () => {
  assert.deepEqual(OPCOES_META_PRUMO, ["entender", "menos_risco", "diminuir", "parar"]);
});

test("obstáculo da meta: dois campos na tela, uma coluna no banco, e meta antiga de um campo só continua inteira", async () => {
  const { juntarObstaculo, separarObstaculo, sanitizarMeta } = await import("../lib/familia/escala.ts");
  assert.equal(TEXTOS_META_PRUMO.obstaculoRotulo, "O que pode atrapalhar?");
  assert.equal(TEXTOS_META_PRUMO.seAcontecerRotulo, "O que você faz se acontecer?");
  const junto = juntarObstaculo("o dia ficar corrido", "faço só 5 minutos");
  assert.deepEqual(separarObstaculo(junto), { atrapalha: "o dia ficar corrido", faz: "faço só 5 minutos" });
  assert.deepEqual(separarObstaculo("Se o dia ficar corrido, então faço 5 minutos."), { atrapalha: "Se o dia ficar corrido, então faço 5 minutos.", faz: "" });
  assert.deepEqual(separarObstaculo(null), { atrapalha: "", faz: "" });
  assert.equal(juntarObstaculo("só isso", ""), "só isso");
  const meta = sanitizarMeta({ area: AREAS[0].id, texto: "caminhar", dias: [(await import("../lib/familia/escala.ts")).DIAS[0].id], obstaculo_plano: juntarObstaculo("a".repeat(200), "b".repeat(200)) });
  assert.ok(meta && meta.obstaculo_plano.length <= 280);
});
