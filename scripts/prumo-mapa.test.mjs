// Testes do mapa do uso e do plano para um gatilho do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T08): o mapa com 0,
// 2 e 10 registros, a "última vez", o plano do gatilho no formato que o plano da vontade lê, os exemplos dos blocos
// do resultado e os textos sem porcentagem, sequência nem travessão. Roda com `npm test`.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";

const RAIZ = new URL("../", import.meta.url);

registerHooks({
  resolve(especificador, contexto, proximo) {
    let alvo = especificador.startsWith("@/") ? new URL(especificador.slice(2), RAIZ).href : especificador;
    if (/^(\.{1,2}\/|file:)/.test(alvo) && !/\.[a-z]+$/.test(alvo)) alvo = `${alvo}.ts`;
    return proximo(alvo, contexto);
  },
});

const { lerBlocos, PALAVRAS_PROIBIDAS } = await import("../lib/familia/resultado.ts");
const { PERGUNTAS, rotuloDaOpcao } = await import("../lib/prumo/diagnostico.ts");
const { ANTES } = await import("../lib/prumo/diario.ts");
const { tituloDoGatilho } = await import("../lib/prumo/plano-vontade.ts");
const {
  alternarUltimaVez,
  gatilhosDoPlano,
  inicioDoMapa,
  juntar,
  montarMapa,
  PESOU,
  resumoDeVontades,
  sanitizarPlanoGatilho,
  sanitizarUltimaVez,
  TEXTOS_MAPA_PRUMO,
  ULTIMA_VEZ_VAZIA,
  JEITOS,
  SUGESTOES_PLANO,
  sugestoesDoPlano,
} = await import("../lib/prumo/mapa.ts");

const AGORA = new Date("2026-12-16T15:00:00Z");
const diagnostico = { gatilhos: ["nao_sei", "estresse", "pessoas", "tedio"], ganho: "relaxar", custos: ["saude", "dinheiro"] };

const registro = (dia, uso, extra = {}) => ({ dia, uso, quantidade: null, vontade: null, contexto: null, ...extra });
const contexto = (antes, resolveu) => ({ com_quem: [], onde: [], antes, resolveu });

test("montarMapa sem registro: usa o diagnóstico e avisa que há pouco registro", () => {
  assert.deepEqual(montarMapa(diagnostico, [], AGORA), {
    diasComUso: 0,
    diasSemUso: 0,
    antecedentes: ["estresse", "pessoas"],
    resolve: "relaxar",
    custos: ["saude", "dinheiro"],
    diasVontadeForte: 0,
    poucoRegistro: true,
  });
});

test("montarMapa com 2 registros: conta os dias, mas o contexto ainda é o do diagnóstico", () => {
  const registros = [
    registro("2026-12-16", "sim", { vontade: 3, contexto: contexto(["tristeza"], ["dormir"]) }),
    registro("2026-12-15", "nao"),
  ];
  const mapa = montarMapa(diagnostico, registros, AGORA);
  assert.equal(mapa.poucoRegistro, true);
  assert.equal(mapa.diasComUso, 1);
  assert.equal(mapa.diasSemUso, 1);
  assert.equal(mapa.diasVontadeForte, 1);
  assert.deepEqual(mapa.antecedentes, ["estresse", "pessoas"]);
  assert.equal(mapa.resolve, "relaxar");
});

