// Testes do login e das regras de acesso do controle de pacientes (fila docs/pacientes/P1-fila.md, T06).
// 1. lib/pacientes/acesso.ts: e-mails do admin, quem é admin, rotas das áreas, "Profissional pode";
// 2. a migração 0068 bate com o código e com a fila (policies só de SELECT, escrita revogada, colunas
//    fora do combinado, vincular_profissional exige e-mail confirmado, cadastro ativo ou gratuito);
// 3. /admin e /profissional fora do Google (app/robots.ts) e sem medição (lib/sem-medicao.ts), sem pegar
//    a lista pública /profissionais;
// 4. o login do Fôlego continua igual (localStorage, chave margem-familia-auth, sem @supabase/ssr).
// Os testes que precisam do banco (RLS com dois profissionais) estão em docs/pacientes/T06-verificacao.sql.
// Roda com `npm test`. O Node lê os .ts direto (tira os tipos).

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  CAMINHO_AREA,
  COOKIE_AREA,
  DEPOIS_DO_LOGIN,
  ENTRADA,
  PROFISSIONAL_PODE_DE,
  PROFISSIONAL_PODE_PARA,
  areaAberta,
  areaDaRota,
  ehEntrada,
  emailsAdmin,
  escaparIlike,
  normalizarEmail,
  profissionalPodeMudar,
  usuarioEhAdmin,
} from "../lib/pacientes/acesso.ts";
import { STATUS_PACIENTE } from "../lib/pacientes/regras.ts";
import { ROTA_SEM_MEDICAO } from "../lib/sem-medicao.ts";
import robots from "../app/robots.ts";

const ler = (caminho) => readFileSync(fileURLToPath(new URL(`../${caminho}`, import.meta.url)), "utf8");
const existe = (caminho) => existsSync(fileURLToPath(new URL(`../${caminho}`, import.meta.url)));
const sql = ler("supabase/migrations/0068_acesso_profissional.sql");

function corpoDaFuncao(nome) {
  const achado = sql.match(new RegExp(`create or replace function ${nome}\\([\\s\\S]*?\\$\\$([\\s\\S]*?)\\$\\$;`));
  assert.ok(achado, `função ${nome} não encontrada na 0068`);
  return achado[1];
}

const valores = (lista) => [...lista.matchAll(/'([^']+)'/g)].map((m) => m[1]);

// --- 1. acesso.ts -------------------------------------------------------------------------------------

test("normalizarEmail: minúsculas, sem espaços, formato de e-mail", () => {
  assert.equal(normalizarEmail("  Fulana@Exemplo.COM "), "fulana@exemplo.com");
  assert.equal(normalizarEmail("sem-arroba"), null);
  assert.equal(normalizarEmail("a b@c.com"), null);
  assert.equal(normalizarEmail(""), null);
  assert.equal(normalizarEmail(undefined), null);
  assert.equal(normalizarEmail(42), null);
  assert.equal(normalizarEmail(`${"a".repeat(250)}@b.co`), null);
});

test("emailsAdmin lê a lista separada por vírgula, ponto e vírgula ou espaço", () => {
  assert.deepEqual(emailsAdmin("A@x.com, b@y.com;c@z.com  d@w.com"), ["a@x.com", "b@y.com", "c@z.com", "d@w.com"]);
  assert.deepEqual(emailsAdmin(""), []);
  assert.deepEqual(emailsAdmin(undefined), []);
  assert.deepEqual(emailsAdmin("não é e-mail"), []);
});

test("admin sem ADMIN_EMAILS fica fechado; área do profissional desligada por padrão", () => {
  assert.equal(areaAberta("admin", ""), false);
  assert.equal(areaAberta("admin", undefined), false);
  assert.equal(areaAberta("admin", "fundador@margem.com"), true);
  // NEXT_PUBLIC_AREA_PROFISSIONAL não está definida no teste.
  assert.equal(areaAberta("profissional"), false);
});

test("usuarioEhAdmin exige e-mail confirmado, conta não anônima e e-mail na lista", () => {
  const lista = "Fundador@Margem.com";
  const confirmado = { email: "fundador@margem.com", email_confirmed_at: "2026-12-10T00:00:00Z", is_anonymous: false };
  assert.equal(usuarioEhAdmin(confirmado, lista), true);
  assert.equal(usuarioEhAdmin({ ...confirmado, email: "FUNDADOR@margem.com" }, lista), true);
  assert.equal(usuarioEhAdmin({ ...confirmado, email_confirmed_at: null }, lista), false);
  assert.equal(usuarioEhAdmin({ ...confirmado, is_anonymous: true }, lista), false);
  assert.equal(usuarioEhAdmin({ ...confirmado, email: "outra@margem.com" }, lista), false);
  assert.equal(usuarioEhAdmin(confirmado, ""), false);
  assert.equal(usuarioEhAdmin(null, lista), false);
});

