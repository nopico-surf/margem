// Testes do resultado do Prumo (fila docs/prumo/P1-fila.md, T04), com o arquivo real de blocos
// content/prumo/resultado-blocos.md. Os valores esperados saem da fila, não do código.
// Roda com `npm test`. O Node lê os .ts direto (tira os tipos).

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { lerBlocos, PALAVRAS_PROIBIDAS } from "../lib/familia/resultado.ts";
import { montarAlertaAutolesao, montarResultadoPrumo, textoDeAbstinencia } from "../lib/prumo/resultado.ts";
import {
  avisoAbstinencia,
  avisoPassouMal,
  avisosDeSeguranca,
  diagnosticoAbreResultado,
  diagnosticoCompleto,
  familiaDe,
  familiasDe,
  migrarRespostasAntigas,
  nivelAutolesao,
  PERGUNTAS,
  querParar,
  sanitizarRespostas,
} from "../lib/prumo/diagnostico.ts";

const markdown = readFileSync(fileURLToPath(new URL("../content/prumo/resultado-blocos.md", import.meta.url)), "utf8");
const { comTelefones } = await import("../lib/prumo/telefones.ts");
const blocos = lerBlocos(comTelefones(markdown));

const texto = (id) => blocos.get(id).join(" ");
// O texto de um card de aviso, como a tela mostra: os parágrafos de todas as partes, sem os títulos.
const textoDoAviso = (aviso) => aviso.partes.map((parte) => parte.paragrafos.join(" ")).join(" ");

// Diagnóstico completo de álcool, sem nenhum sinal de segurança.
const BASE = {
  substancias: ["alcool"],
  frequencia: "semanal",
  tempo: "medio",
  estagio: "QUER_DIMINUIR",
  gatilhos: ["estresse"],
  ganho: "relaxar",
  custos: ["saude"],
  tentativas: "nunca",
  abstinencia: "nao",
  passou_mal: "nao",
  autolesao: "nao",
  apoio: "sim",
  objetivo: "usar_menos",
};

test("todos os IDs citados nas regras da T04 existem no arquivo", () => {
  const ids = [
    "ACOLHIMENTO_TEMPO_CURTO",
    "ACOLHIMENTO_TEMPO_MEDIO",
    "ACOLHIMENTO_TEMPO_LONGO",
    "ACOLHIMENTO_EXTRA_AINDA_NAO_SEI",
    "ACOLHIMENTO_EXTRA_VOLTOU",
    "ALERTA_AUTOLESAO_AS_VEZES",
    "ALERTA_AUTOLESAO_FREQUENTE",
    "AVISO_ABSTINENCIA_ALCOOL_REMEDIOS",
    "AVISO_ABSTINENCIA_OUTRAS",
    "AVISO_PASSOU_MAL",
    "FAVOR_QUER_MUDAR",
    "FAVOR_MANTENDO",
    "FAVOR_TENTANDO",
    "FAVOR_JA_CONSEGUIU",
    "FAVOR_TEM_APOIO",
    "FAVOR_PERCEBEU_CEDO",
    "FAVOR_SABE_O_QUE_RESOLVE",
    "FAVOR_ESTA_BUSCANDO",
    "TITULO_GANHO_USO",
    "TITULO_GANHO_APOSTAS",
    "CUSTOS_TITULO",
    "CUSTO_NADA_AINDA",
    "GANHO_FECHO",
    "NA_HORA_ESPERAR",
    "NA_HORA_MOTIVO",
    "RECUSA",
    "RD_TITULO_USO",
    "RD_TITULO_APOSTAS",
    "RD_INTRO_USO",
    "RD_INTRO_APOSTAS",
    "RD_ALCOOL",
    "RD_MACONHA",
    "RD_COCAINA_CRACK",
    "RD_REMEDIOS",
    "RD_OUTRAS_DROGAS",
    "RD_APOSTAS",
  ];
  const opcoes = (chave) => PERGUNTAS.find((pergunta) => pergunta.chave === chave).opcoes.map((opcao) => opcao.valor.toUpperCase());
  for (const estagio of opcoes("estagio")) ids.push(`ATENCAO_${estagio}`, `FRASE_${estagio}`);
  for (const ganho of opcoes("ganho")) ids.push(`GANHO_${ganho}`);
  for (const custo of opcoes("custos")) ids.push(`CUSTO_${custo}`);
  for (const gatilho of opcoes("gatilhos")) ids.push(`QUANDO_${gatilho}`, `NA_HORA_${gatilho}`);
  for (const objetivo of opcoes("objetivo")) ids.push(`PASSO_${objetivo}`);
  for (const id of ids) assert.ok(blocos.get(id)?.length, `falta o bloco ${id}`);
  assert.equal(blocos.get("RECUSA").length, 2, "RECUSA tem orientação e frase");
});

test("nenhum bloco tem travessão ou palavra proibida", () => {
  for (const [id, conteudo] of blocos) {
    const minusculo = conteudo.join(" ").toLowerCase();
    for (const palavra of PALAVRAS_PROIBIDAS) assert.ok(!minusculo.includes(palavra), `${id} contém "${palavra}"`);
  }
});

test("álcool diário: o primeiro aviso é o de abstinência, com os psiquiatras", () => {
  const resultado = montarResultadoPrumo({ ...BASE, frequencia: "diario" }, blocos);
  assert.equal(resultado.avisos[0].id, "abstinencia");
  assert.equal(resultado.avisos[0].psiquiatra, true);
  assert.equal(resultado.avisos[0].ligar192, false);
  assert.equal(textoDoAviso(resultado.avisos[0]), texto("AVISO_ABSTINENCIA_ALCOOL_REMEDIOS"));
});

test("autolesão quase todos os dias: alerta frequente com 4 parágrafos", () => {
  const resultado = montarResultadoPrumo({ ...BASE, autolesao: "frequente" }, blocos);
  assert.equal(resultado.alertaAutolesao.nivel, "frequente");
  assert.equal(resultado.alertaAutolesao.paragrafos.length, 4);
  assert.equal(montarResultadoPrumo(BASE, blocos).alertaAutolesao, null);
});

test("o alerta do diagnóstico é o mesmo do resultado, e só existe para quem pensou em se machucar", () => {
  for (const [autolesao, bloco] of [["as_vezes", "ALERTA_AUTOLESAO_AS_VEZES"], ["frequente", "ALERTA_AUTOLESAO_FREQUENTE"]]) {
    const alerta = montarAlertaAutolesao({ autolesao }, blocos);
    assert.deepEqual(alerta, { nivel: autolesao, paragrafos: blocos.get(bloco) });
    assert.deepEqual(alerta, montarResultadoPrumo({ ...BASE, autolesao }, blocos).alertaAutolesao);
    assert.match(alerta.paragrafos.join(" "), /192.*188/s);
  }
  assert.equal(montarAlertaAutolesao({ autolesao: "nao" }, blocos), null);
  assert.equal(montarAlertaAutolesao({}, blocos), null);
});

test("o passo da semana não diz mais 'limite por vez'", () => {
  assert.doesNotMatch(markdown, /limite por vez/i);
});

