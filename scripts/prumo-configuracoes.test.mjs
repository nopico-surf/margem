// Testes das configurações do programa do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T16): preferências, "Baixar
// meus dados" (todas as tabelas da conta, sem token), apagar só o Prumo e limpeza do aparelho. As rotas de
// verdade rodam com o Supabase trocado por um dublê; o SQL não roda aqui. Roda com `npm test`.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";

const RAIZ = new URL("../", import.meta.url);
const caminho = (relativo) => fileURLToPath(new URL(relativo, RAIZ));
const ID = "00000000-0000-4000-8000-000000000001";

// --- dublês -------------------------------------------------------------------------------------------

const DUBLE = `
const estado = () => globalThis.__config;
const cliente = {
  rpc(nome, args) {
    estado().chamadas.push({ tipo: "rpc", nome, args });
    return Promise.resolve(estado().rpc);
  },
  auth: { admin: { deleteUser(id) { estado().chamadas.push({ tipo: "deleteUser", id }); return Promise.resolve({ error: null }); } } },
  from(tabela) {
    const consulta = { tabela, filtros: [], ordem: [] };
    const resultado = () => estado().erros[tabela] ? { data: null, error: estado().erros[tabela] } : { data: estado().tabelas[tabela] ?? [], error: null };
    const corrente = {
      select: () => corrente,
      update: (dados) => { estado().chamadas.push({ tipo: "update", tabela, dados }); return corrente; },
      eq: (coluna, valor) => { consulta.filtros.push([coluna, valor]); return corrente; },
      order: (coluna) => { consulta.ordem.push(coluna); return corrente; },
      range: (de, ate) => { estado().chamadas.push({ tipo: "ler", ...consulta, de, ate }); const r = resultado(); return Promise.resolve(r.data ? { data: r.data.slice(de, ate + 1), error: null } : r); },
      maybeSingle: () => { const r = resultado(); return Promise.resolve({ data: r.data?.[0] ?? null, error: r.error }); },
      then: (ok, falha) => Promise.resolve(resultado()).then(ok, falha),
    };
    return corrente;
  },
};
export async function usuarioDaRequisicao(request) {
  if (request.headers.get("authorization") !== "Bearer token-de-teste") return null;
  return { user: { id: "${ID}", is_anonymous: false }, supabase: cliente };
}
export function semLogin(user) { return user.is_anonymous === true; }
export function naoAutorizado() { return Response.json({ error: "nao_autorizado" }, { status: 401 }); }`;

registerHooks({
  resolve(especificador, contexto, proximo) {
    if (especificador === "@/lib/familia/auth-servidor") return { url: `data:text/javascript,${encodeURIComponent(DUBLE)}`, shortCircuit: true };
    let alvo = especificador.startsWith("@/") ? new URL(especificador.slice(2), RAIZ).href : especificador;
    if (/^(\.{1,2}\/|file:)/.test(alvo) && !/\.[a-z]+$/.test(alvo)) alvo = `${alvo}.ts`;
    return proximo(alvo, contexto);
  },
});

const { mudancaDaPreferencia, TABELAS_DA_CONTA_PRUMO } = await import("../lib/prumo/configuracoes.ts");
const { TEXTO_CONSENTIMENTO_IA_PRUMO, PRUMO_CONTATO_HUMANO_LIGADO } = await import("../lib/prumo/config.ts");
const dados = await import("../app/api/prumo/conta/dados/route.ts");
const apagar = await import("../app/api/prumo/conta/apagar/route.ts");
const perfil = await import("../app/api/prumo/perfil/route.ts");
const { limparAparelhoPrumo } = await import("../lib/prumo/aparelho.ts");
const { ROTA_COM_RESPOSTAS } = await import("../lib/sem-medicao.ts");

function preparar({ tabelas = {}, erros = {}, rpc = { data: false, error: null } } = {}) {
  globalThis.__config = { chamadas: [], tabelas, erros, rpc };
}
const chamadas = () => globalThis.__config.chamadas;
const pedido = (metodo = "GET", corpo, token = "token-de-teste") =>
  new Request("https://www.somosmargem.com.br/api/prumo", {
    method: metodo,
    headers: token ? { authorization: `Bearer ${token}` } : {},
    ...(corpo ? { body: JSON.stringify(corpo) } : {}),
  });

