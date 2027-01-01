// Testes da lista e das campanhas de /admin/pessoas. Roda com `npm test`.
import { test } from "node:test";
import assert from "node:assert/strict";

const { montarPessoas, pessoasDaCampanha, ultimoContato } = await import("../lib/prumo/admin.ts");

const contato = (email, whatsapp) => ({ nome: email, email, whatsapp, criadoEm: "2026-12-30T15:00:00Z", origem: null, entrada: null });
const paciente = (nome, whatsapp, pagou = null) => ({ nome, email: null, whatsapp, criadoEm: "2026-12-01T15:00:00Z", primeiroPagamentoEm: pagou });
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

test("campanha filtra por público e origem, e mantém quem já foi marcado", () => {
  const campanha = { id: "c1", nome: "Entrar", publico: "nao_entrou", origem: "prumo" };
  assert.deepEqual(nomes(pessoasDaCampanha(pessoas, campanha, [])), ["5511922222222"]);
  const registros = [{ campanhaId: "c1", pessoa: "5511911111111", contatadoEm: "2026-12-31", aceitou: true, anotacao: null }];
  assert.deepEqual(nomes(pessoasDaCampanha(pessoas, campanha, registros)), ["5511911111111", "5511922222222"]);
  assert.deepEqual(ultimoContato("5511911111111", [campanha], registros), { campanha: "Entrar", dia: "2026-12-31" });
});
