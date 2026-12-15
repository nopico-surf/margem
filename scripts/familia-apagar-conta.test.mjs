// Testes do "Apagar minha conta" do Fôlego por programa (fila docs/prumo/P2-P4-fila.md, P1c-T03).
// Quem entra com a mesma conta no Fôlego e no Prumo tem o mesmo user_id; apagar o Fôlego não pode levar o
// Prumo junto. Aqui a rota de verdade roda com o Supabase trocado por um dublê que só anota as chamadas:
// 1. só Fôlego: apaga por programa e depois tira o usuário do Auth, como antes;
// 2. Fôlego e Prumo: apaga por programa e o usuário fica no Auth;
// 3. erro ou resposta fora do formato na função: 500 nao_apagou, sem tirar ninguém do Auth;
// 4. a migração 0074 (texto): só a service role executa, a função só apaga o prefixo do programa.
// O SQL em si não roda aqui: o roteiro manual está no comentário da migração. Roda com `npm test`.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";

const RAIZ = new URL("../", import.meta.url);
const caminho = (relativo) => fileURLToPath(new URL(relativo, RAIZ));
const ler = (relativo) => readFileSync(caminho(relativo), "utf8");

const ID = "00000000-0000-4000-8000-000000000001";

// --- dublês -------------------------------------------------------------------------------------------

globalThis.__apagar = { chamadas: [], rpc: { data: false, error: null }, deleteUser: { error: null } };

const FALSOS = {
  "@/lib/familia/auth-servidor": `
const estado = () => globalThis.__apagar;
const cliente = {
  rpc(nome, args) {
    estado().chamadas.push({ tipo: "rpc", nome, args });
    return Promise.resolve(estado().rpc);
  },
  auth: {
    admin: {
      deleteUser(id) {
        estado().chamadas.push({ tipo: "deleteUser", id });
        return Promise.resolve({ data: null, error: estado().deleteUser.error });
      },
    },
  },
};
export async function usuarioDaRequisicao(request) {
  if (request.headers.get("authorization") !== "Bearer token-de-teste") return null;
  return { user: { id: "${ID}" }, supabase: cliente };
}
export function naoAutorizado() { return Response.json({ error: "nao_autorizado" }, { status: 401 }); }`,
};

registerHooks({
  resolve(especificador, contexto, proximo) {
    if (FALSOS[especificador]) return { url: `data:text/javascript,${encodeURIComponent(FALSOS[especificador])}`, shortCircuit: true };
    let alvo = especificador.startsWith("@/") ? new URL(especificador.slice(2), RAIZ).href : especificador;
    const semBusca = alvo.split("?")[0];
    if (/^(\.{1,2}\/|file:)/.test(alvo) && !/\.[a-z]+$/.test(semBusca)) alvo = `${semBusca}.ts`;
    return proximo(alvo, contexto);
  },
});

const { POST } = await import("../app/api/familia/conta/apagar/route.ts");

function preparar({ rpc = { data: false, error: null }, deleteUser = { error: null } } = {}) {
  globalThis.__apagar = { chamadas: [], rpc, deleteUser };
}
const chamadas = () => globalThis.__apagar.chamadas;

function pedido(token = "token-de-teste") {
  return new Request("https://www.somosmargem.com.br/api/familia/conta/apagar", {
    method: "POST",
    headers: token ? { authorization: `Bearer ${token}` } : {},
  });
}

function calarConsoleError() {
  const linhas = [];
  const original = console.error;
  console.error = (...args) => linhas.push(args.map(String).join(" "));
  return { linhas, restaurar: () => (console.error = original) };
}

// --- rota -----------------------------------------------------------------------------------------------

test("sem sessão: 401 e nada é chamado", async () => {
  preparar();
  const resposta = await POST(pedido(null));
  assert.equal(resposta.status, 401);
  assert.deepEqual(chamadas(), []);
});

test("só Fôlego: apaga por programa e depois tira o usuário do Auth, como antes", async () => {
  preparar({ rpc: { data: false, error: null } });
  const resposta = await POST(pedido());
  assert.equal(resposta.status, 200);
  assert.deepEqual(await resposta.json(), { ok: true });
  assert.deepEqual(chamadas(), [
    { tipo: "rpc", nome: "apagar_programa", args: { p_user: ID, p_programa: "familia" } },
    { tipo: "deleteUser", id: ID },
  ]);
});

