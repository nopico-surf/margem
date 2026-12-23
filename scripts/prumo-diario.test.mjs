// Testes do diário de uso do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T06): os três dias registráveis, a pergunta
// de quantidade pela família principal, a limpeza do registro (dia fora de hoje, ontem e anteontem; quantidade
// que não é da família) e os textos sem travessão nem palavra proibida. Roda com `npm test`.

import { test } from "node:test";
import assert from "node:assert/strict";
import { PALAVRAS_PROIBIDAS } from "../lib/familia/resultado.ts";
import { PERGUNTAS } from "../lib/prumo/diagnostico.ts";
import {
  ANTES,
  COM_QUEM,
  diasRegistraveis,
  hojeEmBrasilia,
  ONDE,
  QUANTIDADES,
  ROTULOS_SITUACAO,
  rotuloDaSituacao,
  RESOLVEU,
  sanitizarRegistro,
  TEXTOS_DIARIO_PRUMO,
  tipoDeQuantidade,
  USOS,
  VONTADES,
} from "../lib/prumo/diario.ts";

const HOJE = "2026-12-16";

test("diasRegistraveis: hoje, ontem e anteontem, nessa ordem, também na virada do mês e do ano", () => {
  assert.deepEqual(diasRegistraveis(HOJE), ["2026-12-16", "2026-12-15", "2026-12-14"]);
  assert.deepEqual(diasRegistraveis("2027-01-01"), ["2027-01-01", "2026-12-31", "2026-12-30"]);
  assert.deepEqual(diasRegistraveis("2028-03-01"), ["2028-03-01", "2028-02-29", "2028-02-28"]);
  assert.deepEqual(diasRegistraveis("ontem"), []);
});

test("hojeEmBrasilia: o dia de São Paulo, não o de Greenwich", () => {
  assert.equal(hojeEmBrasilia(new Date("2026-12-17T02:30:00Z")), "2026-12-16");
  assert.equal(hojeEmBrasilia(new Date("2026-12-17T03:30:00Z")), "2026-12-17");
});

test("tipoDeQuantidade: doses para álcool, reais para apostas, comparado ao costume para o resto", () => {
  assert.equal(tipoDeQuantidade("alcool"), "doses");
  assert.equal(tipoDeQuantidade("apostas"), "reais");
  for (const familia of ["maconha", "estimulante", "opioide", "nicotina", "outra", null, undefined]) assert.equal(tipoDeQuantidade(familia), "costume");
  assert.deepEqual(
    QUANTIDADES.reais.opcoes.map((opcao) => opcao.rotulo),
    ["Até R$ 50", "De R$ 51 a R$ 200", "De R$ 201 a R$ 1.000", "Mais de R$ 1.000"],
  );
});

test("sanitizarRegistro: recusa dia fora de hoje, ontem e anteontem", () => {
  for (const dia of ["2026-12-13", "2026-12-17", "2025-12-16", "16/12/2026", "", null, undefined, 20261216])
    assert.equal(sanitizarRegistro({ dia, uso: "nao" }, HOJE, "costume"), null, String(dia));
  for (const dia of diasRegistraveis(HOJE)) assert.ok(sanitizarRegistro({ dia, uso: "nao" }, HOJE, "costume"), dia);
});

test("sanitizarRegistro: recusa quantidade que não é da família", () => {
  // Doses de álcool para quem aposta, reais para quem bebe, valor inventado.
  assert.equal(sanitizarRegistro({ dia: HOJE, uso: "sim", quantidade: "3_4" }, HOJE, "reais"), null);
  assert.equal(sanitizarRegistro({ dia: HOJE, uso: "sim", quantidade: "ate_50" }, HOJE, "doses"), null);
  assert.equal(sanitizarRegistro({ dia: HOJE, uso: "sim", quantidade: "menos" }, HOJE, "doses"), null);
  assert.equal(sanitizarRegistro({ dia: HOJE, uso: "sim", quantidade: "muito" }, HOJE, "costume"), null);
  for (const tipo of ["doses", "reais", "costume"])
    for (const opcao of QUANTIDADES[tipo].opcoes)
      assert.equal(sanitizarRegistro({ dia: HOJE, uso: "passou_mal", quantidade: opcao.valor }, HOJE, tipo)?.quantidade, opcao.valor);
});

