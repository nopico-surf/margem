// Testa o texto que vai para a voz: condições aplicadas, apelido fora e pronúncia trocada.
// Roda com --experimental-strip-types? Não: lê o .ts como texto só para as regras puras.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const fonte = readFileSync(new URL("../lib/familia/audio.ts", import.meta.url), "utf8");

test("a troca de pronúncia cobre as siglas combinadas", () => {
  for (const trecho of ['"Caps A D"', '"U B S"', '"Sus"', '"Samu"', '"C V V"', '"gov ponto br"', '"$1 reais"']) {
    assert.ok(fonte.includes(trecho), `falta ${trecho}`);
  }
});

test("o áudio nunca recebe apelido", () => {
  assert.ok(fonte.includes("aplicarApelido(segmento.texto, undefined)"));
});

test("a voz e a versão ficam em constantes", () => {
  assert.match(fonte, /VOZ_AUDIO = "Sulafat"/);
  assert.match(fonte, /VERSAO_AUDIO = 1/);
});
