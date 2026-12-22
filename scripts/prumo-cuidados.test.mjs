// Testes da página de cuidados do Prumo e dos textos novos da página de ajuda (fila docs/prumo/P1b-fila.md, T08).
// A ordem esperada e os textos saem da fila, não do código. Roda com `npm test`.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { lerBlocos } from "../lib/familia/resultado.ts";
import { blocosDeCuidados, TODOS_OS_CUIDADOS } from "../lib/prumo/cuidados.ts";
import { familiasDe, migrarRespostasAntigas, sanitizarRespostas } from "../lib/prumo/diagnostico.ts";
import { TEXTOS_EMERGENCIA_PRUMO } from "../lib/prumo/ajuda.ts";

const ler = (caminho) => readFileSync(fileURLToPath(new URL(caminho, import.meta.url)), "utf8");
const blocos = lerBlocos(ler("../content/prumo/resultado-blocos.md"));
const fila = ler("../docs/prumo/P1b-fila.md");

// A seleção que a tela faz: famílias das respostas e a Q-C.
const cuidadosDe = (respostas) => blocosDeCuidados(familiasDe(respostas), respostas.qual_droga);

// Ordem da tabela das 14 famílias da fila, com os blocos CUIDADOS_* de cada uma.
const ORDEM_DA_TABELA = [
  "CUIDADOS_GHB",
  "CUIDADOS_OPIOIDE",
  "CUIDADOS_ESTIMULANTE",
  "CUIDADOS_METANFETAMINA",
  "CUIDADOS_MDMA",
  "CUIDADOS_PSICODELICO",
  "CUIDADOS_CETAMINA",
  "CUIDADOS_OXIDO_NITROSO",
  "CUIDADOS_INALANTE",
  "CUIDADOS_POPPERS",
  "CUIDADOS_NPS",
];

test("a lista completa segue a ordem da tabela da fila", () => {
  assert.deepEqual(TODOS_OS_CUIDADOS, ORDEM_DA_TABELA);
  // E a tabela da fila de fato cita esses blocos nessa ordem.
  const linhas = fila.split(/\r?\n/).filter((linha) => linha.startsWith("| `") && linha.includes("CUIDADOS_"));
  const daFila = linhas.flatMap((linha) => linha.match(/CUIDADOS_[A-Z_]+/g));
  assert.deepEqual(daFila, ORDEM_DA_TABELA);
});

test("todo bloco de cuidados existe no arquivo, com título", () => {
  for (const bloco of ORDEM_DA_TABELA) {
    assert.ok(blocos.get(bloco)?.length, bloco);
    assert.ok(blocos.get(`${bloco}_TITULO`)?.length, `${bloco}_TITULO`);
  }
});

test("quem marcou só cetamina vê só o bloco de cetamina", () => {
  assert.deepEqual(cuidadosDe({ substancias: ["outra_droga"], qual_droga: ["cetamina"] }), ["CUIDADOS_CETAMINA"]);
});

test("balão sozinho mostra só o de óxido nitroso", () => {
  assert.deepEqual(cuidadosDe({ substancias: ["outra_droga"], qual_droga: ["oxido_nitroso"] }), ["CUIDADOS_OXIDO_NITROSO"]);
});

test("cocaína mostra só o de estimulante, metanfetamina junta os dois", () => {
  assert.deepEqual(cuidadosDe({ substancias: ["cocaina_crack"] }), ["CUIDADOS_ESTIMULANTE"]);
  assert.deepEqual(cuidadosDe({ substancias: ["remedio"], tipo_remedio: ["remedio_atencao"] }), ["CUIDADOS_ESTIMULANTE"]);
  assert.deepEqual(cuidadosDe({ substancias: ["outra_droga"], qual_droga: ["metanfetamina"] }), ["CUIDADOS_ESTIMULANTE", "CUIDADOS_METANFETAMINA"]);
});

test("remédio para dor e heroína mostram o de opioide, uma vez só", () => {
  assert.deepEqual(cuidadosDe({ substancias: ["remedio"], tipo_remedio: ["remedio_dor"] }), ["CUIDADOS_OPIOIDE"]);
  assert.deepEqual(
    cuidadosDe({ substancias: ["remedio", "outra_droga"], tipo_remedio: ["remedio_dor"], qual_droga: ["opioide_ilicito"] }),
    ["CUIDADOS_OPIOIDE"],
  );
});

test("cada família com bloco mostra o seu, sozinha", () => {
  const casos = [
    [{ qual_droga: ["mdma"] }, "CUIDADOS_MDMA"],
    [{ qual_droga: ["psicodelico"] }, "CUIDADOS_PSICODELICO"],
    [{ qual_droga: ["inalante"] }, "CUIDADOS_INALANTE"],
    [{ qual_droga: ["nps"] }, "CUIDADOS_NPS"],
  ];
  for (const [respostas, esperado] of casos) {
    assert.deepEqual(cuidadosDe({ substancias: ["outra_droga"], ...respostas }), [esperado]);
  }
});

test("tudo marcado sai na ordem da tabela, qualquer que seja a ordem da marcação", () => {
  const respostas = {
    substancias: ["outra_droga", "remedio", "alcool", "maconha", "nicotina", "apostas"],
    tipo_remedio: ["remedio_dor", "calmante"],
    qual_droga: ["nps", "poppers", "inalante", "oxido_nitroso", "ghb", "cetamina", "psicodelico", "mdma", "metanfetamina"],
  };
  assert.deepEqual(cuidadosDe(respostas), ORDEM_DA_TABELA);
});

