// Testes da compra do Prumo (fila docs/prumo/P2-P4-fila.md, P4-T02): o webhook libera e retira o acesso em
// prumo_acessos, o aviso de acesso sai só quando a linha nasce, e a rota do Pix recusa quem já tem acesso.
// Banco, Asaas e sessão são falsos. Roda com `npm test`.

import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { readFileSync } from "node:fs";

const RAIZ = new URL("../", import.meta.url);

const FALSOS = {
  "next/server": `export function after() {}`,
  "@/lib/supabase": `export function getServerClient() { return globalThis.__banco; }`,
  "@/lib/asaas": `
    export const DESCRICAO_FAMILIA = "Margem";
    export async function cancelarCobranca() { return { ok: true }; }
    export async function buscarOuCriarCliente() { globalThis.__asaas.push("cliente"); return { ok: true, dados: { id: "cli" } }; }
    export async function criarCobrancaPix(dados) { globalThis.__asaas.push(dados); return { ok: true, dados: { cobrancaId: "cob", qrCode: { payload: "x" } } }; }`,
  "@/lib/apoio/registro": `
    export async function atualizarApoioSeStatus() { return true; }
    export async function atualizarApoio() { return true; }
    export async function criarApoio(pedido) { globalThis.__apoios.push(pedido); return "apoio-1"; }`,
  "@/lib/prumo/avisos": `export async function avisarAcessoLiberado(id) { (globalThis.__avisos ||= []).push(id); }`,
  "@/lib/familia/auth-servidor": `
    export async function usuarioDaRequisicao() { return globalThis.__sessao; }
    export function semLogin(user) { return user.is_anonymous === true; }
    export function naoAutorizado() { return Response.json({ error: "nao_autorizado" }, { status: 401 }); }`,
};

// A config de verdade, com PRUMO_GRATUITO desligado para testar a compra (o último teste liga).
FALSOS["@/lib/prumo/config"] = `
  export * from "${new URL("lib/prumo/config.ts", RAIZ).href}";
  export let PRUMO_GRATUITO = false;
  globalThis.__gratuito = (ligado) => { PRUMO_GRATUITO = ligado; };`;

registerHooks({
  resolve(especificador, contexto, proximo) {
    if (FALSOS[especificador]) return { url: `data:text/javascript,${encodeURIComponent(FALSOS[especificador])}`, shortCircuit: true };
    let alvo = especificador.startsWith("@/") ? new URL(especificador.slice(2), RAIZ).href : especificador;
    if (/^(\.{1,2}\/|file:)/.test(alvo) && !/\.[a-z]+$/.test(alvo)) alvo = `${alvo}.ts`;
    return proximo(alvo, contexto);
  },
});

// Banco falso: guarda cada consulta (tabela e operações) e responde com globalThis.__responder.
function bancoFalso() {
  const consultas = [];
  return {
    consultas,
    from(tabela) {
      const consulta = { tabela, ops: [] };
      consultas.push(consulta);
      const construtor = new Proxy(
        {},
        {
          get(_, nome) {
            if (nome === "then") {
              const resultado = globalThis.__responder(consulta);
              return (ok, falha) => Promise.resolve(resultado).then(ok, falha);
            }
            return (...args) => {
              consulta.ops.push([nome, ...args]);
              return construtor;
            };
          },
        },
      );
      return construtor;
    },
  };
}

const compra = await import("../lib/prumo/compra-servidor.ts");
const rota = await import("../app/api/prumo/pix/route.ts");

beforeEach(() => {
  globalThis.__banco = bancoFalso();
  globalThis.__apoios = [];
  globalThis.__asaas = [];
  globalThis.__responder = () => ({ data: null, error: null });
});

function operacoes(tabela) {
  return globalThis.__banco.consultas.filter((c) => c.tabela === tabela).map((c) => c.ops.map(([nome]) => nome));
}