test("Fôlego e Prumo: apaga só o Fôlego e o usuário fica no Auth", async () => {
  preparar({ rpc: { data: true, error: null } });
  const resposta = await POST(pedido());
  assert.equal(resposta.status, 200);
  assert.deepEqual(await resposta.json(), { ok: true });
  assert.deepEqual(chamadas(), [{ tipo: "rpc", nome: "apagar_programa", args: { p_user: ID, p_programa: "familia" } }]);
});

test("erro na função: 500 nao_apagou e ninguém sai do Auth", async () => {
  preparar({ rpc: { data: null, error: { message: "function apagar_programa does not exist" } } });
  const console_ = calarConsoleError();
  try {
    const resposta = await POST(pedido());
    assert.equal(resposta.status, 500);
    assert.deepEqual(await resposta.json(), { error: "nao_apagou" });
    assert.ok(!chamadas().some((c) => c.tipo === "deleteUser"));
    assert.ok(!console_.linhas.join("\n").includes(ID), "o log não leva o id da pessoa");
  } finally {
    console_.restaurar();
  }
});

test("resposta da função fora do formato: 500 nao_apagou e ninguém sai do Auth", async () => {
  for (const data of [null, undefined, "true", 1, {}]) {
    preparar({ rpc: { data, error: null } });
    const console_ = calarConsoleError();
    try {
      const resposta = await POST(pedido());
      assert.equal(resposta.status, 500, `data = ${JSON.stringify(data)}`);
      assert.ok(!chamadas().some((c) => c.tipo === "deleteUser"));
    } finally {
      console_.restaurar();
    }
  }
});

test("erro ao tirar do Auth: 500 nao_apagou, como antes", async () => {
  preparar({ rpc: { data: false, error: null }, deleteUser: { error: { message: "falhou" } } });
  const console_ = calarConsoleError();
  try {
    const resposta = await POST(pedido());
    assert.equal(resposta.status, 500);
    assert.deepEqual(await resposta.json(), { error: "nao_apagou" });
  } finally {
    console_.restaurar();
  }
});

// --- migração ---------------------------------------------------------------------------------------------

const nomeMigracao = readdirSync(caminho("supabase/migrations")).find((n) => /^\d{4}_apagar_por_programa\.sql$/.test(n));

test("a migração existe e cria apagar_programa só para a service role", () => {
  assert.ok(nomeMigracao, "falta supabase/migrations/NNNN_apagar_por_programa.sql");
  const sql = ler(`supabase/migrations/${nomeMigracao}`);
  assert.match(sql, /create or replace function apagar_programa\(p_user uuid, p_programa text\)/);
  assert.match(sql, /returns boolean/);
  assert.match(sql, /security definer/);
  assert.match(sql, /set search_path = public/);
  assert.match(sql, /revoke all on function apagar_programa\(uuid, text\) from public, anon, authenticated;/);
  assert.match(sql, /grant execute on function apagar_programa\(uuid, text\) to service_role;/);
});

test("a função só apaga tabelas do programa pedido e só confere as do outro", () => {
  const sql = ler(`supabase/migrations/${nomeMigracao}`);
  // programa inválido não apaga nada
  assert.match(sql, /if outro is null then raise exception/);
  // o delete usa o prefixo do programa pedido, com o _ escapado no like
  assert.match(sql, /like p_programa \|\| '\\_%'[\s\S]*?delete from %I where user_id = \$1/);
  assert.match(sql, /like outro \|\| '\\_%'[\s\S]*?select exists \(select 1 from %I where user_id = \$1\)/);
  // o laço do outro programa nunca apaga
  const lacoOutro = sql.slice(sql.indexOf("like outro"));
  assert.ok(!/\bdelete\b/i.test(lacoOutro), "o laço do outro programa não pode ter delete");
  // só tabela de verdade, nunca view
  assert.equal((sql.match(/table_type = 'BASE TABLE'/g) ?? []).length, 2);
  // pagamento fica, sem dono
  assert.match(sql, /update apoios set familia_user_id = null where familia_user_id = p_user/);
  assert.match(sql, /update familia_primeira_sessao set user_id = null where user_id = p_user/);
});
