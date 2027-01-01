// Testes do plano para a vontade forte do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T10): o plano inicial a partir
// do resultado, a limpeza do plano e do "Passou?", o que fica no aparelho para abrir sem rede, os termos de risco
// do Prumo (P3-T12, item 2) e os textos com os contatos de emergência, sem travessão nem palavra proibida.
// Roda com `npm test`.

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
const {
  lerGuardado,
  MOTIVO_NO_PLANO,
  passosDaHora,
  MAXIMO_CONTATOS,
  MAXIMO_NA_HORA,
  PASSOS_ANTIGOS,
  opcoesNaHora,
  planoInicial,
  sanitizarDesfecho,
  sanitizarPlano,
  semFraseInventada,
  TEXTOS_VONTADE_PRUMO,
  textosLivres,
  tipoDoPasso,
  tituloAntigoDoGatilho,
  tituloDoGatilho,
} = await import("../lib/prumo/plano-vontade.ts");
const { temTermoDeRisco, TERMOS_RISCO_PRUMO } = await import("../lib/prumo/risco.ts");

const blocos = lerBlocos(await readFile(new URL("content/prumo/resultado-blocos.md", RAIZ), "utf8"));
const bloco = (id) => blocos.get(id).join(" ");

test("planoInicial: o plano do resultado, pelo gatilho principal e pelo estágio", () => {
  const plano = planoInicial({ gatilhos: ["estresse", "pessoas"], estagio: "QUER_PARAR", substancias: ["alcool"] }, blocos);
  assert.equal(plano.quando, bloco("QUANDO_ESTRESSE"));
  assert.deepEqual(plano.na_hora, [bloco("NA_HORA_ESPERAR"), MOTIVO_NO_PLANO, bloco("NA_HORA_ESTRESSE")]);
  assert.equal(plano.frase, bloco("FRASE_QUER_PARAR"));
  assert.deepEqual(plano.contatos, []);
  assert.equal(plano.motivo, "");
});

test("planoInicial: sem diagnóstico, as regras do resultado com respostas vazias", () => {
  const plano = planoInicial(null, blocos);
  assert.equal(plano.quando, "");
  assert.equal(planoInicial({ gatilhos: ["nao_sei"] }, blocos).quando, bloco("QUANDO_NAO_SEI"));
  assert.deepEqual(plano.na_hora, [bloco("NA_HORA_ESPERAR"), MOTIVO_NO_PLANO, bloco("NA_HORA_NAO_SEI")]);
  assert.equal(plano.frase, bloco("FRASE_AINDA_NAO_SEI"));
});

test("opcoesNaHora: os 9 itens NA_HORA_* do resultado, sem passos soltos", () => {
  const opcoes = opcoesNaHora(blocos);
  assert.equal(opcoes.length, 9);
  assert.equal(opcoes[0], bloco("NA_HORA_ESPERAR"));
  assert.deepEqual(PASSOS_ANTIGOS, ["Comer alguma coisa", "Tomar um banho", "Sair do lugar onde estou", "Ligar para alguém"]);
});

test("sanitizarPlano: até 5 itens sem repetir, até 2 contatos, 280 caracteres e nada além das chaves do plano", () => {
  const longo = "a".repeat(400);
  const plano = sanitizarPlano({
    quando: `  ${longo}  `,
    na_hora: ["um", "um", "", 3, "dois", "três", "quatro", "cinco", "seis"],
    contatos: [{ nome: "Ana", telefone: "(11) 9999-0000 <script>" }, { nome: "", telefone: "" }, { nome: "Bia", telefone: "21 98888-7777" }, { nome: "Caio", telefone: "1" }],
    motivo: "  meus   filhos ",
    frase: 42,
    extra: "fora",
  });
  assert.equal(plano.quando.length, 280);
  assert.deepEqual(plano.na_hora, ["um", "dois", "três", "quatro", "cinco"]);
  assert.equal(plano.na_hora.length, MAXIMO_NA_HORA);
  assert.equal(MAXIMO_NA_HORA, 5);
  assert.deepEqual(plano.contatos, [
    { nome: "Ana", telefone: "(11) 9999-0000" },
    { nome: "Bia", telefone: "21 98888-7777" },
  ]);
  assert.equal(plano.contatos.length, MAXIMO_CONTATOS);
  assert.equal(plano.motivo, "meus filhos");
  assert.equal(plano.frase, "");
  assert.deepEqual(Object.keys(plano).sort(), ["contatos", "escolhas", "frase", "motivo", "na_hora", "quando"]);
  assert.deepEqual(sanitizarPlano(null), { escolhas: {}, quando: "", na_hora: [], contatos: [], motivo: "", frase: "" });
});

