// Testes do painel do mês (fila docs/pacientes/P1-fila.md, T08). Critérios de aceite cobertos:
// 1. 5 contatos, 3 fecharam, 1 não fechou por preço, 1 por rede pública: 5, 3, 60%, Não fecharam 1 (preço),
//    Rede pública 1;
// 2. trocar o mês muda os números, e "Ativos agora" some nos meses passados;
// 3. os filtros valem para todos os números e para a tabela.
// Roda com `npm test`. O Node lê os .ts direto (tira os tipos).

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";

// painel.ts importa "./admin" sem extensão, como o resto do app. O Node precisa dela.
registerHooks({
  resolve(especificador, contexto, proximo) {
    const doPainel = especificador === "./admin" && contexto.parentURL?.endsWith("/lib/pacientes/painel.ts");
    return proximo(doPainel ? "./admin.ts" : especificador, contexto);
  },
});

const { mesesDoPainel, montarPainel, rotuloDoMes } = await import("../lib/pacientes/painel.ts");

const HOJE = "2026-12-20";
const ANA = { id: "prof-ana", nome: "Ana Souza", especialidade: "psiquiatra", prazoDias: 90 };
const BIA = { id: "prof-bia", nome: "Beatriz Lima", especialidade: "psicologo", prazoDias: 30 };
const SEM_NINGUEM = { id: "prof-caio", nome: "Caio Reis", especialidade: "psicologo", prazoDias: 30 };

const dia = (data) => `${data}T15:00:00Z`;

function paciente(id, mais = {}) {
  return {
    id,
    nome: `Pessoa ${id}`,
    profissionalId: ANA.id,
    status: "ativo",
    statusDesde: dia("2026-12-05"),
    statusDefinidoPor: "sistema",
    ultimoPagamentoEm: null,
    pausaAte: null,
    criadoEm: dia("2026-12-02"),
    primeiroPagamentoEm: null,
    procura: null,
    ...mais,
  };
}

const pagou = (data) => ({ primeiroPagamentoEm: dia(data), ultimoPagamentoEm: dia(data) });
const pagamento = (profissionalId, data, valorCentavos = 20000, repasseCentavos = 16924) => ({
  profissionalId,
  valorCentavos,
  repasseCentavos,
  pagoEm: dia(data),
});
const mudanca = (pacienteId, statusDepois, data, motivo = null) => ({ pacienteId, statusDepois, motivo, criadoEm: dia(data) });

// O exemplo do critério de aceite.
const EXEMPLO = {
  profissionais: [ANA, BIA, SEM_NINGUEM],
  pacientes: [
    paciente("1", pagou("2026-12-03")),
    paciente("2", pagou("2026-12-04")),
    paciente("3", { profissionalId: BIA.id, status: "pausa", pausaAte: "2027-01-10", ...pagou("2026-12-06") }),
    paciente("4", { status: "nao_fechou" }),
    paciente("5", { profissionalId: null, status: "nao_fechou" }),
  ],
  mudancas: [mudanca("4", "nao_fechou", "2026-12-08", "preco"), mudanca("5", "nao_fechou", "2026-12-09", "rede_publica")],
  pagamentos: [pagamento(ANA.id, "2026-12-03"), pagamento(ANA.id, "2026-12-04"), pagamento(BIA.id, "2026-12-06", 10000, 8462)],
};

const SEM_FILTRO = { mes: "2026-12", profissionalId: "", especialidade: "" };
const numeros = (filtros = {}, dados = EXEMPLO) => montarPainel(dados, { ...SEM_FILTRO, ...filtros }, HOJE).numeros;

test("exemplo do critério de aceite: 5, 3, 60%, 1 por preço e 1 rede pública", () => {
  const n = numeros();
  assert.equal(n.novosContatos, 5);
  assert.equal(n.fecharam, 3);
  assert.equal(n.conversao, 60);
  assert.equal(n.naoFecharam, 1);
  assert.deepEqual(n.motivos, [{ motivo: "preco", quantidade: 1 }]);
  assert.equal(n.redePublica, 1);
  assert.equal(n.ativosAgora, 3);
  assert.equal(n.pagamentos, 3);
  assert.equal(n.somaCentavos, 50000);
  assert.equal(n.taxaCentavos, 3076 * 2 + 1538);
});

