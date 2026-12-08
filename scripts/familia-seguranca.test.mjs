// Testes da triagem de segurança do Fôlego (fila N15, T04). Os valores esperados saem do briefing
// (docs/familia-briefings/N15-seguranca-triagem.md), não do código:
// 1. todas as 81 combinações das 4 perguntas de segurança do diagnóstico;
// 2. as 9 combinações dos diagnósticos antigos (medo x agressao);
// 3. o check-in: cada resposta da casa liga o estado certo, a cautela do check-in desliga depois de 2
//    check-ins limpos, a do diagnóstico não, o safety_mode nunca desliga, o alerta da pessoa liga e desliga
//    e o histórico fica;
// 4. em safety_mode, os módulos 3, 4, 5, 6 e 8 e todos os treinos estão marcados como bloqueados;
// 5. os textos novos sem travessão, palavra proibida nem gênero com parênteses.
// Roda com `npm test`. O Node lê os .ts direto (tira os tipos).

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { lerBlocos, montarResultado, PALAVRAS_PROIBIDAS, TEXTOS_AUTOLESAO_PESSOA } from "../lib/familia/resultado.ts";
import {
  calcularCautelaDiagnostico,
  calcularPessoaAutolesao,
  calcularSafetyMode,
  PERGUNTAS,
  perguntasVisiveis,
  sanitizarRespostas,
} from "../lib/familia/diagnostico.ts";
import { mudancasDoCheckin, PERGUNTAS_CASA, sanitizarCasa, TEXTOS_CHECKIN } from "../lib/familia/checkin.ts";

const raiz = (caminho) => fileURLToPath(new URL(`../${caminho}`, import.meta.url));
const ler = (caminho) => readFileSync(raiz(caminho), "utf8");

const blocos = lerBlocos(ler("content/familia/resultado-blocos.md"));
const FAVOR_SEM_VIOLENCIA = blocos.get("FAVOR_SEM_VIOLENCIA").join(" ");

// Respostas em que nenhum outro "a seu favor" se aplica antes do FAVOR_SEM_VIOLENCIA (não reconhece, mais
// de 2 anos, não mora junto, dinheiro muito afetado): assim o corte em 3 nunca esconde o bloco.
const BASE = {
  apelido: "Lu",
  problemas: ["alcool"],
  frequencia_alcool: "semanal",
  estagio: "NAO_RECONHECE",
  reacoes: ["nega"],
  tempo: "longo",
  mora_junto: "nao",
  dinheiro: "muito",
  esgotamento: "1",
  objetivo: "entender",
};

const AGRESSAO_FISICA = ["nunca", "ja_aconteceu", "acontece"];
const MEDO_AGRESSAO = ["nao", "as_vezes", "sim"];
const AMEACAS = ["nunca", "ja_aconteceu", "acontece"];
const PESSOA_AUTOLESAO = ["nao", "passado", "recente"];

test("as 4 perguntas de segurança aparecem sempre, na posição das antigas, inclusive para apostas", () => {
  const chaves = PERGUNTAS.map((pergunta) => pergunta.chave);
  const inicio = chaves.indexOf("agressao_fisica");
  assert.deepEqual(chaves.slice(inicio, inicio + 4), ["agressao_fisica", "medo_agressao", "ameacas", "pessoa_autolesao"]);
  assert.ok(!chaves.includes("medo") && !chaves.includes("agressao"));
  for (const chave of ["agressao_fisica", "medo_agressao", "ameacas", "pessoa_autolesao"]) {
    const pergunta = PERGUNTAS.find((item) => item.chave === chave);
    assert.equal(pergunta.seguranca, true, `${chave} sem seguranca: true`);
    for (const problemas of [["alcool"], ["outras_drogas"], ["apostas"]]) {
      assert.ok(perguntasVisiveis({ problemas }).some((item) => item.chave === chave), `${chave} some com ${problemas}`);
    }
  }
});

