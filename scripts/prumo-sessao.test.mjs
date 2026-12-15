// Testes da sessão do Prumo separada da do Fôlego (fila docs/prumo/P2-P4-fila.md, P1c-T02).
// Num aparelho com sessão do Fôlego, o contato do Prumo não pode cair na conta do Fôlego, e o contrário também:
// cada programa guarda a sessão numa chave própria do localStorage e nenhum arquivo do Prumo lê a do outro.
// Roda com `npm test`.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const RAIZ = new URL("../", import.meta.url);
const caminho = (relativo) => fileURLToPath(new URL(relativo, RAIZ));
const ler = (relativo) => readFileSync(caminho(relativo), "utf8");

function arquivos(pasta, achados = []) {
  for (const nome of readdirSync(pasta)) {
    const completo = join(pasta, nome);
    if (statSync(completo).isDirectory()) arquivos(completo, achados);
    else if (/\.(ts|tsx)$/.test(nome)) achados.push(completo);
  }
  return achados;
}

test("a sessão do Prumo tem chave de armazenamento e de vínculo próprias", () => {
  const prumo = ler("lib/prumo/auth-cliente.ts");
  assert.match(prumo, /storageKey: "margem-prumo-auth"/);
  assert.match(prumo, /CHAVE_VINCULANDO = "margem-prumo-vinculando"/);
  assert.ok(!prumo.includes("margem-familia"), "o Prumo não pode usar chave do Fôlego");
  assert.match(prumo, /retorno = "\/prumo\/entrar\/retorno"/);
  assert.match(prumo, /export async function temSessaoPrumo/);
});

test("o Fôlego continua com a sessão dele, intacta", () => {
  const familia = ler("lib/familia/auth-cliente.ts");
  assert.match(familia, /storageKey: "margem-familia-auth"/);
  assert.match(familia, /retorno = "\/familia\/entrar\/retorno"/);
  assert.ok(!familia.includes("margem-prumo"));
});

test("as duas chaves de sessão são diferentes", () => {
  const chave = (texto) => texto.match(/storageKey: "([^"]+)"/)?.[1];
  assert.notEqual(chave(ler("lib/prumo/auth-cliente.ts")), chave(ler("lib/familia/auth-cliente.ts")));
});

test("EntrarPrumo usa a sessão do Prumo e não importa o login nem o fluxo do Fôlego", () => {
  const tela = ler("app/prumo/entrar/EntrarPrumo.tsx");
  assert.ok(!tela.includes("lib/familia/auth-cliente"));
  assert.ok(!tela.includes("lib/familia/fluxo-cliente"));
  assert.match(tela, /from "@\/lib\/prumo\/auth-cliente"/);
  assert.match(tela, /temSessaoPrumo\(\)/);
  assert.ok(!/\btemSessao\(\)/.test(tela));
  // a conta sem login do Prumo é vinculada ao provedor, não descartada
  assert.ok(!tela.includes("sairLocal"));
  assert.ok(!tela.includes("sessaoSemLogin"));
});

test("nenhum arquivo do Prumo lê a sessão do Fôlego", () => {
  const pastas = ["app/prumo", "components/prumo", "lib/prumo", "app/api/prumo"];
  for (const pasta of pastas) {
    for (const arquivo of arquivos(caminho(pasta))) {
      const texto = readFileSync(arquivo, "utf8");
      assert.ok(!/lib\/familia\/(auth-cliente|fluxo-cliente)/.test(texto), `${arquivo} importa a sessão do Fôlego`);
      assert.ok(!texto.includes("margem-familia-auth"), `${arquivo} usa a chave de sessão do Fôlego`);
    }
  }
});
