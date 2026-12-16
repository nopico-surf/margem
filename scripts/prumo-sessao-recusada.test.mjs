// Sessão do Prumo que o servidor recusa (ex.: conta apagada em outro aparelho). O painel manda para /prumo/conta;
// se /prumo/conta só olhasse a sessão guardada no aparelho, mandaria de volta para o painel, sem parar.
// Aqui o depoisDeEntrar de verdade roda com o cliente de autenticação trocado por um dublê. Roda com `npm test`.

import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

const RAIZ = new URL("../", import.meta.url);

const DUBLE = `
const estado = () => globalThis.__sessao;
export const CHAVE_VINCULANDO = "margem-prumo-vinculando";
export const clienteAuth = () => ({ auth: { getSession: async () => ({ data: { session: estado().sessao } }) } });
export const chamarApi = async () => estado().resposta;
export const sairLocal = async () => { estado().saidas += 1; estado().sessao = null; };
export const entrarCom = async () => ({ ok: true });
export const sessaoSemLogin = async () => false;
`;

registerHooks({
  resolve(especificador, contexto, proximo) {
    if (especificador === "./auth-cliente" && contexto.parentURL?.includes("conta-cliente")) {
      return { url: `data:text/javascript,${encodeURIComponent(DUBLE)}`, shortCircuit: true };
    }
    let alvo = especificador.startsWith("@/") ? new URL(especificador.slice(2), RAIZ).href : especificador;
    if (/^(\.{1,2}\/|file:)/.test(alvo) && !/\.[a-z]+$/.test(alvo)) alvo = `${alvo}.ts`;
    return proximo(alvo, contexto);
  },
});

const { depoisDeEntrar } = await import("../lib/prumo/conta-cliente.ts");

function preparar(resposta) {
  globalThis.__sessao = { sessao: { user: { is_anonymous: false } }, resposta, saidas: 0 };
}

test("sessão recusada pelo servidor: sai dela e mostra o login, sem voltar para o painel", async () => {
  preparar(Response.json({ error: "nao_autorizado" }, { status: 401 }));
  assert.deepEqual(await depoisDeEntrar(), { tipo: "sem_login" });
  assert.equal(globalThis.__sessao.saidas, 1);
  // Abrir /prumo/conta de novo continua no login.
  assert.deepEqual(await depoisDeEntrar(), { tipo: "sem_login" });
  assert.equal(globalThis.__sessao.saidas, 1);
});

test("sessão aceita: segue para o painel e não sai da conta", async () => {
  preparar(Response.json({ perfil: {}, acesso: true, testador: false }));
  assert.deepEqual(await depoisDeEntrar(), { tipo: "ir", destino: "/prumo/programa" });
  assert.equal(globalThis.__sessao.saidas, 0);
});

test("falha do servidor não derruba a sessão", async () => {
  preparar(Response.json({ error: "falha" }, { status: 500 }));
  assert.equal((await depoisDeEntrar()).tipo, "ir");
  assert.equal(globalThis.__sessao.saidas, 0);
});