test("as 81 combinações do diagnóstico dão o estado certo", () => {
  let combinacoes = 0;
  for (const agressao_fisica of AGRESSAO_FISICA) {
    for (const medo_agressao of MEDO_AGRESSAO) {
      for (const ameacas of AMEACAS) {
        for (const pessoa_autolesao of PESSOA_AUTOLESAO) {
          const respostas = sanitizarRespostas({ ...BASE, agressao_fisica, medo_agressao, ameacas, pessoa_autolesao });
          const caso = `${agressao_fisica}/${medo_agressao}/${ameacas}/${pessoa_autolesao}`;
          assert.equal(respostas.agressao_fisica, agressao_fisica, caso);
          assert.equal(respostas.medo_agressao, medo_agressao, caso);
          assert.equal(respostas.ameacas, ameacas, caso);
          assert.equal(respostas.pessoa_autolesao, pessoa_autolesao, caso);

          // Briefing T01, item 2.
          const safety = agressao_fisica !== "nunca" || medo_agressao === "sim" || ameacas === "acontece";
          const cautela = !safety && (medo_agressao === "as_vezes" || ameacas === "ja_aconteceu");
          const alerta = pessoa_autolesao === "recente";
          const historico = pessoa_autolesao === "recente" || pessoa_autolesao === "passado";
          // Briefing T01, item 4.
          const favorSemViolencia = agressao_fisica === "nunca" && medo_agressao === "nao" && ameacas === "nunca";

          assert.equal(calcularSafetyMode(respostas), safety, `safety_mode em ${caso}`);
          assert.equal(calcularCautelaDiagnostico(respostas), cautela, `caution_diagnostico em ${caso}`);
          assert.deepEqual(calcularPessoaAutolesao(respostas), { alerta, historico }, `pessoa_autolesao_* em ${caso}`);

          const resultado = montarResultado(respostas, blocos, safety, alerta);
          assert.equal(resultado.aSeuFavor.includes(FAVOR_SEM_VIOLENCIA), favorSemViolencia, `FAVOR_SEM_VIOLENCIA em ${caso}`);
          assert.equal(resultado.conversa === null, safety, `conversa em ${caso}`);
          assert.equal(resultado.seguranca !== null, safety, `bloco de segurança em ${caso}`);
          // O alerta da pessoa aparece também em safety_mode, e nunca liga o safety_mode.
          assert.equal(resultado.alertaAutolesao !== null, alerta, `alerta da pessoa em ${caso}`);
          combinacoes += 1;
        }
      }
    }
  }
  assert.equal(combinacoes, 81);
});

test("o risco da pessoa nunca liga o safety_mode nem a cautela", () => {
  for (const pessoa_autolesao of PESSOA_AUTOLESAO) {
    const respostas = sanitizarRespostas({ ...BASE, agressao_fisica: "nunca", medo_agressao: "nao", ameacas: "nunca", pessoa_autolesao });
    assert.equal(calcularSafetyMode(respostas), false);
    assert.equal(calcularCautelaDiagnostico(respostas), false);
  }
});

test("as 9 combinações dos diagnósticos antigos (medo x agressao) viram o estado certo", () => {
  // Briefing T01, item 3.
  const AGRESSAO = { nao: "nunca", raramente: "ja_aconteceu", frequente: "acontece" };
  const MEDO = { nao: "nao", passado: "as_vezes", hoje: "sim" };
  let combinacoes = 0;
  for (const [medo, medoNovo] of Object.entries(MEDO)) {
    for (const [agressao, agressaoNova] of Object.entries(AGRESSAO)) {
      const caso = `medo=${medo}, agressao=${agressao}`;
      const respostas = sanitizarRespostas({ ...BASE, medo, agressao });
      assert.equal(respostas.agressao_fisica, agressaoNova, caso);
      assert.equal(respostas.medo_agressao, medoNovo, caso);
      // Só `agressao = nao` diz algo sobre ameaças: vira `ameacas = nunca`.
      assert.equal(respostas.ameacas, agressao === "nao" ? "nunca" : undefined, caso);
      assert.equal(respostas.pessoa_autolesao, undefined, caso);
      assert.ok(!("medo" in respostas) && !("agressao" in respostas), `${caso}: chave antiga sobrou`);

      const safety = agressao !== "nao" || medo === "hoje";
      const cautela = !safety && medo === "passado";
      assert.equal(calcularSafetyMode(respostas), safety, `safety_mode em ${caso}`);
      assert.equal(calcularCautelaDiagnostico(respostas), cautela, `caution_diagnostico em ${caso}`);
      assert.deepEqual(calcularPessoaAutolesao(respostas), { alerta: false, historico: false }, caso);
      const resultado = montarResultado(respostas, blocos, safety, false);
      assert.equal(resultado.aSeuFavor.includes(FAVOR_SEM_VIOLENCIA), agressao === "nao" && medo === "nao", `FAVOR_SEM_VIOLENCIA em ${caso}`);
      combinacoes += 1;
    }
  }
  assert.equal(combinacoes, 9);
  // Critério de aceite da T01.
  assert.equal(calcularSafetyMode(sanitizarRespostas({ ...BASE, medo: "nao", agressao: "raramente" })), true);
});

