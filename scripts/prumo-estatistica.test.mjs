// Testes da privacidade do diagnóstico do Prumo (fila docs/prumo/P1b-fila.md, T01): contato e estatística em
// dois caminhos que não se encontram.
// 1. a linha da estatística (lib/prumo/diagnostico.ts): só mês e respostas limpas, iguais para respostas iguais;
// 2. as duas rotas de verdade, com o banco e a sessão trocados por dublês que só anotam o que seria gravado:
//    contato não grava resposta, estatística grava sem sessão, sem ler header e sem logar o corpo;
// 3. o envio do navegador (lib/prumo/respostas-cliente.ts): uma vez por fechamento, sem cookie nem token, e a
//    falha nunca para a pessoa;
// 4. a migração 0073, a frase nova na tela, nenhum texto de "só no aparelho" e nenhum uso da tabela antiga.
// Roda com `npm test`. O Node lê os .ts direto (tira os tipos).

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";
import { linhaEstatistica, mesDaEstatistica, respostasDaEstatistica } from "../lib/prumo/diagnostico.ts";

const RAIZ = new URL("../", import.meta.url);
const caminho = (relativo) => fileURLToPath(new URL(relativo, RAIZ));
const ler = (relativo) => readFileSync(caminho(relativo), "utf8");

// --- dublês -------------------------------------------------------------------------------------------
// As rotas importam com "@/..." e sem extensão, como no Next. Aqui o "@/" vira a raiz do projeto, o import
// sem extensão ganha ".ts", e o Supabase e a sessão viram dublês.

globalThis.__prumo = { gravacoes: [], erro: null };

const CLIENTE_FALSO = `
const cliente = {
  from(tabela) {
    return new Proxy({}, {
      get(_, operacao) {
        if (operacao === "then") return undefined;
        return (...args) => {
          globalThis.__prumo.gravacoes.push({ tabela, operacao: String(operacao), args });
          return Promise.resolve({ data: null, error: globalThis.__prumo.erro });
        };
      },
    });
  },
};`;

const FALSOS = {
  "next/server": `export function after() {}`,
  "@/lib/supabase": `${CLIENTE_FALSO}
export function getServerClient() { return cliente; }`,
  "@/lib/familia/auth-servidor": `${CLIENTE_FALSO}
export async function usuarioDaRequisicao(request) {
  if (request.headers.get("authorization") !== "Bearer token-de-teste") return null;
  return { user: { id: "00000000-0000-4000-8000-000000000001" }, supabase: cliente };
}
export function naoAutorizado() { return Response.json({ error: "nao_autorizado" }, { status: 401 }); }`,
};

registerHooks({
  resolve(especificador, contexto, proximo) {
    if (FALSOS[especificador]) return { url: `data:text/javascript,${encodeURIComponent(FALSOS[especificador])}`, shortCircuit: true };
    let alvo = especificador.startsWith("@/") ? new URL(especificador.slice(2), RAIZ).href : especificador;
    const semBusca = alvo.split("?")[0];
    if (/^(\.{1,2}\/|file:)/.test(alvo) && !/\.[a-z]+$/.test(semBusca)) alvo = `${semBusca}.ts`;
    return proximo(alvo, contexto);
  },
});

const { POST: postEstatistica } = await import("../app/api/prumo/estatistica/route.ts");
const { POST: postContato } = await import("../app/api/prumo/contato/route.ts");

function limpar() {
  globalThis.__prumo.gravacoes.length = 0;
  globalThis.__prumo.erro = null;
}

const gravacoes = () => globalThis.__prumo.gravacoes;

function pedido(corpo, cabecalhos = {}) {
  return new Request("https://www.somosmargem.com.br/api/prumo", {
    method: "POST",
    headers: { "content-type": "application/json", ...cabecalhos },
    body: typeof corpo === "string" ? corpo : JSON.stringify(corpo),
  });
}

// Anota toda leitura de request.headers (onde estão cookie, IP, user agent e o token).
function vigiarCabecalhos(request) {
  const lidos = [];
  const originais = request.headers;
  Object.defineProperty(request, "headers", {
    get() {
      lidos.push("headers");
      return originais;
    },
  });
  return lidos;
}