test("só apostas: ganho e redução de danos de apostas, sem aviso", () => {
  const { abstinencia, passou_mal, ...semSubstancia } = BASE;
  const resultado = montarResultadoPrumo({ ...semSubstancia, substancias: ["apostas"], frequencia: "diario" }, blocos);
  assert.equal(resultado.ganho.titulo, texto("TITULO_GANHO_APOSTAS"));
  assert.equal(resultado.reducaoDeDanos.titulo, texto("RD_TITULO_APOSTAS"));
  assert.equal(resultado.reducaoDeDanos.intro, texto("RD_INTRO_APOSTAS"));
  assert.equal(resultado.reducaoDeDanos.itens.length, 5);
  assert.ok(!resultado.reducaoDeDanos.itens[0].startsWith("-"));
  assert.deepEqual(resultado.avisos, []);
});

test("gatilhos nao_sei e pessoas: o plano usa QUANDO_PESSOAS e traz a recusa", () => {
  const resultado = montarResultadoPrumo({ ...BASE, gatilhos: ["nao_sei", "pessoas"] }, blocos);
  const [orientacao, frase] = blocos.get("RECUSA");
  assert.equal(resultado.plano.quando, texto("QUANDO_PESSOAS"));
  assert.deepEqual(resultado.plano.naHora, [texto("NA_HORA_ESPERAR"), texto("NA_HORA_MOTIVO"), texto("NA_HORA_PESSOAS")]);
  assert.deepEqual(resultado.plano.recusa, { orientacao, frase });
  assert.equal(montarResultadoPrumo(BASE, blocos).plano.recusa, null);
});

test("custos: nada_ainda sozinho vira o texto próprio; junto de outro, só os outros", () => {
  const sozinho = montarResultadoPrumo({ ...BASE, custos: ["nada_ainda"] }, blocos);
  assert.deepEqual(sozinho.ganho.custos, []);
  assert.equal(sozinho.ganho.custoNadaAinda, texto("CUSTO_NADA_AINDA"));
  const junto = montarResultadoPrumo({ ...BASE, custos: ["nada_ainda", "dinheiro"] }, blocos);
  assert.deepEqual(junto.ganho.custos, [texto("CUSTO_DINHEIRO")]);
  assert.equal(junto.ganho.custoNadaAinda, null);
  // Na ordem da pergunta 7, não na ordem em que foi marcado.
  const ordem = montarResultadoPrumo({ ...BASE, custos: ["riscos", "saude"] }, blocos);
  assert.deepEqual(ordem.ganho.custos, [texto("CUSTO_SAUDE"), texto("CUSTO_RISCOS")]);
});

test("ainda não sabe, mais de 2 anos, sem apoio e sem saber o ganho: só o FAVOR_ESTA_BUSCANDO", () => {
  const resultado = montarResultadoPrumo({ ...BASE, estagio: "AINDA_NAO_SEI", tempo: "longo", apoio: "nao", ganho: "nao_sei" }, blocos);
  assert.deepEqual(resultado.aSeuFavor, [texto("FAVOR_ESTA_BUSCANDO")]);
});

// Todas as respostas de substância (fila P1b, T05): cada opção da Q-A, da Q-B e da Q-C sozinha e em pares, mais
// "Remédio de farmácia" e "Outra droga" sem nada escolhido na pergunta seguinte. Sai das perguntas, então uma
// opção nova entra sozinha nos testes.
const opcoesDe = (chave) => PERGUNTAS.find((pergunta) => pergunta.chave === chave).opcoes.map((opcao) => opcao.valor);
const FOLHAS = [
  ...opcoesDe("substancias")
    .filter((valor) => valor !== "remedio" && valor !== "outra_droga")
    .map((valor) => ({ substancias: [valor] })),
  ...opcoesDe("tipo_remedio").map((valor) => ({ substancias: ["remedio"], tipo_remedio: [valor] })),
  { substancias: ["remedio"] },
  ...opcoesDe("qual_droga").map((valor) => ({ substancias: ["outra_droga"], qual_droga: [valor] })),
  { substancias: ["outra_droga"] },
];

function juntar(...usos) {
  const junto = {};
  for (const uso of usos) {
    for (const [chave, lista] of Object.entries(uso)) junto[chave] = [...new Set([...(junto[chave] ?? []), ...lista])];
  }
  return junto;
}

const USOS = FOLHAS.flatMap((folha, i) => [folha, ...FOLHAS.slice(i + 1).map((outra) => juntar(folha, outra))]);

// Os sinais de segurança e a meta, em todas as combinações que mudam alguma regra.
function* respostasDeSeguranca() {
  const { substancias, ...semUso } = BASE;
  for (const uso of USOS) {
    for (const frequencia of ["diario", "semanal"]) {
      for (const abstinencia of ["nao", "as_vezes", "sim", "nunca_fico_sem"]) {
        for (const [passou_mal, precisou_reanimar] of [["nao"], ["nao", "sim"], ["uma_vez", "nao"], ["uma_vez", "sim"], ["mais_vezes", "sim"]]) {
          for (const objetivo of ["entender", "riscos", "usar_menos", "dar_um_tempo", "parar", "vontade"]) {
            const respostas = { ...semUso, ...uso, frequencia, abstinencia, passou_mal, objetivo };
            if (precisou_reanimar) respostas.precisou_reanimar = precisou_reanimar;
            yield respostas;
          }
        }
      }
    }
  }
}

// A ordem do item 9 da T05.
const ORDEM = [
  "ja_teve",
  "abstinencia",
  "passou_mal",
  "remedio_indefinido",
  "mistura",
  "serotonina",
  "inalante",
  "opioide",
  "tolerancia",
  "estimulante",
  "mdma",
  "cetamina",
  "ghb",
  "oxido_nitroso",
  "poppers",
  "psicodelico",
  "nps",
  "outra",
  "nicotina",
  "parar_opioide",
  "parar_cetamina",
  "parar_ghb",
  "parar_metanfetamina",
];

// O bloco de aviso de cada família, pela tabela das 14 famílias da fila (não pelo código). As quatro que ficam
// com "o que já existe" não estão aqui: o aviso delas depende da frequência e dos sintomas.
const BLOCO_DA_FAMILIA = {
  remedio_indefinido: ["AVISO_REMEDIO_INDEFINIDO"],
  opioide: ["AVISO_OPIOIDE"],
  estimulante: ["AVISO_ESTIMULANTE"],
  empatogeno: ["AVISO_MDMA"],
  psicodelico: ["AVISO_PSICODELICO"],
  dissociativo: ["AVISO_CETAMINA", "AVISO_OXIDO_NITROSO"],
  inalante: ["AVISO_INALANTE"],
  nitrito: ["AVISO_POPPERS"],
  nps: ["AVISO_NPS"],
  nicotina: ["NICOTINA"],
  outra: ["AVISO_OUTRA"],
};
const FAMILIAS_DO_QUE_JA_EXISTE = ["alcool", "calmante", "maconha", "apostas"];

const blocosDoAviso = (aviso) => aviso.partes.map((parte) => parte.bloco);
const idsDosAvisos = (respostas) => montarResultadoPrumo(respostas, blocos).avisos.map((aviso) => aviso.id);
const blocosDosAvisos = (respostas) => montarResultadoPrumo(respostas, blocos).avisos.flatMap(blocosDoAviso);