test("sanitizarRegistro: uso desconhecido e vontade fora de 0 a 3 são recusados", () => {
  assert.equal(sanitizarRegistro({ dia: HOJE, uso: "talvez" }, HOJE, "costume"), null);
  assert.equal(sanitizarRegistro({ dia: HOJE, uso: "sim", vontade: 4 }, HOJE, "costume"), null);
  assert.equal(sanitizarRegistro({ dia: HOJE, uso: "sim", vontade: "2" }, HOJE, "costume"), null);
  assert.equal(sanitizarRegistro({ dia: HOJE, uso: "sim", vontade: 1.5 }, HOJE, "costume"), null);
  assert.equal(sanitizarRegistro("texto", HOJE, "costume"), null);
  assert.equal(sanitizarRegistro(null, HOJE, "costume"), null);
});

test("sanitizarRegistro: sem campo obrigatório além do dia e do uso", () => {
  assert.deepEqual(sanitizarRegistro({ dia: HOJE, uso: "sim" }, HOJE, "doses"), { dia: HOJE, uso: "sim", quantidade: null, vontade: null, contexto: null });
});

test("sanitizarRegistro: com 'Não usei', só o dia e o uso ficam", () => {
  assert.deepEqual(sanitizarRegistro({ dia: HOJE, uso: "nao", quantidade: "1_2", vontade: 3, contexto: { onde: ["casa"] } }, HOJE, "doses"), {
    dia: HOJE,
    uso: "nao",
    quantidade: null,
    vontade: null,
    contexto: null,
  });
});

test("sanitizarRegistro: o contexto guarda só opções conhecidas, sem texto livre", () => {
  const registro = sanitizarRegistro(
    { dia: HOJE, uso: "sim", quantidade: "1_2", vontade: 2, contexto: { com_quem: ["amigos", "um texto qualquer"], onde: "casa", antes: ["estresse"], resolveu: ["relaxar"], extra: ["x"] } },
    HOJE,
    "doses",
  );
  assert.deepEqual(registro, {
    dia: HOJE,
    uso: "sim",
    quantidade: "1_2",
    vontade: 2,
    contexto: { com_quem: ["amigos"], onde: [], antes: ["estresse"], resolveu: ["relaxar"] },
  });
  assert.equal(sanitizarRegistro({ dia: HOJE, uso: "sim", contexto: { com_quem: ["nada"] } }, HOJE, "doses")?.contexto, null);
});

test("as opções de 'antes' e 'resolveu' são as de gatilhos e ganho do diagnóstico", () => {
  const valores = (chave) => PERGUNTAS.find((pergunta) => pergunta.chave === chave).opcoes.map((opcao) => opcao.valor);
  assert.deepEqual(ANTES, valores("gatilhos"));
  assert.deepEqual(RESOLVEU, valores("ganho"));
  assert.deepEqual(Object.keys(ROTULOS_SITUACAO), ANTES);
  assert.equal(rotuloDaSituacao("dinheiro"), "Dinheiro na mão");
});

test("textos sem travessão e sem palavra proibida", () => {
  const textos = [
    ...Object.values(TEXTOS_DIARIO_PRUMO).flatMap((valor) => (typeof valor === "string" ? [valor] : Array.isArray(valor) ? valor : Object.values(valor))),
    ...[USOS, VONTADES, COM_QUEM, ONDE, ...Object.values(QUANTIDADES).map((q) => q.opcoes)].flat().map((opcao) => opcao.rotulo),
    ...Object.values(QUANTIDADES).map((q) => q.pergunta),
    ...Object.values(ROTULOS_SITUACAO),
  ];
  for (const texto of textos) for (const palavra of PALAVRAS_PROIBIDAS) assert.ok(!texto.toLowerCase().includes(palavra), `${palavra} em: ${texto}`);
});
