// Rodada de segurança de 01/01/2027: limite por IP das rotas abertas, turnos do treino contados no banco e o
// contato guardado por e-mail ao apagar ou baixar a conta do Prumo. Roda com `npm test`.

import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

const RAIZ = new URL("../", import.meta.url);

// Módulos trocados por um falso, que lê de globalThis.falso.
const FALSOS = {
  "@/lib/supabase": ["getServerClient"],
  "@/lib/familia/auth-servidor": ["usuarioDaRequisicao", "naoAutorizado"],
  "@/lib/prumo/ferramentas-servidor": ["conferirFerramentaDoModulo"],
  "@/lib/familia/simulador": ["historicoValido", "responderComoPersonagem"],
  "@/lib/prumo/simulador": ["gerarFeedbackPrumo"],
  "@/lib/prumo/conteudo": ["lerCenario", "lerPrompt"],
};

registerHooks({
  resolve(especificador, contexto, proximo) {
    if (FALSOS[especificador]) {
      const codigo = FALSOS[especificador].map((nome) => `export const ${nome} = (...a) => globalThis.falso.${nome}(...a);`).join("\n");
      return { url: `data:text/javascript,${encodeURIComponent(codigo)}`, shortCircuit: true };
    }
    let alvo = especificador.startsWith("@/") ? new URL(especificador.slice(2), RAIZ).href : especificador;
    if (/^(\.{1,2}\/|file:)/.test(alvo) && !/\.[a-z]+$/.test(alvo)) alvo = `${alvo}.ts`;
    return proximo(alvo, contexto);
  },
});

// Banco em memória, só com o que estas rotas usam.
function bancoFalso(tabelas = {}) {
  return {
    tabelas,
    rpc: async () => ({ data: false, error: null }),
    auth: { admin: { deleteUser: async () => ({ error: null }) } },
    from(nome) {
      const linhas = () => (tabelas[nome] ??= []);
      const filtros = [];
      let acao = "select";
      let valores;
      let contar = false;
      let um = false;
      const consulta = {
        select: (_colunas, opcoes) => ((contar = Boolean(opcoes?.head)), consulta),
        insert: (v) => ((acao = "insert"), (valores = [v].flat()), consulta),
        update: (v) => ((acao = "update"), (valores = v), consulta),
        delete: () => ((acao = "delete"), consulta),
        eq: (c, v) => (filtros.push((l) => l[c] === v), consulta),
        neq: (c, v) => (filtros.push((l) => l[c] !== v), consulta),
        gte: (c, v) => (filtros.push((l) => l[c] >= v), consulta),
        lt: (c, v) => (filtros.push((l) => l[c] < v), consulta),
        order: () => consulta,
        range: () => consulta,
        maybeSingle: () => ((um = true), consulta),
        then(resolver) {
          if (acao === "insert") {
            linhas().push(...valores.map((v) => ({ ...v })));
            return resolver({ data: valores, error: null });
          }
          const achadas = linhas().filter((l) => filtros.every((f) => f(l)));
          if (acao === "delete") tabelas[nome] = linhas().filter((l) => !achadas.includes(l));
          if (acao === "update") achadas.forEach((l) => Object.assign(l, valores));
          if (contar) return resolver({ count: achadas.length, error: null });
          const copia = achadas.map((l) => ({ ...l }));
          return resolver({ data: um ? (copia[0] ?? null) : copia, error: null });
        },
      };
      return consulta;
    },
  };
}

globalThis.falso = {};
const limite = await import("../lib/limite-por-ip.ts");
const treino = await import("../app/api/prumo/programa/treino/route.ts");
const apagar = await import("../app/api/prumo/conta/apagar/route.ts");
const dados = await import("../app/api/prumo/conta/dados/route.ts");
const { SIMULADOR_MAX_MENSAGENS } = await import("../lib/familia/config.ts");

const de = (ip) => new Request("http://local/x", { headers: ip ? { "x-forwarded-for": ip } : {} });

test("limite: com 40 pedidos ao mesmo tempo, não passam mais que o limite", async () => {
  const banco = bancoFalso();
  globalThis.falso.getServerClient = () => banco;
  for (const [tipo, maximo] of Object.entries(limite.LIMITE_POR_HORA)) {
    const respostas = await Promise.all(Array.from({ length: 40 }, () => limite.podePedir(de("203.0.113.1"), tipo)));
    assert.ok(respostas.filter(Boolean).length <= maximo, tipo);
  }
});

test("limite: em sequência passam exatamente os do limite, e o recusado não conta", async () => {
  const banco = bancoFalso();
  globalThis.falso.getServerClient = () => banco;
  const respostas = [];
  for (let i = 0; i < 20; i++) respostas.push(await limite.podePedir(de("203.0.113.2"), "link-ip"));
  assert.equal(respostas.filter(Boolean).length, 10);
  assert.equal(banco.tabelas.prumo_limite_link.length, 10);
});