function espiarConsoleError() {
  const chamadas = [];
  const original = console.error;
  console.error = (...args) => chamadas.push(args.map(String).join(" "));
  return { chamadas, restaurar: () => (console.error = original) };
}

// Todas as perguntas respondidas, com álcool e maconha.
const COMPLETO = {
  substancias: ["alcool", "maconha"],
  frequencia: "semanal",
  tempo: "medio",
  estagio: "QUER_DIMINUIR",
  gatilhos: ["estresse", "pessoas"],
  ganho: "relaxar",
  custos: ["saude"],
  tentativas: "nunca",
  abstinencia: "nao",
  passou_mal: "nao",
  autolesao: "nao",
  apoio: "sim",
  objetivo: "usar_menos",
};

const CONTATO = { nome: "Pessoa de Teste", email: "pessoa@exemplo.com", whatsapp: "(11) 91234-5678" };

// --- 1. a linha da estatística --------------------------------------------------------------------------

test("estatística: duas respostas iguais enviadas no mesmo dia são indistinguíveis", () => {
  const cedo = linhaEstatistica(COMPLETO, new Date("2026-12-14T03:05:00Z"));
  const tarde = linhaEstatistica({ ...COMPLETO }, new Date("2026-12-14T22:59:00Z"));
  assert.deepEqual(cedo, tarde);
  assert.deepEqual(Object.keys(cedo).sort(), ["mes", "respostas"]);
  // Nem o dia separa: outro dia do mesmo mês dá a mesma linha.
  assert.deepEqual(linhaEstatistica(COMPLETO, new Date("2026-12-28T12:00:00Z")), cedo);
});

test("estatística: o mês é o de São Paulo, sempre no dia 1, sem dia nem hora", () => {
  assert.equal(mesDaEstatistica(new Date("2026-12-14T15:42:17Z")), "2026-12-01");
  // 01/01 às 2h em UTC ainda é 31/12 em São Paulo.
  assert.equal(mesDaEstatistica(new Date("2027-01-01T02:00:00Z")), "2026-12-01");
  assert.equal(mesDaEstatistica(new Date("2027-01-01T03:00:00Z")), "2027-01-01");
});

test("estatística: só as respostas limpas entram, nada do contato nem chave estranha", () => {
  const linha = linhaEstatistica({ ...COMPLETO, nome: "Pessoa", email: "p@x.com", whatsapp: "11912345678", user_id: "abc", texto: "livre" }, new Date());
  assert.deepEqual(linha.respostas, respostasDaEstatistica(COMPLETO));
  const texto = JSON.stringify(linha);
  for (const proibido of ["Pessoa", "p@x.com", "11912345678", "abc", "livre"]) assert.ok(!texto.includes(proibido), proibido);
  assert.equal(linhaEstatistica({ substancias: ["alcool"] }, new Date()), null);
  assert.equal(linhaEstatistica(null, new Date()), null);
});

test("estatística: a autolesão fica fora da linha, venha ela ou não", () => {
  for (const valor of ["nao", "as_vezes", "frequente", undefined]) {
    const linha = linhaEstatistica({ ...COMPLETO, autolesao: valor }, new Date());
    assert.ok(linha && !("autolesao" in linha.respostas), String(valor));
  }
});

// --- 2. as rotas ------------------------------------------------------------------------------------------

test("fechar o diagnóstico sem se cadastrar grava a estatística, sem sessão e sem ler header", async () => {
  limpar();
  const request = pedido(
    { respostas: COMPLETO, ...CONTATO, user_id: "00000000-0000-4000-8000-000000000001", sessao_id: "s-1" },
    { authorization: "Bearer token-de-teste", cookie: "margem-sessao=s-1", "user-agent": "Navegador/1.0", "x-forwarded-for": "200.1.2.3" },
  );
  const lidos = vigiarCabecalhos(request);
  const resposta = await postEstatistica(request);
  assert.equal(resposta.status, 204);
  assert.equal(await resposta.text(), "", "a rota não devolve o id da linha");
  assert.deepEqual(lidos, [], "a rota leu os headers");
  assert.equal(gravacoes().length, 1);
  const [{ tabela, operacao, args }] = gravacoes();
  assert.equal(tabela, "prumo_estatisticas");
  assert.equal(operacao, "insert");
  assert.deepEqual(args[0], linhaEstatistica(COMPLETO, new Date()));
});

