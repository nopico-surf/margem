// Testes do diagnóstico do Prumo (fila docs/prumo/P1-fila.md, T02). Os valores esperados saem da fila,
// não do código: perguntas condicionais, as três regras de segurança, a limpeza do que vem do navegador
// e os textos das perguntas sem travessão nem palavra proibida.
// Roda com `npm test`. O Node lê os .ts direto (tira os tipos).

import { test } from "node:test";
import assert from "node:assert/strict";
import { PALAVRAS_PROIBIDAS } from "../lib/familia/resultado.ts";
import {
  avisoAbstinencia,
  avisoPassouMal,
  diagnosticoCompleto,
  gatilhoPrincipal,
  nivelAutolesao,
  PERGUNTAS,
  perguntasVisiveis,
  sanitizarRespostas,
  substanciaPrincipal,
} from "../lib/prumo/diagnostico.ts";

// Todas as perguntas respondidas, sem as duas que dependem de substância.
const COMUM = {
  frequencia: "semanal",
  tempo: "medio",
  estagio: "QUER_DIMINUIR",
  gatilhos: ["estresse"],
  ganho: "relaxar",
  custos: ["saude"],
  tentativas: "nunca",
  autolesao: "nao",
  apoio: "sim",
  objetivo: "usar_menos",
};

test("são 13 perguntas na ordem da fila", () => {
  assert.deepEqual(
    PERGUNTAS.map((pergunta) => pergunta.chave),
    ["substancias", "frequencia", "tempo", "estagio", "gatilhos", "ganho", "custos", "tentativas", "abstinencia", "passou_mal", "autolesao", "apoio", "objetivo"],
  );
  assert.deepEqual(
    PERGUNTAS.filter((pergunta) => pergunta.seguranca).map((pergunta) => pergunta.chave),
    ["abstinencia", "passou_mal", "autolesao"],
  );
});

test("só apostas: as perguntas 9 e 10 não aparecem e o diagnóstico fica completo sem elas", () => {
  const respostas = { ...COMUM, substancias: ["apostas"] };
  const chaves = perguntasVisiveis(respostas).map((pergunta) => pergunta.chave);
  assert.equal(chaves.length, 11);
  assert.ok(!chaves.includes("abstinencia"));
  assert.ok(!chaves.includes("passou_mal"));
  assert.equal(diagnosticoCompleto(respostas), true);
});

test("com álcool: 13 perguntas, e sem as de segurança o diagnóstico não fica completo", () => {
  const respostas = { ...COMUM, substancias: ["alcool"] };
  assert.equal(perguntasVisiveis(respostas).length, 13);
  assert.equal(diagnosticoCompleto(respostas), false);
  assert.equal(diagnosticoCompleto({ ...respostas, abstinencia: "nao", passou_mal: "nao" }), true);
});

test("apostas junto com uma substância conta como uso de substância", () => {
  const respostas = { ...COMUM, substancias: ["apostas", "maconha"] };
  assert.equal(perguntasVisiveis(respostas).length, 13);
});

test("álcool todos os dias, sem sintoma: aviso de álcool e remédios", () => {
  assert.equal(avisoAbstinencia({ substancias: ["alcool"], frequencia: "diario", abstinencia: "nao" }), "alcool_remedios");
});

test("maconha: aviso só quando o corpo reage", () => {
  assert.equal(avisoAbstinencia({ substancias: ["maconha"], abstinencia: "sim" }), "outras");
  assert.equal(avisoAbstinencia({ substancias: ["maconha"], abstinencia: "nao" }), null);
});

test("remédios e quase nunca fica sem usar: aviso de álcool e remédios", () => {
  assert.equal(avisoAbstinencia({ substancias: ["remedios"], abstinencia: "nunca_fico_sem" }), "alcool_remedios");
});

test("autolesão: alguns dias e quase todos os dias dão o nível, não dá null", () => {
  assert.equal(nivelAutolesao({ autolesao: "as_vezes" }), "as_vezes");
  assert.equal(nivelAutolesao({ autolesao: "frequente" }), "frequente");
  assert.equal(nivelAutolesao({ autolesao: "nao" }), null);
  assert.equal(nivelAutolesao({}), null);
});

