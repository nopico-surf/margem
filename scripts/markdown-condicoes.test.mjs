// Condições de bloco do leitor de markdown (lib/familia/markdown.ts): as três chaves do Prumo (familia, meta e
// alerta, fila docs/prumo/P2-P4-fila.md, P3-T05) e o Fôlego sem mudança. Roda com `npm test`.

import { test } from "node:test";
import assert from "node:assert/strict";
import { condicoesBatem, lerBlocosMarkdown } from "../lib/familia/markdown.ts";

const FOLEGO = { principal: "alcool", problemas: ["alcool"], seguranca: false, cautela: false, reacao: "vira_briga" };
const PRUMO = { principal: "", problemas: [], seguranca: false, cautela: false, reacao: "", familias: ["alcool", "opioide"], meta: "parar", alertas: ["abstinencia"] };

test("familia, meta e alerta batem pelo que está no contexto", () => {
  assert.equal(condicoesBatem({ familia: "opioide" }, PRUMO), true);
  assert.equal(condicoesBatem({ familia: "maconha" }, PRUMO), false);
  assert.equal(condicoesBatem({ meta: "parar" }, PRUMO), true);
  assert.equal(condicoesBatem({ meta: "diminuir" }, PRUMO), false);
  assert.equal(condicoesBatem({ alerta: "abstinencia" }, PRUMO), true);
  assert.equal(condicoesBatem({ alerta: "passou_mal" }, PRUMO), false);
});

test("várias famílias marcadas veem os blocos de todas", () => {
  assert.equal(condicoesBatem({ familia: "alcool" }, PRUMO), true);
  assert.equal(condicoesBatem({ familia: "opioide" }, PRUMO), true);
});

test("vírgula é 'ou' e '!' nega a lista inteira", () => {
  assert.equal(condicoesBatem({ familia: "maconha,opioide" }, PRUMO), true);
  assert.equal(condicoesBatem({ familia: "maconha,nicotina" }, PRUMO), false);
  assert.equal(condicoesBatem({ familia: "!apostas,nicotina" }, PRUMO), true);
  assert.equal(condicoesBatem({ familia: "!apostas,alcool" }, PRUMO), false);
  assert.equal(condicoesBatem({ meta: "parar,diminuir", alerta: "abstinencia" }, PRUMO), true);
  assert.equal(condicoesBatem({ meta: "parar,diminuir", alerta: "abstinencia" }, { ...PRUMO, alertas: [] }), false);
  assert.equal(condicoesBatem({ familia: "alcool", alerta: "!abstinencia" }, { ...PRUMO, alertas: [] }), true);
});

test("sem o campo no contexto (Fôlego), a condição não bate, nem negada", () => {
  for (const condicao of [{ familia: "alcool" }, { familia: "!apostas" }, { meta: "parar" }, { meta: "!parar" }, { alerta: "!abstinencia" }]) {
    assert.equal(condicoesBatem(condicao, FOLEGO), false, JSON.stringify(condicao));
  }
});

test("as chaves do Fôlego não mudam: a vírgula continua sendo parte do valor", () => {
  assert.equal(condicoesBatem({ problema: "alcool" }, FOLEGO), true);
  assert.equal(condicoesBatem({ problema: "alcool,drogas" }, FOLEGO), false);
  assert.equal(condicoesBatem({ problema: "alcool,drogas" }, { ...FOLEGO, problemas: ["alcool,drogas"] }), true);
  assert.equal(condicoesBatem({ principal: "alcool,drogas" }, FOLEGO), false);
  assert.equal(condicoesBatem({ reacao: "!ainda_nao_tentei" }, FOLEGO), true);
  assert.equal(condicoesBatem({ versao: "sim" }, { ...FOLEGO, escolhas: { versao: "sim" } }), true);
});

test("as condições valem nos atributos do ':::exercicio'", () => {
  const [item] = lerBlocosMarkdown(":::exercicio id=bloqueio acao=marcar familia=apostas\n**Bloquear**\n:::");
  assert.deepEqual(item.condicoes, { familia: "apostas" });
  assert.equal(condicoesBatem(item.condicoes, PRUMO), false);
  assert.equal(condicoesBatem(item.condicoes, { ...PRUMO, familias: ["apostas"] }), true);
});