async function calado(funcao) {
  const original = console.error;
  console.error = () => {};
  try {
    return await funcao();
  } finally {
    console.error = original;
  }
}

// --- preferências ---------------------------------------------------------------------------------------

const AGORA = "2026-12-16T12:00:00.000Z";

test("IA: ligar grava o texto e a data; desligar grava só false", () => {
  assert.deepEqual(mudancaDaPreferencia({ campo: "ia", ligado: true }, AGORA, false).dados, {
    consentimento_ia: true,
    consentimento_ia_em: AGORA,
    consentimento_ia_texto: TEXTO_CONSENTIMENTO_IA_PRUMO,
  });
  assert.deepEqual(mudancaDaPreferencia({ campo: "ia", ligado: false }, AGORA, false).dados, { consentimento_ia: false });
});

test("WhatsApp: número conferido; sem número, só vale com um no perfil", () => {
  assert.deepEqual(mudancaDaPreferencia({ campo: "avisos_whatsapp", ligado: true, whatsapp: "(11) 91234-5678" }, AGORA, false).dados, {
    avisos_whatsapp: true,
    whatsapp: "+5511912345678",
  });
  assert.equal(mudancaDaPreferencia({ campo: "avisos_whatsapp", ligado: true, whatsapp: "123" }, AGORA, false).erro, "whatsapp_invalido");
  assert.equal(mudancaDaPreferencia({ campo: "avisos_whatsapp", ligado: true }, AGORA, false).precisaDeNumero, true);
  assert.equal(mudancaDaPreferencia({ campo: "avisos_whatsapp", ligado: false }, AGORA, false).precisaDeNumero, false);
});

test("contato humano desligado não liga; campo ou valor fora da lista é recusado", () => {
  assert.equal(PRUMO_CONTATO_HUMANO_LIGADO, false);
  assert.equal(mudancaDaPreferencia({ campo: "contato_humano", ligado: true }, AGORA, false).ok, false);
  assert.equal(mudancaDaPreferencia({ campo: "contato_humano", ligado: true }, AGORA, true).ok, true);
  for (const corpo of [null, {}, { campo: "meta", ligado: true }, { campo: "ia", ligado: "sim" }]) {
    assert.equal(mudancaDaPreferencia(corpo, AGORA, false).ok, false);
  }
});

test("PATCH: ligar o WhatsApp sem número no corpo nem no perfil não grava nada", async () => {
  preparar({ tabelas: { prumo_perfis: [{ whatsapp: null, user_id: ID }] } });
  const resposta = await perfil.PATCH(pedido("PATCH", { campo: "avisos_whatsapp", ligado: true }));
  assert.equal(resposta.status, 400);
  assert.ok(!chamadas().some((c) => c.tipo === "update"));
});

test("PATCH: grava a preferência e devolve 401 sem sessão", async () => {
  preparar({ tabelas: { prumo_perfis: [{ user_id: ID }] } });
  assert.equal((await perfil.PATCH(pedido("PATCH", { campo: "avisos_email", ligado: false }))).status, 200);
  assert.deepEqual(chamadas(), [{ tipo: "update", tabela: "prumo_perfis", dados: { avisos_email: false } }]);
  assert.equal((await perfil.PATCH(pedido("PATCH", { campo: "avisos_email", ligado: false }, null))).status, 401);
});

// --- baixar ---------------------------------------------------------------------------------------------

test("a lista de tabelas é a das migrações: toda tabela prumo_ com user_id", () => {
  const comUserId = new Set();
  for (const arquivo of readdirSync(caminho("supabase/migrations"))) {
    const sql = readFileSync(caminho(`supabase/migrations/${arquivo}`), "utf8").replace(/--.*$/gm, "");
    for (const [, tabela, corpo] of sql.matchAll(/create table (?:if not exists )?(prumo_\w+) \(([\s\S]*?)\n\);/g)) {
      if (/^\s*user_id\b/m.test(corpo)) comUserId.add(tabela);
    }
  }
  // A da 0072 saiu de uso, e um teste da P1b proíbe o código de citá-la.
  comUserId.delete(["prumo", "diagnosticos"].join("_"));
  assert.deepEqual(TABELAS_DA_CONTA_PRUMO.map(([tabela]) => tabela).sort(), [...comUserId].sort());
});