test("areaDaRota pega /admin e /profissional, nunca a lista pública /profissionais", () => {
  assert.equal(areaDaRota("/admin"), "admin");
  assert.equal(areaDaRota("/admin/pacientes"), "admin");
  assert.equal(areaDaRota("/profissional"), "profissional");
  assert.equal(areaDaRota("/profissional/entrar"), "profissional");
  assert.equal(areaDaRota("/profissional/pacientes"), "profissional");
  assert.equal(areaDaRota("/profissionais"), null);
  assert.equal(areaDaRota("/profissionais/psiquiatras"), null);
  assert.equal(areaDaRota("/administracao"), null);
  assert.equal(areaDaRota("/familia/entrar"), null);
  assert.equal(areaDaRota("/"), null);
});

test("ehEntrada libera só a tela de entrar e as rotas dela", () => {
  assert.equal(ehEntrada("/admin/entrar", "admin"), true);
  assert.equal(ehEntrada("/admin/entrar/link", "admin"), true);
  assert.equal(ehEntrada("/admin/entrar/retorno", "admin"), true);
  assert.equal(ehEntrada("/admin/pacientes", "admin"), false);
  assert.equal(ehEntrada("/admin/entrarx", "admin"), false);
  assert.equal(ehEntrada("/profissional/entrar", "profissional"), true);
  assert.equal(ehEntrada("/profissional/pacientes", "profissional"), false);
  assert.equal(ehEntrada("/profissional/entrar", "admin"), false);
});

test("rotas de entrar, link e retorno existem; destino depois do login é da própria área", () => {
  for (const area of ["admin", "profissional"]) {
    assert.ok(existe(`app${ENTRADA[area]}/page.tsx`), `falta a página ${ENTRADA[area]}`);
    assert.ok(existe(`app${ENTRADA[area]}/link/route.ts`), `falta ${ENTRADA[area]}/link`);
    assert.ok(existe(`app${ENTRADA[area]}/retorno/route.ts`), `falta ${ENTRADA[area]}/retorno`);
    assert.ok(ENTRADA[area].startsWith(`${CAMINHO_AREA[area]}/`), "entrada fora do caminho do cookie");
    assert.ok(DEPOIS_DO_LOGIN[area].startsWith(`${CAMINHO_AREA[area]}/`), "destino fora do caminho do cookie");
  }
});

test("profissionalPodeMudar segue 'Profissional pode' da fila", () => {
  const de = ["ativo", "inativo", "pausa", "alta", "encerrou"];
  const para = ["ativo", "pausa", "alta", "encerrou"];
  for (const atual of STATUS_PACIENTE) {
    for (const novo of STATUS_PACIENTE) {
      assert.equal(profissionalPodeMudar(atual, novo), de.includes(atual) && para.includes(novo), `${atual} -> ${novo}`);
    }
  }
  assert.equal(profissionalPodeMudar("ativo", "nao_fechou"), false);
  assert.equal(profissionalPodeMudar("contato", "ativo"), false);
  assert.equal(profissionalPodeMudar("aguardando_pagamento", "ativo"), false);
});

test("escaparIlike não deixa % e _ virarem curinga", () => {
  assert.equal(escaparIlike("nome_sobrenome@x.com"), "nome\\_sobrenome@x.com");
  assert.equal(escaparIlike("100%@x.com"), "100\\%@x.com");
  assert.equal(escaparIlike("a\\b"), "a\\\\b");
});

// --- 2. Migração 0068 ---------------------------------------------------------------------------------

test("profissional_mudar_status usa as mesmas listas do código", () => {
  const corpo = corpoDaFuncao("profissional_mudar_status");
  const de = corpo.match(/v_atual\.status in \(([^)]*)\)/);
  const para = corpo.match(/p_novo_status in \(([^)]*)\)/);
  assert.ok(de && para, "listas de status não encontradas em profissional_mudar_status");
  assert.deepEqual(valores(de[1]).sort(), [...PROFISSIONAL_PODE_DE].sort());
  assert.deepEqual(valores(para[1]).sort(), [...PROFISSIONAL_PODE_PARA].sort());
  assert.match(corpo, /p_pausa_ate < v_hoje \+ 1 or p_pausa_ate > v_hoje \+ 90/, "janela da pausa não é de amanhã a 90 dias");
  assert.match(corpo, /profissional_id is distinct from v_prof/, "não confere o dono do paciente");
  assert.match(corpo, /for update/, "não trava a linha antes de conferir o dono");
  assert.match(corpo, /mudar_status_paciente\(p_paciente_id, p_novo_status, 'profissional', auth\.uid\(\)/, "não grava quem = profissional");
});

