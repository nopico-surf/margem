// Testes do combinado de dias do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T09): uma linha da tabela do item 1
// por teste, álcool com opioide (vale a mais restritiva), os avisos por família, a limpeza do que vem do
// navegador e os textos sem travessão nem palavra proibida. Roda com `npm test`.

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
const { avisosDoCombinado, opcoesDoCombinado, sanitizarCombinado, TEXTOS_AVISOS_COMBINADO: A, TEXTOS_COMBINADO_PRUMO, tiposDepoisDoAviso } = await import(
  "../lib/prumo/combinado.ts"
);

const DOIS = { tipos: ["sem_usar", "limite"], avisoAntes: false };
const COM_AVISO = { tipos: ["sem_usar", "limite"], avisoAntes: true };
const SO_MEDICO = { tipos: ["medico", "limite"], avisoAntes: false };

test("calmante, remédio sem saber qual ou opioide, em qualquer posição: medico ou limite, nunca dias sem usar", () => {
  for (const familia of ["calmante", "remedio_indefinido", "opioide"]) {
    assert.deepEqual(opcoesDoCombinado([familia], null, null), SO_MEDICO);
    assert.deepEqual(opcoesDoCombinado(["maconha", familia], { abstinencia_alerta: false }, {}), SO_MEDICO);
  }
});

test("álcool com opioide: vale a linha mais restritiva", () => {
  assert.deepEqual(opcoesDoCombinado(["alcool", "opioide"], { abstinencia_alerta: true }, { abstinencia: "sim" }), SO_MEDICO);
});

test("álcool com abstinencia_alerta: aviso antes dos dois tipos; sem o alerta, só os dois tipos", () => {
  assert.deepEqual(opcoesDoCombinado(["alcool"], { abstinencia_alerta: true }, {}), COM_AVISO);
  assert.deepEqual(opcoesDoCombinado(["alcool"], { abstinencia_alerta: false }, { abstinencia: "sim" }), DOIS);
});

test("nps com o corpo reagindo sem usar: igual ao álcool com alerta", () => {
  for (const abstinencia of ["as_vezes", "sim", "nunca_fico_sem"]) assert.deepEqual(opcoesDoCombinado(["nps"], null, { abstinencia }), COM_AVISO);
  assert.deepEqual(opcoesDoCombinado(["nps"], null, { abstinencia: "nao" }), DOIS);
});

test("outra marcada, com ou sem alerta: igual ao álcool com alerta", () => {
  assert.deepEqual(opcoesDoCombinado(["outra"], { abstinencia_alerta: false }, {}), COM_AVISO);
  assert.deepEqual(opcoesDoCombinado(["maconha", "outra"], { abstinencia_alerta: true }, {}), COM_AVISO);
});

test("qualquer outra: os dois tipos", () => {
  for (const familias of [[], ["maconha"], ["estimulante", "nicotina"], ["apostas"]]) assert.deepEqual(opcoesDoCombinado(familias, null, null), DOIS);
});

test("os três botões do aviso", () => {
  assert.deepEqual(tiposDepoisDoAviso("ja_falei"), ["sem_usar", "limite"]);
  assert.deepEqual(tiposDepoisDoAviso("diminuindo"), ["limite"]);
  assert.deepEqual(tiposDepoisDoAviso("vou_falar"), ["medico"]);
});

test("avisos por família, pelo tipo escolhido", () => {
  assert.deepEqual(avisosDoCombinado(["nps"], "sem_usar"), [A.tolerancia]);
  assert.deepEqual(avisosDoCombinado(["nps"], "limite"), []);
  assert.deepEqual(avisosDoCombinado(["estimulante"], "sem_usar"), [A.estimulante]);
  assert.deepEqual(avisosDoCombinado(["maconha"], "limite"), [A.remedioPsiquiatrico]);
  assert.deepEqual(avisosDoCombinado(["nicotina"], "sem_usar"), [A.remedioPsiquiatrico]);
  assert.deepEqual(avisosDoCombinado(["apostas"], "sem_usar"), [A.apostas]);
  assert.deepEqual(avisosDoCombinado(["apostas"], "limite"), []);
  assert.deepEqual(avisosDoCombinado(["alcool"], "sem_usar"), [A.alcool]);
  assert.deepEqual(avisosDoCombinado(["alcool"], null), []);
});

test("sanitizarCombinado: tipo permitido, dias em ordem, limite obrigatório e curto, medico sempre aceito", () => {
  const dois = ["sem_usar", "limite"];
  assert.deepEqual(sanitizarCombinado({ tipo: "sem_usar", dias: ["dom", "seg", "xxx", "seg"] }, dois), { tipo: "sem_usar", dias: ["seg", "dom"], limite: null, medico: null });
  assert.equal(sanitizarCombinado({ tipo: "sem_usar", dias: [] }, dois), null);
  assert.equal(sanitizarCombinado({ tipo: "sem_usar", dias: ["seg"] }, ["medico"]), null);
  assert.equal(sanitizarCombinado({ tipo: "limite", dias: ["seg"], limite: "   " }, dois), null);
  const longo = sanitizarCombinado({ tipo: "limite", dias: ["seg"], limite: "a".repeat(200), medico: "ja_falei" }, dois);
  assert.equal(longo.limite.length, 120);
  assert.equal(longo.medico, "ja_falei");
  assert.deepEqual(sanitizarCombinado({ tipo: "medico", dias: ["seg"] }, dois), { tipo: "medico", dias: [], limite: null, medico: "vou_falar" });
  assert.equal(sanitizarCombinado({ tipo: "outro" }, dois), null);
  assert.equal(sanitizarCombinado(null, dois), null);
});

test("textos sem travessão e sem palavra proibida", () => {
  const todos = JSON.stringify([TEXTOS_COMBINADO_PRUMO, A]);
  assert.ok(!todos.includes("\u2014"));
  for (const palavra of PALAVRAS_PROIBIDAS) assert.ok(!todos.toLowerCase().includes(palavra.toLowerCase()), palavra);
});