test("só apostas: passou mal vindo do navegador é apagado e não dá aviso", () => {
  const bruto = { substancias: ["apostas"], passou_mal: "mais_vezes", abstinencia: "sim" };
  const limpo = sanitizarRespostas(bruto);
  assert.equal(limpo.passou_mal, undefined);
  assert.equal(limpo.abstinencia, undefined);
  assert.equal(avisoPassouMal(limpo), false);
  assert.equal(avisoAbstinencia(limpo), null);
  assert.equal(avisoPassouMal({ substancias: ["cocaina_crack"], passou_mal: "uma_vez" }), true);
});

test("sanitizarRespostas descarta chave e valor desconhecidos e mantém a ordem das múltiplas", () => {
  const limpo = sanitizarRespostas({
    substancias: ["remedios", "alcool", "inventada", 3, "alcool"],
    gatilhos: ["tedio", "nao_sei", "estresse"],
    frequencia: "toda_hora",
    tempo: "longo",
    chave_estranha: "x",
    autolesao: 1,
  });
  assert.deepEqual(limpo, { substancias: ["remedios", "alcool"], gatilhos: ["tedio", "nao_sei", "estresse"], tempo: "longo" });
  assert.deepEqual(sanitizarRespostas(null), {});
  assert.deepEqual(sanitizarRespostas("texto"), {});
});

test("gatilho e substância principais", () => {
  assert.equal(gatilhoPrincipal({ gatilhos: ["nao_sei", "dinheiro", "estresse"] }), "dinheiro");
  assert.equal(gatilhoPrincipal({ gatilhos: ["nao_sei"] }), "nao_sei");
  assert.equal(gatilhoPrincipal({}), "nao_sei");
  assert.equal(substanciaPrincipal({ substancias: ["apostas", "alcool"] }), "apostas");
  assert.equal(substanciaPrincipal({}), "alcool");
});

test("nenhum título ou rótulo das perguntas tem travessão ou palavra proibida", () => {
  for (const pergunta of PERGUNTAS) {
    for (const texto of [pergunta.titulo, ...pergunta.opcoes.map((opcao) => opcao.rotulo)]) {
      const minusculo = texto.toLowerCase();
      for (const palavra of PALAVRAS_PROIBIDAS) assert.ok(!minusculo.includes(palavra), `${pergunta.chave}: "${texto}" contém "${palavra}"`);
    }
  }
});

test("o GTM não carrega nas telas com respostas, e carrega na LP e na ajuda", async () => {
  const { ROTA_COM_RESPOSTAS } = await import("../lib/sem-medicao.ts");
  for (const rota of ["/prumo/diagnostico", "/prumo/entrar", "/prumo/entrar/retorno", "/prumo/resultado"]) assert.ok(ROTA_COM_RESPOSTAS.test(rota), rota);
  for (const rota of ["/prumo", "/prumo/ajuda-agora", "/familia/diagnostico", "/inicio"]) assert.ok(!ROTA_COM_RESPOSTAS.test(rota), rota);
});

test("agregado: itens soltos, sem perguntas de segurança e sem a combinação", async () => {
  const { itensAgregados } = await import("../lib/prumo/diagnostico.ts");
  const itens = itensAgregados({
    substancias: ["alcool", "apostas"],
    frequencia: "diario",
    abstinencia: "sim",
    passou_mal: "uma_vez",
    autolesao: "frequente",
    texto_livre: "nome da pessoa",
  });
  const dimensoes = new Set(itens.map((i) => i.dimensao));
  assert.ok(!dimensoes.has("abstinencia") && !dimensoes.has("passou_mal") && !dimensoes.has("autolesao"));
  assert.ok(!dimensoes.has("texto_livre"));
  assert.deepEqual(itens.filter((i) => i.dimensao === "substancias").map((i) => i.valor), ["alcool", "apostas"]);
  assert.ok(itens.every((i) => Object.keys(i).length === 2));
  assert.deepEqual(itensAgregados({}), []);
});
