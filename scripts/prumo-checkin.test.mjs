// Testes do check-in semanal do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T14): os três estados de autolesão e o
// desligar, a abstinência e o "passou mal", a devolutiva por regra (ordem, no máximo 4, duas semanas seguidas),
// o "acima do combinado", a limpeza do que vem do navegador e os textos sem travessão nem palavra proibida.
// Roda com `npm test`.

import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

const RAIZ = new URL("../", import.meta.url);

registerHooks({
  resolve(especificador, contexto, proximo) {
    let alvo = especificador.startsWith("@/") ? new URL(especificador.slice(2), RAIZ).href : especificador;
    if (/^(\.{1,2}\/|file:)/.test(alvo) && !/\.[a-z]+$/.test(alvo)) alvo = `${alvo}.ts`;
    return proximo(alvo, contexto);
  },
});

const { PALAVRAS_PROIBIDAS } = await import("../lib/familia/resultado.ts");
const {
  acimaDoCombinado,
  combinadoVigente,
  devolutivaDoCheckinPrumo,
  FRASES_CHECKIN_PRUMO: F,
  mudancasDoCheckinPrumo,
  passosDoCheckin,
  sanitizarCheckinPrumo,
  TEXTOS_CHECKIN_PRUMO,
} = await import("../lib/prumo/checkin.ts");

const AGORA = "2026-12-21T12:00:00.000Z";
const SEM = { corpo_reagiu: null, passou_mal: null };

test("autolesão: 'Não' sem alerta não muda nada", () => {
  assert.deepEqual(mudancasDoCheckinPrumo({ seguranca: "nao", ...SEM }, { autolesaoAlerta: false }, [], AGORA), {});
});

test("autolesão: 'Sim, e passaram rápido' liga o alerta com a data, sem o histórico", () => {
  assert.deepEqual(mudancasDoCheckinPrumo({ seguranca: "sim_passou", ...SEM }, { autolesaoAlerta: false }, [], AGORA), {
    autolesao_alerta: true,
    autolesao_alerta_em: AGORA,
  });
});

test("autolesão: 'Sim, e voltaram várias vezes' liga o alerta e o histórico", () => {
  assert.deepEqual(mudancasDoCheckinPrumo({ seguranca: "sim_voltou", ...SEM }, { autolesaoAlerta: true }, [], AGORA), {
    autolesao_alerta: true,
    autolesao_alerta_em: AGORA,
    autolesao_historico: true,
  });
});

test("autolesão: 'Não' num check-in seguinte desliga só o alerta (o histórico fica)", () => {
  assert.deepEqual(mudancasDoCheckinPrumo({ seguranca: "nao", ...SEM }, { autolesaoAlerta: true }, [], AGORA), { autolesao_alerta: false });
});

test("5b 'Sim' liga a abstinência com álcool, calmante, remédio, NPS ou outra; com opioide sozinho, não", () => {
  for (const familia of ["alcool", "calmante", "remedio_indefinido", "nps", "outra"]) {
    assert.equal(mudancasDoCheckinPrumo({ seguranca: "nao", corpo_reagiu: "sim", passou_mal: null }, { autolesaoAlerta: false }, [familia]).abstinencia_alerta, true, familia);
  }
  assert.deepEqual(mudancasDoCheckinPrumo({ seguranca: "nao", corpo_reagiu: "sim", passou_mal: null }, { autolesaoAlerta: false }, ["opioide"]), {});
  assert.deepEqual(mudancasDoCheckinPrumo({ seguranca: "nao", corpo_reagiu: "nao_fiquei_sem", passou_mal: "sim" }, { autolesaoAlerta: false }, ["alcool"]), { passou_mal_alerta: true });
});

test("passos: 5b só para PERGUNTA_CORPO, 5c só para quem usa substância", () => {
  assert.deepEqual(passosDoCheckin(["opioide"], { substancias: ["remedio"] }), { perguntaCorpo: true, perguntaPassouMal: true });
  assert.deepEqual(passosDoCheckin(["apostas"], { substancias: ["apostas"] }), { perguntaCorpo: false, perguntaPassouMal: false });
  assert.deepEqual(passosDoCheckin(["maconha"], { substancias: ["maconha"] }), { perguntaCorpo: false, perguntaPassouMal: true });
});