// ===== Check-in =====

const CASA_LIMPA = { casa_agressao: "nao", casa_medo: "nao", casa_ameacas: "nao", casa_pessoa_autolesao: "nao" };

const PERFIL_INICIAL = {
  safety_mode: false,
  caution_mode: false,
  caution_diagnostico: false,
  self_harm_alert: false,
  self_harm_history: false,
  pessoa_autolesao_alerta: false,
  pessoa_autolesao_historico: false,
};

// Faz o que o POST /api/familia/checkin faz com o perfil: lê as flags como buscarFlagsDoCheckin (o
// cautelaCheckin é só o caution_mode), calcula as mudanças e grava. `cautela` é a soma que as telas leem.
function novoPerfil(inicial = {}) {
  let perfil = { ...PERFIL_INICIAL, ...inicial };
  let anterior = null;
  return {
    checkin(respostas, seguranca = "nao") {
      const casa = sanitizarCasa(respostas);
      assert.ok(casa, "as 4 perguntas da casa vieram");
      const completas = { ...respostas, ...casa };
      const flags = {
        cautelaCheckin: perfil.caution_mode,
        selfHarmAlert: perfil.self_harm_alert,
        pessoaAutolesaoAlerta: perfil.pessoa_autolesao_alerta,
      };
      const mudancas = mudancasDoCheckin(completas, seguranca, anterior, flags, "2026-12-07T00:00:00.000Z");
      perfil = { ...perfil, ...mudancas };
      anterior = completas;
      return mudancas;
    },
    get perfil() {
      return perfil;
    },
    get cautela() {
      return perfil.caution_mode || perfil.caution_diagnostico;
    },
  };
}

test("a tela da casa tem as 4 perguntas obrigatórias, com as opções do briefing", () => {
  assert.deepEqual(
    PERGUNTAS_CASA.map((pergunta) => [pergunta.id, pergunta.opcoes.map((opcao) => opcao.id)]),
    [
      ["casa_agressao", ["nao", "sim"]],
      ["casa_medo", ["nao", "as_vezes", "sim"]],
      ["casa_ameacas", ["nao", "sim"]],
      ["casa_pessoa_autolesao", ["nao", "sim"]],
    ],
  );
  assert.deepEqual(sanitizarCasa(CASA_LIMPA), CASA_LIMPA);
  for (const chave of Object.keys(CASA_LIMPA)) {
    const semUma = { ...CASA_LIMPA };
    delete semUma[chave];
    assert.equal(sanitizarCasa(semUma), null, `sem ${chave} passou`);
  }
  assert.equal(sanitizarCasa({ ...CASA_LIMPA, casa_agressao: "as_vezes" }), null);
  assert.equal(sanitizarCasa({ ...CASA_LIMPA, casa_medo: "talvez" }), null);
  assert.equal(sanitizarCasa(null), null);
});

test("check-in: cada resposta da casa liga o estado certo", () => {
  const casos = [
    // [respostas, safety_mode, caution_mode, pessoa_autolesao_alerta]
    [CASA_LIMPA, false, false, false],
    [{ ...CASA_LIMPA, casa_agressao: "sim" }, true, false, false],
    [{ ...CASA_LIMPA, casa_medo: "sim" }, true, false, false],
    [{ ...CASA_LIMPA, casa_medo: "as_vezes" }, false, true, false],
    [{ ...CASA_LIMPA, casa_ameacas: "sim" }, false, true, false],
    [{ ...CASA_LIMPA, casa_pessoa_autolesao: "sim" }, false, false, true],
    [{ ...CASA_LIMPA, adiar: "tenso" }, false, true, false],
  ];
  for (const [respostas, safety, cautela, alerta] of casos) {
    const caso = JSON.stringify(respostas);
    const perfil = novoPerfil();
    const mudancas = perfil.checkin(respostas);
    assert.equal(perfil.perfil.safety_mode, safety, `safety_mode em ${caso}`);
    assert.equal(perfil.perfil.caution_mode, cautela, `caution_mode em ${caso}`);
    assert.equal(perfil.perfil.pessoa_autolesao_alerta, alerta, `pessoa_autolesao_alerta em ${caso}`);
    assert.equal(perfil.perfil.pessoa_autolesao_historico, alerta, `pessoa_autolesao_historico em ${caso}`);
    if (alerta) assert.equal(mudancas.pessoa_autolesao_alerta_em, "2026-12-07T00:00:00.000Z");
    // O check-in nunca mexe na cautela do diagnóstico, e a casa nunca mexe nas self_harm_* (do familiar).
    assert.ok(!("caution_diagnostico" in mudancas), caso);
    for (const chave of Object.keys(mudancas)) assert.ok(!chave.startsWith("self_harm"), `${caso} mexeu em ${chave}`);
  }
});

