// Contrato dos módulos do Prumo (content/prumo/modulos/LEIA-ME.md; fila docs/prumo/P2-P4-fila.md, P3-T05):
// blocos ":::" fechados, só as condições e ações do contrato, cenários e links que existem, ids sem repetição
// e, em toda combinação de família, meta e alerta de abstinência, o texto visível sem travessão, sem palavra
// proibida e sem parágrafo com mais de 3 frases. Roda com `npm test`.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { registerHooks } from "node:module";

const RAIZ = new URL("../", import.meta.url);

registerHooks({
  resolve(especificador, contexto, proximo) {
    let alvo = especificador.startsWith("@/") ? new URL(especificador.slice(2), RAIZ).href : especificador;
    if (/^(\.{1,2}\/|file:)/.test(alvo) && !/\.[a-z]+$/.test(alvo)) alvo = `${alvo}.ts`;
    return proximo(alvo, contexto);
  },
});

const { separarFrontmatter, lerBlocosMarkdown, condicoesBatem, opcoesDaEscolha } = await import("../lib/familia/markdown.ts");
const { FAMILIAS_PRUMO } = await import("../lib/prumo/familias.ts");
const { ACOES_PRUMO, ACAO_MARCA_PRUMO, HREF_ACAO_PRUMO, ROTULO_ACAO_PRUMO } = await import("../lib/prumo/modulo.ts");

const METAS = ["parar", "diminuir", "menos_risco", "entender"];
const ALERTAS = ["autolesao", "abstinencia", "passou_mal"];
const LISTAS = { familia: FAMILIAS_PRUMO, meta: METAS, alerta: ALERTAS };
const ROTAS = [/^\/prumo\/programa\/escorregar(\?versao=curta)?$/, /^\/prumo\/ajuda-agora$/, /^https:\/\/www\.gov\.br\/autoexclusaoapostas$/];
const PROIBIDAS = ["—", "–", "viciad", "alcoólatra", "drogad", "jornada", "transform", "empoder", "resgat", "é só", "basta", "sem sermão", "sozinh", "obrigad", "preocupad", "cansad", "bem-vind", "sóbri"];

const ler = (caminho) => readFileSync(new URL(caminho, RAIZ), "utf8");
const CENARIOS = new Set(readdirSync(new URL("content/prumo/cenarios/", RAIZ)).map((arquivo) => arquivo.replace(/\.md$/, "")));
const MODULOS = Array.from({ length: 8 }, (_, indice) => {
  const arquivo = `modulo-0${indice + 1}.md`;
  const { dados, corpo } = separarFrontmatter(ler(`content/prumo/modulos/${arquivo}`));
  return { arquivo, numero: indice + 1, dados, corpo, semComentario: corpo.replace(/<!--[\s\S]*?-->/g, ""), blocos: lerBlocosMarkdown(corpo) };
});

function todos(blocos) {
  return blocos.flatMap((bloco) => [bloco, ...("blocos" in bloco ? todos(bloco.blocos) : [])]);
}

const unir = (trechos) => trechos.map((trecho) => trecho.texto).join("");

function textoVisivel(blocos, contexto, saida = []) {
  for (const bloco of blocos) {
    if (bloco.tipo === "paragrafo") saida.push(unir(bloco.trechos));
    else if (bloco.tipo === "titulo") saida.push(bloco.texto);
    else if (bloco.tipo === "lista") for (const item of bloco.itens) saida.push(unir(item));
    else if (bloco.tipo === "link") saida.push(bloco.rotulo);
    else if (bloco.tipo === "condicional" || bloco.tipo === "exercicio") {
      if (condicoesBatem(bloco.condicoes, contexto)) textoVisivel(bloco.blocos, contexto, saida);
    } else if (bloco.tipo === "escolha") textoVisivel(bloco.blocos, contexto, saida);
  }
  return saida;
}

function contextos() {
  return FAMILIAS_PRUMO.flatMap((familia) =>
    METAS.flatMap((meta) =>
      [[], ["abstinencia"]].map((alertas) => ({ principal: "", problemas: [], seguranca: false, cautela: false, reacao: "", familias: [familia], meta, alertas })),
    ),
  );
}

test("frontmatter de cada módulo", () => {
  for (const modulo of MODULOS) {
    assert.equal(modulo.dados.numero, modulo.numero, modulo.arquivo);
    assert.ok(modulo.dados.titulo, modulo.arquivo);
    assert.equal(typeof modulo.dados.publicado, "boolean", modulo.arquivo);
    assert.equal(typeof modulo.dados.minutos, "number", modulo.arquivo);
  }
});

