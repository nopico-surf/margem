// Testes das dúvidas do Prumo (lib/prumo/duvidas.ts): busca sem acento, todas as palavras, e as regras do projeto
// no texto (sem travessão, sem culpa, link para rota que existe, telefone de emergência nas respostas de crise).
// Roda com `npm test`.

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";

// Import relativo sem extensão, como no app.
registerHooks({
  resolve(especificador, contexto, proximo) {
    const alvo = /^\.{1,2}\//.test(especificador) && !/\.[a-z]+$/.test(especificador) ? `${especificador}.ts` : especificador;
    return proximo(alvo, contexto);
  },
});

const { DUVIDAS_PRUMO, TEXTOS_DUVIDAS_PRUMO, buscarDuvidas, normalizarBusca } = await import("../lib/prumo/duvidas.ts");

const textoTodo = JSON.stringify([DUVIDAS_PRUMO, TEXTOS_DUVIDAS_PRUMO]);

test("busca vazia devolve todas, na ordem", () => {
  assert.deepEqual(buscarDuvidas("").map((d) => d.id), DUVIDAS_PRUMO.map((d) => d.id));
  assert.equal(buscarDuvidas("   ").length, DUVIDAS_PRUMO.length);
});

test("a busca ignora acento e caixa, e exige todas as palavras", () => {
  assert.equal(normalizarBusca("  Abstinência "), "abstinencia");
  assert.ok(buscarDuvidas("ABSTINENCIA").some((d) => d.id === "parar-de-uma-vez"));
  assert.ok(buscarDuvidas("fissura passa").some((d) => d.id === "a-vontade-passa"));
  assert.equal(buscarDuvidas("fissura zzzz").length, 0);
});

test("ids únicos e toda dúvida tem pergunta e resposta", () => {
  assert.equal(new Set(DUVIDAS_PRUMO.map((d) => d.id)).size, DUVIDAS_PRUMO.length);
  for (const d of DUVIDAS_PRUMO) {
    assert.ok(d.pergunta.trim() && d.resposta.length > 0 && d.resposta.every((p) => p.trim()), d.id);
  }
});

test("sem travessão, sem rótulo que culpa e sem promessa", () => {
  assert.ok(!/[—–]/.test(textoTodo), "travessão");
  assert.ok(!/viciad|dependente químic|usuários? de drogas|é só procurar|basta se organizar|garant/i.test(textoTodo));
});

test("os links são infinitivos e apontam para rotas que existem", () => {
  const rotas = { "/prumo/programa/vontade": "app/prumo/programa/vontade/page.tsx", "/prumo/programa/escorregar": "app/prumo/programa/escorregar/page.tsx", "/prumo/ajuda-agora": "app/prumo/ajuda-agora/page.tsx", "/profissionais": "app/profissionais/page.tsx", "/profissionais/psiquiatras": "app/profissionais/psiquiatras/page.tsx" };
  for (const d of DUVIDAS_PRUMO) {
    for (const link of d.links ?? []) {
      // O ?de=prumo diz de onde a pessoa veio e não faz parte da rota.
      const rota = link.href.split("?")[0];
      assert.ok(Object.hasOwn(rotas, rota), `${d.id}: ${link.href}`);
      assert.ok(existsSync(new URL(`../${rotas[rota]}`, import.meta.url)), `${link.href} sem página`);
      assert.match(link.rotulo, /^(Abrir|Ver|Contar) /, `${d.id}: ${link.rotulo}`);
    }
  }
});

test("as respostas de crise trazem o telefone certo", () => {
  const por = (id) => DUVIDAS_PRUMO.find((d) => d.id === id).resposta.join(" ");
  assert.match(por("passei-mal"), /192/);
  assert.match(por("vontade-de-se-machucar"), /188/);
  assert.match(por("vontade-de-se-machucar"), /192/);
  assert.match(por("parar-de-uma-vez"), /192/);
});