test("trocar o mês muda os números e Ativos agora some", () => {
  const n = numeros({ mes: "2026-11" });
  assert.deepEqual(
    [n.novosContatos, n.fecharam, n.conversao, n.naoFecharam, n.redePublica, n.pagamentos, n.somaCentavos, n.taxaCentavos],
    [0, 0, null, 0, 0, 0, 0, 0],
  );
  assert.equal(n.ativosAgora, null);
  for (const linha of montarPainel(EXEMPLO, { ...SEM_FILTRO, mes: "2026-11" }, HOJE).porProfissional) {
    assert.equal(linha.ativosAgora, null);
  }
});

test("inativos e altas contam pelas linhas do histórico no mês", () => {
  const dados = {
    ...EXEMPLO,
    mudancas: [mudanca("1", "inativo", "2026-11-10"), mudanca("1", "inativo", "2026-12-10"), mudanca("2", "alta", "2026-12-11")],
  };
  assert.equal(numeros({}, dados).ficaramInativos, 1);
  assert.equal(numeros({}, dados).alta, 1);
  assert.equal(numeros({ mes: "2026-11" }, dados).ficaramInativos, 1);
  assert.equal(numeros({ mes: "2026-11" }, dados).alta, 0);
});

test("o mês é o de São Paulo", () => {
  // 01/12 às 02:00 UTC ainda é 30/11 em São Paulo.
  const virada = "2026-12-01T02:00:00Z";
  const dados = {
    profissionais: [ANA],
    pacientes: [paciente("1", { criadoEm: virada, primeiroPagamentoEm: virada })],
    mudancas: [mudanca("1", "alta", "2026-12-02")],
    pagamentos: [{ ...pagamento(ANA.id, "2026-12-01"), pagoEm: virada }],
  };
  const novembro = numeros({ mes: "2026-11" }, dados);
  assert.deepEqual([novembro.novosContatos, novembro.fecharam, novembro.pagamentos], [1, 1, 1]);
  const dezembro = numeros({}, dados);
  assert.deepEqual([dezembro.novosContatos, dezembro.fecharam, dezembro.pagamentos, dezembro.alta], [0, 0, 0, 1]);
});

test("conversão olha só os novos contatos do mês", () => {
  const dados = {
    ...EXEMPLO,
    pacientes: [
      paciente("antigo", { criadoEm: dia("2026-11-20"), ...pagou("2026-12-02") }),
      paciente("novo", {}),
    ],
  };
  const n = numeros({}, dados);
  assert.deepEqual([n.novosContatos, n.fecharam, n.conversao], [1, 1, 0]);
});

test("filtro de profissional vale para os números e para a tabela", () => {
  const painel = montarPainel(EXEMPLO, { ...SEM_FILTRO, profissionalId: BIA.id }, HOJE);
  const n = painel.numeros;
  assert.deepEqual([n.novosContatos, n.fecharam, n.conversao, n.ativosAgora, n.naoFecharam, n.redePublica], [1, 1, 100, 1, 0, 0]);
  assert.deepEqual([n.pagamentos, n.somaCentavos, n.taxaCentavos], [1, 10000, 1538]);
  assert.deepEqual(painel.porProfissional.map((linha) => linha.id), [BIA.id]);
});

test("Pacientes por profissional conta todos, menos Não fechou, em qualquer mês", () => {
  for (const mes of ["2026-12", "2026-11"]) {
    const linhas = montarPainel(EXEMPLO, { ...SEM_FILTRO, mes }, HOJE).porProfissional;
    assert.deepEqual(linhas.map((linha) => [linha.id, linha.pacientes]), [[ANA.id, 2], [BIA.id, 1]]);
  }
});

test("filtro de especialidade vale para os números e para a tabela", () => {
  const painel = montarPainel(EXEMPLO, { ...SEM_FILTRO, especialidade: "psiquiatra" }, HOJE);
  const n = painel.numeros;
  assert.deepEqual([n.novosContatos, n.fecharam, n.naoFecharam, n.redePublica, n.pagamentos], [3, 2, 1, 0, 2]);
  assert.deepEqual(painel.porProfissional.map((linha) => linha.id), [ANA.id]);
});