test("estatística pela rota: duas respostas iguais geram linhas iguais", async () => {
  limpar();
  await postEstatistica(pedido({ respostas: COMPLETO }));
  await postEstatistica(pedido({ respostas: { ...COMPLETO } }, { "user-agent": "Outro/2.0" }));
  const linhas = gravacoes().map((g) => g.args[0]);
  assert.equal(linhas.length, 2);
  assert.deepEqual(linhas[0], linhas[1]);
});

test("estatística: diagnóstico incompleto ou corpo inválido não grava nada", async () => {
  limpar();
  const espiao = espiarConsoleError();
  try {
    assert.equal((await postEstatistica(pedido({ respostas: { substancias: ["alcool"] } }))).status, 400);
    assert.equal((await postEstatistica(pedido("alcool, maconha, não é json"))).status, 400);
    assert.equal((await postEstatistica(pedido({ ...COMPLETO }))).status, 400, "respostas fora da chave respostas");
  } finally {
    espiao.restaurar();
  }
  assert.equal(gravacoes().length, 0);
  assert.deepEqual(espiao.chamadas, []);
});

test("estatística: falha do banco devolve erro sem logar o corpo", async () => {
  limpar();
  globalThis.__prumo.erro = { message: 'relation "prumo_estatisticas" does not exist', code: "42P01" };
  const espiao = espiarConsoleError();
  let resposta;
  try {
    resposta = await postEstatistica(pedido({ respostas: COMPLETO }));
  } finally {
    espiao.restaurar();
  }
  assert.equal(resposta.status, 500);
  assert.equal(espiao.chamadas.length, 1);
  for (const valor of ["alcool", "maconha", "QUER_DIMINUIR", "usar_menos", "respostas"]) assert.ok(!espiao.chamadas[0].includes(valor), valor);
  limpar();
});

test("cadastrar o contato não grava resposta nenhuma", async () => {
  limpar();
  const resposta = await postContato(pedido({ ...CONTATO, respostas: COMPLETO, substancias: ["alcool"] }, { authorization: "Bearer token-de-teste" }));
  assert.equal(resposta.status, 200);
  assert.equal(gravacoes().length, 1);
  const [{ tabela, operacao, args }] = gravacoes();
  assert.equal(tabela, "prumo_contatos");
  assert.equal(operacao, "upsert");
  assert.deepEqual(Object.keys(args[0]).sort(), ["atualizado_em", "email", "nome", "user_id", "whatsapp"]);
  assert.equal(args[0].email, "pessoa@exemplo.com");
  assert.equal(args[0].whatsapp, "+5511912345678");
  const texto = JSON.stringify(args);
  for (const valor of ["respostas", "alcool", "maconha", "QUER_DIMINUIR"]) assert.ok(!texto.includes(valor), valor);
  assert.ok(!gravacoes().some((g) => g.tabela === "prumo_estatisticas"));
});

test("contato sem sessão ou com dado inválido não grava nada", async () => {
  limpar();
  assert.equal((await postContato(pedido(CONTATO))).status, 401);
  assert.equal((await postContato(pedido({ ...CONTATO, whatsapp: "123" }, { authorization: "Bearer token-de-teste" }))).status, 400);
  assert.equal(gravacoes().length, 0);
});

// O código sem os comentários de linha (que explicam, de propósito, o que a outra rota faz).
const semComentarios = (texto) => texto.replace(/^\s*\/\/.*$/gm, "");