test("montarMapa com 10 registros: os 2 antecedentes mais comuns do diário, só dos últimos 14 dias", () => {
  const dia = (n) => `2026-12-${String(n).padStart(2, "0")}`;
  const registros = [
    registro(dia(16), "sim", { vontade: 2, contexto: contexto(["tedio", "cansaco"], ["dormir"]) }),
    registro(dia(15), "passou_mal", { vontade: 3, contexto: contexto(["cansaco"], ["dormir"]) }),
    registro(dia(14), "sim", { vontade: 1, contexto: contexto(["tedio"], ["energia"]) }),
    registro(dia(13), "sim", { vontade: 0, contexto: contexto(["cansaco", "nao_sei"], ["nao_sei"]) }),
    registro(dia(12), "nao"),
    registro(dia(11), "nao"),
    registro(dia(10), "nao"),
    registro(dia(9), "sim", { contexto: contexto(["tristeza"], []) }),
    registro(dia(8), "nao"),
    registro(dia(3), "nao"),
    // Fora da janela e no futuro: não contam.
    registro(dia(2), "sim", { vontade: 3, contexto: contexto(["dinheiro"], ["esquecer"]) }),
    registro(dia(17), "sim"),
  ];
  assert.equal(inicioDoMapa(AGORA), dia(3));
  assert.deepEqual(montarMapa(diagnostico, registros, AGORA), {
    diasComUso: 5,
    diasSemUso: 5,
    antecedentes: ["cansaco", "tedio"],
    resolve: "dormir",
    custos: ["saude", "dinheiro"],
    diasVontadeForte: 2,
    poucoRegistro: false,
  });
});

test("montarMapa: a última vez é contexto, não dia, e vale antes do diagnóstico", () => {
  const ultima = sanitizarUltimaVez({ antes: ["tristeza"], resolveu: ["social"], pesou: ["trabalho"] });
  const mapa = montarMapa(diagnostico, [], AGORA, ultima);
  assert.deepEqual(mapa.antecedentes, ["tristeza"]);
  assert.equal(mapa.resolve, "social");
  assert.deepEqual(mapa.custos, ["trabalho", "saude", "dinheiro"]);
  assert.equal(mapa.diasComUso + mapa.diasSemUso, 0);
});

test("montarMapa sem diagnóstico e sem nada: vazio, e o plano oferece todos os gatilhos", () => {
  const mapa = montarMapa(null, [], AGORA);
  assert.deepEqual(mapa.antecedentes, []);
  assert.equal(mapa.resolve, null);
  assert.deepEqual(mapa.custos, []);
  assert.deepEqual(gatilhosDoPlano(mapa), ANTES.filter((gatilho) => gatilho !== "nao_sei"));
  assert.deepEqual(montarMapa({ custos: ["nada_ainda"], ganho: "nao_sei", gatilhos: ["nao_sei"] }, [], AGORA), mapa);
});

test("última vez: os chips de pesou são os de custos mais Nada pesou, que fica sem companhia", () => {
  const custos = PERGUNTAS.find((pergunta) => pergunta.chave === "custos").opcoes.map((opcao) => opcao.valor);
  assert.deepEqual(PESOU, [...custos, "nada_pesou"]);
  let ultima = alternarUltimaVez(ULTIMA_VEZ_VAZIA, "pesou", "saude");
  ultima = alternarUltimaVez(ultima, "pesou", "nada_pesou");
  assert.deepEqual(ultima.pesou, ["nada_pesou"]);
  ultima = alternarUltimaVez(ultima, "pesou", "dinheiro");
  assert.deepEqual(ultima.pesou, ["dinheiro"]);
  assert.equal(sanitizarUltimaVez({ onde: ["lua"], texto: "x" }), null);
  assert.deepEqual(sanitizarUltimaVez({ onde: ["casa", "lua"] }), { onde: ["casa"], com_quem: [], antes: [], resolveu: [], pesou: [] });
});

test("plano do gatilho: só completo, e o título no plano da vontade é Se for + rótulo em minúscula", () => {
  const completo = { gatilho: "dinheiro", jeito: "ambiente", plano: "  Deixar o cartão   em casa ", dificuldade: 8 };
  assert.deepEqual(sanitizarPlanoGatilho(completo), { ...completo, plano: "Deixar o cartão em casa" });
  assert.equal(tituloDoGatilho(rotuloDaOpcao("gatilhos", completo.gatilho)), "Se for quando tenho dinheiro na mão");
  for (const falha of [{ gatilho: "nao_sei" }, { jeito: "outro" }, { plano: " " }, { dificuldade: 0 }, { dificuldade: 11 }, { dificuldade: 2.5 }]) {
    assert.equal(sanitizarPlanoGatilho({ ...completo, ...falha }), null);
  }
  assert.equal(sanitizarPlanoGatilho(null), null);
});