test("vincular_profissional exige e-mail confirmado, conta não anônima e cadastro ativo ou gratuito", () => {
  const corpo = corpoDaFuncao("vincular_profissional");
  assert.match(corpo, /email_confirmed_at is not null/);
  assert.match(corpo, /coalesce\(u\.is_anonymous, false\) = false/);
  assert.match(corpo, /lower\(btrim\(p\.email\)\) = v_email/);
  const status = [...corpo.matchAll(/p\.status in \(([^)]*)\)/g)].map((m) => valores(m[1]).sort());
  assert.ok(status.length >= 2, "status do cadastro não conferido");
  for (const lista of status) assert.deepEqual(lista, ["ativo", "gratuito"]);
  assert.match(corpo, /if v_qtd <> 1 then/, "não recusa e-mail repetido em dois cadastros");
});

test("profissional_logado_id só vale para cadastro ativo ou gratuito", () => {
  const corpo = corpoDaFuncao("profissional_logado_id");
  assert.match(corpo, /p\.user_id = auth\.uid\(\)/);
  assert.deepEqual(valores(corpo.match(/p\.status in \(([^)]*)\)/)[1]).sort(), ["ativo", "gratuito"]);
});

test("funções security definer com search_path fixo e sem execução para anon", () => {
  for (const nome of ["profissional_logado_id", "vincular_profissional", "profissional_mudar_status"]) {
    const bloco = sql.match(new RegExp(`create or replace function ${nome}\\([\\s\\S]*?as \\$\\$`));
    assert.ok(bloco, `função ${nome} não encontrada`);
    assert.match(bloco[0], /security definer/, `${nome} sem security definer`);
    assert.match(bloco[0], /set search_path = public, pg_temp/, `${nome} sem search_path`);
    assert.match(sql, new RegExp(`revoke execute on function ${nome}\\([^)]*\\) from public, anon;`), `${nome} executável por anon`);
  }
  assert.doesNotMatch(sql, /grant execute on function mudar_status_paciente/, "mudar_status_paciente liberada");
});

test("policies: só SELECT, para authenticated, nas três tabelas", () => {
  const policies = [...sql.matchAll(/create policy (\w+) on (\w+)\s+for (\w+) to (\w+)/g)].map((m) => ({
    nome: m[1],
    tabela: m[2],
    comando: m[3],
    papel: m[4],
  }));
  assert.deepEqual(policies.map((p) => p.tabela).sort(), ["pacientes", "pacientes_historico", "pagamentos_consulta"]);
  for (const policy of policies) {
    assert.equal(policy.comando, "select", `${policy.nome} não se limita a select`);
    assert.equal(policy.papel, "authenticated", `${policy.nome} não se limita a authenticated`);
  }
  assert.doesNotMatch(sql, /create policy[^;]*\bfor (insert|update|delete|all)\b/, "existe policy de escrita");
});

test("policy de pacientes: só os dele e fora de contato; histórico e pagamentos só dele", () => {
  const pacientes = sql.match(/create policy pacientes_select_profissional[\s\S]*?\);/)[0];
  assert.match(pacientes, /profissional_id = \(select profissional_logado_id\(\)\)/);
  assert.match(pacientes, /status <> 'contato'/);
  const historico = sql.match(/create policy pacientes_historico_select_profissional[\s\S]*?\n  \);/)[0];
  assert.match(historico, /p\.profissional_id = \(select profissional_logado_id\(\)\)/);
  assert.match(historico, /p\.status <> 'contato'/);
  const pagamentos = sql.match(/create policy pagamentos_consulta_select_profissional[\s\S]*?;/)[0];
  assert.match(pagamentos, /profissional_id = \(select profissional_logado_id\(\)\)/);
});

test("escrita direta revogada e só SELECT para authenticated", () => {
  for (const tabela of ["pacientes", "pacientes_historico", "pagamentos_consulta"]) {
    assert.match(sql, new RegExp(`revoke all on table ${tabela} from anon, authenticated;`), `${tabela} sem revoke`);
  }
  const grants = [...sql.matchAll(/grant ([^;]*?) on table (\w+) to (\w+)/g)];
  assert.ok(grants.length === 3, "esperava 3 grants de tabela");
  for (const [, privilegio, , papel] of grants) {
    assert.equal(papel, "authenticated");
    assert.match(privilegio, /^select\b/, `grant que não é select: ${privilegio}`);
  }
  assert.doesNotMatch(sql, /to anon\b/, "algo liberado para anon");
});

