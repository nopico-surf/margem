// Testes do "Se escorregar" do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T11): origem do evento, versão curta,
// avisos pela família (apostas e tolerância), limpeza do que vem do navegador, alertas do passo 1 e os textos
// nível 1 com os contatos de emergência exatamente como na fila, sem travessão nem palavra proibida.
// Roda com `npm test`.

import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

const RAIZ = new URL("../", import.meta.url);

registerHooks({
  resolve(especificador, contexto, proximo) {
    let alvo = especificador.startsWith("@/") ? new URL(especificador.slice(2), RAIZ).href : especificador;
    if (/^(\.{1,2}\/|file:)/.test(alvo) && !/\.[a-z]+$/.test(alvo)) alvo = `${alvo}.ts`;
    return proximo(alvo, contexto);
  },
});

const { PALAVRAS_PROIBIDAS } = await import("../lib/familia/resultado.ts");
const {
  alertasDoEstado,
  avisosDaEscorregada,
  origemDaEscorregada,
  sanitizarAntes,
  sanitizarCombinado,
  sanitizarEstado,
  TEXTOS_ESCORREGAR_PRUMO: T,
  versaoCurta,
} = await import("../lib/prumo/escorregar.ts");
const { HREFS_PAINEL_PRUMO } = await import("../lib/prumo/painel.ts");
const { HREF_ACAO_PRUMO } = await import("../lib/prumo/modulo.ts");

const params = (busca) => new URLSearchParams(busca);

test("origem do prumo_escorregada_aberta: plano, painel e, sem origem, os módulos", () => {
  assert.equal(origemDaEscorregada(params("origem=plano")), "plano");
  assert.equal(origemDaEscorregada(params("origem=painel")), "painel");
  assert.equal(origemDaEscorregada(params("versao=curta")), "modulo");
  assert.equal(origemDaEscorregada(params("")), "modulo");
  assert.equal(origemDaEscorregada(params("origem=outra")), "modulo");
  assert.equal(origemDaEscorregada(new URL(`https://x${HREFS_PAINEL_PRUMO.escorregarDoPainel}`).searchParams), "painel");
  assert.equal(origemDaEscorregada(new URL(`https://x${HREF_ACAO_PRUMO.escorregar}`).searchParams), "modulo");
});

test("versão curta só com ?versao=curta", () => {
  assert.equal(versaoCurta(params("versao=curta")), true);
  assert.equal(versaoCurta(params("origem=plano")), false);
});

test("avisos: apostas pela família principal; tolerância com qualquer família do grupo, em qualquer posição", () => {
  assert.deepEqual(avisosDaEscorregada(["apostas", "alcool"]), { apostas: true, tolerancia: false });
  assert.deepEqual(avisosDaEscorregada(["alcool", "apostas"]), { apostas: false, tolerancia: false });
  assert.deepEqual(avisosDaEscorregada(["alcool", "opioide"]), { apostas: false, tolerancia: true });
  for (const familia of ["opioide", "calmante", "remedio_indefinido", "nps", "outra"]) assert.equal(avisosDaEscorregada([familia]).tolerancia, true, familia);
  for (const familia of ["alcool", "estimulante", "maconha", "nicotina", "apostas"]) assert.equal(avisosDaEscorregada([familia]).tolerancia, false, familia);
  assert.deepEqual(avisosDaEscorregada([]), { apostas: false, tolerancia: false });
});

test("limpeza: estado, combinado e gatilhos só com valores conhecidos", () => {
  assert.equal(sanitizarEstado("bem"), "bem");
  assert.equal(sanitizarEstado("recaida"), null);
  assert.equal(sanitizarCombinado("menos"), "menos");
  assert.equal(sanitizarCombinado("falhei"), null);
  assert.deepEqual(sanitizarAntes(["tedio", "x", "estresse", "tedio"]), ["estresse", "tedio"]);
  assert.deepEqual(sanitizarAntes("tedio"), []);
});

test("passo 1: passar mal liga passou_mal_alerta; pensar em se machucar liga autolesao_alerta e o histórico", () => {
  assert.deepEqual(alertasDoEstado("passou_mal"), { passou_mal_alerta: true });
  assert.deepEqual(alertasDoEstado("autolesao"), { autolesao_alerta: true, autolesao_historico: true });
  assert.equal(alertasDoEstado("bem"), null);
});

test("textos nível 1 e contatos de emergência como na fila, sem travessão, sem palavra proibida e sem 'recaída'", () => {
  assert.equal(T.ligar188, "Ligar para o 188");
  assert.equal(T.ligar192, "Ligar para o 192");
  assert.match(T.passouMal, /^Ligue 192 agora se houver dificuldade para respirar, desmaio, convulsão, dor no peito ou confusão forte\./);
  assert.match(T.autolesao, /Ligue 188 para conversar agora, a qualquer hora e de graça, ou 192 se estiver em perigo\.$/);
  assert.match(T.tolerancia, /ligue 192 se houver sonolência forte ou respiração lenta\.$/);
  const textos = Object.values(T).flatMap((valor) => (typeof valor === "object" ? Object.values(valor) : [valor]));
  for (const texto of textos) {
    assert.ok(!texto.includes("—"), `travessão em: ${texto}`);
    assert.ok(!/reca[ií]da/i.test(texto), `"recaída" em: ${texto}`);
    for (const palavra of PALAVRAS_PROIBIDAS) assert.ok(!texto.toLowerCase().includes(palavra), `"${palavra}" em: ${texto}`);
  }
});
