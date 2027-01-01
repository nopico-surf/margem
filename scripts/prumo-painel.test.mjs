// Testes do painel do programa do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T04): a ordem dos cartões em todas
// as combinações de estado, o plano para a vontade sempre presente, a meta sugerida pelo diagnóstico, o módulo da
// semana, as ferramentas liberadas e a volta depois de 14 dias. Roda com `npm test`.

import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

const RAIZ = new URL("../", import.meta.url);

registerHooks({
  resolve(especificador, contexto, proximo) {
    let alvo = especificador.startsWith("@/") ? new URL(especificador.slice(2), RAIZ).href : especificador;
    if (/^(\.{1,2}\/|file:)/.test(alvo) && !/\.[a-z]+$/.test(alvo)) alvo = `${alvo}.ts`;
    return proximo(alvo, contexto);
  },
});

const { semanasDoPrograma, liberacaoDaSemana, passoLiberado, proximoPasso, diaEMes, cartoesDoPainel, ferramentasLiberadas, ferramentasIniciadas, metaDoPrograma, moduloDaSemana, voltouDepoisDeTempo, diaDeMes, seloDoRegistro, TEXTOS_PAINEL_PRUMO } =
  await import("../lib/prumo/painel.ts");

const ORDEM = ["autolesao", "abstinencia", "vontade", "escorregar", "sessao", "checkin", "modulo", "combinado", "meta", "registro", "ferramentas", "profissionais"];
const METAS = [null, "entender", "menos_risco", "diminuir", "parar"];
const DIA = 24 * 60 * 60 * 1000;

// Todas as combinações dos campos do estado.
function* estados() {
  for (const autolesaoAlerta of [false, true])
    for (const abstinenciaAlerta of [false, true])
      for (const meta of METAS)
        for (const checkinPendente of [false, true])
          for (const combinadoDaSemana of [false, true])
            for (const modulo1Concluido of [false, true])
              for (const metaDaSemana of [false, true])
                for (const ferramentas of [0, 3])
                  yield { autolesaoAlerta, abstinenciaAlerta, meta, checkinPendente, combinadoDaSemana, metaDaSemana, modulo1Concluido, ferramentas };
}

test("os cartões seguem a ordem da fila em todas as combinações", () => {
  for (const estado of estados()) {
    const cartoes = cartoesDoPainel(estado);
    const posicoes = cartoes.map((cartao) => ORDEM.indexOf(cartao));
    assert.ok(posicoes.every((posicao) => posicao >= 0), JSON.stringify(estado));
    assert.deepEqual(posicoes, [...posicoes].sort((a, b) => a - b), JSON.stringify(estado));
    assert.equal(new Set(cartoes).size, cartoes.length);
  }
});

test("o plano para a vontade, o 'Se escorregar', o módulo e os profissionais aparecem sempre", () => {
  for (const estado of estados()) {
    const cartoes = cartoesDoPainel(estado);
    for (const sempre of ["vontade", "escorregar", "modulo", "profissionais"]) assert.ok(cartoes.includes(sempre), `${sempre} ${JSON.stringify(estado)}`);
    assert.equal(cartoes.at(-1), "profissionais");
  }
});

test("os alertas ficam acima do plano para a vontade, e o de autolesão acima do de abstinência", () => {
  const cartoes = cartoesDoPainel({
    autolesaoAlerta: true,
    abstinenciaAlerta: true,
    meta: "parar",
    checkinPendente: true,
    combinadoDaSemana: true,
    metaDaSemana: true,
    modulo1Concluido: true,
    ferramentas: 5,
    sessaoPendente: true,
  });
  assert.deepEqual(cartoes, ORDEM);
});

test("primeiro dia sem alerta: só o que é de sempre", () => {
  const cartoes = cartoesDoPainel({
    autolesaoAlerta: false,
    abstinenciaAlerta: false,
    meta: "entender",
    checkinPendente: false,
    combinadoDaSemana: false,
    metaDaSemana: false,
    modulo1Concluido: false,
    ferramentas: 0,
  });
  assert.deepEqual(cartoes, ["vontade", "escorregar", "modulo", "profissionais"]);
});

