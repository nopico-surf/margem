// Testes da tela /profissional/pacientes (fila docs/pacientes/P1-fila.md, T09). Critérios de aceite:
// 1. o profissional vê só os pacientes e pagamentos dele (leituras com colunas pelo nome e filtradas; a
//    barreira de verdade é a RLS da 0068, testada em scripts/pacientes-acesso.test.mjs);
// 2. cada ação muda o status só por profissional_mudar_status;
// 3. pausa de mais de 90 dias não é aceita;
// 4. o resumo bate com a soma da aba Pagamentos, no mês de São Paulo.
// Roda com `npm test`. O Node lê os .ts direto (tira os tipos).

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";

// profissional.ts importa os vizinhos sem extensão, como o resto do app: aqui o Node ganha o ".ts".
registerHooks({
  resolve(especificador, contexto, proximo) {
    const vizinho = especificador.startsWith("./") && !/\.\w+$/.test(especificador) && contexto.parentURL?.includes("/lib/pacientes/");
    return proximo(vizinho ? `${especificador}.ts` : especificador, contexto);
  },
});

const {
  ACOES_DO_STATUS,
  GRUPOS,
  ROTULO_ACAO,
  STATUS_DA_ACAO,
  agrupar,
  botaoDePausa,
  lerPacientes,
  lerPagamentos,
  limitesDaPausa,
  mudarStatusPeloProfissional,
  pausaValida,
  resumoDoMes,
  textoDaConfirmacao,
  textoDoResumo,
  textoDoStatus,
} = await import("../lib/pacientes/profissional.ts");
const { profissionalPodeMudar } = await import("../lib/pacientes/acesso.ts");
const { STATUS_PACIENTE } = await import("../lib/pacientes/regras.ts");

const HOJE = "2026-12-10";
const PACIENTE_ID = "11111111-1111-4111-8111-111111111111";
const ler = (caminho) => readFileSync(fileURLToPath(new URL(`../${caminho}`, import.meta.url)), "utf8");
const semNbsp = (texto) => texto.replace(/ /g, " ");

const paciente = (id, status, extra = {}) => ({
  id,
  nome: `Pessoa ${id}`,
  whatsapp: "5511987654321",
  status,
  pausaAte: null,
  primeiroPagamentoEm: null,
  ultimoPagamentoEm: null,
  ...extra,
});

test("grupos na ordem da fila, só os que têm alguém, sem contato nem nao_fechou", () => {
  const pacientes = STATUS_PACIENTE.map((status, indice) => paciente(String(indice), status));
  const grupos = agrupar(pacientes);
  assert.deepEqual(
    grupos.map((grupo) => grupo.titulo),
    ["Ativos", "Em pausa", "Aguardando pagamento", "Encaminhados pela Margem", "Inativos", "Alta e encerrados"],
  );
  const visiveis = grupos.flatMap((grupo) => grupo.pacientes.map((p) => p.status));
  assert.ok(!visiveis.includes("contato") && !visiveis.includes("nao_fechou"));
  assert.deepEqual(GRUPOS.filter((grupo) => grupo.fechado).map((grupo) => grupo.titulo), ["Alta e encerrados"]);
  assert.deepEqual(agrupar([]), []);
});

test("ações por status são as da fila e todas passam na regra do banco", () => {
  const rotulos = (status) => (ACOES_DO_STATUS[status] ?? []).map((acao) => ROTULO_ACAO[acao]);
  assert.deepEqual(rotulos("ativo"), ["Marcar alta", "Pausar", "Encerrar"]);
  assert.deepEqual(rotulos("pausa"), ["Marcar alta", "Encerrar", "Reativar"]);
  assert.deepEqual(rotulos("inativo"), ["Reativar", "Marcar alta", "Encerrar"]);
  assert.deepEqual(rotulos("alta"), ["Reativar"]);
  assert.deepEqual(rotulos("encerrou"), ["Reativar"]);
  for (const status of ["contato", "encaminhado", "aguardando_pagamento", "nao_fechou"]) assert.deepEqual(rotulos(status), []);
  for (const [status, acoes] of Object.entries(ACOES_DO_STATUS)) {
    for (const acao of acoes) assert.ok(profissionalPodeMudar(status, STATUS_DA_ACAO[acao]), `${status} ${acao}`);
  }
});

