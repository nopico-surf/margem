// Testes dos grupos da rede de apoio do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T13). Roda com `npm test`.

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

const { aplicarRedePrumo, gruposDaRede, REDE_VAZIA_PRUMO } = await import("../lib/prumo/rede.ts");

const ids = (familias) => gruposDaRede(familias).map((grupo) => grupo.id);

test("grupos por família", () => {
  assert.deepEqual(ids([]), ["caps_ad", "ubs"]);
  assert.deepEqual(ids(["alcool"]), ["aa", "caps_ad", "ubs"]);
  assert.deepEqual(ids(["maconha"]), ["na", "caps_ad", "ubs"]);
  assert.deepEqual(ids(["nicotina"]), ["tabagismo", "caps_ad", "ubs"]);
  assert.deepEqual(ids(["apostas"]), ["ja", "meu_sus", "caps_ad", "ubs"]);
});

test("grupo do Fôlego não é aceito", () => {
  assert.equal(aplicarRedePrumo(REDE_VAZIA_PRUMO, { tipo: "grupo", nomes: [], grupo: "al_anon" }, "2026-12-16"), null);
  assert.equal(aplicarRedePrumo(REDE_VAZIA_PRUMO, { tipo: "grupo", nomes: [], grupo: "aa" }, "2026-12-16").grupos.length, 1);
});
