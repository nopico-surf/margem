// Passos da leitura do módulo do Prumo (lib/prumo/passos-modulo.ts): em toda combinação de família, meta e alerta
// de abstinência, dos módulos 1 a 8, nenhum passo fica sem nada para ler ou fazer, a contagem "Passo X de N" bate
// com os passos de verdade e o endereço ?passo= cai no passo certo. Roda com `npm test`.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";

const RAIZ = new URL("../", import.meta.url);

registerHooks({
  resolve(especificador, contexto, proximo) {
    let alvo = especificador.startsWith("@/") ? new URL(especificador.slice(2), RAIZ).href : especificador;
    if (/^(\.{1,2}\/|file:)/.test(alvo) && !/\.[a-z]+$/.test(alvo)) alvo = `${alvo}.ts`;
    return proximo(alvo, contexto);
  },
});

const { separarFrontmatter, lerBlocosMarkdown, condicoesBatem } = await import("../lib/familia/markdown.ts");
const { FAMILIAS_PRUMO } = await import("../lib/prumo/familias.ts");
const { montarPassos, posicaoDoPassoPedido, temConteudo } = await import("../lib/prumo/passos-modulo.ts");
const { destinoDoPasso, destinoDoVoltar } = await import("../lib/prumo/painel.ts");

const METAS = ["parar", "diminuir", "menos_risco", "entender"];

const MODULOS = Array.from({ length: 8 }, (_, indice) => {
  const numero = indice + 1;
  const { dados, corpo } = separarFrontmatter(readFileSync(new URL(`content/prumo/modulos/modulo-0${numero}.md`, RAIZ), "utf8"));
  return { numero, titulo: String(dados.titulo), regua: dados.regua ? String(dados.regua) : null, blocos: lerBlocosMarkdown(corpo) };
});

function contextos() {
  return FAMILIAS_PRUMO.flatMap((familia) =>
    METAS.flatMap((meta) =>
      [[], ["abstinencia"]].map((alertas) => ({ principal: "", problemas: [], seguranca: false, cautela: false, reacao: "", familias: [familia], meta, alertas })),
    ),
  );
}

// O que a tela desenha de um passo: texto, listas, botões, escolha, resumo, e os itens do exercício (só os do nível
// de cima, que ficam no lugar do primeiro ":::exercicio").
function visivel(blocos, contexto, nivelDeCima = true) {
  return blocos.some((bloco) => {
    if (bloco.tipo === "titulo") return false;
    if (bloco.tipo === "condicional") return condicoesBatem(bloco.condicoes, contexto) && visivel(bloco.blocos, contexto, false);
    if (bloco.tipo === "exercicio") return nivelDeCima && condicoesBatem(bloco.condicoes, contexto);
    return true;
  });
}

test("nenhum passo fica sem conteúdo, em toda combinação de família, meta e alerta", () => {
  for (const modulo of MODULOS) {
    for (const contexto of contextos()) {
      const { passos } = montarPassos(modulo, contexto, modulo.titulo);
      const onde = `módulo ${modulo.numero}, ${contexto.familias[0]}, ${contexto.meta}, ${contexto.alertas.join(",") || "sem alerta"}`;
      assert.ok(passos.length > 0, `${onde}: sem nenhum passo`);
      for (const passo of passos) {
        assert.ok(passo.titulo, `${onde}: passo sem título`);
        assert.ok(temConteudo(passo.blocos, contexto), `${onde}: passo "${passo.titulo}" (${passo.id}) sem conteúdo`);
        assert.ok(visivel(passo.blocos, contexto), `${onde}: passo "${passo.titulo}" (${passo.id}) sem nada visível`);
      }
      assert.equal(new Set(passos.map((passo) => passo.id)).size, passos.length, `${onde}: id de passo repetido`);
    }
  }
});