test("as regras de segurança repetidas em lib/prumo/resultado.ts dão o mesmo que as de diagnostico.ts, em todas as combinações", () => {
  let casos = 0;
  for (const respostas of respostasDeSeguranca()) {
    casos += 1;
    const resultado = montarResultadoPrumo(respostas, blocos);
    const esperado = avisosDeSeguranca(respostas);
    assert.deepEqual(
      resultado.avisos.map((aviso) => ({ id: aviso.id, blocos: blocosDoAviso(aviso) })),
      esperado,
      JSON.stringify(respostas),
    );
  }
  assert.ok(casos > 40000, `só ${casos} casos`);
  for (const autolesao of ["nao", "as_vezes", "frequente"]) {
    for (const uso of FOLHAS) {
      const respostas = { ...BASE, ...uso, autolesao };
      assert.equal(montarResultadoPrumo(respostas, blocos).alertaAutolesao?.nivel ?? null, nivelAutolesao(respostas));
    }
  }
});

test("T05: nenhum aviso que já existia some, em nenhuma combinação, e o texto e os botões dele não mudam", () => {
  for (const respostas of respostasDeSeguranca()) {
    const caso = JSON.stringify(respostas);
    const { avisos } = montarResultadoPrumo(respostas, blocos);
    const abstinencia = avisoAbstinencia(respostas);
    const indice = (id) => avisos.findIndex((aviso) => aviso.id === id);
    if (abstinencia) {
      const aviso = avisos[indice("abstinencia")];
      const bloco = abstinencia === "alcool_remedios" ? "AVISO_ABSTINENCIA_ALCOOL_REMEDIOS" : "AVISO_ABSTINENCIA_OUTRAS";
      assert.deepEqual(aviso.partes, [{ bloco, titulo: null, paragrafos: [textoDeAbstinencia(texto(bloco), familiasDe(respostas))] }], caso);
      assert.equal(aviso.ligar192, false, caso);
      // Os psiquiatras continuam aparecendo com o aviso de álcool ou calmante: no card dele ou num de cima.
      if (abstinencia === "alcool_remedios") assert.ok(avisos.slice(0, indice("abstinencia") + 1).some((a) => a.psiquiatra), caso);
    } else {
      assert.equal(indice("abstinencia"), -1, caso);
    }
    if (avisoPassouMal(respostas)) {
      const aviso = avisos[indice("passou_mal")];
      assert.deepEqual(aviso.partes, [{ bloco: "AVISO_PASSOU_MAL", titulo: null, paragrafos: [texto("AVISO_PASSOU_MAL")] }], caso);
      assert.equal(aviso.ligar192, true, caso);
      assert.equal(aviso.ajudaAgora, true, caso);
      if (abstinencia) assert.ok(indice("abstinencia") < indice("passou_mal"), caso);
    } else {
      assert.equal(indice("passou_mal"), -1, caso);
    }
  }
});

test("resposta antiga com remedios abre o resultado e mostra o aviso de calmante, igual a antes", () => {
  const antigo = { ...BASE, substancias: ["remedios"], frequencia: "semanal", abstinencia: "nunca_fico_sem" };
  const respostas = sanitizarRespostas(migrarRespostasAntigas(antigo));
  const resultado = montarResultadoPrumo(respostas, blocos);
  assert.equal(resultado.avisos[0].id, "abstinencia");
  assert.equal(resultado.avisos[0].psiquiatra, true);
  assert.equal(textoDoAviso(resultado.avisos[0]), textoDeAbstinencia(texto("AVISO_ABSTINENCIA_ALCOOL_REMEDIOS"), ["calmante"]));
  // O bloco de redução de danos de remédios continua o mesmo, agora para `remedio`.
  assert.deepEqual(resultado.reducaoDeDanos.itens, blocos.get("RD_REMEDIOS").map((linha) => linha.replace(/^-\s+/, "")));
  // Todo dia, sem sintoma nenhum, também dava o aviso.
  const diario = sanitizarRespostas(migrarRespostasAntigas({ ...BASE, substancias: ["remedios"], frequencia: "diario", abstinencia: "nao" }));
  assert.equal(textoDoAviso(montarResultadoPrumo(diario, blocos).avisos[0]), textoDeAbstinencia(texto("AVISO_ABSTINENCIA_ALCOOL_REMEDIOS"), ["calmante"]));
  // T05: nada além do que já aparecia. Calmante sozinho não ganha aviso novo.
  assert.deepEqual(resultado.avisos.map((aviso) => aviso.id), ["abstinencia"]);
});

test("resposta antiga com outras_drogas abre o resultado com o bloco de redução de danos de outras drogas", () => {
  const antigo = { ...BASE, substancias: ["outras_drogas"], abstinencia: "nao" };
  const resultado = montarResultadoPrumo(sanitizarRespostas(migrarRespostasAntigas(antigo)), blocos);
  assert.deepEqual(resultado.reducaoDeDanos.itens, blocos.get("RD_OUTRAS_DROGAS").map((linha) => linha.replace(/^-\s+/, "")));
  // T05: a família `outra` tem bloco próprio. Antes da P1b essa pessoa não via aviso nenhum.
  assert.deepEqual(resultado.avisos.map((aviso) => aviso.id), ["outra"]);
});

test("resposta antiga sem as chaves novas abre sem erro", () => {
  const antigo = { ...BASE, substancias: ["maconha", "cocaina_crack"], abstinencia: "sim" };
  const resultado = montarResultadoPrumo(sanitizarRespostas(migrarRespostasAntigas(antigo)), blocos);
  assert.equal(textoDoAviso(resultado.avisos[0]), texto("AVISO_ABSTINENCIA_OUTRAS"));
  assert.equal(resultado.reducaoDeDanos.titulo, texto("RD_TITULO_USO"));
});

test("cada opção da Q-A, marcada sozinha, abre o resultado", () => {
  for (const opcao of PERGUNTAS.find((pergunta) => pergunta.chave === "substancias").opcoes) {
    const respostas = { ...BASE, substancias: [opcao.valor] };
    if (opcao.valor === "remedio") respostas.tipo_remedio = ["nao_sei_remedio"];
    if (opcao.valor === "outra_droga") respostas.qual_droga = ["nao_sei"];
    assert.ok(montarResultadoPrumo(sanitizarRespostas(respostas), blocos).reducaoDeDanos.itens.length > 0, opcao.valor);
  }
});

test("T04: cigarro ou vape sozinho, ou com apostas, não dá aviso de abstinência nem de passou mal; com outra substância dá", () => {
  // Desde a T05, cigarro ou vape tem o bloco NICOTINA, que não é aviso de abstinência nem de passou mal.
  for (const substancias of [["nicotina"], ["nicotina", "apostas"]]) {
    const resultado = montarResultadoPrumo({ ...BASE, substancias, frequencia: "diario", abstinencia: "sim", passou_mal: "mais_vezes" }, blocos);
    assert.deepEqual(resultado.avisos.map((aviso) => aviso.id), ["nicotina"], substancias.join());
  }
  const junto = montarResultadoPrumo({ ...BASE, substancias: ["nicotina", "alcool"], frequencia: "diario", passou_mal: "uma_vez" }, blocos);
  assert.deepEqual(junto.avisos.map((aviso) => aviso.id), ["abstinencia", "passou_mal", "nicotina"]);
});

