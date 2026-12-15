// Testes dos contatos de emergência da página "Precisa de ajuda agora?" do Prumo (fila docs/prumo/P2-P4-fila.md, P1c-T06).
// A lista esperada sai da fila, não do código. Roda com `npm test`.

import { test } from "node:test";
import assert from "node:assert/strict";
import { CONTATOS_PRUMO } from "../lib/prumo/ajuda.ts";

test("contatos na ordem da fila: 192, 188, CAPS AD e UBS", () => {
  assert.deepEqual(
    CONTATOS_PRUMO.map((c) => c.nome),
    ["SAMU", "CVV", "CAPS AD", "UBS"],
  );
});

test("SAMU liga para 192", () => {
  const samu = CONTATOS_PRUMO[0];
  assert.equal(samu.numero, "192");
  assert.deepEqual(samu.acoes, [{ kind: "phone", label: "Telefone", value: "192" }]);
});

test("CVV tem telefone 188 e chat no endereço da fila", () => {
  const cvv = CONTATOS_PRUMO[1];
  assert.equal(cvv.numero, "188");
  const telefone = cvv.acoes.find((a) => a.kind === "phone");
  const chat = cvv.acoes.find((a) => a.kind === "chat");
  assert.equal(telefone?.value, "188");
  assert.equal(chat?.value, "https://cvv.org.br/chat/");
});

test("CAPS AD e UBS usam a busca de unidades no Google Maps", () => {
  const caps = CONTATOS_PRUMO[2];
  const ubs = CONTATOS_PRUMO[3];
  assert.equal(caps.acoes[0].kind, "nearby");
  assert.ok(caps.acoes[0].value.startsWith("https://www.google.com/maps/search/?api=1&query="));
  assert.equal(ubs.acoes[0].kind, "nearby");
  assert.ok(ubs.acoes[0].value.startsWith("https://www.google.com/maps/search/?api=1&query="));
});

test("todas as URLs começam com https://", () => {
  for (const contato of CONTATOS_PRUMO) {
    for (const acao of contato.acoes) {
      if (acao.kind === "phone") continue;
      assert.ok(acao.value.startsWith("https://"), `${contato.nome}: ${acao.value}`);
    }
  }
});