test("textos da fila", () => {
  assert.equal(textoDoStatus({ status: "pausa", pausaAte: "2027-01-05" }), "Em pausa até 05/01/2027");
  assert.equal(textoDoStatus({ status: "encaminhado", pausaAte: null }), "Encaminhado pela Margem");
  assert.equal(textoDoStatus({ status: "encerrou", pausaAte: null }), "Encerrado");
  assert.equal(textoDaConfirmacao("alta", "Ana").pergunta, "Marcar alta de Ana? A pessoa sai dos ativos. Se pagar de novo, volta sozinha.");
  assert.equal(textoDaConfirmacao("encerrar", "Ana").botao, "Encerrar acompanhamento");
  assert.equal(textoDaConfirmacao("reativar", "Ana").botao, "Reativar acompanhamento");
  assert.equal(botaoDePausa("2027-01-05"), "Pausar até 05/01/2027");
});

test("pausa de amanhã até 90 dias", () => {
  assert.deepEqual(limitesDaPausa(HOJE), { min: "2026-12-11", max: "2027-03-10" });
  assert.ok(pausaValida("2026-12-11", HOJE));
  assert.ok(pausaValida("2027-03-10", HOJE));
  assert.ok(!pausaValida("2027-03-11", HOJE), "91 dias");
  assert.ok(!pausaValida(HOJE, HOJE));
  assert.ok(!pausaValida("", HOJE));
});

function bancoDaAcao(erro = null) {
  const chamadas = [];
  return {
    chamadas,
    supabase: {
      async rpc(nome, parametros) {
        chamadas.push([nome, parametros]);
        return { data: null, error: erro };
      },
      from() {
        throw new Error("a ação não escreve direto em tabela");
      },
    },
  };
}

test("cada ação chama só profissional_mudar_status", async () => {
  for (const [acao, status] of Object.entries(STATUS_DA_ACAO)) {
    const { chamadas, supabase } = bancoDaAcao();
    const pausaAte = acao === "pausar" ? "2027-01-05" : "";
    assert.equal(await mudarStatusPeloProfissional(supabase, PACIENTE_ID, status, pausaAte, HOJE), true);
    assert.deepEqual(chamadas, [
      ["profissional_mudar_status", { p_paciente_id: PACIENTE_ID, p_novo_status: status, p_pausa_ate: pausaAte || null }],
    ]);
  }
});

test("ação inválida não chega ao banco, e erro do banco devolve false", async () => {
  const { chamadas, supabase } = bancoDaAcao();
  assert.equal(await mudarStatusPeloProfissional(supabase, "x", "alta", "", HOJE), false);
  assert.equal(await mudarStatusPeloProfissional(supabase, PACIENTE_ID, "nao_fechou", "", HOJE), false);
  assert.equal(await mudarStatusPeloProfissional(supabase, PACIENTE_ID, "pausa", "2027-03-11", HOJE), false);
  assert.equal(await mudarStatusPeloProfissional(supabase, PACIENTE_ID, "pausa", "", HOJE), false);
  assert.deepEqual(chamadas, []);

  const comErro = bancoDaAcao({ message: "paciente_nao_encontrado" });
  const original = console.error;
  console.error = () => {};
  try {
    assert.equal(await mudarStatusPeloProfissional(comErro.supabase, PACIENTE_ID, "alta", "", HOJE), false);
  } finally {
    console.error = original;
  }
});

function bancoDeLeitura(linhas) {
  const consultas = [];
  return {
    consultas,
    supabase: {
      from(tabela) {
        const consulta = { tabela, colunas: "", filtros: [], ordem: [] };
        consultas.push(consulta);
        const construtor = {
          select(colunas) {
            consulta.colunas = colunas;
            return construtor;
          },
          eq(coluna, valor) {
            consulta.filtros.push([coluna, valor]);
            return construtor;
          },
          order(coluna, opcoes) {
            consulta.ordem.push([coluna, opcoes?.ascending !== false]);
            return construtor;
          },
          async range(de, ate) {
            return { data: linhas[tabela].slice(de, ate + 1), error: null };
          },
        };
        return construtor;
      },
    },
  };
}