// T05: regras de segurança no resultado (fila docs/prumo/P1b-fila.md). Os valores esperados saem da fila.
const { substancias: _alcoolDaBase, ...SEM_USO } = BASE;
const com = (uso, extra = {}) => ({ ...SEM_USO, ...uso, ...extra });
const ALCOOL = { substancias: ["alcool"] };
const MACONHA = { substancias: ["maconha"] };
const COCAINA = { substancias: ["cocaina_crack"] };
const CALMANTE = { substancias: ["remedio"], tipo_remedio: ["calmante"] };
const TRAMADOL = { substancias: ["remedio"], tipo_remedio: ["remedio_dor"] };
const RITALINA = { substancias: ["remedio"], tipo_remedio: ["remedio_atencao"] };
const REMEDIO_NAO_SEI = { substancias: ["remedio"], tipo_remedio: ["nao_sei_remedio"] };
const droga = (...qual_droga) => ({ substancias: ["outra_droga"], qual_droga });
const HEROINA = droga("opioide_ilicito");
const LOLO = droga("inalante");
const CETAMINA = droga("cetamina");
const BALAO = droga("oxido_nitroso");
const MDMA = droga("mdma");
const METANFETAMINA = droga("metanfetamina");
const OBJETIVOS = opcoesDe("objetivo");
const SINTOMAS = ["as_vezes", "sim", "nunca_fico_sem"];
const itensDe = (id) => blocos.get(id).map((linha) => linha.replace(/^-\s+/, ""));

const BLOCOS_DA_T05 = [
  "AVISO_JA_TEVE",
  "AVISO_REMEDIO_INDEFINIDO",
  "AVISO_MISTURA",
  "AVISO_SEROTONINA",
  "AVISO_INALANTE",
  "AVISO_OPIOIDE",
  "AVISO_TRAMADOL",
  "AVISO_TOLERANCIA",
  "AVISO_ESTIMULANTE",
  "AVISO_METANFETAMINA",
  "AVISO_MDMA",
  "AVISO_CETAMINA",
  "AVISO_GHB",
  "AVISO_OXIDO_NITROSO",
  "AVISO_POPPERS",
  "AVISO_PSICODELICO",
  "AVISO_NPS",
  "AVISO_OUTRA",
  "NICOTINA",
  "PARAR_OPIOIDE",
  "PARAR_CETAMINA",
  "PARAR_GHB",
  "PARAR_METANFETAMINA",
];
const BLOCOS_DA_P1 = ["AVISO_ABSTINENCIA_ALCOOL_REMEDIOS", "AVISO_ABSTINENCIA_OUTRAS", "AVISO_PASSOU_MAL"];

// Como o produto mostrava os dois avisos antes da T05: o texto num parágrafo só, sem título.
const ABSTINENCIA_DE_HOJE = {
  id: "abstinencia",
  partes: [{ bloco: "AVISO_ABSTINENCIA_ALCOOL_REMEDIOS", titulo: null, paragrafos: [texto("AVISO_ABSTINENCIA_ALCOOL_REMEDIOS")] }],
  psiquiatra: true,
  ligar192: false,
  ajudaAgora: false,
};
const PASSOU_MAL_DE_HOJE = {
  id: "passou_mal",
  partes: [{ bloco: "AVISO_PASSOU_MAL", titulo: null, paragrafos: [texto("AVISO_PASSOU_MAL")] }],
  psiquiatra: false,
  ligar192: true,
  ajudaAgora: true,
};
const PASSOU_MAL = [["nao"], ["uma_vez", "nao"], ["uma_vez", "sim"], ["mais_vezes", "nao"], ["mais_vezes", "sim"]];
const passouMal = ([passou_mal, precisou_reanimar]) => (precisou_reanimar ? { passou_mal, precisou_reanimar } : { passou_mal });

test("T05: todo bloco das regras existe no arquivo, com título de uma linha, e toda combinação usa só eles e os da P1", () => {
  for (const id of BLOCOS_DA_T05) {
    assert.ok(blocos.get(id)?.length, `falta o bloco ${id}`);
    assert.equal(blocos.get(`${id}_TITULO`)?.length, 1, `falta o título ${id}_TITULO`);
  }
  const usados = new Set();
  for (const respostas of respostasDeSeguranca()) for (const cartao of avisosDeSeguranca(respostas)) for (const bloco of cartao.blocos) usados.add(bloco);
  // Todos alcançáveis, e nenhum fora da lista.
  assert.deepEqual([...usados].sort(), [...BLOCOS_DA_T05, ...BLOCOS_DA_P1].sort());
});

test("T05, regressão: só álcool com uso diário mostra exatamente o que o produto mostra hoje", () => {
  for (const abstinencia of ["nao", ...SINTOMAS]) {
    for (const objetivo of OBJETIVOS) {
      for (const passou of PASSOU_MAL) {
        const respostas = com(ALCOOL, { frequencia: "diario", abstinencia, objetivo, ...passouMal(passou) });
        const esperado = passou[0] === "nao" ? [ABSTINENCIA_DE_HOJE] : [ABSTINENCIA_DE_HOJE, PASSOU_MAL_DE_HOJE];
        assert.deepEqual(montarResultadoPrumo(respostas, blocos).avisos, esperado, JSON.stringify(respostas));
      }
    }
  }
  // Sem uso diário nem sintoma, como hoje, nenhum aviso.
  assert.deepEqual(montarResultadoPrumo(com(ALCOOL, { frequencia: "semanal", abstinencia: "nao" }), blocos).avisos, []);
});

// Quem não marcou álcool lê o mesmo aviso sem essa palavra (30/12/2026).
const ABSTINENCIA_SEM_ALCOOL = {
  ...ABSTINENCIA_DE_HOJE,
  partes: ABSTINENCIA_DE_HOJE.partes.map((parte) => ({ ...parte, paragrafos: parte.paragrafos.map((p) => textoDeAbstinencia(p, ["calmante"])) })),
};

test("T05, regressão: só calmante com sintoma de abstinência mostra exatamente o que o produto mostra hoje", () => {
  for (const abstinencia of SINTOMAS) {
    for (const frequencia of opcoesDe("frequencia")) {
      for (const objetivo of OBJETIVOS) {
        for (const passou of PASSOU_MAL) {
          const respostas = com(CALMANTE, { frequencia, abstinencia, objetivo, ...passouMal(passou) });
          const esperado = passou[0] === "nao" ? [ABSTINENCIA_SEM_ALCOOL] : [ABSTINENCIA_SEM_ALCOOL, PASSOU_MAL_DE_HOJE];
          // P1c-T07: o card de tolerância é novo e vem depois dos de hoje; o resto não muda.
          const avisos = montarResultadoPrumo(respostas, blocos).avisos;
          assert.deepEqual(avisos.filter((aviso) => aviso.id !== "tolerancia"), esperado, JSON.stringify(respostas));
        }
      }
    }
  }
  assert.deepEqual(montarResultadoPrumo(com(CALMANTE, { frequencia: "diario", abstinencia: "nao" }), blocos).avisos, [ABSTINENCIA_SEM_ALCOOL]);
  assert.deepEqual(montarResultadoPrumo(com(CALMANTE, { frequencia: "semanal", abstinencia: "nao" }), blocos).avisos, []);
});