test("combinado de uma semana anterior: o cartão aparece para o \"Rever meu combinado\" (P3-T09)", () => {
  const cartoes = cartoesDoPainel({
    autolesaoAlerta: false,
    abstinenciaAlerta: false,
    meta: "parar",
    checkinPendente: false,
    combinadoDaSemana: false,
    combinadoAnterior: true,
    metaDaSemana: false,
    modulo1Concluido: false,
    ferramentas: 0,
  });
  assert.deepEqual(cartoes, ["vontade", "escorregar", "modulo", "combinado", "profissionais"]);
});

test("o aviso de abstinência só aparece com o alerta e a meta de diminuir ou parar", () => {
  for (const estado of estados()) {
    const esperado = estado.abstinenciaAlerta && (estado.meta === "diminuir" || estado.meta === "parar");
    assert.equal(cartoesDoPainel(estado).includes("abstinencia"), esperado, JSON.stringify(estado));
  }
});

test("cada cartão de estado aparece só com o seu estado", () => {
  for (const estado of estados()) {
    const cartoes = cartoesDoPainel(estado);
    assert.equal(cartoes.includes("autolesao"), estado.autolesaoAlerta);
    assert.equal(cartoes.includes("checkin"), estado.checkinPendente);
    assert.equal(cartoes.includes("combinado"), estado.combinadoDaSemana);
    assert.equal(cartoes.includes("registro"), estado.modulo1Concluido);
    assert.equal(cartoes.includes("meta"), estado.metaDaSemana);
    assert.equal(cartoes.includes("ferramentas"), estado.ferramentas > 0);
  }
});

test("meta do programa: a escolhida vale, e antes dela a sugestão do diagnóstico", () => {
  assert.equal(metaDoPrograma("diminuir", { objetivo: "parar" }), "diminuir");
  assert.equal(metaDoPrograma(null, { objetivo: "entender" }), "entender");
  assert.equal(metaDoPrograma(null, { objetivo: "vontade" }), "entender");
  assert.equal(metaDoPrograma(null, { objetivo: "riscos" }), "menos_risco");
  assert.equal(metaDoPrograma(null, { objetivo: "usar_menos" }), "diminuir");
  assert.equal(metaDoPrograma(null, { objetivo: "dar_um_tempo" }), "parar");
  assert.equal(metaDoPrograma(null, { objetivo: "parar" }), "parar");
  assert.equal(metaDoPrograma(null, {}), null);
  assert.equal(metaDoPrograma(null, null), null);
  assert.equal(metaDoPrograma("outra", { objetivo: "riscos" }), "menos_risco");
});

test("módulo da semana: o 1 no primeiro dia, a data do próximo, a semana 5 e o fim", () => {
  const agora = Date.parse("2026-12-15T12:00:00Z");
  assert.deepEqual(moduloDaSemana({}, null, false, agora), { tipo: "ler", numero: 1 });

  const concluiu1 = new Date(agora - DIA).toISOString();
  const espera = moduloDaSemana({ 1: concluiu1 }, concluiu1, false, agora);
  assert.equal(espera.tipo, "chega");
  assert.equal(espera.numero, 2);
  assert.equal(espera.data, new Date(agora - DIA + 7 * DIA).toISOString());

  // Testador abre todos.
  assert.deepEqual(moduloDaSemana({ 1: concluiu1 }, concluiu1, true, agora), { tipo: "ler", numero: 2 });

  // Semana 5: o 1 concluído há 4 semanas e os 2 a 4 também.
  const ha4Semanas = new Date(agora - 28 * DIA).toISOString();
  const feitos = { 1: ha4Semanas, 2: concluiu1, 3: concluiu1, 4: concluiu1 };
  assert.deepEqual(moduloDaSemana(feitos, ha4Semanas, false, agora), { tipo: "ler", numero: 5 });

  // Módulo iniciado e não concluído continua sendo o da semana.
  assert.deepEqual(moduloDaSemana({ ...feitos, 5: null }, ha4Semanas, false, agora), { tipo: "ler", numero: 5 });

  const todos = Object.fromEntries(Array.from({ length: 8 }, (_, i) => [i + 1, ha4Semanas]));
  assert.deepEqual(moduloDaSemana(todos, ha4Semanas, false, agora), { tipo: "terminou" });
});