test("o botão e os profissionais tirados do meio não deixam passo vazio nem se perdem", () => {
  for (const modulo of MODULOS) {
    for (const contexto of contextos()) {
      const { passos, links } = montarPassos(modulo, contexto, modulo.titulo);
      for (const passo of passos) {
        const sobrou = JSON.stringify(passo.blocos);
        assert.ok(!/"tipo":"profissionais"/.test(sobrou), `módulo ${modulo.numero}: carrossel ficou no meio da leitura`);
        assert.ok(!/"href":"\/prumo\/programa\//.test(sobrou), `módulo ${modulo.numero}: botão das ferramentas ficou no meio da leitura`);
      }
      assert.equal(new Set(links.map((link) => link.href)).size, links.length, `módulo ${modulo.numero}: botão repetido no fim`);
    }
  }
});

test("a contagem Passo X de N é a dos passos de verdade", () => {
  const modulo = MODULOS[0];
  const contexto = contextos()[0];
  const { passos } = montarPassos(modulo, contexto, modulo.titulo);
  assert.equal(posicaoDoPassoPedido("1", passos), 0);
  assert.equal(posicaoDoPassoPedido(String(passos.length), passos), passos.length - 1);
  assert.equal(posicaoDoPassoPedido(String(passos.length + 20), passos), passos.length - 1);
  assert.equal(posicaoDoPassoPedido("0", passos), null);
  assert.equal(posicaoDoPassoPedido("abc", passos), null);
  assert.equal(posicaoDoPassoPedido(null, passos), null);
});

test("?passo=exercicio cai no passo do exercício, ou no último se o módulo não tem", () => {
  for (const modulo of MODULOS) {
    const contexto = contextos()[0];
    const { passos } = montarPassos(modulo, contexto, modulo.titulo);
    const posicao = posicaoDoPassoPedido("exercicio", passos);
    const temExercicio = passos.some((passo) => passo.exercicio);
    assert.equal(posicao, temExercicio ? passos.findIndex((passo) => passo.exercicio) : passos.length - 1, `módulo ${modulo.numero}`);
  }
});

test("os módulos 1 a 4 não repetem a lista fixa 'O que você pode fazer nesta semana'", () => {
  for (const modulo of MODULOS) {
    const { passos } = montarPassos(modulo, contextos()[0], modulo.titulo);
    assert.ok(!passos.some((passo) => passo.titulo === "O que você pode fazer nesta semana"), `módulo ${modulo.numero}`);
  }
});

test("passo da semana vai direto ao destino, sem tela no meio", () => {
  assert.equal(destinoDoPasso(3, 1), "/prumo/programa/modulo/3");
  assert.equal(destinoDoPasso(3, 2), "/prumo/programa/modulo/3?passo=exercicio");
  assert.equal(destinoDoPasso(3, 3), "/prumo/programa/diario?semana=3");
  assert.equal(destinoDoPasso(3, 4), "/prumo/programa/checkin?semana=3");
});

test("a seta do header volta sempre uma etapa, pela rota", () => {
  const busca = (texto) => new URLSearchParams(texto);
  assert.equal(destinoDoVoltar("/prumo/programa/modulo/2", busca("passo=5")), "/prumo/programa/modulo/2?passo=4");
  assert.equal(destinoDoVoltar("/prumo/programa/modulo/2", busca("passo=5&lista=1")), "/prumo/programa/modulo/2?passo=5");
  assert.equal(destinoDoVoltar("/prumo/programa/modulo/2", busca("passo=1")), "/prumo/programa/semana/2");
  assert.equal(destinoDoVoltar("/prumo/programa/modulo/2", busca("")), "/prumo/programa/semana/2");
  assert.equal(destinoDoVoltar("/prumo/programa/semana/2", busca("")), "/prumo/programa/semanas");
  assert.equal(destinoDoVoltar("/prumo/programa/diario", busca("semana=4")), "/prumo/programa/semana/4");
  assert.equal(destinoDoVoltar("/prumo/programa/checkin", busca("semana=4")), "/prumo/programa/semana/4");
  assert.equal(destinoDoVoltar("/prumo/programa/diario", busca("")), "/prumo/programa");
  assert.equal(destinoDoVoltar("/prumo/programa/semanas", busca("")), "/prumo/programa");
  assert.equal(destinoDoVoltar("/prumo/programa", busca("")), null);
});

test("exercicioFeito: o passo 2 só vale com os itens feitos; treino e diário sozinhos não seguram", async () => {
  const { exercicioFeito } = await import("../lib/prumo/passos-modulo.ts");
  const itens = [
    { id: "frases", acoes: ["frases"] },
    { id: "treino", acoes: ["simulador"] },
    { id: "diario", acoes: ["diario"] },
    { id: "pedido", acoes: ["marcar", "simulador"] },
  ];
  assert.equal(exercicioFeito(itens, {}), false);
  assert.equal(exercicioFeito(itens, { frases: "2026-12-29" }), false);
  assert.equal(exercicioFeito(itens, { frases: "2026-12-29", pedido: "2026-12-29" }), true);
});

test("conta os exercícios que seguram o passo, sem treino nem diário", async () => {
  const { contarExercicios } = await import("../lib/prumo/passos-modulo.ts");
  const itens = [
    { id: "a", acoes: ["escolher"] },
    { id: "b", acoes: ["plano"] },
    { id: "c", acoes: ["simulador"] },
    { id: "d", acoes: ["diario"] },
  ];
  assert.deepEqual(contarExercicios(itens, { a: "x", c: "x" }), { feitos: 1, total: 2 });
});