test("blocos ':::' fechados e sem bloco desconhecido", () => {
  for (const modulo of MODULOS) {
    let nivel = 0;
    for (const linha of modulo.semComentario.split("\n")) {
      const texto = linha.trim();
      if (/^:::[a-z_]+/.test(texto)) nivel++;
      else if (texto === ":::") nivel--;
      assert.ok(nivel >= 0, `${modulo.arquivo}: ":::" sobrando`);
    }
    assert.equal(nivel, 0, `${modulo.arquivo}: bloco sem fechar`);
    assert.deepEqual(todos(modulo.blocos).filter((bloco) => bloco.tipo === "variacao").map((bloco) => bloco.problema), [], modulo.arquivo);
  }
});

test("só as condições do contrato, com valores das listas", () => {
  for (const modulo of MODULOS) {
    const blocos = todos(modulo.blocos);
    const escolhas = new Map(blocos.filter((bloco) => bloco.tipo === "escolha").map((bloco) => [bloco.id, opcoesDaEscolha(bloco).opcoes.map((opcao) => opcao.valor)]));
    for (const bloco of blocos) {
      if (bloco.tipo !== "condicional" && bloco.tipo !== "exercicio") continue;
      for (const [chave, valor] of Object.entries(bloco.condicoes)) {
        const permitidos = LISTAS[chave] ?? escolhas.get(chave);
        assert.ok(permitidos, `${modulo.arquivo}: chave fora do contrato: ${chave}`);
        for (const item of valor.replace(/^!/, "").split(",")) assert.ok(permitidos.includes(item), `${modulo.arquivo}: valor inválido ${chave}=${item}`);
      }
    }
    if (escolhas.has("meta")) assert.deepEqual([...escolhas.get("meta")].sort(), [...METAS].sort(), modulo.arquivo);
  }
});

test("só as ações da tabela, com cenário que existe e id sem repetição", () => {
  for (const modulo of MODULOS) {
    const itens = todos(modulo.blocos).filter((bloco) => bloco.tipo === "exercicio");
    assert.equal(new Set(itens.map((item) => item.id)).size, itens.length, `${modulo.arquivo}: id de exercício repetido`);
    for (const item of itens) {
      for (const acao of item.acoes) assert.ok(ACOES_PRUMO.includes(acao), `${modulo.arquivo}: ação fora da tabela: ${acao}`);
      if (item.acoes.includes("simulador")) assert.ok(CENARIOS.has(item.cenario ?? modulo.dados.cenario_simulador), `${modulo.arquivo}: cenário sem arquivo`);
    }
  }
});

test("toda ação com botão tem destino e rótulo", () => {
  for (const acao of ACOES_PRUMO) {
    if (acao === "profissional" || acao === "simulador") continue;
    assert.ok(ROTULO_ACAO_PRUMO[acao], `sem rótulo: ${acao}`);
    if (!ACAO_MARCA_PRUMO.includes(acao)) assert.match(HREF_ACAO_PRUMO[acao] ?? "", /^\/prumo\//, `sem destino: ${acao}`);
  }
});

test("links só da lista", () => {
  for (const modulo of MODULOS) {
    for (const bloco of todos(modulo.blocos)) {
      if (bloco.tipo === "link") assert.ok(ROTAS.some((rota) => rota.test(bloco.href)), `${modulo.arquivo}: link fora da lista: ${bloco.href}`);
    }
  }
});

test("texto visível sem travessão e sem palavra proibida, em toda combinação", () => {
  for (const modulo of MODULOS) {
    const linhas = new Set(contextos().flatMap((contexto) => textoVisivel(modulo.blocos, contexto)));
    for (const linha of [...linhas, modulo.dados.titulo, modulo.dados.descricao ?? "", modulo.dados.regua ?? ""]) {
      for (const palavra of PROIBIDAS) assert.ok(!linha.toLowerCase().includes(palavra), `${modulo.arquivo}: "${palavra}" em: ${linha.slice(0, 80)}`);
    }
  }
});

test("nenhum parágrafo com mais de 3 frases", () => {
  for (const modulo of MODULOS) {
    for (const paragrafo of modulo.semComentario.split(/\r?\n\s*\r?\n/)) {
      const texto = paragrafo.trim();
      if (!texto || /^(-|\d+\.|:::|##|@|\[)/.test(texto)) continue;
      const frases = (texto.match(/[.!?](\s|$|")/g) ?? []).length;
      assert.ok(frases <= 3, `${modulo.arquivo}: parágrafo com ${frases} frases: ${texto.slice(0, 70)}`);
    }
  }
});