test("contato sem profissional entra na especialidade pelo que procura", () => {
  const semProfissional = (id, procura) => paciente(id, { profissionalId: null, status: "contato", procura });
  const dados = {
    ...EXEMPLO,
    pacientes: [semProfissional("psi", "psicologia"), semProfissional("psiq", "psiquiatria"), semProfissional("?", "nao_sabe")],
    mudancas: [],
    pagamentos: [],
  };
  assert.equal(numeros({}, dados).novosContatos, 3);
  assert.equal(numeros({ especialidade: "psicologo" }, dados).novosContatos, 1);
  assert.equal(numeros({ especialidade: "psiquiatra" }, dados).novosContatos, 1);
  assert.equal(numeros({ especialidade: "assistente_social" }, dados).novosContatos, 0);
  assert.equal(numeros({ especialidade: "psicologo", profissionalId: BIA.id }, dados).novosContatos, 0);
  // Com profissional, vale a especialidade dele, não a procura.
  const comAna = { ...dados, pacientes: [paciente("1", { procura: "psicologia" })] };
  assert.equal(numeros({ especialidade: "psicologo" }, comAna).novosContatos, 0);
});

test("contato sem profissional nem procura só conta sem filtro, e a tabela só tem quem tem paciente ou pagamento", () => {
  const painel = montarPainel(EXEMPLO, SEM_FILTRO, HOJE);
  assert.deepEqual(painel.porProfissional.map((linha) => linha.id), [ANA.id, BIA.id]);
  assert.equal(painel.porProfissional.reduce((soma, linha) => soma + linha.novosContatos, 0), 4);
  assert.equal(painel.numeros.novosContatos, 5);
  assert.equal(numeros({ especialidade: "psicologo" }).redePublica + numeros({ especialidade: "psiquiatra" }).redePublica, 0);
});

test("listas Esfriou e Conferir usam as marcas de hoje e respeitam os filtros", () => {
  const dados = {
    ...EXEMPLO,
    pacientes: [
      paciente("novo", { status: "aguardando_pagamento", statusDesde: dia("2026-12-18") }),
      paciente("esfriou", { status: "aguardando_pagamento", statusDesde: dia("2026-12-01") }),
      paciente("conferir", { profissionalId: BIA.id, statusDefinidoPor: "profissional", ...pagou("2026-10-01") }),
      paciente("em dia", { statusDefinidoPor: "profissional", ...pagou("2026-12-01") }),
    ],
  };
  const painel = montarPainel(dados, { ...SEM_FILTRO, mes: "2026-11" }, HOJE);
  assert.deepEqual(painel.esfriou.map((p) => p.id), ["esfriou"]);
  assert.deepEqual(painel.conferir.map((p) => p.id), ["conferir"]);
  const daBia = montarPainel(dados, { ...SEM_FILTRO, profissionalId: BIA.id }, HOJE);
  assert.deepEqual(daBia.esfriou, []);
  assert.deepEqual(daBia.conferir.map((p) => p.id), ["conferir"]);
});

test("meses do seletor vão do atual até o primeiro com dado", () => {
  const dados = { ...EXEMPLO, pacientes: [paciente("1", { criadoEm: dia("2026-10-15") })] };
  assert.deepEqual(mesesDoPainel(dados, "2027-01-05"), ["2027-01", "2026-12", "2026-11", "2026-10"]);
  assert.deepEqual(mesesDoPainel({ profissionais: [], pacientes: [], mudancas: [], pagamentos: [] }, HOJE), ["2026-12"]);
  assert.equal(rotuloDoMes("2026-12"), "Dezembro de 2026");
});

test("a página confere o admin e a tela não põe nome na URL", () => {
  const ler = (caminho) => readFileSync(fileURLToPath(new URL(caminho, import.meta.url)), "utf8");
  assert.match(ler("../app/admin/painel/page.tsx"), /await exigirAdmin\(\)/);
  const tela = ler("../app/admin/painel/PainelCliente.tsx");
  assert.deepEqual(tela.match(/href=\{`[^`]*`\}/g), ["href={`/admin/pacientes?paciente=${paciente.id}`}"]);
});