test("Pix pago libera o acesso com origem compra e o apoio, e manda o link para entrar", async () => {
  const links = [];
  globalThis.__banco.auth = {
    admin: { getUserById: async () => ({ data: { user: { email: "a@b.co" } } }) },
    signInWithOtp: async (pedido) => (links.push(pedido), { error: null }),
  };
  globalThis.__responder = () => ({ data: [{ user_id: "u1" }], error: null });
  assert.equal(await compra.sincronizarPrumo("u1", "apoio-9", "pago"), true);
  const [consulta] = globalThis.__banco.consultas;
  assert.equal(consulta.tabela, "prumo_acessos");
  const [, linha, opcoes] = consulta.ops.find(([nome]) => nome === "upsert");
  assert.equal(linha.user_id, "u1");
  assert.equal(linha.origem, "compra");
  assert.equal(linha.apoio_id, "apoio-9");
  // Linha que já existe fica como está (a data da primeira liberação conta o prazo da devolução).
  assert.deepEqual(opcoes, { onConflict: "user_id", ignoreDuplicates: true });
  assert.equal(links[0].email, "a@b.co");
  assert.match(links[0].options.emailRedirectTo, /\/prumo\/conta\/retorno$/);
});

// O aviso da P3-T15 (avisarAcessoLiberado, lib/prumo/avisos.ts) é falso aqui: confere no código que ele só é chamado quando o upsert
// devolveu a linha nova, e que a linha que já existia (upsert sem retorno) segue com sucesso.
test("o aviso de acesso só sai quando a linha nasce (webhook repetido não avisa de novo)", async () => {
  const fonte = readFileSync(new URL("lib/prumo/compra-servidor.ts", RAIZ), "utf8");
  assert.match(fonte, /if \(!error && \(data \?\? \[\]\)\.length > 0\) await avisarAcessoLiberado\(userId\)/);
  assert.match(fonte, /if \(!error && \(data \?\? \[\]\)\.length > 0\) await enviarLinkDeEntrada\(userId\)/);
  globalThis.__responder = () => ({ data: [], error: null });
  assert.equal(await compra.liberarAcessoDoPrumo("u1", "apoio-9"), true);
});

test("estorno apaga a linha de prumo_acessos", async () => {
  assert.equal(await compra.sincronizarPrumo("u1", "apoio-9", "estornado"), true);
  assert.deepEqual(operacoes("prumo_acessos"), [["delete", "eq"]]);
  assert.deepEqual(globalThis.__banco.consultas[0].ops[1], ["eq", "user_id", "u1"]);
});

test("outros status não mexem no acesso", async () => {
  for (const status of ["aguardando", "expirado", "cancelado", undefined]) {
    assert.equal(await compra.sincronizarPrumo("u1", "apoio-9", status), true);
  }
  assert.equal(globalThis.__banco.consultas.length, 0);
});

test("erro do banco devolve false (o webhook devolve o evento pra fila)", async () => {
  globalThis.__responder = () => ({ data: null, error: { message: "fora" } });
  const erro = console.error;
  console.error = () => {};
  try {
    assert.equal(await compra.sincronizarPrumo("u1", "apoio-9", "pago"), false);
    assert.equal(await compra.sincronizarPrumo("u1", "apoio-9", "estornado"), false);
  } finally {
    console.error = erro;
  }
});

// --- rota do Pix -----------------------------------------------------------------------------------------

const PEDIDO = { plano: "programa", valor: 97, nome: "Pessoa Teste", cpfCnpj: "52998224725" };

function pedir(corpo = PEDIDO) {
  return rota.POST(new Request("http://localhost/api/prumo/pix", { method: "POST", body: JSON.stringify(corpo) }));
}

