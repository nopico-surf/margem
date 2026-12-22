// Testes do limite de cards de aviso do resultado do Prumo (fila docs/prumo/P1b-fila.md, T07).
// Os ids de nível 1 saem da fila, não do código. Roda com `npm test`.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { lerBlocos } from "../lib/familia/resultado.ts";
import { montarResultadoPrumo } from "../lib/prumo/resultado.ts";
import { AVISOS_NIVEL_1, limitarAvisos, rotuloOutrosCuidados } from "../lib/prumo/limite-avisos.ts";

const blocos = lerBlocos(readFileSync(fileURLToPath(new URL("../content/prumo/resultado-blocos.md", import.meta.url)), "utf8"));

const BASE = {
  substancias: ["alcool"],
  frequencia: "semanal",
  tempo: "medio",
  estagio: "QUER_DIMINUIR",
  gatilhos: ["estresse"],
  ganho: "relaxar",
  custos: ["saude"],
  tentativas: "nunca",
  abstinencia: "nao",
  passou_mal: "nao",
  autolesao: "nao",
  apoio: "sim",
  objetivo: "usar_menos",
};

const ids = (lista) => lista.map((aviso) => aviso.id);
const cards = (...lista) => lista.map((id) => ({ id }));

// Caso cheio da fila: pensamento de se machucar, reanimação, opioide, álcool, cetamina, metanfetamina, MDMA e inalante.
const CHEIO = {
  ...BASE,
  substancias: ["alcool", "outra_droga"],
  qual_droga: ["opioide_ilicito", "cetamina", "metanfetamina", "mdma", "inalante"],
  autolesao: "frequente",
  passou_mal: "uma_vez",
  precisou_reanimar: "sim",
};

test("nível 1 são os seis da fila, mais o PARAR_OPIOIDE (no lugar da abstinência) e a tolerância da P1c-T07", () => {
  assert.deepEqual(
    [...AVISOS_NIVEL_1].sort(),
    ["abstinencia", "ghb", "inalante", "ja_teve", "mistura", "parar_opioide", "poppers", "serotonina", "tolerancia"].sort(),
  );
});

test("caso cheio: todos de nível 1 abertos, 2 dos demais abertos, o resto no acordeão", () => {
  const resultado = montarResultadoPrumo(CHEIO, blocos);
  assert.ok(resultado.alertaAutolesao, "o alerta de se machucar não depende do limite");
  const { abertos, outros } = limitarAvisos(resultado.avisos);

  const nivel1 = resultado.avisos.filter((aviso) => AVISOS_NIVEL_1.has(aviso.id));
  assert.deepEqual(ids(nivel1), ["ja_teve", "mistura", "inalante"]);
  for (const aviso of nivel1) assert.ok(abertos.includes(aviso), `${aviso.id} tem que ficar aberto`);
  assert.ok(outros.every((aviso) => !AVISOS_NIVEL_1.has(aviso.id)));

  const demaisAbertos = abertos.filter((aviso) => !AVISOS_NIVEL_1.has(aviso.id));
  assert.equal(demaisAbertos.length, 2);
  // Os dois primeiros dos demais, na ordem da T05: passou mal e opioide.
  assert.deepEqual(ids(demaisAbertos), ["passou_mal", "opioide"]);
  assert.deepEqual(ids(outros), ["estimulante", "mdma", "cetamina"]);
  assert.equal(abertos.length + outros.length, resultado.avisos.length);
});

test("a ordem de entrada se mantém nos dois grupos", () => {
  const { abertos, outros } = limitarAvisos(cards("ja_teve", "opioide", "mistura", "estimulante", "mdma", "inalante", "cetamina"));
  assert.deepEqual(ids(abertos), ["ja_teve", "opioide", "mistura", "estimulante", "inalante"]);
  assert.deepEqual(ids(outros), ["mdma", "cetamina"]);
});

test("aviso único: nada vai para o acordeão", () => {
  for (const respostas of [
    { ...BASE, substancias: ["outra_droga"], qual_droga: ["cetamina"] },
    { ...BASE, substancias: ["nicotina"] },
  ]) {
    const { avisos } = montarResultadoPrumo(respostas, blocos);
    assert.equal(avisos.length, 1);
    const { abertos, outros } = limitarAvisos(avisos);
    assert.equal(abertos.length, 1);
    assert.equal(outros.length, 0);
  }
  assert.deepEqual(limitarAvisos([]), { abertos: [], outros: [] });
});

test("até 2 avisos fora do nível 1 não geram acordeão", () => {
  const { abertos, outros } = limitarAvisos(cards("opioide", "mdma"));
  assert.equal(abertos.length, 2);
  assert.equal(outros.length, 0);
});

test("nunca fecha nível 1, qualquer que seja a quantidade nem a posição", () => {
  const todosOsNivel1 = ["ja_teve", "abstinencia", "mistura", "serotonina", "inalante", "parar_opioide"];
  const demais = ["passou_mal", "opioide", "estimulante", "mdma", "cetamina", "psicodelico", "nps", "outra"];
  // Nível 1 depois de muitos dos demais, e antes.
  for (const lista of [[...demais, ...todosOsNivel1], [...todosOsNivel1, ...demais], [...demais.slice(0, 4), ...todosOsNivel1, ...demais.slice(4)]]) {
    const { abertos, outros } = limitarAvisos(cards(...lista));
    for (const id of todosOsNivel1) assert.ok(ids(abertos).includes(id), `${id} fechado`);
    assert.ok(outros.every((aviso) => !AVISOS_NIVEL_1.has(aviso.id)));
    assert.equal(abertos.filter((aviso) => !AVISOS_NIVEL_1.has(aviso.id)).length, 2);
  }
  // Só nível 1: nenhum limite.
  const so = limitarAvisos(cards(...todosOsNivel1));
  assert.equal(so.abertos.length, todosOsNivel1.length);
  assert.equal(so.outros.length, 0);
});

test("PARAR_OPIOIDE no lugar da abstinência fica aberto, mesmo depois de muitos avisos", () => {
  const respostas = {
    ...BASE,
    substancias: ["outra_droga", "cocaina_crack"],
    qual_droga: ["opioide_ilicito", "mdma", "cetamina", "psicodelico"],
    frequencia: "diario",
  };
  const { avisos } = montarResultadoPrumo(respostas, blocos);
  assert.ok(ids(avisos).includes("parar_opioide"));
  assert.ok(!ids(avisos).includes("abstinencia"));
  const { abertos } = limitarAvisos(avisos);
  assert.ok(ids(abertos).includes("parar_opioide"));
});

test("rótulo do acordeão com a contagem, sem travessão", () => {
  assert.equal(rotuloOutrosCuidados(3), "Ver outros cuidados (3)");
  assert.ok(!rotuloOutrosCuidados(3).includes("—"));
});