test("ferramentas: liberadas quando chega o módulo de cada uma", () => {
  const agora = Date.parse("2026-12-15T12:00:00Z");
  assert.deepEqual(ferramentasLiberadas({}, null, false, agora), []);
  const ha8Dias = new Date(agora - 8 * DIA).toISOString();
  assert.deepEqual(
    ferramentasLiberadas({ 1: ha8Dias }, ha8Dias, false, agora).map((ferramenta) => ferramenta.id),
    ["mapa", "gosta"],
  );
  const ha6Semanas = new Date(agora - 42 * DIA).toISOString();
  assert.equal(ferramentasLiberadas({ 1: ha6Semanas }, ha6Semanas, false, agora).length, 5);
  assert.equal(ferramentasLiberadas({}, null, true, agora).length, 5);
});

test("volta depois de 14 dias ou mais sem abrir", () => {
  const agora = Date.parse("2026-12-15T12:00:00Z");
  assert.equal(voltouDepoisDeTempo(null, agora), false);
  assert.equal(voltouDepoisDeTempo(new Date(agora - 13 * DIA).toISOString(), agora), false);
  assert.equal(voltouDepoisDeTempo(new Date(agora - 14 * DIA).toISOString(), agora), true);
  assert.equal(voltouDepoisDeTempo("lixo", agora), false);
});

test("textos do painel exatamente como na fila, sem travessão", () => {
  assert.equal(
    TEXTOS_PAINEL_PRUMO.autolesaoTexto,
    "Você contou que pensou em se machucar ou em não querer mais viver. Não precisa passar por isso sem apoio. Se machucou, está passando mal ou em perigo agora? Ligue 192 (SAMU). Está sofrendo, pensa em se machucar ou quer conversar? Ligue 188 (CVV, Centro de Valorização da Vida): apoio emocional de graça a qualquer hora.",
  );
  assert.equal(TEXTOS_PAINEL_PRUMO.deVolta, "Que bom ter você aqui de novo. Dá para seguir de onde parou.");
  assert.equal(TEXTOS_PAINEL_PRUMO.terminou, "Você terminou as 8 semanas. Dá para rever tudo quando quiser. Mesmo depois de terminar o programa, e mesmo quando estiver tudo bem, vale a pena abrir as ferramentas no mínimo uma vez por semana ou quando precisar. Isso ajuda a manter o cuidado no dia a dia. O acesso fica liberado para sempre.");
  assert.equal(TEXTOS_PAINEL_PRUMO.moduloChega(3, diaDeMes("2026-12-22T15:00:00Z")), "A semana 3 abre em 22 de dezembro.");
  for (const valor of Object.values(TEXTOS_PAINEL_PRUMO)) {
    const texto = typeof valor === "function" ? valor(1, "1 de janeiro") : valor;
    assert.ok(!texto.includes("—"), texto);
    assert.ok(!/atrasad/i.test(texto), texto);
  }
});

// Redesenho do painel, etapa 1: as 8 semanas, o estado de cada uma e os passos.
const PUBLICADOS = { 1: true, 2: true, 3: false };

test("semanasDoPrograma: sem nada concluído, a 1 é a atual e as outras ainda não têm data", () => {
  const semanas = semanasDoPrograma(PUBLICADOS, {}, {}, null, false);
  assert.equal(semanas.length, 8);
  assert.equal(semanas[0].estado, "atual");
  assert.equal(semanas[0].abre, true);
  assert.equal(semanas[1].estado, "futura");
  assert.equal(semanas[1].data, null);
  assert.equal(semanas[1].abre, false);
});