test("check-in: a cautela do check-in desliga depois de 2 check-ins limpos seguidos", () => {
  const perfil = novoPerfil();
  perfil.checkin({ ...CASA_LIMPA, casa_medo: "as_vezes" });
  assert.equal(perfil.cautela, true);
  perfil.checkin(CASA_LIMPA);
  assert.equal(perfil.cautela, true, "desligou com 1 check-in limpo");
  perfil.checkin(CASA_LIMPA);
  assert.equal(perfil.perfil.caution_mode, false, "não desligou com 2 check-ins limpos");
  assert.equal(perfil.cautela, false);

  // Um sinal no meio recomeça a contagem.
  const outro = novoPerfil();
  outro.checkin({ ...CASA_LIMPA, casa_ameacas: "sim" });
  outro.checkin(CASA_LIMPA);
  outro.checkin({ ...CASA_LIMPA, adiar: "tenso" });
  outro.checkin(CASA_LIMPA);
  assert.equal(outro.perfil.caution_mode, true);
  outro.checkin(CASA_LIMPA);
  assert.equal(outro.perfil.caution_mode, false);
});

test("check-in: a cautela do diagnóstico não desliga com check-ins limpos", () => {
  const perfil = novoPerfil({ caution_diagnostico: true });
  for (let semana = 0; semana < 4; semana += 1) {
    perfil.checkin(CASA_LIMPA);
    assert.equal(perfil.perfil.caution_diagnostico, true);
    assert.equal(perfil.cautela, true, `cautela somada desligou na semana ${semana + 1}`);
  }

  // Com as duas ligadas, os check-ins limpos desligam só o caution_mode.
  const ambas = novoPerfil({ caution_diagnostico: true });
  ambas.checkin({ ...CASA_LIMPA, casa_medo: "as_vezes" });
  ambas.checkin(CASA_LIMPA);
  ambas.checkin(CASA_LIMPA);
  assert.equal(ambas.perfil.caution_mode, false);
  assert.equal(ambas.perfil.caution_diagnostico, true);
  assert.equal(ambas.cautela, true);
});

test("check-in: o safety_mode nunca desliga pelo check-in", () => {
  const ligadoPeloCheckin = novoPerfil();
  ligadoPeloCheckin.checkin({ ...CASA_LIMPA, casa_agressao: "sim" });
  const ligadoPeloDiagnostico = novoPerfil({ safety_mode: true });
  for (const perfil of [ligadoPeloCheckin, ligadoPeloDiagnostico]) {
    for (let semana = 0; semana < 4; semana += 1) {
      const mudancas = perfil.checkin(CASA_LIMPA);
      assert.ok(!("safety_mode" in mudancas));
      assert.equal(perfil.perfil.safety_mode, true);
    }
  }
});

test("check-in: o alerta da pessoa liga com Sim, desliga com Não e o histórico fica", () => {
  const perfil = novoPerfil();
  perfil.checkin({ ...CASA_LIMPA, casa_pessoa_autolesao: "sim" });
  assert.equal(perfil.perfil.pessoa_autolesao_alerta, true);
  assert.equal(perfil.perfil.pessoa_autolesao_historico, true);
  perfil.checkin(CASA_LIMPA);
  assert.equal(perfil.perfil.pessoa_autolesao_alerta, false);
  assert.equal(perfil.perfil.pessoa_autolesao_historico, true);
  // O alerta do diagnóstico (pessoa_autolesao = recente) também desliga só pelo check-in.
  const doDiagnostico = novoPerfil({ pessoa_autolesao_alerta: true, pessoa_autolesao_historico: true });
  doDiagnostico.checkin(CASA_LIMPA);
  assert.equal(doDiagnostico.perfil.pessoa_autolesao_alerta, false);
  assert.equal(doDiagnostico.perfil.pessoa_autolesao_historico, true);
});

