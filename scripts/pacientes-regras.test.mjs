// Testes das regras do controle de pacientes (fila docs/pacientes/P1-fila.md, T02). Os valores esperados
// saem da seção "Regras de status" da fila, e o SQL é lido da migração 0066 para garantir que código e
// banco dizem a mesma coisa:
// 1. prazoDias: psicologo 30, assistente_social 30, psiquiatra 90, igual ao prazo_dias do SQL;
// 2. as listas de status, motivos, origens e quem_mudou iguais aos enums da migração, na mesma ordem;
// 3. procura, limite da observação e janela da pausa iguais aos da migração.
// Os testes que precisam do banco (histórico, check de 280) estão em docs/pacientes/T02-verificacao.sql.
// Roda com `npm test`. O Node lê os .ts direto (tira os tipos).

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  MOTIVOS_NAO_FECHOU,
  OBSERVACAO_MAX,
  ORIGENS_PACIENTE,
  PAUSA_MAX_DIAS,
  PRAZO_DIAS,
  PROCURAS,
  QUEM_MUDOU,
  STATUS_PACIENTE,
  prazoDias,
} from "../lib/pacientes/regras.ts";

const sql = readFileSync(fileURLToPath(new URL("../supabase/migrations/0066_pacientes.sql", import.meta.url)), "utf8");

function valoresDoEnum(nome) {
  const achado = sql.match(new RegExp(`create type ${nome} as enum \\(([^)]*)\\)`));
  assert.ok(achado, `enum ${nome} não encontrado na migração`);
  return [...achado[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
}

function prazosDoSql() {
  const corpo = sql.match(/create or replace function prazo_dias[\s\S]*?\$\$([\s\S]*?)\$\$/);
  assert.ok(corpo, "prazo_dias não encontrado na migração");
  return Object.fromEntries([...corpo[1].matchAll(/when '([^']+)' then (\d+)/g)].map((m) => [m[1], Number(m[2])]));
}

test("prazoDias segue a fila", () => {
  assert.equal(prazoDias("psicologo"), 30);
  assert.equal(prazoDias("assistente_social"), 30);
  assert.equal(prazoDias("psiquiatra"), 90);
});

test("prazoDias é igual ao prazo_dias do SQL", () => {
  const doSql = prazosDoSql();
  assert.deepEqual(doSql, { ...PRAZO_DIAS });
  for (const [especialidade, dias] of Object.entries(doSql)) {
    assert.equal(prazoDias(especialidade), dias);
  }
});

test("prazo_dias cobre todas as especialidades do banco", () => {
  // Valores do enum especialidade_profissional no banco (conferido em 09/12/2026).
  assert.deepEqual(Object.keys(prazosDoSql()).sort(), ["assistente_social", "psicologo", "psiquiatra"]);
});

test("status, motivos, origens e quem_mudou iguais aos enums da migração", () => {
  assert.deepEqual([...STATUS_PACIENTE], valoresDoEnum("status_paciente"));
  assert.deepEqual([...MOTIVOS_NAO_FECHOU], valoresDoEnum("motivo_nao_fechou"));
  assert.deepEqual([...ORIGENS_PACIENTE], valoresDoEnum("origem_paciente"));
  assert.deepEqual([...QUEM_MUDOU], valoresDoEnum("quem_mudou"));
});

test("listas seguem a fila", () => {
  assert.equal(STATUS_PACIENTE.length, 9);
  assert.deepEqual([...MOTIVOS_NAO_FECHOU], ["preco", "horario", "sumiu", "outro_servico", "rede_publica", "outro"]);
  assert.deepEqual([...ORIGENS_PACIENTE], ["whatsapp_margem", "link_direto"]);
  assert.deepEqual([...QUEM_MUDOU], ["sistema", "profissional", "admin"]);
  for (const lista of [STATUS_PACIENTE, MOTIVOS_NAO_FECHOU, ORIGENS_PACIENTE, QUEM_MUDOU, PROCURAS]) {
    assert.equal(new Set(lista).size, lista.length);
  }
});

test("procura, observação e pausa iguais aos limites da migração", () => {
  const procura = sql.match(/procura text check \(procura in \(([^)]*)\)\)/);
  assert.ok(procura, "check de procura não encontrado");
  assert.deepEqual([...PROCURAS], [...procura[1].matchAll(/'([^']+)'/g)].map((m) => m[1]));
  assert.match(sql, new RegExp(`char_length\\(observacao\\) <= ${OBSERVACAO_MAX}\\b`));
  assert.match(sql, new RegExp(`p_pausa_ate > v_hoje \\+ ${PAUSA_MAX_DIAS}\\b`));
});

test("migração sem travessão", () => {
  assert.equal(sql.includes("—"), false);
});