test("semanasDoPrograma: com os 4 passos feitos a semana reabre, a seguinte chega 7 dias depois e a 3 tem a data certa", () => {
  const concluido = new Date("2026-12-01T12:00:00Z").toISOString();
  const agora = new Date(concluido).getTime() + 8 * DIA;
  const semanas = semanasDoPrograma(PUBLICADOS, { 1: concluido }, { 1: [2, 3, 4] }, concluido, false, agora);
  assert.equal(semanas[0].estado, "concluida");
  assert.equal(semanas[0].abre, true);
  assert.deepEqual(semanas[0].passosFeitos, [1, 2, 3, 4]);
  assert.equal(semanas[1].estado, "atual");
  assert.equal(semanas[1].abre, true);
  assert.equal(semanas[2].estado, "futura");
  assert.equal(semanas[2].data, new Date(new Date(concluido).getTime() + 14 * DIA).toISOString());
  assert.equal(semanas[2].abre, false);
  assert.equal(semanas[2].liberaDepoisDe, 2);
});

test("semanasDoPrograma: a semana 2 chegou pela data, mas espera a 1 terminar os 4 passos", () => {
  const concluido = new Date("2026-12-01T12:00:00Z").toISOString();
  const agora = new Date(concluido).getTime() + 8 * DIA;
  const semanas = semanasDoPrograma(PUBLICADOS, { 1: concluido }, { 1: [2] }, concluido, false, agora);
  assert.equal(semanas[0].estado, "atual");
  assert.equal(semanas[1].estado, "disponivel");
  assert.equal(semanas[1].abre, false);
  assert.equal(semanas[1].liberaDepoisDe, 1);
  assert.deepEqual(semanas[0].passosBloqueados, [4]);
});

test("liberacaoDaSemana: a mesma regra para a tela e o servidor, com a sequência antes da data e da publicação", () => {
  const concluido = new Date("2026-12-01T12:00:00Z").toISOString();
  const agora = new Date(concluido).getTime() + 8 * DIA;
  assert.deepEqual(liberacaoDaSemana(2, true, { 1: concluido }, { 1: [2, 3, 4] }, concluido, false, agora), { abre: true, motivo: null });
  assert.equal(liberacaoDaSemana(2, true, { 1: concluido }, { 1: [2, 3] }, concluido, false, agora).motivo, "sequencia");
  assert.equal(liberacaoDaSemana(2, true, { 1: concluido }, { 1: [2, 3, 4] }, concluido, false, agora - 7 * DIA).motivo, "data");
  assert.equal(liberacaoDaSemana(2, false, { 1: concluido }, { 1: [2, 3, 4] }, concluido, false, agora).motivo, "nao_publicada");
  assert.equal(liberacaoDaSemana(2, undefined, { 1: concluido }, { 1: [2, 3, 4] }, concluido, false, agora).abre, true);
  assert.equal(liberacaoDaSemana(5, false, {}, {}, null, true, agora).abre, true);
});

test("passoLiberado: o passo P só abre com o P-1 feito, menos o registro do dia", () => {
  assert.equal(passoLiberado([], 1), true);
  assert.equal(passoLiberado([1], 2), true);
  assert.equal(passoLiberado([], 2), false);
  assert.equal(passoLiberado([], 3), true);
  assert.equal(passoLiberado([1, 2], 4), false);
  assert.equal(passoLiberado([1, 2, 3], 4), true);
});

test("semanasDoPrograma: testador abre as 8 e nenhum passo fica bloqueado", () => {
  const semanas = semanasDoPrograma(PUBLICADOS, {}, {}, null, true);
  assert.ok(semanas.every((semana) => semana.abre && semana.passosBloqueados.length === 0 && semana.liberaDepoisDe === null));
  assert.equal(semanas[0].estado, "atual");
  assert.equal(semanas[4].estado, "disponivel");
});