test("T05, abstinência: opioide com uso diário, sem álcool nem calmante, não mostra o aviso de parar de uma vez e mostra o PARAR_OPIOIDE", () => {
  for (const opioide of [TRAMADOL, HEROINA, juntar(TRAMADOL, HEROINA)]) {
    for (const objetivo of OBJETIVOS) {
      const mostrados = blocosDosAvisos(com(opioide, { frequencia: "diario", abstinencia: "nao", objetivo }));
      assert.ok(!mostrados.includes("AVISO_ABSTINENCIA_ALCOOL_REMEDIOS"), objetivo);
      assert.ok(mostrados.includes("PARAR_OPIOIDE"), objetivo);
    }
    // O mesmo gatilho do aviso de álcool ou calmante: o corpo reagir também basta, mesmo sem ser todo dia.
    for (const abstinencia of SINTOMAS) {
      assert.ok(blocosDosAvisos(com(opioide, { frequencia: "semanal", abstinencia, objetivo: "usar_menos" })).includes("PARAR_OPIOIDE"), abstinencia);
    }
  }
});

test("T05, meta: sem uso diário nem sintoma, o PARAR_OPIOIDE só entra com objetivo de parar ou de dar um tempo, e o estagio não conta", () => {
  for (const objetivo of OBJETIVOS) {
    for (const estagio of opcoesDe("estagio")) {
      const mostrados = blocosDosAvisos(com(HEROINA, { frequencia: "semanal", abstinencia: "nao", objetivo, estagio }));
      assert.equal(mostrados.includes("PARAR_OPIOIDE"), objetivo === "parar" || objetivo === "dar_um_tempo", `${objetivo} ${estagio}`);
    }
  }
});

test("T05, abstinência: quem marca mais de um vê mais de um", () => {
  const diario = { frequencia: "diario", abstinencia: "nao" };
  const alcoolEHeroina = blocosDosAvisos(com(juntar(ALCOOL, HEROINA), diario));
  assert.ok(alcoolEHeroina.includes("AVISO_ABSTINENCIA_ALCOOL_REMEDIOS") && alcoolEHeroina.includes("PARAR_OPIOIDE"));
  const calmanteENaoSei = blocosDosAvisos(com(juntar(CALMANTE, REMEDIO_NAO_SEI), diario));
  assert.ok(calmanteENaoSei.includes("AVISO_ABSTINENCIA_ALCOOL_REMEDIOS") && calmanteENaoSei.includes("AVISO_REMEDIO_INDEFINIDO"));
  const tramadolENaoSei = blocosDosAvisos(com(juntar(TRAMADOL, REMEDIO_NAO_SEI), diario));
  assert.ok(tramadolENaoSei.includes("AVISO_REMEDIO_INDEFINIDO") && tramadolENaoSei.includes("PARAR_OPIOIDE"));
  // P1c-T07: "não sei qual" com uso diário liga o aviso forte (remedio_indefinido), mesmo com opioide junto.
  assert.ok(tramadolENaoSei.includes("AVISO_ABSTINENCIA_ALCOOL_REMEDIOS"));
});

test("T05, abstinência: remédio que não sabe qual mostra o AVISO_REMEDIO_INDEFINIDO com ou sem uso diário e sintoma", () => {
  for (const frequencia of opcoesDe("frequencia")) {
    for (const abstinencia of ["nao", ...SINTOMAS]) {
      assert.ok(blocosDosAvisos(com(REMEDIO_NAO_SEI, { frequencia, abstinencia })).includes("AVISO_REMEDIO_INDEFINIDO"), `${frequencia} ${abstinencia}`);
    }
  }
});

test("T05, opioide: AVISO_OPIOIDE com os psiquiatras e a página de ajuda; com remédio para dor, o AVISO_TRAMADOL no mesmo card", () => {
  const parte = (bloco) => ({ bloco, titulo: texto(`${bloco}_TITULO`), paragrafos: blocos.get(bloco) });
  const cardDeOpioide = (uso) => {
    const cards = montarResultadoPrumo(com(uso), blocos).avisos.filter((aviso) => aviso.id === "opioide");
    assert.equal(cards.length, 1);
    return cards[0];
  };
  for (const uso of [TRAMADOL, juntar(TRAMADOL, HEROINA)]) {
    const card = cardDeOpioide(uso);
    assert.deepEqual(card.partes, [parte("AVISO_OPIOIDE"), parte("AVISO_TRAMADOL")]);
    assert.equal(card.psiquiatra, true);
    assert.equal(card.ajudaAgora, true);
    assert.equal(card.ligar192, false);
  }
  assert.deepEqual(cardDeOpioide(HEROINA).partes, [parte("AVISO_OPIOIDE")]);
  // O AVISO_TRAMADOL não aparece sem opioide, nem fora do card de opioide.
  assert.ok(!blocosDosAvisos(com(juntar(REMEDIO_NAO_SEI, CALMANTE))).includes("AVISO_TRAMADOL"));
});

test("T05, reanimação: com inalante ou opioide, AVISO_JA_TEVE logo abaixo do alerta e acima de todo o resto; com só maconha, não", () => {
  const reanimou = { frequencia: "diario", abstinencia: "sim", passou_mal: "uma_vez", precisou_reanimar: "sim", autolesao: "frequente" };
  for (const uso of [LOLO, HEROINA, TRAMADOL, juntar(ALCOOL, LOLO), juntar(CALMANTE, HEROINA, MACONHA)]) {
    const resultado = montarResultadoPrumo(com(uso, reanimou), blocos);
    assert.ok(resultado.alertaAutolesao, JSON.stringify(uso));
    assert.equal(resultado.avisos[0].id, "ja_teve", JSON.stringify(uso));
    assert.deepEqual(resultado.avisos[0].partes, [{ bloco: "AVISO_JA_TEVE", titulo: texto("AVISO_JA_TEVE_TITULO"), paragrafos: blocos.get("AVISO_JA_TEVE") }]);
    assert.equal(resultado.avisos[0].psiquiatra, true);
    // O aviso de passou mal da P1 continua, com o 192.
    assert.ok(resultado.avisos.some((aviso) => aviso.id === "passou_mal" && aviso.ligar192));
  }
  for (const uso of [MACONHA, ALCOOL, COCAINA, CETAMINA, BALAO, MDMA, REMEDIO_NAO_SEI]) {
    const ids = idsDosAvisos(com(uso, reanimou));
    assert.ok(!ids.includes("ja_teve"), JSON.stringify(uso));
    assert.ok(ids.includes("passou_mal"), JSON.stringify(uso));
  }
  // Passou mal sem precisar de reanimação, ou sem passar mal: sem AVISO_JA_TEVE.
  assert.ok(!idsDosAvisos(com(LOLO, { ...reanimou, precisou_reanimar: "nao" })).includes("ja_teve"));
  assert.ok(!idsDosAvisos(com(LOLO, { passou_mal: "nao" })).includes("ja_teve"));
});