test("as duas rotas não se encontram: nada em comum no código", () => {
  const estatistica = semComentarios(ler("app/api/prumo/estatistica/route.ts"));
  for (const proibido of ["usuarioDaRequisicao", "auth-servidor", "next/headers", "request.headers", "cookies", "prumo_contatos", "console.log", "user_id"]) {
    assert.ok(!estatistica.includes(proibido), `estatística: ${proibido}`);
  }
  for (const linha of estatistica.split("\n").filter((l) => l.includes("console.error"))) {
    assert.ok(!/corpo|linha\b|respostas/.test(linha.replace(/^.*console\.error\(/, "")), `estatística loga o corpo: ${linha.trim()}`);
  }
  const contato = semComentarios(ler("app/api/prumo/contato/route.ts"));
  for (const proibido of ["respostas", "prumo_estatisticas", "lib/prumo/diagnostico"]) assert.ok(!contato.includes(proibido), `contato: ${proibido}`);
  assert.ok(!existsSync(caminho("app/api/prumo/diagnostico/route.ts")), "a rota antiga, que juntava contato e respostas, voltou");
});

test("o contato vai em outro clique: a estatística sai ao fechar a última pergunta, e não em /prumo/entrar", () => {
  const diagnostico = ler("app/prumo/diagnostico/DiagnosticoPrumo.tsx");
  const envio = diagnostico.indexOf("enviarEstatisticaPrumo(atuais)");
  const ida = diagnostico.indexOf('router.push("/prumo/entrar")');
  assert.ok(envio > 0 && ida > envio, "a estatística tem que sair no fechamento, antes de ir para /prumo/entrar");
  const entrar = ler("app/prumo/entrar/EntrarPrumo.tsx");
  assert.ok(!entrar.includes("enviarEstatisticaPrumo"), "/prumo/entrar não pode mandar a estatística");
  const chamada = entrar.match(/chamarApi\("\/api\/prumo\/contato",[\s\S]*?\}\)/);
  assert.ok(chamada, "/prumo/entrar manda o contato para /api/prumo/contato");
  assert.ok(!/respostas|lerRespostasPrumo/.test(chamada[0]), "o contato não leva respostas");
  for (const pasta of ["app", "components", "lib"]) {
    for (const arquivo of arquivos(pasta, /\.(ts|tsx)$/)) assert.ok(!ler(arquivo).includes("/api/prumo/diagnostico"), `${arquivo} chama a rota antiga`);
  }
});

// --- 3. o envio do navegador ---------------------------------------------------------------------------

function armazenamento() {
  const dados = new Map();
  return {
    dados,
    getItem: (chave) => (dados.has(chave) ? dados.get(chave) : null),
    setItem: (chave, valor) => dados.set(chave, String(valor)),
    removeItem: (chave) => dados.delete(chave),
  };
}

const BLOQUEADO = {
  getItem() {
    throw new Error("bloqueado");
  },
  setItem() {
    throw new Error("bloqueado");
  },
  removeItem() {
    throw new Error("bloqueado");
  },
};

let versao = 0;
// Um import novo é uma aba recarregada: a memória do módulo zera, o localStorage fica.
async function abrirAba(localStorage, fetchFalso) {
  globalThis.window = { localStorage };
  globalThis.fetch = fetchFalso;
  return import(`../lib/prumo/respostas-cliente.ts?aba=${++versao}`);
}

const fetchOriginal = globalThis.fetch;

test("o navegador manda a estatística uma vez por fechamento, sem cookie, sem token e sem contato", async () => {
  const envios = [];
  const registrar = (url, init) => {
    envios.push({ url, init });
    return Promise.resolve(new Response(null, { status: 204 }));
  };
  const local = armazenamento();
  try {
    const aba = await abrirAba(local, registrar);
    aba.enviarEstatisticaPrumo({ ...COMPLETO, nome: "Pessoa" });
    assert.equal(envios.length, 1);
    const [{ url, init }] = envios;
    assert.equal(url, "/api/prumo/estatistica");
    assert.equal(init.method, "POST");
    assert.equal(init.credentials, "omit");
    assert.deepEqual(Object.keys(init.headers).map((chave) => chave.toLowerCase()), ["content-type"]);
    const corpo = JSON.parse(init.body);
    assert.deepEqual(Object.keys(corpo), ["respostas"]);
    assert.deepEqual(corpo.respostas, respostasDaEstatistica(COMPLETO));
    assert.ok(!("autolesao" in corpo.respostas), "a autolesão não sai do aparelho na estatística");
    const marca = local.dados.get("margem-prumo-estatistica-enviada");
    assert.ok(marca && !/alcool|maconha|usar_menos/.test(marca), "a marca não pode ser uma cópia legível das respostas");

    // Fechar de novo (voltar e responder a última), recarregar e reabrir: nada novo.
    aba.enviarEstatisticaPrumo(COMPLETO);
    const recarregada = await abrirAba(local, registrar);
    recarregada.enviarEstatisticaPrumo(COMPLETO);
    assert.equal(envios.length, 1);

    // Incompleto não vai.
    recarregada.enviarEstatisticaPrumo({ substancias: ["alcool"] });
    assert.equal(envios.length, 1);

    // Apagar as respostas tira a marca junto: o próximo diagnóstico conta.
    recarregada.apagarRespostasPrumo();
    assert.equal(local.dados.size, 0);
    recarregada.enviarEstatisticaPrumo(COMPLETO);
    assert.equal(envios.length, 2);
  } finally {
    globalThis.fetch = fetchOriginal;
  }
});