test("limite: devolver tira a contagem, IPv6 conta por bloco e sem IP o pedido segue", async () => {
  const banco = bancoFalso();
  globalThis.falso.getServerClient = () => banco;
  for (let i = 0; i < 30; i++) await (await limite.reservar(de("203.0.113.3"), "link-ip")).devolver();
  assert.equal(banco.tabelas.prumo_limite_link.length, 0);
  for (let i = 1; i <= 5; i++) assert.equal(await limite.podePedir(de(`2001:db8:1:2::${i}`), "cadastro-ip"), true);
  assert.equal(await limite.podePedir(de("2001:db8:1:2:ffff:ffff:ffff:9"), "cadastro-ip"), false);
  assert.equal(await limite.podePedir(de("2001:db8:1:3::1"), "cadastro-ip"), true);
  assert.equal(await limite.podePedir(de(null), "cadastro-ip"), true);
});

function prepararTreino() {
  const banco = bancoFalso({ prumo_simulacoes: [{ id: "0".repeat(36), user_id: "u1", cenario: null, turnos: 0, concluido_em: null, parou_por_seguranca: false }] });
  let chamadas = 0;
  globalThis.falso = {
    conferirFerramentaDoModulo: async () => ({ user: { id: "u1" }, supabase: banco, perfil: { consentimento_ia: true, respostas: null, meta: null } }),
    historicoValido: (h) => h,
    responderComoPersonagem: async () => (chamadas++, { ok: true, tipo: "fala", texto: "oi" }),
    lerCenario: async () => ({ contexto: "", notaDoPersonagem: "", focoDoFeedback: "" }),
    lerPrompt: async () => "",
  };
  return { banco, chamadas: () => chamadas };
}

const mensagem = () =>
  treino.POST(
    new Request("http://local/x", {
      method: "POST",
      body: JSON.stringify({ acao: "mensagem", simulacaoId: "0".repeat(36), historico: [{ autor: "familiar", texto: "não quero" }] }),
    }),
  );

test("treino: mandar sempre um histórico de uma fala para no limite, contado no banco", async () => {
  const { cenarioDoTreino } = await import("../lib/prumo/treino.ts");
  const { banco, chamadas } = prepararTreino();
  banco.tabelas.prumo_simulacoes[0].cenario = ["pedir-apoio", "festa", "convite", "oferta", "bar"].find((c) => cenarioDoTreino(c));
  assert.ok(banco.tabelas.prumo_simulacoes[0].cenario, "nenhum cenário conhecido");
  for (let i = 0; i < SIMULADOR_MAX_MENSAGENS + 5; i++) await mensagem();
  assert.equal(chamadas(), SIMULADOR_MAX_MENSAGENS);
  assert.equal(banco.tabelas.prumo_simulacoes[0].turnos, SIMULADOR_MAX_MENSAGENS);
  banco.tabelas.prumo_simulacoes[0].turnos = 0;
  const antes = chamadas();
  await Promise.all(Array.from({ length: 20 }, mensagem));
  assert.equal(chamadas() - antes, 1);
});

const contatos = () => [
  { user_id: "u1", email: "ana@exemplo.com" },
  { user_id: "anonima", email: "ana@exemplo.com" },
  { user_id: "outra", email: "outra@exemplo.com" },
];

function entrar(banco, confirmado) {
  globalThis.falso = {
    usuarioDaRequisicao: async () => ({ user: { id: "u1", email: "Ana@Exemplo.com", email_confirmed_at: confirmado ? "2027-01-01" : null }, supabase: banco }),
  };
}

test("apagar conta: leva o contato do mesmo e-mail confirmado, e só o dele", async () => {
  const banco = bancoFalso({ prumo_contatos: contatos() });
  entrar(banco, true);
  assert.equal((await apagar.POST(new Request("http://local/x", { method: "POST" }))).status, 200);
  assert.deepEqual(banco.tabelas.prumo_contatos.map((l) => l.user_id), ["outra"]);
  const semConfirmar = bancoFalso({ prumo_contatos: contatos() });
  entrar(semConfirmar, false);
  await apagar.POST(new Request("http://local/x", { method: "POST" }));
  assert.equal(semConfirmar.tabelas.prumo_contatos.length, 3);
});

test("baixar meus dados: inclui o contato do mesmo e-mail confirmado, sem repetir", async () => {
  entrar(bancoFalso({ prumo_contatos: contatos() }), true);
  const corpo = await (await dados.GET(new Request("http://local/x"))).json();
  assert.deepEqual(corpo.tabelas.prumo_contatos.map((l) => l.user_id).sort(), ["anonima", "u1"]);
});