test("leituras: colunas pelo nome, só do profissional, só pagos, do mais novo ao mais antigo", async () => {
  const { consultas, supabase } = bancoDeLeitura({
    pacientes: [{ id: "a", nome: "Ana", whatsapp: "5511987654321", status: "ativo", pausa_ate: null }],
    pagamentos_consulta: [
      { id: "p1", paciente_id: "a", valor_centavos: 20000, repasse_centavos: 16924, pago_em: "2026-12-05T12:00:00Z" },
      { id: "p2", paciente_id: null, valor_centavos: 15000, repasse_centavos: 12693, pago_em: "2026-11-05T12:00:00Z" },
    ],
  });
  const pacientes = await lerPacientes(supabase, "prof-1");
  const pagamentos = await lerPagamentos(supabase, "prof-1", pacientes);
  assert.deepEqual(
    pagamentos.map((p) => p.nome),
    ["Ana", ""],
  );
  for (const consulta of consultas) {
    assert.ok(consulta.colunas && !consulta.colunas.includes("*"), consulta.tabela);
    assert.ok(consulta.filtros.some(([coluna, valor]) => coluna === "profissional_id" && valor === "prof-1"), consulta.tabela);
  }
  assert.ok(consultas[1].filtros.some(([coluna, valor]) => coluna === "status" && valor === "pago"));
  assert.deepEqual(consultas[1].ordem[0], ["pago_em", false]);
  assert.ok(!/asaas|\bforma\b/.test(consultas[1].colunas));
});

test("leitura que falha lança, em vez de mostrar lista vazia", async () => {
  const falha = { select: () => falha, eq: () => falha, order: () => falha, range: async () => ({ data: null, error: { message: "fora" } }) };
  await assert.rejects(lerPacientes({ from: () => falha }, "prof-1"), /fora/);
});

test("o resumo bate com a soma dos pagamentos do mês, no fuso de São Paulo", () => {
  const pagamentos = [
    { pagoEm: "2026-12-09T15:00:00Z", repasseCentavos: 16924 },
    // 1º de dezembro, 00:30 em São Paulo.
    { pagoEm: "2026-12-01T03:30:00Z", repasseCentavos: 10000 },
    // Ainda 30 de novembro em São Paulo.
    { pagoEm: "2026-12-01T01:00:00Z", repasseCentavos: 99999 },
    { pagoEm: null, repasseCentavos: 5 },
  ];
  const pacientes = [
    paciente("a", "ativo", { primeiroPagamentoEm: "2026-12-01T03:30:00Z" }),
    paciente("b", "ativo", { primeiroPagamentoEm: "2026-12-01T01:00:00Z" }),
    paciente("c", "pausa"),
    paciente("d", "alta", { primeiroPagamentoEm: "2026-12-09T15:00:00Z" }),
  ];
  const resumo = resumoDoMes(pacientes, pagamentos, HOJE);
  assert.deepEqual(resumo, { ativos: 2, novos: 2, recebidoCentavos: 26924 });
  assert.equal(semNbsp(textoDoResumo(resumo)), "Este mês: 2 ativos, 2 novos, R$ 269,24 recebidos");
});

test("a página lê com a sessão, a action confere o profissional e não há travessão", () => {
  const pagina = ler("app/profissional/pacientes/page.tsx");
  assert.match(pagina, /await exigirProfissional\(\)/);
  // A service role só lê a especialidade da própria linha.
  assert.deepEqual(pagina.match(/servidor\??\.from\("[a-z_]+"\)/g), ['servidor?.from("profissionais_cadastrados")']);
  assert.doesNotMatch(ler("lib/pacientes/profissional.ts"), /getServerClient|SERVICE_ROLE/);
  const acoes = ler("app/profissional/pacientes/acoes.ts");
  assert.match(acoes, /^"use server";/);
  assert.equal(acoes.match(/export async function/g).length, acoes.match(/await exigirProfissional\(\)/g).length);
  assert.doesNotMatch(acoes, /getServerClient/);
  for (const arquivo of ["page.tsx", "acoes.ts", "PacientesProfissionalCliente.tsx", "pacientes.css"]) {
    assert.ok(!ler(`app/profissional/pacientes/${arquivo}`).includes("—"), arquivo);
  }
  assert.ok(!ler("lib/pacientes/profissional.ts").includes("—"));
});