test("há um exemplo NA_HORA_* do resultado para cada gatilho", async () => {
  const blocos = lerBlocos(await readFile(new URL("content/prumo/resultado-blocos.md", RAIZ), "utf8"));
  for (const gatilho of ANTES) assert.ok(blocos.get(`NA_HORA_${gatilho.toUpperCase()}`)?.length, gatilho);
});

test("textos: sem porcentagem, sequência, travessão nem palavra proibida", () => {
  const textos = JSON.stringify([
    TEXTOS_MAPA_PRUMO,
    TEXTOS_MAPA_PRUMO.antes(["a", "b"]),
    TEXTOS_MAPA_PRUMO.resolve("a"),
    TEXTOS_MAPA_PRUMO.cobra(["a", "b", "c"]),
    TEXTOS_MAPA_PRUMO.dias(1, 3),
  ]).toLocaleLowerCase("pt-BR");
  assert.doesNotMatch(textos, /%|por cento|seguid|sequência|streak|—/);
  for (const palavra of PALAVRAS_PROIBIDAS) assert.ok(!textos.includes(String(palavra).toLocaleLowerCase("pt-BR")), String(palavra));
  assert.match(TEXTOS_MAPA_PRUMO.dias(1, 3), /1 dia com uso e 3 sem/);
  assert.equal(juntar(["a", "b", "c"]), "a, b e c");
});

test("sugestões do plano: 3 a 4 por gatilho e jeito, curtas, sem travessão nem promessa", () => {
  for (const gatilho of ANTES.filter((valor) => valor !== "nao_sei")) {
    for (const { valor } of JEITOS) {
      const lista = sugestoesDoPlano(gatilho, valor);
      assert.ok(lista.length >= 3 && lista.length <= 4, `${gatilho}/${valor}`);
      assert.equal(new Set(lista).size, lista.length);
      for (const texto of lista) {
        assert.ok(texto.length <= 120 && texto.length <= 280, texto);
        assert.doesNotMatch(texto, /—|garant|cura|sempre funciona/i);
      }
    }
  }
  assert.deepEqual(sugestoesDoPlano("nao_sei", "evitar"), []);
  assert.deepEqual(sugestoesDoPlano("estresse", null), []);
  assert.equal(Object.keys(SUGESTOES_PLANO).length, 6);
  for (const jeito of JEITOS) assert.ok(jeito.descricao && !jeito.descricao.includes("—"));
});

test("resumoDeVontades: conta o que passou, ignora o resto e não mostra zero", () => {
  assert.equal(resumoDeVontades([]), null);
  assert.equal(resumoDeVontades([{ desfecho: "ainda_nao" }, { desfecho: "usei" }]), null);
  assert.deepEqual(resumoDeVontades([{ desfecho: "passou" }, { desfecho: "usei" }, { desfecho: "ainda_nao" }, { desfecho: "outro" }]), { passou: 1, total: 3 });
  assert.deepEqual(resumoDeVontades([{ desfecho: "passou" }, { desfecho: "passou" }]), { passou: 2, total: 2 });
  assert.equal(TEXTOS_MAPA_PRUMO.vontades({ passou: 1, total: 1 }), "Na vez em que você abriu o plano para a vontade, ela passou.");
  assert.equal(TEXTOS_MAPA_PRUMO.vontades({ passou: 2, total: 2 }), "Nas 2 vezes em que você abriu o plano para a vontade, ela passou.");
  assert.equal(TEXTOS_MAPA_PRUMO.vontades({ passou: 2, total: 5 }), "Das 5 vezes em que você abriu o plano para a vontade, ela passou em 2.");
});