test("famílias sem bloco de cuidados não mostram nada", () => {
  const casos = [
    { substancias: ["alcool"] },
    { substancias: ["maconha"] },
    { substancias: ["nicotina"] },
    { substancias: ["apostas"] },
    { substancias: ["remedio"], tipo_remedio: ["calmante"] },
    { substancias: ["remedio"], tipo_remedio: ["nao_sei_remedio"] },
    { substancias: ["remedio"], tipo_remedio: ["outro_remedio"] },
    { substancias: ["remedio"] },
    { substancias: ["outra_droga"], qual_droga: ["outra", "nao_sei"] },
    { substancias: ["outra_droga"] },
    {},
  ];
  for (const respostas of casos) assert.deepEqual(cuidadosDe(respostas), [], JSON.stringify(respostas));
});

test("resposta antiga com `remedios` e `outras_drogas` abre sem erro e não traz bloco de cuidados", () => {
  const antiga = sanitizarRespostas(migrarRespostasAntigas({ substancias: ["remedios", "outras_drogas"] }));
  assert.deepEqual(cuidadosDe(antiga), []);
});

test("os blocos de cuidados não têm travessão nem palavra proibida", () => {
  const proibidas = ["viciado", "alcoólatra", "drogado", "jornada", "transformar", "empoderar", "resgatar", "é só", "basta"];
  for (const bloco of ORDEM_DA_TABELA) {
    const texto = [...blocos.get(bloco), ...blocos.get(`${bloco}_TITULO`)].join(" ").toLowerCase();
    assert.ok(!texto.includes("—"), bloco);
    for (const palavra of proibidas) assert.ok(!new RegExp(`\\b${palavra}\\b`).test(texto), `${bloco}: ${palavra}`);
  }
});

test("a página de ajuda acrescenta os dois textos da fila, palavra por palavra", () => {
  const daFila = fila
    .split(/\r?\n/)
    .filter((linha) => /^`(Overdose de opioide|Estimulante, MDMA e inalante)/.test(linha))
    .map((linha) => linha.replace(/^`|`$/g, ""));
  assert.equal(daFila.length, 2);
  assert.deepEqual(
    TEXTOS_EMERGENCIA_PRUMO.map((paragrafos) => paragrafos.join(" ")),
    daFila,
  );
  for (const paragrafos of TEXTOS_EMERGENCIA_PRUMO) {
    for (const paragrafo of paragrafos) {
      assert.ok(!paragrafo.includes("—"));
      assert.ok(paragrafo.split(/(?<=[.!?])\s+/).length <= 3, paragrafo);
    }
  }
});

test("a página de ajuda manteve o que já tinha", () => {
  // Os cartões por substância foram para o componente de cliente (abrem conforme o diagnóstico).
  const pagina = ler("../app/prumo/ajuda-agora/page.tsx") + ler("../components/prumo/CuidadosAjudaAgora.tsx");
  for (const trecho of [
    "Precisa de ajuda agora?",
    "Quando ligar para o 192 na hora",
    "SINAIS_192",
    "Se for parar de beber ou de tomar calmantes",
    "parar de uma vez pode causar tremores, confusão e até",
    "ContatosEmergencia",
    "buscarTodosProfissionaisAtivos",
    "TEXTOS_EMERGENCIA_PRUMO",
  ]) {
    assert.ok(pagina.includes(trecho), trecho);
  }
});

test("a página de cuidados não envia nada: sem fetch, sem evento, sem servidor de respostas", () => {
  for (const arquivo of ["../app/prumo/cuidados/page.tsx", "../app/prumo/cuidados/CuidadosPrumo.tsx"]) {
    const codigo = ler(arquivo);
    for (const proibido of ["fetch(", "track(", "mixpanel", "dataLayer", "sendBeacon", "enviarEstatistica", "/api/"]) {
      assert.ok(!codigo.includes(proibido), `${arquivo}: ${proibido}`);
    }
  }
});

// Página de ajuda: só abre o cartão da substância que a pessoa marcou; o resto vai para o dropdown.
import { separarCartoesDeAjuda } from "../lib/prumo/ajuda.ts";

test("ajuda-agora: sem diagnóstico, todos os cartões por substância ficam no dropdown", () => {
  const { abertos, outros } = separarCartoesDeAjuda([]);
  assert.equal(abertos.length, 0);
  assert.deepEqual(outros.map((c) => c.id), ["parar", "overdose", "estimulante"]);
});

test("ajuda-agora: abre só o que casa com a família marcada", () => {
  assert.deepEqual(separarCartoesDeAjuda(["maconha"]).abertos, []);
  const estimulante = separarCartoesDeAjuda(["estimulante"]);
  assert.deepEqual(estimulante.abertos.map((c) => c.id), ["estimulante"]);
  assert.deepEqual(estimulante.outros.map((c) => c.id), ["parar", "overdose"]);
  assert.deepEqual(separarCartoesDeAjuda(["opioide"]).abertos.map((c) => c.id), ["parar", "overdose"]);
});