test("T05, mistura: loló com álcool dispara AVISO_MISTURA, álcool com cocaína não; vale para qualquer par das seis famílias", () => {
  assert.ok(blocosDosAvisos(com(juntar(LOLO, ALCOOL))).includes("AVISO_MISTURA"));
  assert.ok(!blocosDosAvisos(com(juntar(ALCOOL, COCAINA))).includes("AVISO_MISTURA"));
  const reduzem = [ALCOOL, CALMANTE, REMEDIO_NAO_SEI, HEROINA, TRAMADOL, CETAMINA, BALAO, LOLO];
  for (const [i, um] of reduzem.entries()) {
    assert.ok(!blocosDosAvisos(com(um)).includes("AVISO_MISTURA"), `sozinho: ${JSON.stringify(um)}`);
    for (const outro of reduzem.slice(i + 1)) {
      const mesmaFamilia = familiasDe(juntar(um, outro)).length === familiasDe(um).length;
      assert.equal(blocosDosAvisos(com(juntar(um, outro))).includes("AVISO_MISTURA"), !mesmaFamilia, `${JSON.stringify(um)} + ${JSON.stringify(outro)}`);
    }
    for (const naoReduz of [COCAINA, MACONHA, MDMA, droga("psicodelico"), droga("nps"), { substancias: ["nicotina"] }]) {
      assert.ok(!blocosDosAvisos(com(juntar(um, naoReduz))).includes("AVISO_MISTURA"));
    }
  }
  // Cetamina com balão é a mesma família: não é mistura.
  assert.ok(!blocosDosAvisos(com(droga("cetamina", "oxido_nitroso"))).includes("AVISO_MISTURA"));
});

test("T05, serotonina: MDMA com tramadol dispara AVISO_SEROTONINA; cada um sozinho, ou MDMA com heroína, não", () => {
  assert.ok(blocosDosAvisos(com(juntar(MDMA, TRAMADOL))).includes("AVISO_SEROTONINA"));
  for (const uso of [MDMA, TRAMADOL, juntar(MDMA, HEROINA), juntar(MDMA, REMEDIO_NAO_SEI), juntar(MDMA, COCAINA)]) {
    assert.ok(!blocosDosAvisos(com(uso)).includes("AVISO_SEROTONINA"), JSON.stringify(uso));
  }
});

test("T05, estimulante: AVISO_ESTIMULANTE uma vez só; com metanfetamina, o AVISO_METANFETAMINA no mesmo card", () => {
  const cards = (uso) => montarResultadoPrumo(com(uso), blocos).avisos.filter((aviso) => aviso.id === "estimulante").map(blocosDoAviso);
  assert.deepEqual(cards(juntar(COCAINA, RITALINA, METANFETAMINA)), [["AVISO_ESTIMULANTE", "AVISO_METANFETAMINA"]]);
  assert.deepEqual(cards(METANFETAMINA), [["AVISO_ESTIMULANTE", "AVISO_METANFETAMINA"]]);
  assert.deepEqual(cards(COCAINA), [["AVISO_ESTIMULANTE"]]);
  assert.deepEqual(cards(juntar(COCAINA, RITALINA)), [["AVISO_ESTIMULANTE"]]);
  // MDMA é outra família, com bloco próprio.
  assert.deepEqual(cards(MDMA), []);
});

test("T05: cada opção marcada sozinha mostra os blocos da tabela das 14 famílias", () => {
  // A chave é a última opção marcada (a da Q-B ou da Q-C, quando tem).
  const ESPERADO = {
    alcool: [],
    maconha: [],
    cocaina_crack: ["AVISO_ESTIMULANTE"],
    nicotina: ["NICOTINA"],
    apostas: [],
    calmante: [],
    remedio_dor: ["AVISO_OPIOIDE", "AVISO_TRAMADOL"],
    remedio_atencao: ["AVISO_ESTIMULANTE"],
    outro_remedio: ["AVISO_OUTRA"],
    nao_sei_remedio: ["AVISO_REMEDIO_INDEFINIDO"],
    remedio: ["AVISO_OUTRA"],
    metanfetamina: ["AVISO_ESTIMULANTE", "AVISO_METANFETAMINA"],
    mdma: ["AVISO_MDMA"],
    psicodelico: ["AVISO_PSICODELICO"],
    cetamina: ["AVISO_CETAMINA"],
    ghb: ["AVISO_GHB"],
    oxido_nitroso: ["AVISO_OXIDO_NITROSO"],
    poppers: ["AVISO_POPPERS"],
    opioide_ilicito: ["AVISO_OPIOIDE"],
    inalante: ["AVISO_INALANTE"],
    nps: ["AVISO_NPS"],
    outra: ["AVISO_OUTRA"],
    nao_sei: ["AVISO_OUTRA"],
    outra_droga: ["AVISO_OUTRA"],
  };
  // As famílias que ficam com "o que já existe": o bloco de redução de danos é sempre o delas.
  const RD = { alcool: "RD_ALCOOL", maconha: "RD_MACONHA", apostas: "RD_APOSTAS", calmante: "RD_REMEDIOS" };
  const chave = (folha) => folha.qual_droga?.[0] ?? folha.tipo_remedio?.[0] ?? folha.substancias[0];
  assert.deepEqual(FOLHAS.map(chave).sort(), Object.keys(ESPERADO).sort(), "toda opção das perguntas tem o esperado aqui");
  for (const folha of FOLHAS) {
    const respostas = com(folha, { frequencia: "semanal", abstinencia: "nao", passou_mal: "nao", objetivo: "usar_menos" });
    const resultado = montarResultadoPrumo(respostas, blocos);
    assert.deepEqual(resultado.avisos.flatMap(blocosDoAviso), ESPERADO[chave(folha)], chave(folha));
    if (RD[chave(folha)]) {
      assert.deepEqual(resultado.reducaoDeDanos.itens, itensDe(RD[chave(folha)]), chave(folha));
    } else {
      assert.ok(resultado.avisos.length > 0, `${chave(folha)} sem bloco nenhum`);
    }
  }
  // As opções cobrem as 15 famílias.
  assert.equal(new Set(FOLHAS.flatMap((folha) => familiasDe(folha))).size, 15);
  assert.equal(new Set(FOLHAS.map(chave).map(familiaDe).filter(Boolean)).size, 15);
});

test("T05, meta: PARAR_CETAMINA e PARAR_METANFETAMINA só com objetivo de parar ou de dar um tempo, abaixo de todos os avisos", () => {
  for (const [uso, id] of [[CETAMINA, "parar_cetamina"], [METANFETAMINA, "parar_metanfetamina"]]) {
    for (const objetivo of OBJETIVOS) {
      for (const frequencia of opcoesDe("frequencia")) {
        const ids = idsDosAvisos(com(uso, { objetivo, frequencia, abstinencia: "sim", estagio: "QUER_PARAR" }));
        const quer = objetivo === "parar" || objetivo === "dar_um_tempo";
        assert.equal(ids.includes(id), quer, `${id} ${objetivo} ${frequencia}`);
        if (quer) assert.equal(ids.at(-1), id);
      }
    }
  }
  // Balão é da família da cetamina, mas o bloco de parar é só da cetamina.
  assert.ok(!idsDosAvisos(com(BALAO, { objetivo: "parar" })).includes("parar_cetamina"));
  // Os três juntos, nesta ordem, depois de todos os avisos.
  const ids = idsDosAvisos(com(juntar(HEROINA, CETAMINA, METANFETAMINA), { objetivo: "dar_um_tempo" }));
  assert.deepEqual(ids.slice(-3), ["parar_opioide", "parar_cetamina", "parar_metanfetamina"]);
  assert.equal(querParar({ objetivo: "usar_menos", estagio: "QUER_PARAR" }), false);
});