test("semanasDoPrograma: passos feitos vêm do banco, em ordem, sem repetir nem sair de 1 a 4", () => {
  const semanas = semanasDoPrograma(PUBLICADOS, {}, { 1: [3, 2, 2, 9] }, null, false);
  assert.deepEqual(semanas[0].passosFeitos, [2, 3]);
});

test("proximoPasso: o primeiro que falta, ou null com os 4 feitos", () => {
  assert.equal(proximoPasso([]), 1);
  assert.equal(proximoPasso([1, 3]), 2);
  assert.equal(proximoPasso([1, 2, 3, 4]), null);
});

test("seloDoRegistro: hoje, ontem, a data e nada sem registro", () => {
  assert.equal(seloDoRegistro("2026-12-23", "2026-12-23"), "Último registro: hoje");
  assert.equal(seloDoRegistro("2026-12-31", "2027-01-01"), "Último registro: ontem");
  assert.equal(seloDoRegistro("2026-12-20", "2026-12-23"), "Último registro: 20/12");
  assert.equal(seloDoRegistro(null, "2026-12-23"), null);
});

test("diaEMes: dd/mm no horário de Brasília", () => {
  assert.equal(diaEMes("2027-01-04T12:00:00Z"), "04/01");
});

// Selo "Não iniciado" do hub de ferramentas.
function leituras(sobre = {}) {
  const base = Object.fromEntries(
    ["vontade", "mapa", "combinado", "meta", "frases", "diario", "checkin", "rede", "gosta", "problema"].map((chave) => [chave, { falhou: false, dado: null }]),
  );
  return { ...base, ...sobre };
}

test("ferramentas sem dado ficam não iniciadas, com dado ficam iniciadas", () => {
  const vazio = ferramentasIniciadas(leituras());
  assert.ok(Object.values(vazio).every((valor) => valor === false));
  assert.equal(Object.keys(vazio).length, 10);
  assert.equal("escorregar" in vazio, false);

  const feito = ferramentasIniciadas(
    leituras({
      vontade: { falhou: false, dado: { quando: null, na_hora: [], contatos: [], motivo: "Meu motivo", frase: null } },
      mapa: { falhou: false, dado: { gatilho: "estresse", plano: null } },
      combinado: { falhou: false, dado: true },
      rede: { falhou: false, dado: { nomes: ["Ana"], mensagens: [], grupos: [] } },
      gosta: { falhou: false, dado: { itens: ["caminhar"] } },
    }),
  );
  assert.equal(feito.vontade, true);
  assert.equal(feito.mapa, true);
  assert.equal(feito.combinado, true);
  assert.equal(feito.rede, true);
  assert.equal(feito.gosta, true);
  assert.equal(feito.frases, false);
});

test("plano da vontade só com campos vazios continua não iniciado", () => {
  const resultado = ferramentasIniciadas(leituras({ vontade: { falhou: false, dado: { quando: "  ", na_hora: [], contatos: [], motivo: "", frase: null } } }));
  assert.equal(resultado.vontade, false);
});

test("leitura que falhou não vira selo", () => {
  const resultado = ferramentasIniciadas(leituras({ frases: { falhou: true, dado: null }, rede: { falhou: true, dado: null } }));
  assert.equal("frases" in resultado, false);
  assert.equal("rede" in resultado, false);
  assert.equal(resultado.gosta, false);
});

test("os 7 dias contam do começo da semana 1, mesmo que ela seja concluída depois", () => {
  const comecou = new Date("2026-12-01T12:00:00Z").toISOString();
  const concluiu = new Date("2026-12-05T12:00:00Z").toISOString();
  const dia8 = new Date(comecou).getTime() + 7 * DIA;
  const passos = { 1: [2, 3, 4] };
  assert.equal(liberacaoDaSemana(2, true, { 1: concluiu }, passos, comecou, false, dia8 - 1).motivo, "data");
  assert.equal(liberacaoDaSemana(2, true, { 1: concluiu }, passos, comecou, false, dia8).abre, true);
});