test("colunas fora do combinado: ids do Asaas e usuario_id do histórico", () => {
  const pagamentos = sql.match(/grant select \(([^)]*)\)\s+on table pagamentos_consulta/);
  assert.ok(pagamentos, "pagamentos_consulta sem grant por coluna");
  assert.doesNotMatch(pagamentos[1], /asaas_/, "id do Asaas liberado ao profissional");
  const historico = sql.match(/grant select \(([^)]*)\)\s+on table pacientes_historico/);
  assert.ok(historico, "pacientes_historico sem grant por coluna");
  assert.doesNotMatch(historico[1], /usuario_id/, "usuario_id liberado ao profissional");
});

test("user_id único e com referência a auth.users; migração idempotente", () => {
  assert.match(sql, /add column if not exists user_id uuid references auth\.users \(id\) on delete set null/);
  assert.match(sql, /create unique index if not exists profissionais_cadastrados_user_id_key/);
  const policies = [...sql.matchAll(/create policy (\w+)/g)].map((m) => m[1]);
  for (const nome of policies) assert.match(sql, new RegExp(`drop policy if exists ${nome} on`), `${nome} sem drop if exists`);
});

// --- 3. Fora do Google e sem medição ------------------------------------------------------------------

// Como o Google lê o robots.txt: prefixo, com "$" marcando o fim da URL.
function bloqueado(caminho, disallow) {
  return disallow.some((regra) => (regra.endsWith("$") ? caminho === regra.slice(0, -1) : caminho.startsWith(regra)));
}

test("robots.txt bloqueia /admin e /profissional, mas não /profissionais", () => {
  const { rules } = robots();
  const disallow = (Array.isArray(rules) ? rules[0] : rules).disallow;
  for (const caminho of ["/admin", "/admin/pacientes", "/admin/entrar", "/profissional", "/profissional/entrar", "/profissional/pacientes"]) {
    assert.ok(bloqueado(caminho, disallow), `${caminho} não está bloqueado`);
  }
  for (const caminho of ["/profissionais", "/profissionais/psiquiatras", "/profissionais/fulana-de-tal", "/inicio"]) {
    assert.ok(!bloqueado(caminho, disallow), `${caminho} ficou bloqueado`);
  }
});

test("GTM e Mixpanel não carregam em /admin e /profissional; /profissionais segue medida", () => {
  for (const caminho of ["/admin", "/admin/pacientes", "/profissional", "/profissional/entrar", "/profissional/pacientes", "/pagar/x"]) {
    assert.ok(ROTA_SEM_MEDICAO.test(caminho), `${caminho} com medição`);
  }
  for (const caminho of ["/profissionais", "/profissionais/psiquiatras", "/inicio", "/administracao"]) {
    assert.ok(!ROTA_SEM_MEDICAO.test(caminho), `${caminho} sem medição`);
  }
});

test("layouts das áreas pedem noindex; proxy cobre as duas áreas", () => {
  for (const arquivo of ["app/admin/layout.tsx", "app/profissional/layout.tsx"]) {
    assert.match(ler(arquivo), /robots: \{ index: false, follow: false \}/, `${arquivo} sem noindex`);
  }
  const proxy = ler("proxy.ts");
  for (const padrao of ['"/admin"', '"/admin/:path*"', '"/profissional"', '"/profissional/:path*"']) {
    assert.ok(proxy.includes(padrao), `matcher do proxy sem ${padrao}`);
  }
  assert.ok(proxy.includes('"/familia"') && proxy.includes('"/familia/vagas"'), "matcher do Fôlego mudou");
});

// --- 4. Fôlego intacto --------------------------------------------------------------------------------

test("login do Fôlego continua no localStorage, com a mesma chave, sem @supabase/ssr", () => {
  const authCliente = ler("lib/familia/auth-cliente.ts");
  assert.match(authCliente, /storageKey: "margem-familia-auth"/);
  assert.match(authCliente, /flowType: "pkce"/);
  assert.match(authCliente, /from "@supabase\/supabase-js"/);
  assert.doesNotMatch(authCliente, /@supabase\/ssr/);
  for (const nome of Object.values(COOKIE_AREA)) {
    assert.ok(!nome.startsWith("margem-familia-auth") && !"margem-familia-auth".startsWith(nome), `cookie ${nome} colide com o Fôlego`);
  }
});

test("sessão das áreas é httpOnly e presa ao caminho da área", () => {
  const cliente = ler("lib/pacientes/cliente-sessao.ts");
  assert.match(cliente, /path: CAMINHO_AREA\[area\], httpOnly: true, sameSite: "lax", secure: true/);
  assert.match(cliente, /createServerClient/);
  assert.doesNotMatch(cliente, /createBrowserClient/);
});