test("T05, ordem: o caso cheio sai na ordem do item 9, com o alerta de se machucar antes de tudo", () => {
  const cheio = {
    ...SEM_USO,
    substancias: ["alcool", "remedio", "outra_droga", "nicotina", "cocaina_crack"],
    tipo_remedio: ["remedio_dor", "nao_sei_remedio"],
    qual_droga: ["metanfetamina", "mdma", "psicodelico", "cetamina", "ghb", "oxido_nitroso", "poppers", "opioide_ilicito", "inalante", "nps", "outra"],
    frequencia: "diario",
    abstinencia: "sim",
    passou_mal: "mais_vezes",
    precisou_reanimar: "sim",
    autolesao: "frequente",
    objetivo: "parar",
  };
  const resultado = montarResultadoPrumo(sanitizarRespostas(cheio), blocos);
  assert.equal(resultado.alertaAutolesao.nivel, "frequente");
  assert.deepEqual(resultado.avisos.map((aviso) => aviso.id), ORDEM);
  // Os psiquiatras aparecem uma vez só, no primeiro card que pede.
  assert.deepEqual(resultado.avisos.filter((aviso) => aviso.psiquiatra).map((aviso) => aviso.id), ["ja_teve"]);
  // Álcool e opioide no mesmo dia: psiquiatras no aviso de abstinência, e não de novo no de opioide.
  const doisPedem = montarResultadoPrumo(com(juntar(ALCOOL, HEROINA), { frequencia: "diario" }), blocos).avisos;
  assert.deepEqual(doisPedem.filter((aviso) => aviso.psiquiatra).map((aviso) => aviso.id), ["abstinencia"]);
});

test("T05: em toda combinação, cada família marcada mostra o seu bloco, na ordem do item 9, sem card vazio e com os psiquiatras uma vez só", () => {
  for (const respostas of respostasDeSeguranca()) {
    const caso = JSON.stringify(respostas);
    const resultado = montarResultadoPrumo(respostas, blocos);
    const mostrados = resultado.avisos.flatMap(blocosDoAviso);
    const familias = familiasDe(respostas);
    for (const familia of familias) {
      const esperados = BLOCO_DA_FAMILIA[familia];
      if (esperados) assert.ok(esperados.some((bloco) => mostrados.includes(bloco)), `${familia} sem bloco: ${caso}`);
    }
    if (respostas.qual_droga?.includes("cetamina")) assert.ok(mostrados.includes("AVISO_CETAMINA"), caso);
    if (respostas.qual_droga?.includes("oxido_nitroso")) assert.ok(mostrados.includes("AVISO_OXIDO_NITROSO"), caso);
    if (respostas.qual_droga?.includes("ghb")) assert.ok(mostrados.includes("AVISO_GHB"), caso);
    // Nada fica sem nada: sem aviso, só as famílias que já tinham o seu bloco, e a redução de danos sempre vem.
    if (resultado.avisos.length === 0) assert.ok(familias.every((familia) => FAMILIAS_DO_QUE_JA_EXISTE.includes(familia)), caso);
    assert.ok(resultado.reducaoDeDanos.itens.length > 0, caso);
    // Ordem do item 9, sem repetir card.
    const posicoes = resultado.avisos.map((aviso) => ORDEM.indexOf(aviso.id));
    assert.ok(posicoes.every((posicao, i) => posicao >= 0 && (i === 0 || posicao > posicoes[i - 1])), caso);
    // Nenhum card vazio: título de uma linha nos blocos novos, nenhum nos da P1, e texto sempre.
    for (const aviso of resultado.avisos) {
      for (const parte of aviso.partes) {
        assert.ok(parte.paragrafos.length > 0 && parte.paragrafos.every((paragrafo) => paragrafo.length > 0), caso);
        if (BLOCOS_DA_P1.includes(parte.bloco)) assert.equal(parte.titulo, null, caso);
        else assert.ok(parte.titulo?.length > 0, caso);
      }
    }
    assert.ok(resultado.avisos.filter((aviso) => aviso.psiquiatra).length <= 1, caso);
  }
});

// D1 da conferência T09 (docs/prumo/P1b-T09-conferencia.md): resposta gravada antes da P1b, de quem passou
// mal, não tem `precisou_reanimar`. Ela tem de abrir o resultado com o bloco de emergência da P1 (AVISO_PASSOU_MAL,
// com "Ligar para o 192"), e nunca voltar para a pergunta 1 do diagnóstico.
test("D1: resposta antiga com passou_mal e sem precisou_reanimar abre o resultado com o bloco de emergência, sem AVISO_JA_TEVE", () => {
  for (const passou_mal of ["uma_vez", "mais_vezes"]) {
    for (const substancias of [["alcool"], ["remedios"], ["outras_drogas"], ["cocaina_crack", "remedios", "outras_drogas"]]) {
      const antigo = { ...BASE, substancias, passou_mal };
      const caso = JSON.stringify(antigo);
      // O mesmo caminho do localStorage: migra, depois limpa.
      const respostas = sanitizarRespostas(migrarRespostasAntigas(antigo));
      assert.equal(respostas.precisou_reanimar, undefined, caso);
      assert.equal(diagnosticoCompleto(respostas), false, caso);
      assert.equal(diagnosticoAbreResultado(respostas), true, caso);
      const resultado = montarResultadoPrumo(respostas, blocos);
      const ids = resultado.avisos.map((aviso) => aviso.id);
      assert.ok(!ids.includes("ja_teve"), caso);
      assert.ok(!resultado.avisos.some((aviso) => aviso.partes.some((parte) => parte.bloco === "AVISO_JA_TEVE")), caso);
      const emergencia = resultado.avisos.find((aviso) => aviso.id === "passou_mal");
      assert.ok(emergencia, caso);
      assert.equal(emergencia.ligar192, true, caso);
      assert.deepEqual(emergencia.partes[0].paragrafos, blocos.get("AVISO_PASSOU_MAL"), caso);
    }
  }
});

test("D1: a falta de precisou_reanimar é a única que o resultado tolera; qualquer outra pergunta em branco continua mandando para o diagnóstico", () => {
  const antigo = { ...BASE, substancias: ["alcool"], passou_mal: "uma_vez" };
  assert.equal(diagnosticoAbreResultado(sanitizarRespostas(antigo)), true);
  for (const chave of Object.keys(BASE)) {
    const { [chave]: _, ...semUma } = antigo;
    assert.equal(diagnosticoAbreResultado(sanitizarRespostas(semUma)), false, chave);
  }
  // Com a resposta nova, nada muda: "sim" com opioide continua trazendo o AVISO_JA_TEVE.
  const nova = { ...BASE, substancias: ["remedio"], tipo_remedio: ["remedio_dor"], passou_mal: "uma_vez", precisou_reanimar: "sim" };
  assert.equal(diagnosticoCompleto(nova), true);
  assert.ok(montarResultadoPrumo(nova, blocos).avisos.some((aviso) => aviso.id === "ja_teve"));
});