test("sanitizarDesfecho: só passou, ainda_nao e usei; hora do aparelho só nos últimos 30 dias e nunca no futuro", () => {
  const agora = Date.parse("2026-12-16T12:00:00Z");
  assert.equal(sanitizarDesfecho({ desfecho: "talvez" }, agora), null);
  assert.equal(sanitizarDesfecho(null, agora), null);
  assert.deepEqual(sanitizarDesfecho({ desfecho: "passou", quando: "2026-12-16T10:00:00Z" }, agora), { desfecho: "passou", quando: "2026-12-16T10:00:00.000Z" });
  assert.equal(sanitizarDesfecho({ desfecho: "usei", quando: "2026-12-17T12:00:00Z" }, agora).quando, "2026-12-16T12:00:00.000Z");
  assert.equal(sanitizarDesfecho({ desfecho: "ainda_nao", quando: "2026-10-01T12:00:00Z" }, agora).quando, "2026-12-16T12:00:00.000Z");
  assert.equal(sanitizarDesfecho({ desfecho: "ainda_nao", quando: "ontem" }, agora).quando, "2026-12-16T12:00:00.000Z");
});

test("lerGuardado: o plano do aparelho abre sem rede; lixo não abre nada", () => {
  const plano = planoInicial({ gatilhos: ["tedio"], estagio: "MANTENDO" }, blocos);
  const guardado = { plano, gatilho: { titulo: "Se for tédio", plano: "Sair para andar" }, opcoes: ["Tomar um banho"], pendentes: [{ desfecho: "passou", quando: new Date().toISOString() }, { desfecho: "x" }] };
  const lido = lerGuardado(JSON.stringify(guardado));
  assert.deepEqual(lido.plano, plano);
  assert.deepEqual(lido.gatilho, guardado.gatilho);
  assert.equal(lido.pendentes.length, 1);
  assert.equal(lerGuardado(null), null);
  assert.equal(lerGuardado("{quebrado"), null);
  assert.equal(lerGuardado(JSON.stringify({ opcoes: [] })), null);
  assert.equal(lerGuardado(JSON.stringify({ plano, gatilho: { titulo: "Se for", plano: "" } })).gatilho, null);
});

test("textosLivres: só o que a pessoa escreveu, não as opções prontas", () => {
  const plano = { quando: "à noite", na_hora: ["Tomar um banho", "ouvir música"], contatos: [], motivo: "", frase: "eu consigo" };
  assert.deepEqual(textosLivres(plano, ["Tomar um banho"]), ["à noite", "eu consigo", "ouvir música"]);
});

test("tituloDoGatilho: 'Plano para' com o rótulo em minúscula, e o título antigo guardado no aparelho", () => {
  assert.equal(tituloDoGatilho("Estresse ou ansiedade"), "Plano para: estresse ou ansiedade");
  assert.equal(tituloDoGatilho("  "), "");
  assert.equal(tituloAntigoDoGatilho("Com estresse ou ansiedade"), "Se for com estresse ou ansiedade");
});

test("temTermoDeRisco do Prumo: os termos novos da P3-T12 e os do Fôlego", () => {
  assert.equal(temTermoDeRisco("Já comprei, vou usar hoje"), true);
  assert.equal(temTermoDeRisco("Não aguento mais isso"), true);
  assert.equal(temTermoDeRisco("tomei tudo que tinha"), true);
  assert.equal(temTermoDeRisco("Misturei."), true);
  assert.equal(temTermoDeRisco("pensei em suicídio"), true);
  assert.equal(temTermoDeRisco("Ligar para minha irmã e tomar um banho"), false);
  assert.equal(temTermoDeRisco("comprei um tênis"), true, "comprei está na lista da fila, mesmo fora de contexto");
  assert.ok(TERMOS_RISCO_PRUMO.includes("to passando mal"));
});

test("textos: contatos de emergência como na fila, sem travessão e sem palavra proibida", () => {
  assert.equal(TEXTOS_VONTADE_PRUMO.ligar188, "Ligar 188");
  assert.equal(TEXTOS_VONTADE_PRUMO.ligar192, "Ligar 192");
  assert.match(TEXTOS_VONTADE_PRUMO.depoisAindaNao, /Ligue 188 .*apoio emocional de graça a qualquer hora\.$/);
  const textos = Object.values(TEXTOS_VONTADE_PRUMO).flatMap((valor) =>
    typeof valor === "function" ? [valor(valor === TEXTOS_VONTADE_PRUMO.gostaLembrete ? ["Ana"] : "Ana")] : typeof valor === "object" ? Object.values(valor) : [valor],
  );
  for (const texto of textos) {
    assert.ok(!texto.includes("—"), `travessão em: ${texto}`);
    for (const palavra of PALAVRAS_PROIBIDAS) assert.ok(!texto.toLowerCase().includes(palavra), `"${palavra}" em: ${texto}`);
  }
});