test("check-in: a pergunta do familiar mexe só nas self_harm_*, nunca nas pessoa_autolesao_*", () => {
  const perfil = novoPerfil();
  const mudancas = perfil.checkin(CASA_LIMPA, "sim_voltou");
  assert.equal(perfil.perfil.self_harm_alert, true);
  assert.equal(perfil.perfil.self_harm_history, true);
  for (const chave of Object.keys(mudancas)) assert.ok(!chave.startsWith("pessoa_autolesao"), `mexeu em ${chave}`);
  perfil.checkin(CASA_LIMPA, "nao");
  assert.equal(perfil.perfil.self_harm_alert, false);
  assert.equal(perfil.perfil.self_harm_history, true);
});

// ===== Bloqueio em safety_mode (a regra está em lib/familia/acesso-modulo.ts e no POST do simulador) =====

function frontmatter(caminho) {
  const bloco = ler(caminho).match(/^---\r?\n([\s\S]*?)\r?\n---/);
  assert.ok(bloco, `${caminho} sem frontmatter`);
  const linha = bloco[1].match(/^bloqueado_em_modo_seguranca:\s*(\S+)/m);
  return linha?.[1];
}

test("em safety_mode, os módulos 3, 4, 5, 6 e 8 e todos os treinos ficam bloqueados", () => {
  const BLOQUEADOS = new Set([3, 4, 5, 6, 8]);
  const modulos = readdirSync(raiz("content/familia/modulos")).filter((arquivo) => /^modulo-\d+\.md$/.test(arquivo));
  assert.equal(modulos.length, 8);
  for (const arquivo of modulos) {
    const numero = Number(arquivo.match(/\d+/)[0]);
    assert.equal(frontmatter(`content/familia/modulos/${arquivo}`), BLOQUEADOS.has(numero) ? "true" : "false", arquivo);
  }
  const cenarios = readdirSync(raiz("content/familia/cenarios")).filter((arquivo) => arquivo.endsWith(".md"));
  assert.ok(cenarios.length >= 6);
  for (const arquivo of cenarios) assert.equal(frontmatter(`content/familia/cenarios/${arquivo}`), "true", arquivo);
});

// ===== Textos novos da N15 =====

const GENERO = [/\(a\)/i, /\(ã\)/i, /\(o\)/i, /\(as\)/i, /\(os\)/i];
const semComentarioTsx = (texto) => texto.replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

function conferirTexto(origem, texto) {
  const minusculo = texto.toLowerCase();
  for (const palavra of PALAVRAS_PROIBIDAS) assert.ok(!minusculo.includes(palavra), `${origem} contém "${palavra}"`);
  for (const padrao of GENERO) assert.ok(!padrao.test(minusculo), `${origem} marca gênero com ${padrao}`);
}

test("os textos novos da N15 não têm travessão, palavra proibida nem gênero com parênteses", () => {
  for (const chave of ["agressao_fisica", "medo_agressao", "ameacas", "pessoa_autolesao"]) {
    const pergunta = PERGUNTAS.find((item) => item.chave === chave);
    conferirTexto(chave, [pergunta.titulo, ...pergunta.opcoes.map((opcao) => opcao.rotulo)].join(" "));
  }
  for (const id of ["SEGURANCA_PRIMEIRO", "ALERTA_AUTOLESAO_PESSOA"]) conferirTexto(id, blocos.get(id).join(" "));
  conferirTexto("TEXTOS_AUTOLESAO_PESSOA", Object.values(TEXTOS_AUTOLESAO_PESSOA).join(" "));
  conferirTexto("PERGUNTAS_CASA", PERGUNTAS_CASA.map((pergunta) => [pergunta.pergunta, ...pergunta.opcoes.map((opcao) => opcao.rotulo)].join(" ")).join(" "));
  conferirTexto("TEXTOS_CHECKIN", Object.values(TEXTOS_CHECKIN).filter((valor) => typeof valor === "string").join(" "));
  for (const arquivo of ["app/familia/programa/PainelCliente.tsx", "app/familia/programa/checkin/CheckinCliente.tsx"]) {
    conferirTexto(arquivo, semComentarioTsx(ler(arquivo)));
  }
});
