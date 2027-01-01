// Testes da lista e das campanhas de /admin/pessoas. Roda com `npm test`.
import { test } from "node:test";
import assert from "node:assert/strict";

const { chamadaHaPouco, montarPessoas, pessoasDaCampanha, ultimoContato } = await import("../lib/prumo/admin.ts");

const contato = (email, whatsapp) => ({ nome: email, email, whatsapp, criadoEm: "2026-12-30T15:00:00Z", origem: null, entrada: null });
const paciente = (nome, whatsapp, pagou = null) => ({
  nome,
  email: null,
  whatsapp,
  criadoEm: "2026-12-01T15:00:00Z",
  primeiroPagamentoEm: pagou,
  // "Ana S." e "Teste" são da terapia; "Caio" não disse o que procura.
  procura: nome === "Caio" ? null : "psicologia",
});
const pessoas = montarPessoas(
  {
    contatos: [contato("ana@x.com", "+5511911111111"), contato("bia@x.com", "+5511922222222"), contato("admin@x.com", "+5511933333333")],
    perfis: [{ userId: "u1", nome: "Ana", email: "ana@x.com", whatsapp: null, criadoEm: "2026-12-30T16:00:00Z" }],
    progresso: [{ userId: "u1", modulo: 8, concluidoEm: "2026-12-31T10:00:00Z" }],
    pacientes: [paciente("Ana S.", "5511911111111", "2026-12-31T12:00:00Z"), paciente("Caio", "5511944444444"), paciente("Teste", "5511933333333")],
    foraDaConta: ["admin@x.com"],
  },
  "2027-01-01",
);
const nomes = (lista) => lista.map((p) => p.chave).sort();

test("junta Prumo e terapia pelo WhatsApp, sem as contas de fora", () => {
  assert.deepEqual(nomes(pessoas), ["5511911111111", "5511922222222", "5511944444444"]);
  const ana = pessoas.find((p) => p.chave === "5511911111111");
  assert.deepEqual([ana.prumo, ana.terapia, ana.concluiu], [true, true, true]);
});

test("separa terapia de psiquiatria, com o dia do cadastro em cada serviço", () => {
  const dados = {
    contatos: [],
    perfis: [],
    progresso: [],
    pacientes: [
      { ...paciente("Duda", "5511955555555"), especialidade: "psiquiatra", procura: "psicologia" },
      { ...paciente("Duda", "5511955555555"), criadoEm: "2026-12-05T15:00:00Z", especialidade: null, procura: "psicologia" },
      { ...paciente("Edu", "5511966666666"), procura: null },
    ],
    foraDaConta: [],
  };
  const [duda, edu] = ["5511955555555", "5511966666666"].map((chave) => montarPessoas(dados, "2027-01-01").find((p) => p.chave === chave));
  assert.deepEqual([duda.terapia, duda.psiquiatria], [true, true]);
  assert.deepEqual(duda.servicos, [
    { nome: "Psiquiatria", desde: "2026-12-01T15:00:00Z" },
    { nome: "Terapia", desde: "2026-12-05T15:00:00Z" },
  ]);
  assert.deepEqual([edu.terapia, edu.psiquiatria, edu.servicos[0].nome], [false, false, "Atendimento"]);
});

test("campanha filtra por público e origem, e mantém quem já foi marcado", () => {
  const campanha = { id: "c1", nome: "Entrar", publico: "nao_entrou", origem: "prumo" };
  assert.deepEqual(nomes(pessoasDaCampanha(pessoas, campanha, [])), ["5511922222222"]);
  const registros = [{ campanhaId: "c1", pessoa: "5511911111111", contatadoEm: "2026-12-31", aceitou: true, anotacao: null }];
  assert.deepEqual(nomes(pessoasDaCampanha(pessoas, campanha, registros)), ["5511911111111", "5511922222222"]);
  assert.deepEqual(ultimoContato("5511911111111", [campanha], registros), { campanha: "Entrar", dia: "2026-12-31" });
});

test("não repete mensagem para quem foi chamado dentro do prazo escolhido", () => {
  assert.equal(chamadaHaPouco("2026-12-26", "2027-01-01", 7), true);
  assert.equal(chamadaHaPouco("2026-12-25", "2027-01-01", 7), false);
  assert.equal(chamadaHaPouco("2026-12-25", "2027-01-01", 15), true);
  assert.equal(chamadaHaPouco("2027-01-01", "2027-01-01", 0), false);
});