test("a falha no envio da estatística não trava a pessoa", async () => {
  const soltas = [];
  const anotar = (motivo) => soltas.push(motivo);
  process.on("unhandledRejection", anotar);
  try {
    const recusa = await abrirAba(armazenamento(), () => Promise.reject(new Error("sem rede")));
    assert.doesNotThrow(() => recusa.enviarEstatisticaPrumo(COMPLETO));
    const quebra = await abrirAba(armazenamento(), () => {
      throw new Error("fetch quebrado");
    });
    assert.doesNotThrow(() => quebra.enviarEstatisticaPrumo(COMPLETO));
    await new Promise((resolver) => setImmediate(resolver));
    assert.deepEqual(soltas, []);

    // localStorage bloqueado: manda uma vez e a marca fica na memória da aba.
    let enviados = 0;
    const bloqueada = await abrirAba(BLOQUEADO, () => {
      enviados += 1;
      return Promise.resolve(new Response(null, { status: 204 }));
    });
    assert.doesNotThrow(() => bloqueada.enviarEstatisticaPrumo(COMPLETO));
    bloqueada.enviarEstatisticaPrumo(COMPLETO);
    assert.equal(enviados, 1);
  } finally {
    process.off("unhandledRejection", anotar);
    globalThis.fetch = fetchOriginal;
  }
});

// --- 4. migração, telas e a tabela antiga ---------------------------------------------------------------

const sql = ler("supabase/migrations/0073_prumo_contatos_estatisticas.sql");

function blocoDaTabela(nome) {
  const achado = sql.match(new RegExp(`create table if not exists ${nome} \\(([\\s\\S]*?)\\n\\);`));
  assert.ok(achado, `tabela ${nome} não encontrada na 0073`);
  return achado[1];
}

const colunas = (bloco) => bloco.split("\n").map((linha) => linha.trim().split(/\s+/)[0]).filter(Boolean);

test("migração: prumo_estatisticas só tem id aleatório, mês e respostas, e o comentário diz isso", () => {
  const bloco = blocoDaTabela("prumo_estatisticas");
  assert.deepEqual(colunas(bloco), ["id", "mes", "respostas"]);
  assert.match(bloco, /id uuid primary key default gen_random_uuid\(\)/);
  assert.match(bloco, /mes date not null check \(extract\(day from mes\) = 1\)/);
  for (const proibido of [/timestamp/i, /now\(\)/i, /serial/i, /identity/i, /uuidv7/i, /user_id/i, /sessao/i, /\bip\b/i, /agent/i, /email/i]) {
    assert.ok(!proibido.test(bloco), `prumo_estatisticas: ${proibido}`);
  }
  assert.ok(sql.includes("Nenhuma coluna desta tabela permite chegar a uma pessoa"), "falta o comentário da migração");
  for (const tabela of ["prumo_estatisticas", "prumo_contatos"]) {
    assert.ok(sql.includes(`alter table ${tabela} enable row level security;`), `${tabela} sem RLS`);
    assert.ok(sql.includes(`revoke all on table ${tabela} from anon, authenticated;`), `${tabela} sem revoke`);
  }
});