test("tipoDoPasso: reconhece pelo bloco NA_HORA_*, e o que a pessoa escreveu é só texto", () => {
  const opcoes = opcoesNaHora(blocos);
  assert.deepEqual(tipoDoPasso(MOTIVO_NO_PLANO, opcoes), { tipo: "motivo" });
  assert.deepEqual(tipoDoPasso(bloco("NA_HORA_TRISTEZA"), opcoes), { tipo: "contatos" });
  assert.deepEqual(tipoDoPasso(bloco("NA_HORA_PESSOAS"), opcoes), { tipo: "escolha", bloco: "NA_HORA_PESSOAS", gatilho: undefined });
  assert.deepEqual(tipoDoPasso(bloco("NA_HORA_ESTRESSE"), opcoes), { tipo: "escolha", bloco: "NA_HORA_ESTRESSE", gatilho: "estresse" });
  assert.deepEqual(tipoDoPasso(bloco("NA_HORA_NAO_SEI"), opcoes), { tipo: "escolha", bloco: "NA_HORA_NAO_SEI", gatilho: undefined });
  assert.deepEqual(tipoDoPasso(bloco("NA_HORA_ESPERAR"), opcoes), { tipo: "espera" });
  assert.deepEqual(tipoDoPasso("Comer alguma coisa", opcoes), { tipo: "texto" });
  assert.deepEqual(tipoDoPasso("Meu texto", opcoes), { tipo: "texto" });
});

test("lerGuardado: a lista do que faz bem vem com até 6 itens, e sem ela fica vazia", () => {
  const base = JSON.parse(JSON.stringify(lerGuardado(JSON.stringify({ plano: {}, gatilho: null, opcoes: [], pendentes: [] }))));
  assert.deepEqual(base.gosta, []);
  const com = lerGuardado(JSON.stringify({ plano: {}, gatilho: null, opcoes: [], pendentes: [], gosta: ["Caminhar", "", 3, "Ligar para minha irmã", "terceiro", "4", "5", "6", "sétimo"] }));
  assert.deepEqual(com.gosta, ["Caminhar", "Ligar para minha irmã", "terceiro", "4", "5", "6"]);
});

test("semFraseInventada: plano salvo com a frase de não sei só a mantém para quem respondeu", () => {
  const salvo = sanitizarPlano({ quando: bloco("QUANDO_NAO_SEI") });
  assert.equal(semFraseInventada(salvo, null, blocos).quando, "");
  assert.equal(semFraseInventada(salvo, { gatilhos: ["nao_sei"] }, blocos).quando, salvo.quando);
  const proprio = sanitizarPlano({ quando: "De noite" });
  assert.equal(semFraseInventada(proprio, null, blocos).quando, "De noite");
});

test("o passo do motivo não manda anotar no celular, também no plano já salvo", () => {
  assert.deepEqual(sanitizarPlano({ na_hora: [bloco("NA_HORA_MOTIVO")] }).na_hora, [MOTIVO_NO_PLANO]);
});

test("passosDaHora: frase e quem chamar viram passos, o motivo só se escrito, e nada repete", () => {
  const opcoes = opcoesNaHora(blocos);
  const tipos = (plano) => passosDaHora(sanitizarPlano(plano), opcoes).map((passo) => passo.tipo);
  assert.deepEqual(tipos({ na_hora: ["Tomar um banho"] }), ["texto", "frase", "contatos"]);
  assert.deepEqual(tipos({ na_hora: ["Tomar um banho"], motivo: "Minha filha" }), ["texto", "motivo", "frase", "contatos"]);
  assert.deepEqual(tipos({ na_hora: [MOTIVO_NO_PLANO, bloco("NA_HORA_PESSOAS"), bloco("NA_HORA_TRISTEZA")], motivo: "Minha filha" }), ["motivo", "escolha", "contatos", "frase"]);
});

test("escolhas: só os passos com opções, sem repetir, e o que foi escrito entra na conferência de risco", () => {
  const plano = sanitizarPlano({ escolhas: { NA_HORA_NAO_SEI: ["Sair do cômodo", "Sair do cômodo", "  ", "Caminhar"], outro: ["fora"] } });
  assert.deepEqual(plano.escolhas, { NA_HORA_NAO_SEI: ["Sair do cômodo", "Caminhar"] });
  assert.deepEqual(textosLivres(plano, []), ["Caminhar"]);
});
