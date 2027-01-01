// Testes das contas da tela /admin/prumo. Roda com `npm test`.
import { test } from "node:test";
import assert from "node:assert/strict";

const { montarPrumo } = await import("../lib/prumo/admin.ts");

const contato = (email, whatsapp, criadoEm) => ({ nome: email, email, whatsapp, criadoEm, origem: null, entrada: "diagnostico" });
const dados = {
  contatos: [
    contato("ana@x.com", "+5511911111111", "2026-12-30T15:00:00Z"),
    contato("ana@x.com", "+5511911111111", "2026-12-31T15:00:00Z"),
    contato("bia@x.com", "+5511922222222", "2026-12-20T15:00:00Z"),
    contato("admin@x.com", "+5511933333333", "2026-12-30T15:00:00Z"),
    contato("outro@x.com", "+5511933333333", "2026-12-30T15:00:00Z"),
    contato("claude@teste.margem.test", "+5511944444444", "2026-12-30T15:00:00Z"),
  ],
  perfis: [{ userId: "u1", nome: "Ana", email: "Ana@x.com", whatsapp: null, criadoEm: "2026-12-30T16:00:00Z" }],
  progresso: [{ userId: "u1", modulo: 1, concluidoEm: "2026-12-31T10:00:00Z" }],
  pacientes: [{ whatsapp: "5511911111111", primeiroPagamentoEm: "2026-12-31T12:00:00Z" }],
  foraDaConta: ["ADMIN@x.com"],
};

test("uma pessoa por e-mail, sem admin, teste nem outro e-mail do mesmo WhatsApp", () => {
  const { pessoas, funil } = montarPrumo(dados, "2027-01-01");
  assert.deepEqual(pessoas.map((p) => p.chave), ["ana@x.com", "bia@x.com"]);
  assert.deepEqual(funil.map((f) => f.quantidade), [2, 1, 1, 1]);
});

test("compara os últimos 7 dias com os 7 anteriores e soma 30 dias", () => {
  const { cadastros, porDia } = montarPrumo(dados, "2027-01-01");
  assert.deepEqual(cadastros, { total: 2, atual: 1, anterior: 1 });
  assert.equal(porDia.length, 30);
  assert.equal(porDia.reduce((s, d) => s + d.quantidade, 0), 2);
});
