// Testes da base do programa do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T01): lista fechada de eventos,
// rotas sem GTM, modo discreto, quem tem acesso e o 404 em produção com o programa desligado.
// Roda com `npm test`.

import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

const RAIZ = new URL("../", import.meta.url);

globalThis.__eventos = [];

const FALSOS = {
  "@/lib/mixpanel": `export function track(...args) { globalThis.__eventos.push(args); }`,
};

registerHooks({
  resolve(especificador, contexto, proximo) {
    if (FALSOS[especificador]) return { url: `data:text/javascript,${encodeURIComponent(FALSOS[especificador])}`, shortCircuit: true };
    let alvo = especificador.startsWith("@/") ? new URL(especificador.slice(2), RAIZ).href : especificador;
    if (/^(\.{1,2}\/|file:)/.test(alvo) && !/\.[a-z]+$/.test(alvo)) alvo = `${alvo}.ts`;
    return proximo(alvo, contexto);
  },
});

const { trackPrumo } = await import("../lib/prumo/eventos.ts");
const { ROTA_COM_RESPOSTAS } = await import("../lib/sem-medicao.ts");
const { rotaComModoDiscreto } = await import("../lib/familia/modo-discreto.ts");
const { acessoAoPrograma } = await import("../lib/prumo/acesso.ts");
const { programaPrumoFechado, PRUMO_PROGRAMA_LIGADO } = await import("../lib/prumo/config.ts");

const enviados = () => globalThis.__eventos;
const limpar = () => (globalThis.__eventos.length = 0);

test("trackPrumo envia o que está na lista", () => {
  limpar();
  assert.equal(trackPrumo("prumo_painel_visto"), true);
  assert.equal(trackPrumo("prumo_modulo_aberto", { modulo: 3 }), true);
  assert.equal(trackPrumo("prumo_escorregada_aberta", { origem: "plano" }), true);
  assert.equal(trackPrumo("prumo_aceite_concluido", { ia: false, comunicacoes: true }), true);
  assert.deepEqual(enviados(), [
    ["prumo_painel_visto", undefined],
    ["prumo_modulo_aberto", { modulo: 3 }],
    ["prumo_escorregada_aberta", { origem: "plano" }],
    ["prumo_aceite_concluido", { ia: false, comunicacoes: true }],
  ]);
});

test("trackPrumo recusa nome fora da lista", () => {
  limpar();
  for (const nome of ["prumo_substancia_marcada", "orientacao_recebida", "toString", "__proto__"]) assert.equal(trackPrumo(nome), false, nome);
  assert.deepEqual(enviados(), []);
});

test("trackPrumo recusa propriedade fora da lista e valor fora do formato", () => {
  limpar();
  assert.equal(trackPrumo("prumo_painel_visto", { substancia: "alcool" }), false);
  assert.equal(trackPrumo("prumo_modulo_aberto", { modulo: 2, meta: "parar" }), false);
  assert.equal(trackPrumo("prumo_modulo_aberto", { modulo: "alcool" }), false);
  assert.equal(trackPrumo("prumo_plano_aberto", { origem: "plano" }), false);
  assert.equal(trackPrumo("prumo_aceite_concluido", { ia: "sim", comunicacoes: true }), false);
  assert.deepEqual(enviados(), []);
});

test("programa, conta e checkout do Prumo ficam sem GTM", () => {
  for (const rota of ["/prumo/programa", "/prumo/programa/comecar", "/prumo/conta", "/prumo/conta/retorno", "/prumo/checkout"]) assert.ok(ROTA_COM_RESPOSTAS.test(rota), rota);
  for (const rota of ["/prumo", "/prumo/contato", "/familia/programa", "/familia/checkout"]) assert.ok(!ROTA_COM_RESPOSTAS.test(rota), rota);
});

test("o modo discreto vale no programa do Prumo", () => {
  assert.ok(rotaComModoDiscreto("/prumo/programa"));
  assert.ok(rotaComModoDiscreto("/prumo/programa/diario"));
  assert.ok(!rotaComModoDiscreto("/prumo"));
  assert.ok(!rotaComModoDiscreto("/prumo/resultado"));
});

function banco(linha, gravadas = [], contatos = []) {
  const consulta = { select: () => consulta, eq: () => consulta, limit: async () => ({ data: contatos, error: null }), maybeSingle: async () => ({ data: linha, error: null }), upsert: async (dados) => (gravadas.push(dados), { error: null }) };
  return { from: (tabela) => (assert.ok(["prumo_acessos", "prumo_contatos"].includes(tabela), tabela), consulta) };
}

