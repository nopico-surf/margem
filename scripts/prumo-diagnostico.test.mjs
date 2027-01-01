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
  familiaDe,
  familiasDe,
  gatilhoPrincipal,
  limparDependentes,
  linhaEstatistica,
  migrarRespostasAntigas,
  nivelAutolesao,
  PERGUNTAS,
  perguntasVisiveis,
  querParar,
  reduzemRespiracao,
  ROTULO_SUBSTANCIA,
  sanitizarRespostas,
  substanciaPrincipal,
  usaSubstancia,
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

test("são 13 perguntas na ordem da fila, mais a Q-B e a Q-C, que só aparecem condicionadas", () => {
  assert.deepEqual(
    PERGUNTAS.map((pergunta) => pergunta.chave),
    ["substancias", "tipo_remedio", "qual_droga", "frequencia", "tempo", "estagio", "gatilhos", "ganho", "custos", "tentativas", "abstinencia", "passou_mal", "precisou_reanimar", "autolesao", "apoio", "objetivo"],
  );
  assert.deepEqual(
    PERGUNTAS.filter((pergunta) => pergunta.condicao && !pergunta.seguranca).map((pergunta) => pergunta.chave),
    ["tipo_remedio", "qual_droga"],
  );
  assert.deepEqual(
    PERGUNTAS.filter((pergunta) => pergunta.seguranca).map((pergunta) => pergunta.chave),
    ["abstinencia", "passou_mal", "precisou_reanimar", "autolesao"],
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

test("calmante e quase nunca fica sem usar: aviso de álcool e remédios", () => {
  assert.equal(avisoAbstinencia({ substancias: ["remedio"], tipo_remedio: ["calmante"], abstinencia: "nunca_fico_sem" }), "alcool_remedios");
  assert.equal(avisoAbstinencia({ substancias: ["remedio"], tipo_remedio: ["calmante"], frequencia: "diario", abstinencia: "nao" }), "alcool_remedios");
});

test("remédio que não é calmante não dá o aviso de álcool e remédios (T03 não cria regra nova)", () => {
  assert.equal(avisoAbstinencia({ substancias: ["remedio"], tipo_remedio: ["remedio_dor"], frequencia: "diario", abstinencia: "nao" }), null);
  assert.equal(avisoAbstinencia({ substancias: ["remedio"], tipo_remedio: ["remedio_dor"], abstinencia: "sim" }), "outras");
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
    substancias: ["remedio", "alcool", "inventada", 3, "alcool", "remedios"],
    gatilhos: ["tedio", "nao_sei", "estresse"],
    frequencia: "toda_hora",
    tempo: "longo",
    chave_estranha: "x",
    autolesao: 1,
  });
  assert.deepEqual(limpo, { substancias: ["remedio", "alcool"], gatilhos: ["tedio", "nao_sei", "estresse"], tempo: "longo" });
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
  for (const rota of ["/prumo/diagnostico", "/prumo/entrar", "/prumo/entrar/retorno", "/prumo/resultado", "/prumo/cuidados"]) assert.ok(ROTA_COM_RESPOSTAS.test(rota), rota);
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

// As três tabelas da fila (P1b, "A lógica completa"): valor, família e rótulo, linha por linha.
const Q_A = [
  ["alcool", "alcool", "Álcool"],
  ["maconha", "maconha", "Maconha ou haxixe"],
  ["cocaina_crack", "estimulante", "Cocaína ou crack"],
  ["remedio", null, "Remédio de farmácia"],
  ["outra_droga", null, "Outra droga"],
  ["nicotina", "nicotina", "Cigarro ou vape"],
  ["apostas", "apostas", "Apostas (bets, loteria, jogo do bicho)"],
];
const Q_B = [
  ["calmante", "calmante", "Calmante ou remédio para dormir (clonazepam, alprazolam, zolpidem, barbitúricos, pregabalina, gabapentina, GHB ou G)"],
  ["remedio_dor", "opioide", "Remédio forte para dor (tramadol, codeína, morfina, oxicodona)"],
  ["remedio_atencao", "estimulante", "Remédio para atenção (Ritalina, Venvanse), sem receita ou acima da dose"],
  ["outro_remedio", "outra", "Outro remédio"],
  ["nao_sei_remedio", "remedio_indefinido", "Não sei qual"],
];
const Q_C = [
  ["metanfetamina", "estimulante", "Metanfetamina (cristal, ice)"],
  ["mdma", "empatogeno", "Ecstasy, MD, MDMA ou bala"],
  ["psicodelico", "psicodelico", "LSD, cogumelo, ayahuasca ou DMT"],
  ["cetamina", "dissociativo", "Cetamina (K, keta)"],
  ["ghb", "calmante", "GHB ou G"],
  ["oxido_nitroso", "dissociativo", "Balão (gás do riso)"],
  ["poppers", "nitrito", "Poppers"],
  ["opioide_ilicito", "opioide", "Heroína ou fentanil"],
  ["inalante", "inalante", "Lança-perfume, loló, cola ou tinner"],
  ["nps", "nps", 'Algo que você não sabe o que era, ou "maconha sintética" (K2, K4)'],
  ["outra", "outra", "Outra, fora desta lista"],
  ["nao_sei", "outra", "Não sei ou prefiro não dizer"],
];

for (const [nome, chave, tabela] of [["Q-A", "substancias", Q_A], ["Q-B", "tipo_remedio", Q_B], ["Q-C", "qual_droga", Q_C]]) {
  test(`${nome}: as opções da pergunta seguem a tabela da fila, na ordem`, () => {
    const pergunta = PERGUNTAS.find((p) => p.chave === chave);
    assert.equal(pergunta.tipo, "multipla");
    assert.deepEqual(pergunta.opcoes, tabela.map(([valor, , rotulo]) => ({ valor, rotulo })));
  });
  for (const [valor, familia, rotulo] of tabela) {
    test(`${nome}: ${valor} vai para a família ${familia ?? "nenhuma (abre a pergunta seguinte)"}`, () => {
      assert.equal(familiaDe(valor), familia);
      assert.equal(ROTULO_SUBSTANCIA[valor], rotulo);
    });
  }
}

test("familiaDe: valor desconhecido não tem família, nem o que existe no objeto por herança", () => {
  assert.equal(familiaDe("inventada"), null);
  assert.equal(familiaDe("constructor"), null);
  assert.equal(familiaDe("remedios"), null);
});

test("familiasDe: cocaína, metanfetamina e Ritalina dão estimulante uma vez só", () => {
  const respostas = { substancias: ["cocaina_crack", "remedio", "outra_droga"], tipo_remedio: ["remedio_atencao"], qual_droga: ["metanfetamina"] };
  assert.deepEqual(familiasDe(respostas), ["estimulante"]);
});

test("familiasDe: junta as três perguntas, sem repetir, na ordem em que aparecem", () => {
  const respostas = { substancias: ["alcool", "remedio", "outra_droga", "nicotina"], tipo_remedio: ["calmante", "remedio_dor"], qual_droga: ["cetamina", "oxido_nitroso", "opioide_ilicito"] };
  assert.deepEqual(familiasDe(respostas), ["alcool", "nicotina", "calmante", "opioide", "dissociativo"]);
  assert.deepEqual(familiasDe({}), []);
});

test("familiasDe: remédio ou outra droga sem escolher nada na pergunta seguinte cai em outra", () => {
  assert.deepEqual(familiasDe({ substancias: ["remedio"] }), ["outra"]);
  assert.deepEqual(familiasDe({ substancias: ["outra_droga"], qual_droga: [] }), ["outra"]);
  assert.deepEqual(familiasDe({ substancias: ["alcool", "remedio", "outra_droga"] }), ["alcool", "outra"]);
});

test("reduzemRespiracao: álcool com heroína conta 2, loló com álcool 2, cetamina com calmante 2, álcool com cocaína 1", () => {
  assert.equal(reduzemRespiracao({ substancias: ["alcool", "outra_droga"], qual_droga: ["opioide_ilicito"] }), 2);
  assert.equal(reduzemRespiracao({ substancias: ["outra_droga", "alcool"], qual_droga: ["inalante"] }), 2);
  assert.equal(reduzemRespiracao({ substancias: ["remedio", "outra_droga"], tipo_remedio: ["calmante"], qual_droga: ["cetamina"] }), 2);
  assert.equal(reduzemRespiracao({ substancias: ["alcool", "cocaina_crack"] }), 1);
});

test("reduzemRespiracao: a mesma família duas vezes conta uma; remédio que não sei qual conta; o resto não", () => {
  assert.equal(reduzemRespiracao({ substancias: ["outra_droga"], qual_droga: ["cetamina", "oxido_nitroso"] }), 1);
  assert.equal(reduzemRespiracao({ substancias: ["remedio", "alcool"], tipo_remedio: ["nao_sei_remedio"] }), 2);
  assert.equal(reduzemRespiracao({ substancias: ["maconha", "nicotina", "apostas", "cocaina_crack"] }), 0);
  assert.equal(reduzemRespiracao({}), 0);
});

test("migração: remedios antigo vira remedio com calmante, na ordem em que estava", () => {
  const antigo = { substancias: ["alcool", "remedios"], frequencia: "diario" };
  assert.deepEqual(migrarRespostasAntigas(antigo), { substancias: ["alcool", "remedio"], tipo_remedio: ["calmante"], frequencia: "diario" });
  assert.deepEqual(antigo, { substancias: ["alcool", "remedios"], frequencia: "diario" }, "a entrada não é alterada");
});

test("migração: outras_drogas antigo vira outra_droga com outra; o resto não muda", () => {
  const migrado = migrarRespostasAntigas({ substancias: ["maconha", "outras_drogas", "apostas", "cocaina_crack"] });
  assert.deepEqual(migrado, { substancias: ["maconha", "outra_droga", "apostas", "cocaina_crack"], qual_droga: ["outra"] });
  const dois = migrarRespostasAntigas({ substancias: ["remedios", "outras_drogas"] });
  assert.deepEqual(dois, { substancias: ["remedio", "outra_droga"], tipo_remedio: ["calmante"], qual_droga: ["outra"] });
});

test("migração: resposta já no formato novo, sem substâncias ou que não é objeto passa igual", () => {
  const novo = { substancias: ["remedio", "outra_droga"], tipo_remedio: ["remedio_dor"], qual_droga: ["mdma"] };
  assert.equal(migrarRespostasAntigas(novo), novo);
  assert.deepEqual(migrarRespostasAntigas({ substancias: ["alcool"] }), { substancias: ["alcool"] });
  assert.deepEqual(migrarRespostasAntigas({}), {});
  assert.equal(migrarRespostasAntigas(null), null);
  assert.equal(migrarRespostasAntigas("texto"), "texto");
  assert.deepEqual(migrarRespostasAntigas({ substancias: "remedios" }), { substancias: "remedios" });
});

test("resposta antiga completa, com remedios, continua completa depois da migração e da limpeza", () => {
  const antigo = { ...COMUM, substancias: ["remedios"], abstinencia: "sim", passou_mal: "nao" };
  const limpo = sanitizarRespostas(migrarRespostasAntigas(antigo));
  assert.deepEqual(limpo.substancias, ["remedio"]);
  assert.deepEqual(limpo.tipo_remedio, ["calmante"]);
  assert.equal(diagnosticoCompleto(limpo), true);
  assert.equal(avisoAbstinencia(limpo), "alcool_remedios");
  const antigoOutras = sanitizarRespostas(migrarRespostasAntigas({ ...COMUM, substancias: ["outras_drogas"], abstinencia: "nao", passou_mal: "nao" }));
  assert.deepEqual(antigoOutras.qual_droga, ["outra"]);
  assert.equal(diagnosticoCompleto(antigoOutras), true);
});

test("resposta antiga sem as chaves novas abre sem erro, e só valores antigos soltos são descartados", () => {
  assert.deepEqual(sanitizarRespostas(migrarRespostasAntigas({ substancias: ["alcool"], tempo: "curto" })), { substancias: ["alcool"], tempo: "curto" });
  assert.deepEqual(sanitizarRespostas(migrarRespostasAntigas({})), {});
  assert.deepEqual(sanitizarRespostas(migrarRespostasAntigas(null)), {});
  // Sem a migração, o valor antigo não passa pela limpeza.
  assert.deepEqual(sanitizarRespostas({ substancias: ["remedios", "outras_drogas"] }), { substancias: [] });
});

test("limpeza: sem remedio marcado a Q-B some, sem outra_droga a Q-C some", () => {
  const limpo = sanitizarRespostas({ substancias: ["alcool"], tipo_remedio: ["calmante"], qual_droga: ["mdma"] });
  assert.equal(limpo.tipo_remedio, undefined);
  assert.equal(limpo.qual_droga, undefined);
  const so_remedio = sanitizarRespostas({ substancias: ["remedio"], tipo_remedio: ["calmante", "inventada"], qual_droga: ["mdma"] });
  assert.deepEqual(so_remedio.tipo_remedio, ["calmante"]);
  assert.equal(so_remedio.qual_droga, undefined);
  const so_droga = sanitizarRespostas({ substancias: ["outra_droga"], tipo_remedio: ["calmante"], qual_droga: ["mdma", "calmante"] });
  assert.equal(so_droga.tipo_remedio, undefined);
  assert.deepEqual(so_droga.qual_droga, ["mdma"]);
  assert.deepEqual(sanitizarRespostas({ tipo_remedio: ["calmante"], qual_droga: ["mdma"] }), {});
});

test("Q-B e Q-C só aparecem com a opção que as abre, e o diagnóstico só fecha com elas respondidas", () => {
  const chaves = (respostas) => perguntasVisiveis(respostas).map((p) => p.chave);
  assert.ok(!chaves({ ...COMUM, substancias: ["alcool"] }).some((c) => c === "tipo_remedio" || c === "qual_droga"));
  assert.ok(chaves({ ...COMUM, substancias: ["remedio"] }).includes("tipo_remedio"));
  assert.ok(chaves({ ...COMUM, substancias: ["outra_droga"] }).includes("qual_droga"));
  const base = { ...COMUM, substancias: ["remedio", "outra_droga"], abstinencia: "nao", passou_mal: "nao" };
  assert.equal(diagnosticoCompleto(base), false);
  assert.equal(diagnosticoCompleto({ ...base, tipo_remedio: ["calmante"] }), false);
  assert.equal(diagnosticoCompleto({ ...base, tipo_remedio: ["calmante"], qual_droga: ["mdma"] }), true);
});

// T04: perguntas Q-A, Q-B, Q-C e "já passou mal" (fila docs/prumo/P1b-fila.md).
const pergunta = (chave) => PERGUNTAS.find((p) => p.chave === chave);
const chavesVisiveis = (respostas) => perguntasVisiveis(respostas).map((p) => p.chave);

test("T04: títulos e apoios das três perguntas de substância, como na fila", () => {
  assert.equal(pergunta("substancias").titulo, "O que você usa?");
  assert.equal(pergunta("substancias").apoio, "Marque tudo, começando pelo que mais te preocupa. Se você já parou, marque o que usava.");
  assert.equal(pergunta("tipo_remedio").titulo, "Qual tipo de remédio?");
  assert.equal(pergunta("tipo_remedio").apoio, 'Pode marcar mais de um. Se não souber o nome, marque "Não sei qual".');
  assert.equal(pergunta("qual_droga").titulo, "Qual outra droga?");
  assert.equal(pergunta("qual_droga").apoio, "Pode marcar mais de uma.");
});

test("T04: a pergunta de reanimação tem o texto, as opções e a marca de segurança da fila", () => {
  const p = pergunta("precisou_reanimar");
  assert.equal(p.titulo, "Nessa vez, alguém precisou te acordar ou te reanimar?");
  assert.equal(p.tipo, "unica");
  assert.equal(p.seguranca, true);
  assert.deepEqual(p.opcoes, [{ valor: "sim", rotulo: "Sim" }, { valor: "nao", rotulo: "Não" }]);
  // Vem logo depois de "passou mal", antes da autolesão.
  const chaves = PERGUNTAS.map((x) => x.chave);
  assert.equal(chaves.indexOf("precisou_reanimar"), chaves.indexOf("passou_mal") + 1);
});

test("T04: a reanimação só aparece para quem passou mal uma vez ou mais; com não, não aparece", () => {
  const base = { ...COMUM, substancias: ["alcool"], abstinencia: "nao" };
  assert.ok(!chavesVisiveis({ ...base }).includes("precisou_reanimar"));
  assert.ok(!chavesVisiveis({ ...base, passou_mal: "nao" }).includes("precisou_reanimar"));
  assert.ok(chavesVisiveis({ ...base, passou_mal: "uma_vez" }).includes("precisou_reanimar"));
  assert.ok(chavesVisiveis({ ...base, passou_mal: "mais_vezes" }).includes("precisou_reanimar"));
  assert.equal(diagnosticoCompleto({ ...base, passou_mal: "nao" }), true);
  assert.equal(diagnosticoCompleto({ ...base, passou_mal: "uma_vez" }), false);
  assert.equal(diagnosticoCompleto({ ...base, passou_mal: "uma_vez", precisou_reanimar: "nao" }), true);
});

test("T04: a sanitização apaga a reanimação quando a condição não vale", () => {
  assert.equal(sanitizarRespostas({ substancias: ["alcool"], passou_mal: "nao", precisou_reanimar: "sim" }).precisou_reanimar, undefined);
  assert.equal(sanitizarRespostas({ substancias: ["alcool"], precisou_reanimar: "sim" }).precisou_reanimar, undefined);
  assert.equal(sanitizarRespostas({ substancias: ["apostas"], passou_mal: "uma_vez", precisou_reanimar: "sim" }).precisou_reanimar, undefined);
  assert.equal(sanitizarRespostas({ substancias: ["nicotina"], passou_mal: "uma_vez", precisou_reanimar: "sim" }).precisou_reanimar, undefined);
  assert.equal(sanitizarRespostas({ substancias: ["alcool"], passou_mal: "uma_vez", precisou_reanimar: "sim" }).precisou_reanimar, "sim");
  assert.equal(sanitizarRespostas({ substancias: ["alcool"], passou_mal: "mais_vezes", precisou_reanimar: "talvez" }).precisou_reanimar, undefined);
});

test("T04: a reanimação entra na estatística como as outras; só a autolesão fica de fora", () => {
  const respostas = { ...COMUM, substancias: ["alcool"], abstinencia: "nao", passou_mal: "uma_vez", precisou_reanimar: "sim" };
  const linha = linhaEstatistica(respostas, new Date("2026-12-15T12:00:00Z"));
  assert.equal(linha.respostas.precisou_reanimar, "sim");
  assert.equal(linha.respostas.passou_mal, "uma_vez");
  assert.equal(linha.respostas.autolesao, undefined);
  // Passou mal sem responder a reanimação: diagnóstico incompleto, não vira linha.
  const { precisou_reanimar, ...semReanimar } = respostas;
  assert.equal(linhaEstatistica(semReanimar, new Date()), null);
});

test("T04: nicotina é tratada como apostas, sem abstinência nem passou mal", () => {
  for (const substancias of [["nicotina"], ["apostas"], ["nicotina", "apostas"]]) {
    assert.equal(usaSubstancia({ substancias }), false, substancias.join());
    const respostas = { ...COMUM, substancias };
    const chaves = chavesVisiveis(respostas);
    assert.ok(!chaves.includes("abstinencia") && !chaves.includes("passou_mal"), substancias.join());
    assert.equal(chaves.length, 11);
    assert.equal(diagnosticoCompleto(respostas), true);
    const bruto = { substancias, frequencia: "diario", abstinencia: "sim", passou_mal: "mais_vezes", precisou_reanimar: "sim" };
    assert.equal(avisoAbstinencia(bruto), null);
    assert.equal(avisoPassouMal(bruto), false);
    const limpo = sanitizarRespostas(bruto);
    assert.equal(limpo.abstinencia, undefined);
    assert.equal(limpo.passou_mal, undefined);
    assert.equal(limpo.precisou_reanimar, undefined);
  }
});

test("T04: nicotina junto de outra substância continua vendo abstinência e passou mal", () => {
  for (const substancias of [["nicotina", "alcool"], ["nicotina", "maconha"], ["apostas", "nicotina", "cocaina_crack"]]) {
    assert.equal(usaSubstancia({ substancias }), true, substancias.join());
    const chaves = chavesVisiveis({ ...COMUM, substancias });
    assert.ok(chaves.includes("abstinencia") && chaves.includes("passou_mal"), substancias.join());
    assert.equal(avisoPassouMal({ substancias, passou_mal: "uma_vez" }), true);
  }
  assert.equal(avisoAbstinencia({ substancias: ["nicotina", "alcool"], frequencia: "diario" }), "alcool_remedios");
  assert.equal(avisoAbstinencia({ substancias: ["nicotina", "maconha"], abstinencia: "sim" }), "outras");
});

test("T04: desmarcar Remédio de farmácia ou Outra droga limpa a resposta da pergunta que eles abriam", () => {
  const marcado = { substancias: ["alcool", "remedio", "outra_droga"], tipo_remedio: ["calmante"], qual_droga: ["mdma"] };
  const semRemedio = limparDependentes({ ...marcado, substancias: ["alcool", "outra_droga"] });
  assert.equal(semRemedio.tipo_remedio, undefined);
  assert.deepEqual(semRemedio.qual_droga, ["mdma"]);
  const semDroga = limparDependentes({ ...marcado, substancias: ["alcool", "remedio"] });
  assert.deepEqual(semDroga.tipo_remedio, ["calmante"]);
  assert.equal(semDroga.qual_droga, undefined);
  const nenhum = limparDependentes({ ...marcado, substancias: [] });
  assert.equal(nenhum.tipo_remedio, undefined);
  assert.equal(nenhum.qual_droga, undefined);
  // Marcar de novo não traz a resposta velha de volta.
  const denovo = limparDependentes({ ...semRemedio, substancias: ["alcool", "remedio", "outra_droga"] });
  assert.equal(denovo.tipo_remedio, undefined);
  // Não altera a entrada.
  assert.deepEqual(marcado.tipo_remedio, ["calmante"]);
});

test("T04: sem Remédio de farmácia a Q-B não aparece e o mesmo vale para a Q-C", () => {
  const chaves = chavesVisiveis({ ...COMUM, substancias: ["alcool", "maconha"], tipo_remedio: ["calmante"], qual_droga: ["mdma"] });
  assert.ok(!chaves.includes("tipo_remedio") && !chaves.includes("qual_droga"));
  assert.deepEqual(sanitizarRespostas({ substancias: ["alcool"], tipo_remedio: ["calmante"], qual_droga: ["mdma"] }), { substancias: ["alcool"] });
});

test("T04: o diagnóstico fecha com qualquer combinação, inclusive só Apostas e só Não sei", () => {
  const valores = pergunta("substancias").opcoes.map((o) => o.valor);
  const tiposRemedio = pergunta("tipo_remedio").opcoes.map((o) => o.valor);
  const qualDroga = pergunta("qual_droga").opcoes.map((o) => o.valor);
  // Preenche as perguntas que aparecem com a primeira opção, e confere que ao fim tudo está respondido.
  const preencher = (inicial) => {
    let respostas = limparDependentes({ ...COMUM, ...inicial });
    for (let volta = 0; volta < 20 && !diagnosticoCompleto(respostas); volta++) {
      const faltando = perguntasVisiveis(respostas).find((p) => !(Array.isArray(respostas[p.chave]) ? respostas[p.chave].length : respostas[p.chave]));
      if (!faltando) break;
      const primeira = faltando.opcoes[0].valor;
      respostas = limparDependentes({ ...respostas, [faltando.chave]: faltando.tipo === "multipla" ? [primeira] : primeira });
    }
    return respostas;
  };
  const combinacoes = [];
  for (let mascara = 1; mascara < 1 << valores.length; mascara++) combinacoes.push(valores.filter((_, i) => mascara & (1 << i)));
  for (const substancias of combinacoes) assert.equal(diagnosticoCompleto(preencher({ substancias })), true, substancias.join());
  assert.equal(diagnosticoCompleto(preencher({ substancias: ["apostas"] })), true);
  assert.equal(diagnosticoCompleto(preencher({ substancias: ["outra_droga"], qual_droga: ["nao_sei"] })), true);
  assert.equal(diagnosticoCompleto(preencher({ substancias: ["remedio"], tipo_remedio: ["nao_sei_remedio"] })), true);
  // Toda opção da Q-B e da Q-C, sozinha.
  for (const tipo of tiposRemedio) assert.equal(diagnosticoCompleto(preencher({ substancias: ["remedio"], tipo_remedio: [tipo] })), true, tipo);
  for (const droga of qualDroga) assert.equal(diagnosticoCompleto(preencher({ substancias: ["outra_droga"], qual_droga: [droga] })), true, droga);
});

test("T05, meta: quer parar ou dar um tempo vale pelo objetivo, nos valores de parar e de dar um tempo; o estagio não entra", () => {
  for (const objetivo of pergunta("objetivo").opcoes.map((o) => o.valor)) {
    for (const estagio of pergunta("estagio").opcoes.map((o) => o.valor)) {
      assert.equal(querParar({ objetivo, estagio }), objetivo === "parar" || objetivo === "dar_um_tempo", `${objetivo} ${estagio}`);
    }
  }
  // Quem escolhe diminuir não recebe os blocos de parar, mesmo dizendo no estágio que quer parar.
  assert.equal(querParar({ objetivo: "usar_menos", estagio: "QUER_PARAR" }), false);
  assert.equal(querParar({ estagio: "QUER_PARAR" }), false);
  assert.equal(querParar({}), false);
});

test("perguntas de segurança da semana 1: só o que usa e o que liga os avisos", async () => {
  const { perguntasDeSeguranca, segurancaRespondida } = await import("../lib/prumo/diagnostico.ts");
  assert.deepEqual(perguntasDeSeguranca({}).map((p) => p.chave), ["substancias", "frequencia", "autolesao"]);
  const alcool = { substancias: ["alcool"], frequencia: "diario", abstinencia: "nao", passou_mal: "nao", autolesao: "nao" };
  assert.deepEqual(perguntasDeSeguranca(alcool).map((p) => p.chave), ["substancias", "frequencia", "abstinencia", "passou_mal", "autolesao"]);
  assert.equal(segurancaRespondida(alcool), true);
  assert.equal(segurancaRespondida({ substancias: ["alcool"], frequencia: "diario", autolesao: "nao" }), false);
});