// P1c-T07 (fila docs/prumo/P2-P4-fila.md). Os valores esperados saem da fila, não do código.
const NPS = droga("nps");
const OUTRA = droga("outra");
const forte = (respostas) => blocosDosAvisos(respostas).includes("AVISO_ABSTINENCIA_ALCOOL_REMEDIOS");

test("P1c-T07, item 2: aviso forte de abstinência vale para álcool, calmante, remédio que não sabe qual e outra, e opioide sozinho não liga", () => {
  for (const uso of [ALCOOL, CALMANTE, REMEDIO_NAO_SEI, OUTRA]) {
    assert.ok(forte(com(uso, { frequencia: "diario", abstinencia: "nao" })), JSON.stringify(uso));
    assert.ok(forte(com(uso, { frequencia: "semanal", abstinencia: "sim" })), JSON.stringify(uso));
    assert.ok(!forte(com(uso, { frequencia: "semanal", abstinencia: "nao" })), JSON.stringify(uso));
  }
  for (const opioide of [TRAMADOL, HEROINA, juntar(TRAMADOL, HEROINA)]) {
    for (const abstinencia of ["nao", ...SINTOMAS]) {
      for (const frequencia of ["diario", "semanal"]) assert.ok(!forte(com(opioide, { frequencia, abstinencia })), `${frequencia} ${abstinencia}`);
    }
  }
  // Opioide com o corpo reagindo ainda recebe o aviso fraco, e o PARAR_OPIOIDE.
  const fraco = blocosDosAvisos(com(HEROINA, { frequencia: "semanal", abstinencia: "sim" }));
  assert.ok(fraco.includes("AVISO_ABSTINENCIA_OUTRAS") && fraco.includes("PARAR_OPIOIDE"));
  // Com álcool junto, o opioide diário recebe o forte pelo álcool.
  assert.ok(forte(com(juntar(ALCOOL, HEROINA), { frequencia: "diario", abstinencia: "nao" })));
});

test("P1c-T07, item 2: NPS só liga o aviso forte com o corpo reagindo, não só por uso diário", () => {
  assert.ok(!forte(com(NPS, { frequencia: "diario", abstinencia: "nao" })));
  for (const abstinencia of SINTOMAS) assert.ok(forte(com(NPS, { frequencia: "semanal", abstinencia })), abstinencia);
});

test("P1c-T07, item 3: AVISO_NPS traz o parágrafo de parar de uma vez e de nitazeno", () => {
  const paragrafos = montarResultadoPrumo(com(NPS), blocos).avisos.find((aviso) => aviso.id === "nps").partes[0].paragrafos;
  const ultimo = paragrafos.at(-1);
  assert.ok(ultimo.startsWith("Se você usa K2, K9 ou spice com frequência, parar de uma vez"));
  assert.ok(ultimo.includes("ligue 192 se for forte") && ultimo.includes("respiração lenta é caso de 192"));
});

test("P1c-T07, item 3: AVISO_TOLERANCIA entra para calmante, remédio que não sabe qual, NPS e outra, só quando sugere dar um tempo ou parar", () => {
  const parar = { objetivo: "parar", frequencia: "semanal", abstinencia: "nao" };
  for (const uso of [CALMANTE, REMEDIO_NAO_SEI, NPS, OUTRA]) {
    const aviso = montarResultadoPrumo(com(uso, parar), blocos).avisos.find((a) => a.id === "tolerancia");
    assert.ok(aviso, JSON.stringify(uso));
    assert.deepEqual(aviso.partes, [{ bloco: "AVISO_TOLERANCIA", titulo: texto("AVISO_TOLERANCIA_TITULO"), paragrafos: blocos.get("AVISO_TOLERANCIA") }]);
    assert.ok(textoDoAviso(aviso).includes("Depois de dias sem usar, a mesma quantidade pesa mais no corpo."));
    for (const objetivo of ["dar_um_tempo"]) assert.ok(idsDosAvisos(com(uso, { ...parar, objetivo })).includes("tolerancia"));
    // Sem meta nem estágio de parar, não entra.
    assert.ok(!idsDosAvisos(com(uso, { ...parar, objetivo: "usar_menos", estagio: "QUER_DIMINUIR" })).includes("tolerancia"));
    // Estágio de quem quer parar, manteve ou voltou também sugere.
    for (const estagio of ["QUER_PARAR", "MANTENDO", "VOLTOU"]) {
      assert.ok(idsDosAvisos(com(uso, { ...parar, objetivo: "usar_menos", estagio })).includes("tolerancia"), estagio);
    }
  }
  // Famílias fora da lista não ganham o card (opioide tem o dele, no AVISO_OPIOIDE).
  for (const uso of [ALCOOL, MACONHA, COCAINA, HEROINA, TRAMADOL, MDMA]) {
    assert.ok(!idsDosAvisos(com(uso, parar)).includes("tolerancia"), JSON.stringify(uso));
  }
});

test("P1c-T07, item 3: remédio, maconha e cigarro ganham a frase do remédio psiquiátrico e dos gabapentinoides", () => {
  const itens = (respostas) => montarResultadoPrumo(respostas, blocos).reducaoDeDanos.itens;
  assert.ok(itens(com(CALMANTE)).includes("Pregabalina, gabapentina e GHB também podem parar a respiração quando misturados com álcool, opioide ou calmante."));
  assert.ok(itens(com(REMEDIO_NAO_SEI)).includes("Pregabalina, gabapentina e GHB também podem parar a respiração quando misturados com álcool, opioide ou calmante."));
  assert.ok(itens(com(MACONHA)).includes("Se você fuma e toma remédio psiquiátrico, avise o médico antes de parar ou diminuir muito."));
  const nicotina = montarResultadoPrumo(com({ substancias: ["nicotina"] }), blocos).avisos.find((aviso) => aviso.id === "nicotina");
  assert.ok(textoDoAviso(nicotina).includes("clozapina e olanzapina, a dose pode precisar de ajuste em poucos dias. O adesivo de nicotina não muda isso."));
});

test("aviso de parar de uma vez: a palavra álcool só para quem marcou álcool", () => {
  const frase = "Com álcool, calmantes ou remédios para dor, parar de uma vez pode ser perigoso.";
  assert.equal(textoDeAbstinencia(frase, ["calmante"]), "Com calmantes ou remédios para dor, parar de uma vez pode ser perigoso.");
  assert.equal(textoDeAbstinencia(frase, ["calmante", "alcool"]), frase);
  assert.equal(textoDeAbstinencia(frase, []), frase);
  const semAlcool = montarResultadoPrumo({ substancias: ["remedio"], tipo_remedio: ["calmante"], frequencia: "diario" }, blocos);
  assert.match(textoDoAviso(semAlcool.avisos[0]), /Com calmantes ou remédios para dor/);
  assert.doesNotMatch(textoDoAviso(semAlcool.avisos[0]), /álcool/);
});