const BASE = { seguranca: "nao", corpoReagiu: null, passouMal: null, passouMalAntes: false, phq: null, acima: false, acimaAntes: false, vontade: null, confianca: null };

test("devolutiva sem sinal: 'Check-in feito'", () => {
  assert.deepEqual(devolutivaDoCheckinPrumo(BASE), [{ sinal: "feito", texto: F.feito }]);
});

test("devolutiva: ordem da tabela, no máximo 4, e 'duas semanas seguidas'", () => {
  const todas = devolutivaDoCheckinPrumo({ ...BASE, seguranca: "sim_passou", corpoReagiu: "sim", passouMal: "sim", passouMalAntes: true, phq: [3, 3, 3, 3], acima: true, vontade: "quase_todos", confianca: "pouca" });
  assert.deepEqual(todas.map((frase) => frase.sinal), ["autolesao", "corpo", "passou_mal", "phq"]);
  assert.equal(todas[2].texto, `${F.passouMal} ${F.passouMalDuasSemanas}`);
  const acima = devolutivaDoCheckinPrumo({ ...BASE, acima: true, acimaAntes: true, vontade: "quase_todos", confianca: "pouca" });
  assert.deepEqual(acima.map((frase) => [frase.sinal, Boolean(frase.duasSemanas)]), [["acima", true], ["vontade", false]]);
  assert.deepEqual(devolutivaDoCheckinPrumo({ ...BASE, phq: [1, 1, 1, 0] }), [{ sinal: "feito", texto: F.feito }]);
});

test("acima do combinado: só o sem_usar, pelos dias que cabem", () => {
  const combinado = { semana_inicio: "2026-12-14", tipo: "sem_usar", dias: ["seg", "ter", "qua"] };
  assert.equal(acimaDoCombinado(4, combinado), false);
  assert.equal(acimaDoCombinado(5, combinado), true);
  assert.equal(acimaDoCombinado(7, { ...combinado, tipo: "limite" }), false);
  assert.equal(acimaDoCombinado(null, combinado), false);
  assert.equal(combinadoVigente([combinado], "2026-12-21"), combinado);
  assert.equal(combinadoVigente([combinado], "2026-12-28"), null);
});

test("sanitizarCheckinPrumo: segurança obrigatória, o resto pode faltar, 5b e 5c só para quem recebe", () => {
  const passos = { perguntaCorpo: false, perguntaPassouMal: true };
  assert.equal(sanitizarCheckinPrumo({ dias_uso: 2 }, passos), null);
  assert.deepEqual(sanitizarCheckinPrumo({ dias_uso: 9, vontade: "alguns", phq: [0, 1], seguranca: "nao", corpo_reagiu: "sim", passou_mal: "sim" }, passos), {
    dias_uso: null,
    vontade: "alguns",
    confianca: null,
    phq: null,
    seguranca: "nao",
    corpo_reagiu: null,
    passou_mal: "sim",
  });
});

test("dias do diário no check-in: zero, um e mais", () => {
  assert.equal(TEXTOS_CHECKIN_PRUMO.diasDiario(0), "No diário, você não marcou nenhum dia com uso nos últimos 7 dias. Está certo?");
  assert.equal(TEXTOS_CHECKIN_PRUMO.diasDiario(1), "No diário, você marcou 1 dia com uso nos últimos 7 dias. Está certo?");
  assert.equal(TEXTOS_CHECKIN_PRUMO.diasDiario(3), "No diário, você marcou 3 dias com uso nos últimos 7 dias. Está certo?");
});

test("textos sem travessão e sem palavra proibida", () => {
  const todos = JSON.stringify([TEXTOS_CHECKIN_PRUMO, F, TEXTOS_CHECKIN_PRUMO.diasDiario(3)]);
  assert.ok(!todos.includes("\u2014"));
  for (const palavra of PALAVRAS_PROIBIDAS) assert.ok(!todos.toLowerCase().includes(palavra.toLowerCase()), palavra);
});