test("migração: prumo_contatos tem nome, e-mail, WhatsApp e data, e nenhuma resposta", () => {
  const bloco = blocoDaTabela("prumo_contatos");
  assert.deepEqual(colunas(bloco), ["user_id", "nome", "email", "whatsapp", "criado_em", "atualizado_em"]);
  assert.ok(!/respostas|jsonb/.test(bloco));
});

function arquivos(pasta, filtro) {
  const lista = [];
  if (!existsSync(caminho(pasta))) return lista;
  for (const nome of readdirSync(caminho(pasta))) {
    const relativo = `${pasta}/${nome}`;
    if (statSync(caminho(relativo)).isDirectory()) lista.push(...arquivos(relativo, filtro));
    else if (filtro.test(nome)) lista.push(relativo);
  }
  return lista;
}

test("a tabela antiga não aparece em código nenhum, fora das migrações e dos docs", () => {
  const antiga = ["prumo", "diagnosticos"].join("_");
  const raizes = readdirSync(caminho(".")).filter((nome) => /\.(ts|tsx|mjs|js|json)$/.test(nome));
  const todos = [...raizes, ...["app", "components", "lib", "scripts", "content"].flatMap((pasta) => arquivos(pasta, /\.(ts|tsx|mjs|js|json|md|css)$/))];
  assert.deepEqual(
    todos.filter((arquivo) => ler(arquivo).includes(antiga)),
    [],
  );
});

const FRASE =
  "As suas respostas não ficam com o seu nome. O que você respondeu é guardado sem nada que identifique você, só para a gente entender o que as pessoas estão vivendo e melhorar o programa. O seu contato, se você deixar, fica separado disso e serve só para avisar das vagas.";

const SO_NO_APARELHO = /fica(m)? só n(o|este|esse) (seu )?aparelho|não vão para a Margem|não recebe o que você respondeu|sem guardar o que você respondeu/i;

function comPromessaDeAparelho(lista) {
  return lista.flatMap((arquivo) =>
    ler(arquivo)
      .split("\n")
      .map((linha, indice) => ({ arquivo, linha: indice + 1, texto: linha.trim() }))
      .filter(({ texto }) => SO_NO_APARELHO.test(texto))
      .map(({ arquivo, linha }) => `${arquivo}:${linha}`),
  );
}

test("a frase nova está no resultado, e nenhuma tela do app/prumo nem a /privacidade diz que as respostas ficam só no aparelho", () => {
  const resultado = ler("app/prumo/resultado/ResultadoPrumoVisao.tsx").replace(/\s+/g, " ");
  assert.ok(resultado.includes(FRASE), "a frase nova da T01 não está na tela de resultado");
  const telas = [...arquivos("app/prumo", /\.(ts|tsx)$/), ...arquivos("lib/prumo", /\.ts$/), ...arquivos("content/prumo", /\.md$/), "app/privacidade/page.tsx"];
  assert.deepEqual(comPromessaDeAparelho(telas), []);
});

test(
  "a LP do Prumo também não diz mais que as respostas ficam só no aparelho",
  () => {
    assert.deepEqual(comPromessaDeAparelho(arquivos("components/prumo", /\.tsx?$/)), []);
  },
);

test("o Mixpanel do Prumo não recebe substância, família, aviso nem resposta", () => {
  const fontes = [...arquivos("app/prumo", /\.tsx?$/), ...arquivos("components/prumo", /\.tsx?$/), ...arquivos("lib/prumo", /\.ts$/)];
  let eventos = 0;
  for (const arquivo of fontes) {
    // O nome do evento pode falar de resposta (prumo_respostas_apagadas); o que não pode é a propriedade.
    for (const [chamada, propriedades] of ler(arquivo).matchAll(/track(?:Prumo)?\("prumo_[a-z_]+"((?:,\s*\{[^}]*\})?)\)/g)) {
      eventos += 1;
      assert.ok(!/substanc|famil|aviso|respost|gatilho|objetivo|estagio/i.test(propriedades), `${arquivo}: ${chamada}`);
    }
  }
  assert.ok(eventos >= 8, "os eventos do Prumo não foram encontrados");
  const mixpanel = ler("lib/mixpanel.ts");
  assert.ok(mixpanel.includes("autocapture: false") && mixpanel.includes("track_pageview: false"));
});