test("baixar: todas as tabelas, só as linhas da conta, sem token e como anexo", async () => {
  const muitas = Array.from({ length: 1500 }, (_, i) => ({ user_id: ID, dia: `d${i}` }));
  preparar({ tabelas: { prumo_perfis: [{ user_id: ID, nome: "Teste", token_avisos: "segredo" }], prumo_diario: muitas } });
  const resposta = await dados.GET(pedido());
  assert.equal(resposta.status, 200);
  assert.match(resposta.headers.get("content-disposition"), /attachment; filename="meus-dados\.json"/);
  assert.equal(resposta.headers.get("cache-control"), "no-store");
  const texto = await resposta.text();
  assert.ok(!texto.includes("token_avisos") && !texto.includes("segredo"));
  const arquivo = JSON.parse(texto);
  assert.deepEqual(Object.keys(arquivo.tabelas), TABELAS_DA_CONTA_PRUMO.map(([tabela]) => tabela));
  assert.equal(arquivo.tabelas.prumo_diario.length, 1500);
  assert.ok(chamadas().every((c) => c.filtros.length === 1 && c.filtros[0][0] === "user_id" && c.filtros[0][1] === ID));
});

test("baixar: uma leitura que falha não entrega arquivo pela metade", async () => {
  preparar({ erros: { prumo_diario: { code: "PGRST205", message: "não existe" } } });
  assert.equal((await calado(() => dados.GET(pedido()))).status, 500);
  assert.equal((await dados.GET(pedido("GET", undefined, null))).status, 401);
});

// --- apagar ---------------------------------------------------------------------------------------------

test("Fôlego e Prumo: apaga só o Prumo e o usuário fica no Auth", async () => {
  preparar({ rpc: { data: true, error: null } });
  assert.equal((await apagar.POST(pedido("POST"))).status, 200);
  assert.deepEqual(chamadas(), [{ tipo: "rpc", nome: "apagar_programa", args: { p_user: ID, p_programa: "prumo" } }]);
});

test("só Prumo: apaga e tira o usuário do Auth; falha na função não apaga ninguém", async () => {
  preparar({ rpc: { data: false, error: null } });
  assert.equal((await apagar.POST(pedido("POST"))).status, 200);
  assert.deepEqual(chamadas().map((c) => c.tipo), ["rpc", "deleteUser"]);
  preparar({ rpc: { data: null, error: { message: "falhou" } } });
  assert.equal((await calado(() => apagar.POST(pedido("POST")))).status, 500);
  assert.ok(!chamadas().some((c) => c.tipo === "deleteUser"));
});

// --- aparelho -------------------------------------------------------------------------------------------

test("limpa do aparelho tudo o que é do Prumo, e só o que é do Prumo", () => {
  const armazenamento = (chaves) => {
    const dentro = Object.fromEntries(chaves.map((chave) => [chave, "x"]));
    Object.defineProperty(dentro, "removeItem", { value: (chave) => delete dentro[chave] });
    return dentro;
  };
  globalThis.window = {
    localStorage: armazenamento([
      "margem-prumo-respostas",
      "margem-prumo-estatistica-enviada",
      "margem-prumo-plano",
      "margem-prumo-painel-visto",
      "margem-prumo-volta",
      "margem-familia-auth",
      "folego_modo_discreto",
    ]),
    sessionStorage: armazenamento(["margem-prumo-entrando", "outra"]),
  };
  limparAparelhoPrumo();
  assert.deepEqual(Object.keys(window.localStorage), ["margem-familia-auth", "folego_modo_discreto"]);
  assert.deepEqual(Object.keys(window.sessionStorage), ["outra"]);
  delete globalThis.window;
});

test("a tela de conta apagada também fica sem o GTM", () => {
  assert.ok(ROTA_COM_RESPOSTAS.test("/prumo/conta-apagada"));
  assert.ok(ROTA_COM_RESPOSTAS.test("/prumo/programa/configuracoes/apagar"));
});