test("acesso ao programa: conta com login entra quando deixou o contato", async () => {
  const antes = process.env.PRUMO_TESTADORES;
  process.env.PRUMO_TESTADORES = " Teste@Exemplo.com ,outra@exemplo.com";
  try {
    const conta = { id: "u1", email: "pessoa@exemplo.com" };
    assert.deepEqual(await acessoAoPrograma(banco({ user_id: "u1" }, [], [{ user_id: "u1" }]), conta), { ok: true, testador: false });
    // Acesso já liberado sem contato: pede o cadastro, menos no plano da vontade e no "Se escorregar".
    assert.deepEqual(await acessoAoPrograma(banco({ user_id: "u1" }), conta), { ok: false, erro: "sem_contato" });
    assert.deepEqual(await acessoAoPrograma(banco({ user_id: "u1" }), conta, { crise: true }), { ok: true, testador: false });
    const gravadas = [];
    assert.deepEqual(await acessoAoPrograma(banco(null, gravadas), conta), { ok: false, erro: "sem_contato" });
    assert.deepEqual(gravadas, []);
    assert.deepEqual(await acessoAoPrograma(banco(null, gravadas, [{ user_id: "u1" }]), conta), { ok: true, testador: false });
    assert.deepEqual(gravadas, [{ user_id: "u1", origem: "gratuidade" }]);
    assert.deepEqual(await acessoAoPrograma(banco(null), { id: "u2", email: "teste@exemplo.com" }), { ok: true, testador: true });
    assert.deepEqual(await acessoAoPrograma(banco({ user_id: "u3" }), { id: "u3", email: "teste@exemplo.com", is_anonymous: true }), { ok: false, erro: "sem_login" });
  } finally {
    if (antes === undefined) delete process.env.PRUMO_TESTADORES;
    else process.env.PRUMO_TESTADORES = antes;
  }
});

test("com o programa desligado, só a produção fica fechada", () => {
  const antes = process.env.VERCEL_ENV;
  try {
    process.env.VERCEL_ENV = "production";
    assert.equal(programaPrumoFechado(), !PRUMO_PROGRAMA_LIGADO);
    for (const ambiente of ["preview", "development"]) {
      process.env.VERCEL_ENV = ambiente;
      assert.equal(programaPrumoFechado(), false, ambiente);
    }
  } finally {
    if (antes === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = antes;
  }
});

test("funil público: eventos sem propriedade e posição da pergunta só como número", () => {
  limpar();
  for (const nome of ["prumo_diagnostico_iniciado", "prumo_diagnostico_concluido", "prumo_contato_enviado", "prumo_resultado_visto", "prumo_plano_copiado", "prumo_respostas_apagadas"]) {
    assert.equal(trackPrumo(nome), true, nome);
  }
  assert.equal(trackPrumo("prumo_pergunta_vista", { posicao: 3 }), true);
  assert.equal(trackPrumo("prumo_login_solicitado", { provedor: "google" }), true);
  assert.equal(enviados().length, 8);
  limpar();
  // Resposta, texto ou posição fora do possível não saem.
  assert.equal(trackPrumo("prumo_pergunta_vista", { posicao: 0 }), false);
  assert.equal(trackPrumo("prumo_pergunta_vista", { posicao: 2.5 }), false);
  assert.equal(trackPrumo("prumo_pergunta_vista", { posicao: 3, resposta: "alcool" }), false);
  assert.equal(trackPrumo("prumo_login_solicitado", { provedor: "outro" }), false);
  assert.equal(trackPrumo("prumo_contato_enviado", { email: "a@b.com" }), false);
  assert.equal(enviados().length, 0);
});

test("Sair e limpar: o texto explica o que sai do aparelho, sem travessão", async () => {
  const { TEXTOS_CONFIG_PRUMO } = await import("../lib/prumo/configuracoes.ts");
  assert.match(TEXTOS_CONFIG_PRUMO.sair, /^Sair /);
  assert.match(TEXTOS_CONFIG_PRUMO.sairExplicacao, /está na conta volta/);
  assert.ok(!/[—–]/.test(TEXTOS_CONFIG_PRUMO.sair + TEXTOS_CONFIG_PRUMO.sairExplicacao));
});
