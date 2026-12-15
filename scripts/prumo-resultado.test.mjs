// Testes do resultado do Prumo (fila docs/prumo/P1-fila.md, T04), com o arquivo real de blocos
// content/prumo/resultado-blocos.md. Os valores esperados saem da fila, não do código.
// Roda com `npm test`. O Node lê os .ts direto (tira os tipos).

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { lerBlocos, PALAVRAS_PROIBIDAS } from "../lib/familia/resultado.ts";
import { montarResultadoPrumo } from "../lib/prumo/resultado.ts";
import { avisoAbstinencia, avisoPassouMal, migrarRespostasAntigas, nivelAutolesao, PERGUNTAS, sanitizarRespostas } from "../lib/prumo/diagnostico.ts";

const markdown = readFileSync(fileURLToPath(new URL("../content/prumo/resultado-blocos.md", import.meta.url)), "utf8");
const blocos = lerBlocos(markdown);

const texto = (id) => blocos.get(id).join(" ");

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
  assert.equal(resultado.avisos[0].texto, texto("AVISO_ABSTINENCIA_ALCOOL_REMEDIOS"));
});

test("autolesão quase todos os dias: alerta frequente com 3 parágrafos", () => {
  const resultado = montarResultadoPrumo({ ...BASE, autolesao: "frequente" }, blocos);
  assert.equal(resultado.alertaAutolesao.nivel, "frequente");
  assert.equal(resultado.alertaAutolesao.paragrafos.length, 3);
  assert.equal(montarResultadoPrumo(BASE, blocos).alertaAutolesao, null);
});

test("só apostas: ganho e redução de danos de apostas, sem aviso", () => {
  const { abstinencia, passou_mal, ...semSubstancia } = BASE;
  const resultado = montarResultadoPrumo({ ...semSubstancia, substancias: ["apostas"], frequencia: "diario" }, blocos);
  assert.equal(resultado.ganho.titulo, texto("TITULO_GANHO_APOSTAS"));
  assert.equal(resultado.reducaoDeDanos.titulo, texto("RD_TITULO_APOSTAS"));
  assert.equal(resultado.reducaoDeDanos.intro, texto("RD_INTRO_APOSTAS"));
  assert.equal(resultado.reducaoDeDanos.itens.length, 4);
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

test("as regras de segurança repetidas em lib/prumo/resultado.ts dão o mesmo que as de diagnostico.ts", () => {
  const combinacoes = [];
  const usos = [
    { substancias: ["alcool"] },
    { substancias: ["remedio"], tipo_remedio: ["calmante"] },
    { substancias: ["remedio"], tipo_remedio: ["remedio_dor"] },
    { substancias: ["remedio"], tipo_remedio: ["nao_sei_remedio", "remedio_atencao"] },
    { substancias: ["remedio", "alcool"], tipo_remedio: ["outro_remedio"] },
    { substancias: ["outra_droga"], qual_droga: ["cetamina"] },
    { substancias: ["maconha"] },
    { substancias: ["nicotina"] },
    { substancias: ["nicotina", "apostas"] },
    { substancias: ["nicotina", "alcool"] },
    { substancias: ["nicotina", "maconha"] },
    { substancias: ["apostas"] },
    { substancias: ["apostas", "cocaina_crack"] },
  ];
  for (const uso of usos) {
    for (const frequencia of ["diario", "semanal"]) {
      for (const abstinencia of ["nao", "as_vezes", "sim", "nunca_fico_sem"]) {
        for (const passou_mal of ["nao", "uma_vez", "mais_vezes"]) {
          for (const autolesao of ["nao", "as_vezes", "frequente"]) combinacoes.push({ ...BASE, ...uso, frequencia, abstinencia, passou_mal, autolesao });
        }
      }
    }
  }
  for (const respostas of combinacoes) {
    const resultado = montarResultadoPrumo(respostas, blocos);
    const abstinencia = avisoAbstinencia(respostas);
    const esperado = [];
    if (abstinencia) esperado.push("abstinencia");
    if (avisoPassouMal(respostas)) esperado.push("passou_mal");
    assert.deepEqual(resultado.avisos.map((aviso) => aviso.id), esperado);
    assert.equal(resultado.avisos[0]?.psiquiatra ?? false, abstinencia === "alcool_remedios");
    assert.equal(resultado.alertaAutolesao?.nivel ?? null, nivelAutolesao(respostas));
  }
});

test("resposta antiga com remedios abre o resultado e mostra o aviso de calmante, igual a antes", () => {
  const antigo = { ...BASE, substancias: ["remedios"], frequencia: "semanal", abstinencia: "nunca_fico_sem" };
  const respostas = sanitizarRespostas(migrarRespostasAntigas(antigo));
  const resultado = montarResultadoPrumo(respostas, blocos);
  assert.equal(resultado.avisos[0].id, "abstinencia");
  assert.equal(resultado.avisos[0].psiquiatra, true);
  assert.equal(resultado.avisos[0].texto, texto("AVISO_ABSTINENCIA_ALCOOL_REMEDIOS"));
  // O bloco de redução de danos de remédios continua o mesmo, agora para `remedio`.
  assert.deepEqual(resultado.reducaoDeDanos.itens, blocos.get("RD_REMEDIOS").map((linha) => linha.replace(/^-\s+/, "")));
  // Todo dia, sem sintoma nenhum, também dava o aviso.
  const diario = sanitizarRespostas(migrarRespostasAntigas({ ...BASE, substancias: ["remedios"], frequencia: "diario", abstinencia: "nao" }));
  assert.equal(montarResultadoPrumo(diario, blocos).avisos[0].texto, texto("AVISO_ABSTINENCIA_ALCOOL_REMEDIOS"));
});

test("resposta antiga com outras_drogas abre o resultado com o bloco de redução de danos de outras drogas", () => {
  const antigo = { ...BASE, substancias: ["outras_drogas"], abstinencia: "nao" };
  const resultado = montarResultadoPrumo(sanitizarRespostas(migrarRespostasAntigas(antigo)), blocos);
  assert.deepEqual(resultado.reducaoDeDanos.itens, blocos.get("RD_OUTRAS_DROGAS").map((linha) => linha.replace(/^-\s+/, "")));
  assert.deepEqual(resultado.avisos, []);
});

test("resposta antiga sem as chaves novas abre sem erro", () => {
  const antigo = { ...BASE, substancias: ["maconha", "cocaina_crack"], abstinencia: "sim" };
  const resultado = montarResultadoPrumo(sanitizarRespostas(migrarRespostasAntigas(antigo)), blocos);
  assert.equal(resultado.avisos[0].texto, texto("AVISO_ABSTINENCIA_OUTRAS"));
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
  for (const substancias of [["nicotina"], ["nicotina", "apostas"]]) {
    const resultado = montarResultadoPrumo({ ...BASE, substancias, frequencia: "diario", abstinencia: "sim", passou_mal: "mais_vezes" }, blocos);
    assert.deepEqual(resultado.avisos, [], substancias.join());
  }
  const junto = montarResultadoPrumo({ ...BASE, substancias: ["nicotina", "alcool"], frequencia: "diario", passou_mal: "uma_vez" }, blocos);
  assert.deepEqual(junto.avisos.map((aviso) => aviso.id), ["abstinencia", "passou_mal"]);
});