test("sem login, a compra vai para a conta do e-mail, sem dizer se ela já tem acesso nem cancelar nada", async () => {
  globalThis.__banco.auth = { admin: { generateLink: async () => ({ data: { user: { id: "u-email" } }, error: null }) } };
  globalThis.__responder = (c) => (c.tabela === "prumo_acessos" ? { data: { user_id: "u-email" }, error: null } : { data: [], error: null, count: 0 });
  globalThis.__sessao = { user: { id: "u1", is_anonymous: true } };
  assert.equal((await (await pedir()).json()).error, "email_invalido");
  globalThis.__sessao = null;
  const resposta = await pedir({ ...PEDIDO, email: "a@b.co" });
  assert.equal(resposta.status, 200);
  assert.equal(globalThis.__apoios[0].prumoUserId, "u-email");
  assert.deepEqual(operacoes("prumo_acessos"), []);
  assert.deepEqual(operacoes("apoios"), []);
});

test("token que não vale mais: 401, sem criar compra", async () => {
  globalThis.__sessao = null;
  const pedido = new Request("http://localhost/api/prumo/pix", { method: "POST", headers: { authorization: "Bearer velho" }, body: JSON.stringify(PEDIDO) });
  assert.equal((await rota.POST(pedido)).status, 401);
  assert.equal(globalThis.__apoios.length, 0);
});

test("sem login, o limite por hora segura quem gera Pix em série", async () => {
  globalThis.__sessao = null;
  globalThis.__responder = () => ({ data: null, error: null, count: 10 });
  assert.equal((await pedir({ ...PEDIDO, email: "a@b.co" })).status, 429);
  assert.equal(globalThis.__apoios.length, 0);
});

test("quem já tem prumo_acessos é recusado com acesso_ja_liberado, sem criar apoio", async () => {
  globalThis.__sessao = { user: { id: "u1", email: "a@b.c" } };
  globalThis.__responder = (c) => (c.tabela === "prumo_acessos" ? { data: { user_id: "u1" }, error: null } : { data: [], error: null });
  const resposta = await pedir();
  assert.equal(resposta.status, 409);
  assert.equal((await resposta.json()).error, "acesso_ja_liberado");
  assert.equal(globalThis.__apoios.length, 0);
});

test("com o Prumo gratuito, a rota não gera Pix", async () => {
  globalThis.__gratuito(true);
  try {
    globalThis.__sessao = null;
    const resposta = await pedir({ ...PEDIDO, email: "a@b.co" });
    assert.equal(resposta.status, 410);
    assert.equal(globalThis.__apoios.length, 0);
    assert.deepEqual(globalThis.__asaas, []);
  } finally {
    globalThis.__gratuito(false);
  }
});

test("valor fora da régua do Fôlego: valor_invalido", async () => {
  globalThis.__sessao = { user: { id: "u1", email: "a@b.c" } };
  assert.equal((await (await pedir({ ...PEDIDO, valor: 50 })).json()).error, "valor_invalido");
  assert.equal((await (await pedir({ ...PEDIDO, plano: "acompanhamento", valor: 77 })).json()).error, "valor_invalido");
});

test("compra nova cria o apoio com público prumo e a descrição Margem", async () => {
  globalThis.__sessao = { user: { id: "u1", email: "a@b.c" } };
  const resposta = await pedir({ ...PEDIDO, plano: "acompanhamento", valor: 77, valorSessao: 120 });
  assert.equal(resposta.status, 200);
  const corpo = await resposta.json();
  assert.equal(corpo.apoioId, "apoio-1");
  assert.ok(!JSON.stringify(corpo).includes("52998224725"), "o CPF não volta na resposta");
  assert.deepEqual(globalThis.__apoios, [
    { publico: "prumo", frequencia: "unico", valor: 197, prumoUserId: "u1", prumoPlano: "acompanhamento", valorSessao: 120 },
  ]);
  const cobranca = globalThis.__asaas.find((item) => typeof item === "object");
  assert.equal(cobranca.descricao, "Margem");
  assert.equal(cobranca.valor, 197);
});
