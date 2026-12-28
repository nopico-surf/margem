// Testes da primeira sessão paga do Prumo (fila docs/prumo/P2-P4-fila.md, P4-T03): os dois e-mails sem as palavras
// proibidas, o do profissional sem dado da pessoa, o resumo montado no aparelho e a rota sem Mixpanel de conteúdo.
// Roda com `npm test`.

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

const { emailParaMargem, emailParaProfissional, montarResumo, reais, TEXTOS_SESSAO_PRUMO } = await import("../lib/prumo/sessao.ts");
const { mensagemDaPrimeiraSessao } = await import("../lib/consulta/agendamento.ts");

const PROIBIDAS = [/prumo/i, /álcool/i, /alcool/i, /droga/i, /aposta/i, /\buso\b/i, /—/];

function conferir(texto) {
  for (const proibida of PROIBIDAS) assert.ok(!proibida.test(texto), `${proibida} em: ${texto}`);
}

test("os dois e-mails não citam o programa, uso, substância, aposta nem travessão", () => {
  const margem = emailParaMargem({ profissional: "Ana Souza", valor: 150, primeiroNome: "Bia", whatsapp: "11999990000" });
  const profissional = emailParaProfissional({ valor: 150 });
  for (const email of [margem, profissional]) conferir([email.assunto, ...email.paragrafos].join("\n"));
});

test("o e-mail da Margem leva profissional, valor, primeiro nome e WhatsApp, com o texto da fila", () => {
  const { assunto, paragrafos } = emailParaMargem({ profissional: "Ana Souza", valor: 150, primeiroNome: "Bia", whatsapp: "11999990000" });
  assert.equal(assunto, "Primeira sessão paga: Ana Souza");
  assert.equal(
    paragrafos.join(" "),
    "Uma pessoa de um programa da Margem escolheu Ana Souza para a primeira sessão, que já está paga. Valor da sessão: R$ 150. Primeiro nome: Bia. WhatsApp: 11999990000. A pessoa combina o horário direto com o profissional.",
  );
});

test("o e-mail do profissional tem o assunto da fila e nenhum dado da pessoa", () => {
  const { assunto, paragrafos } = emailParaProfissional({ valor: 150.5, nome: "Bia", whatsapp: "11999990000" });
  assert.equal(assunto, "Você recebeu uma sessão paga pela Margem");
  assert.equal(
    paragrafos.join(" "),
    "Uma pessoa de um programa da Margem escolheu você para a primeira sessão. A sessão já está paga, no valor de R$ 150,50, e o repasse é feito pela Margem. A pessoa vai falar com você no WhatsApp para combinar o horário.",
  );
  assert.ok(!/Bia|11999990000/.test(paragrafos.join(" ")));
});

test("o valor sai em reais, com vírgula quando tem centavos", () => {
  assert.equal(reais(150), "150");
  assert.equal(reais(97.9), "97,90");
});

test("os textos da tela e a mensagem ao psicólogo não têm palavra proibida nem travessão", () => {
  conferir(TEXTOS_SESSAO_PRUMO.nivel1);
  conferir(TEXTOS_SESSAO_PRUMO.menores);
  conferir(TEXTOS_SESSAO_PRUMO.baixarResumo);
  conferir(TEXTOS_SESSAO_PRUMO.depois("Ana"));
  conferir(mensagemDaPrimeiraSessao("Ana Souza", { seg: [18] }));
  assert.equal(TEXTOS_SESSAO_PRUMO.depois("Ana"), "Falta combinar o dia e o horário. Chame Ana no WhatsApp: a mensagem já vai com seus dias e horários.");
});

test("o resumo traz meta, mapa do uso e plano da vontade, sem as respostas de segurança", () => {
  const resumo = montarResumo(
    { objetivo: "usar_menos", substancias: ["alcool"], frequencia: "semanal", gatilhos: ["estresse"], autolesao: "frequente", abstinencia: "sim" },
    { plano: { quando: "Depois do trabalho", na_hora: ["Esperar 15 minutos"], contatos: [{ nome: "Maria", telefone: "11988887777" }], motivo: "Minha filha", frase: "Passa" }, gatilho: null, opcoes: [], pendentes: [] },
  );
  for (const parte of ["Meta", "Mapa do uso", "Plano para a vontade", "Depois do trabalho", "Maria", "Minha filha"]) assert.ok(resumo.includes(parte), parte);
  assert.ok(!/autolesao|abstinencia|frequente/i.test(resumo));
  assert.equal(montarResumo(null, null), "");
});

test("a rota e a tela do resumo não mandam nada ao servidor nem ao Mixpanel", () => {
  const tela = readFileSync(new URL("app/prumo/programa/sessao/SessaoPrumo.tsx", RAIZ), "utf8");
  const baixar = tela.slice(tela.indexOf("function baixarResumo"), tela.indexOf("if (!pronto)"));
  assert.ok(!/fetch|chamarApi|track/.test(baixar));
  assert.ok(!/from "@\/lib\/mixpanel"/.test(tela));
  const rota = readFileSync(new URL("app/api/prumo/sessao/route.ts", RAIZ), "utf8");
  assert.ok(!/familia_primeira_sessao|familia_perfis|familia_plano/.test(rota));
  assert.match(rota, /prumo_primeira_sessao/);
});
