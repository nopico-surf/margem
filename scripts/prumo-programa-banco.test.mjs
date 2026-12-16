// Testes do texto da migração das tabelas prumo_* do programa (fila docs/prumo/P2-P4-fila.md, P3-T02).
// O SQL não roda aqui (o roteiro manual está no comentário da migração). Confere o que não pode escapar:
// toda tabela com RLS ligado, revoke de anon e authenticated e nenhuma policy; user_id sempre em cascata com o
// Auth (para o apagar_programa da 0074 e o deleteUser); prumo_limite_link sem user_id; idempotência.
// Roda com `npm test`.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const caminho = (relativo) => fileURLToPath(new URL(`../${relativo}`, import.meta.url));
const nome = readdirSync(caminho("supabase/migrations")).find((n) => /^\d{4}_prumo_programa\.sql$/.test(n));
const sql = nome ? readFileSync(caminho(`supabase/migrations/${nome}`), "utf8") : "";
// Sem os comentários, para o roteiro manual não contar como SQL.
const codigo = sql.replace(/--.*$/gm, "");

const TABELAS = [
  "prumo_perfis", "prumo_acessos", "prumo_progresso", "prumo_exercicios", "prumo_diario", "prumo_vontades",
  "prumo_plano_vontade", "prumo_plano_gatilho", "prumo_combinado", "prumo_escorregadas", "prumo_checkins",
  "prumo_escala_vida", "prumo_meta_semana", "prumo_frases", "prumo_simulacoes", "prumo_problemas",
  "prumo_lista_gosta", "prumo_rede", "prumo_avisos", "prumo_limite_link",
];

function corpo(tabela) {
  const inicio = codigo.indexOf(`create table if not exists ${tabela} (`);
  assert.ok(inicio >= 0, `falta create table if not exists ${tabela}`);
  return codigo.slice(inicio, codigo.indexOf("\n);", inicio));
}

test("a migração existe e cria só as tabelas da fila, todas idempotentes", () => {
  assert.ok(nome, "falta supabase/migrations/NNNN_prumo_programa.sql");
  const criadas = [...codigo.matchAll(/create table (if not exists )?(\w+)/g)];
  assert.deepEqual(criadas.map((m) => m[2]).sort(), [...TABELAS].sort());
  assert.ok(criadas.every((m) => m[1]), "todo create table usa if not exists");
  const indices = [...codigo.matchAll(/create (unique )?index (if not exists )?/g)];
  assert.ok(indices.length > 0 && indices.every((m) => m[2]), "todo create index usa if not exists");
});

test("toda tabela tem RLS, revoke de anon e authenticated e nenhuma policy ou grant", () => {
  for (const tabela of TABELAS) {
    assert.match(codigo, new RegExp(`alter table ${tabela} enable row level security;`));
    assert.match(codigo, new RegExp(`revoke all on table ${tabela} from anon, authenticated;`));
  }
  assert.ok(!/\bpolicy\b/i.test(codigo), "nenhuma policy");
  assert.ok(!/\bgrant\b/i.test(codigo), "nenhum grant");
  assert.ok(!/\bfamilia_\w+/.test(codigo), "nada aqui toca tabela familia_*");
});

test("user_id apaga em cascata com o Auth; prumo_limite_link não tem user_id", () => {
  for (const tabela of TABELAS.filter((t) => t !== "prumo_limite_link")) {
    assert.match(corpo(tabela), /user_id uuid (not null |primary key )?references auth\.users \(id\) on delete cascade/, tabela);
  }
  assert.ok(!/user_id|email/.test(corpo("prumo_limite_link")), "sem user_id e sem e-mail em claro");
});

test("as escolhas da fila: WhatsApp desligado, meta e checks", () => {
  const perfis = corpo("prumo_perfis");
  assert.match(perfis, /avisos_whatsapp boolean not null default false/);
  assert.match(perfis, /avisos_email boolean not null default true/);
  assert.match(perfis, /consentimento_dados_texto text not null/);
  assert.match(perfis, /meta text check \(meta in \('entender', 'menos_risco', 'diminuir', 'parar'\)\)/);
  assert.match(corpo("prumo_acessos"), /origem text not null check \(origem in \('compra', 'gratuidade'\)\)/);
  assert.match(corpo("prumo_diario"), /primary key \(user_id, dia\)/);
  assert.match(corpo("prumo_combinado"), /tipo text not null check \(tipo in \('sem_usar', 'limite', 'medico'\)\)/);
  assert.match(corpo("prumo_avisos"), /tipo text not null check \(tipo in \('acesso', 'modulo', 'contato_humano'\)\)/);
  assert.match(corpo("prumo_exercicios"), /dados jsonb/);
  // Registro de pensamento: problema e escolhida deixam de ser obrigatórios.
  const problemas = corpo("prumo_problemas");
  assert.match(problemas, /\n  problema text,/);
  assert.match(problemas, /\n  escolhida text,/);
  assert.match(problemas, /pensamento text/);
  assert.match(problemas, /resposta text/);
});
