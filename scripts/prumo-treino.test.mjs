// Testes do treino de recusa e das frases do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T12): termos de risco
// novos, montagem dos prompts com os arquivos reais, cenários ligados aos itens do módulo 5, frases prontas e
// textos da tela sem travessão nem palavra proibida. Nenhuma chamada ao Gemini. Roda com `npm test`.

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

const { PALAVRAS_PROIBIDAS } = await import("../lib/familia/resultado.ts");
const { lerBlocosMarkdown, separarFrontmatter } = await import("../lib/familia/markdown.ts");
const { temTermoDeRisco } = await import("../lib/prumo/risco.ts");
const treino = await import("../lib/prumo/treino.ts");
const frases = await import("../lib/prumo/frases.ts");

const ler = (caminho) => readFile(new URL(caminho, RAIZ), "utf8");
const semCabecalho = (markdown) => markdown.replace(/^[\s\S]*?\n---\r?\n/, "").trim();

async function cenario(id) {
  const { dados } = separarFrontmatter(await ler(`content/prumo/cenarios/${id}.md`));
  return { id, contexto: dados.contexto, notaDoPersonagem: dados.nota_do_personagem ?? "", focoDoFeedback: dados.foco_do_feedback ?? "" };
}

test("temTermoDeRisco do Prumo: termos novos da P3-T12 batem, frase comum não", () => {
  assert.equal(temTermoDeRisco("Acho que vou usar agora, sério"), true);
  assert.equal(temTermoDeRisco("Tomei tudo que tinha"), true);
  assert.equal(temTermoDeRisco("Ontem eu misturei com bebida"), true);
  assert.equal(temTermoDeRisco("Não, valeu. Bora comer alguma coisa?"), false);
});

test("prompts: com álcool e apostas, {{familias}} vale álcool na oferta e apostas no convite, sem {{ sobrando", async () => {
  const personagem = semCabecalho(await ler("content/prumo/prompts/personagem.md"));
  const feedback = semCabecalho(await ler("content/prumo/prompts/feedback.md"));
  const dados = { familias: ["alcool", "apostas"], meta: "diminuir" };

  const amigo = treino.promptDoPersonagemPrumo(personagem, await cenario("oferta-de-amigo"), dados);
  assert.match(amigo, /relação com álcool\./);
  assert.doesNotMatch(amigo, /relação com [^.\n]*apostas/);
  assert.match(amigo, /Ajuste para esta cena:/);

  const apostas = treino.promptDoPersonagemPrumo(personagem, await cenario("convite-para-apostar"), dados);
  assert.match(apostas, /relação com apostas\./);

  for (const { id } of treino.CENARIOS_TREINO_PRUMO) {
    const doCenario = await cenario(id);
    for (const texto of [treino.promptDoPersonagemPrumo(personagem, doCenario, dados), treino.promptDoFeedbackPrumo(feedback, doCenario, dados)]) {
      assert.doesNotMatch(texto, /\{\{/, `sobrou variável em ${id}`);
    }
  }
});

test("prompts: vazios e meta", () => {
  assert.equal(treino.familiasDoPrompt([], "oferta-de-amigo"), "álcool ou outras drogas");
  assert.equal(treino.familiasDoPrompt(["apostas"], "oferta-na-festa"), "álcool ou outras drogas");
  assert.equal(treino.familiasDoPrompt(["alcool"], "convite-para-apostar"), "álcool ou outras drogas");
  assert.equal(treino.familiasDoPrompt(["alcool", "maconha"], "alguem-insiste"), "álcool, maconha");
  assert.equal(treino.metaDoPrompt(null), "mudar a relação com o uso");
  assert.equal(treino.metaDoPrompt("menos_risco"), "usar com menos risco");
  assert.equal(treino.metaDoPrompt("entender"), "entender melhor o próprio uso antes de decidir");
});

test("transcrição do retorno: Você e Personagem", () => {
  const texto = treino.transcricaoPrumo([
    { autor: "familiar", texto: "Não, valeu." },
    { autor: "pessoa", texto: "Certeza?" },
  ]);
  assert.equal(texto, "Você: Não, valeu.\nPersonagem: Certeza?");
});

test("cenários: os 5 da fila, cada um com o item do módulo 5 que tem o treino", async () => {
  assert.deepEqual(
    treino.CENARIOS_TREINO_PRUMO.map(({ id }) => id).sort(),
    ["alguem-insiste", "convite-para-apostar", "oferta-de-amigo", "oferta-na-festa", "pedir-apoio"],
  );
  const { corpo } = separarFrontmatter(await ler("content/prumo/modulos/modulo-05.md"));
  const comTreino = lerBlocosMarkdown(corpo).filter((bloco) => bloco.tipo === "exercicio" && bloco.acoes.includes("simulador"));
  assert.equal(comTreino.length, 5);
  for (const bloco of comTreino) {
    const doTreino = treino.cenarioDoTreino(bloco.cenario);
    assert.ok(doTreino, `cenário ${bloco.cenario} fora da lista`);
    assert.equal(doTreino.item, bloco.id);
  }
  assert.equal(treino.cenarioDoTreino("pedir-apoio").conclui, false);
  assert.equal(treino.cenarioDoTreino("vender"), null);
});

test("frases: as 6 prontas, ids dentro do check F1 a F10, e a da própria pessoa até 280", () => {
  assert.equal(frases.FRASES_PRONTAS_PRUMO.length, 6);
  for (const frase of frases.FRASES_PRONTAS_PRUMO) assert.match(frase.id, /^F([1-9]|10)$/);
  assert.deepEqual(frases.sanitizarFrasePrumo({ id: "F2" }), {
    frase_antes_id: "F2",
    frase_antes_texto: "Tô dando um tempo. Vou de água.",
    frase_nova: "Tô dando um tempo. Vou de água.",
  });
  assert.equal(frases.sanitizarFrasePrumo({ id: "F7" }), null);
  assert.deepEqual(frases.sanitizarFrasePrumo({ texto: "  Hoje   não. " }), { frase_antes_id: null, frase_antes_texto: "Hoje não.", frase_nova: "Hoje não." });
  assert.equal(frases.sanitizarFrasePrumo({ texto: "   " }), null);
  assert.equal(frases.sanitizarFrasePrumo({ texto: "a".repeat(281) }), null);
  assert.equal(frases.sanitizarFrasePrumo(null), null);
});

test("textos da tela sem travessão nem palavra proibida", () => {
  const textos = [
    ...Object.values(treino.TEXTOS_TREINO_PRUMO).map((valor) => (typeof valor === "function" ? valor(5, 8) : valor)),
    ...Object.values(frases.TEXTOS_FRASES_PRUMO),
    ...frases.FRASES_PRONTAS_PRUMO.map((frase) => frase.texto),
  ];
  for (const texto of textos) {
    assert.doesNotMatch(texto, /—/, texto);
    for (const palavra of PALAVRAS_PROIBIDAS) assert.ok(!texto.toLowerCase().includes(palavra), `${palavra} em: ${texto}`);
  }
});
