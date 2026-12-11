// Testes da tela /admin/pacientes (fila docs/pacientes/P1-fila.md, T07), com um banco falso em memória no
// lugar do Supabase. Critérios de aceite cobertos:
// 1. cadastrar, encaminhar, copiar mensagem e marcar não fechou gravam o status certo e uma linha no
//    histórico cada;
// 2. cadastrar um WhatsApp repetido abre o existente;
// 3. "Marcar como não fechou" sem motivo não salva;
// 4. a mensagem copiada tem o link /pagar/<slug> do profissional certo.
// Mais: abas e contagens, busca, marcas Esfriou e Conferir, e toda Server Action confere o admin.
// O histórico das mudanças é gravado pela mudar_status_paciente (migração 0066); o banco falso imita a
// regra dela. Roda com `npm test`. O Node lê os .ts direto (tira os tipos).

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  ABAS,
  ROTULO_MOTIVO,
  acoesDoStatus,
  aguardarPagamentoDoPaciente,
  cadastrarPaciente,
  contarPorStatus,
  editarPaciente,
  encaminharPaciente,
  filtrarPacientes,
  formatarData,
  formatarWhatsapp,
  marcaConferir,
  marcaEsfriou,
  mensagemComLink,
  mudarStatusDoPaciente,
  naoFechouPaciente,
  profissionaisParaEncaminhar,
  textoDoAtendimento,
} from "../lib/pacientes/admin.ts";
import { MOTIVOS_NAO_FECHOU, STATUS_PACIENTE, prazoDias } from "../lib/pacientes/regras.ts";
import { normalizarWhatsapp } from "../lib/pacientes/whatsapp.ts";
import { slugsDosProfissionais } from "../lib/slug-profissional.ts";

const ADMIN = "admin-1";
const ANA = { id: "prof-ana", nome: "Ana Souza", status: "gratuito", especialidade: "psiquiatra" };
const BIA = { id: "prof-bia", nome: "Beatriz Lima", status: "ativo", especialidade: "psicologo" };
const CAIO = { id: "prof-caio", nome: "Caio Reis", status: "cancelado", especialidade: "psicologo" };
const WHATSAPP = "5511987654321";

function bancoFalso() {
  const pacientes = [];
  const historico = [];
  const profissionais = [ANA, BIA, CAIO];
  let proximo = 1;
  const achar = (id) => pacientes.find((p) => p.id === id);
  const resumo = (p) => (p ? { id: p.id, status: p.status } : null);
  const deps = {
    async buscar(id) {
      const p = achar(id);
      return p ? { id: p.id, status: p.status, whatsapp: p.whatsapp, profissionalId: p.profissionalId, procura: p.procura } : null;
    },
    async buscarPorWhatsapp(whatsapp) {
      return resumo(pacientes.findLast((p) => p.whatsapp === whatsapp));
    },
    async buscarDoProfissional(profissionalId, whatsapp) {
      return resumo(pacientes.find((p) => p.profissionalId === profissionalId && p.whatsapp === whatsapp));
    },
    async buscarProfissional(id) {
      return profissionais.find((p) => p.id === id) ?? null;
    },
    async criarContato(dados) {
      const id = `pac-${proximo++}`;
      pacientes.push({ id, ...dados, origem: "whatsapp_margem", status: "contato", definidoPor: "admin", profissionalId: null });
      return id;
    },
    async registrarCadastro(pacienteId, usuarioId) {
      historico.push({ pacienteId, antes: null, depois: "contato", quem: "admin", usuarioId, motivo: null });
    },
    async definirProfissional(pacienteId, profissionalId) {
      const p = achar(pacienteId);
      if (pacientes.some((o) => o !== p && o.profissionalId === profissionalId && o.whatsapp === p.whatsapp)) return "duplicado";
      p.profissionalId = profissionalId;
      return "ok";
    },
    async salvarObservacao(pacienteId, observacao) {
      achar(pacienteId).observacao = observacao;
    },
    async salvarCadastro(pacienteId, dados) {
      Object.assign(achar(pacienteId), dados);
      return "ok";
    },
    async mudarStatus({ pacienteId, status, usuarioId, motivo, pausaAte }) {
      const p = achar(pacienteId);
      if (p.status === status && p.definidoPor === "admin" && !pausaAte) return;
      historico.push({ pacienteId, antes: p.status, depois: status, quem: "admin", usuarioId, motivo });
      p.status = status;
      p.definidoPor = "admin";
    },
  };
  return { deps, pacientes, historico };
}

const novo = (extra = {}) => ({ nome: "Maria da Silva", whatsapp: WHATSAPP, procura: "psiquiatria", observacao: "", ...extra });

test("cadastrar, encaminhar, copiar e não fechou gravam o status e uma linha no histórico cada", async () => {
  const { deps, pacientes, historico } = bancoFalso();
  const linhas = () => historico.map((h) => [h.antes, h.depois]);

  assert.deepEqual(await cadastrarPaciente(deps, ADMIN, novo()), { ok: true });
  const [paciente] = pacientes;
  assert.equal(paciente.status, "contato");
  assert.equal(paciente.origem, "whatsapp_margem");
  assert.equal(paciente.observacao, null);
  assert.deepEqual(linhas(), [[null, "contato"]]);

  assert.deepEqual(await encaminharPaciente(deps, ADMIN, paciente.id, ANA.id), { ok: true });
  assert.equal(paciente.status, "encaminhado");
  assert.equal(paciente.profissionalId, ANA.id);
  assert.equal(historico.length, 2);

  assert.deepEqual(await aguardarPagamentoDoPaciente(deps, ADMIN, paciente.id), { ok: true });
  assert.equal(paciente.status, "aguardando_pagamento");
  assert.equal(historico.length, 3);

  // Copiar de novo não repete a linha.
  assert.deepEqual(await aguardarPagamentoDoPaciente(deps, ADMIN, paciente.id), { ok: true });
  assert.equal(historico.length, 3);

  assert.deepEqual(await naoFechouPaciente(deps, ADMIN, paciente.id, "preco", "prefere manhã"), { ok: true });
  assert.equal(paciente.status, "nao_fechou");
  assert.equal(paciente.observacao, "prefere manhã");
  assert.equal(historico.length, 4);
  assert.deepEqual(historico.at(-1), {
    pacienteId: paciente.id,
    antes: "aguardando_pagamento",
    depois: "nao_fechou",
    quem: "admin",
    usuarioId: ADMIN,
    motivo: "preco",
  });
  assert.ok(historico.every((h) => h.quem === "admin" && h.usuarioId === ADMIN));
});

test("WhatsApp repetido abre o cadastro que existe, em vez de criar outro", async () => {
  const { deps, pacientes, historico } = bancoFalso();
  await cadastrarPaciente(deps, ADMIN, novo({ whatsapp: normalizarWhatsapp("(11) 98765-4321") }));
  const resultado = await cadastrarPaciente(deps, ADMIN, novo({ nome: "Outra", whatsapp: normalizarWhatsapp("+55 11 98765-4321") }));
  assert.deepEqual(resultado, { ok: false, repetido: { id: pacientes[0].id, status: "contato" } });
  assert.equal(pacientes.length, 1);
  assert.equal(historico.length, 1);
});

test("editar salva o cadastro sem mudar status nem histórico; número de outro abre o que existe", async () => {
  const { deps, pacientes, historico } = bancoFalso();
  await cadastrarPaciente(deps, ADMIN, novo());
  await cadastrarPaciente(deps, ADMIN, novo({ nome: "Outra", whatsapp: "5521911112222" }));
  const [maria, outra] = pacientes;

  assert.deepEqual(await editarPaciente(deps, maria.id, novo({ nome: "Maria Souza", procura: "psicologia" })), { ok: true });
  assert.deepEqual([maria.nome, maria.procura, maria.observacao, maria.status], ["Maria Souza", "psicologia", null, "contato"]);
  assert.equal(historico.length, 2);

  assert.deepEqual(await editarPaciente(deps, maria.id, novo({ whatsapp: outra.whatsapp })), {
    ok: false,
    repetido: { id: outra.id, status: "contato" },
  });
  assert.equal(maria.whatsapp, WHATSAPP);
});

test("atendimento: a especialidade do profissional vence o que a pessoa procura", () => {
  assert.equal(textoDoAtendimento("psiquiatra", "psicologia"), "Psiquiatria");
  assert.equal(textoDoAtendimento(null, "psicologia"), "Psicologia");
  assert.equal(textoDoAtendimento(null, "nao_sabe"), "Ainda não sabe");
  assert.equal(textoDoAtendimento(null, null), "");
});

test("encaminhar para quem já tem o número abre o cadastro que existe", async () => {
  const { deps, pacientes } = bancoFalso();
  await cadastrarPaciente(deps, ADMIN, novo());
  pacientes.push({ id: "pac-link", whatsapp: WHATSAPP, profissionalId: ANA.id, status: "ativo", definidoPor: "sistema" });
  const resultado = await encaminharPaciente(deps, ADMIN, pacientes[0].id, ANA.id);
  assert.deepEqual(resultado, { ok: false, repetido: { id: "pac-link", status: "ativo" } });
  assert.equal(pacientes[0].status, "contato");
  assert.equal(pacientes[0].profissionalId, null);
});

test("marcar como não fechou sem motivo (ou com motivo fora da lista) não salva", async () => {
  const { deps, pacientes, historico } = bancoFalso();
  await cadastrarPaciente(deps, ADMIN, novo());
  for (const motivo of ["", "outra coisa", "toString"]) {
    assert.deepEqual(await naoFechouPaciente(deps, ADMIN, pacientes[0].id, motivo, "x"), { ok: false });
    assert.deepEqual(await mudarStatusDoPaciente(deps, ADMIN, pacientes[0].id, "nao_fechou", motivo, ""), { ok: false });
  }
  assert.equal(pacientes[0].status, "contato");
  assert.equal(pacientes[0].observacao, null);
  assert.equal(historico.length, 1);
});

test("encaminhar só para ativo ou gratuito, conforme o que a pessoa procura", async () => {
  const todos = [ANA, BIA, CAIO];
  assert.deepEqual(profissionaisParaEncaminhar(todos, "psiquiatria"), [ANA]);
  assert.deepEqual(profissionaisParaEncaminhar(todos, "psicologia"), [BIA]);
  assert.deepEqual(profissionaisParaEncaminhar(todos, "nao_sabe"), [ANA, BIA]);
  assert.deepEqual(profissionaisParaEncaminhar(todos, null), [ANA, BIA]);

  const { deps, pacientes } = bancoFalso();
  await cadastrarPaciente(deps, ADMIN, novo({ procura: "psicologia" }));
  assert.deepEqual(await encaminharPaciente(deps, ADMIN, pacientes[0].id, ANA.id), { ok: false });
  assert.deepEqual(await encaminharPaciente(deps, ADMIN, pacientes[0].id, CAIO.id), { ok: false });
  assert.equal(pacientes[0].status, "contato");
});

test("quem já paga não volta pra trás por encaminhar, copiar ou não fechou; mudar status põe qualquer um", async () => {
  const { deps, pacientes, historico } = bancoFalso();
  pacientes.push({ id: "p", whatsapp: WHATSAPP, profissionalId: ANA.id, procura: null, status: "ativo", definidoPor: "sistema" });
  assert.deepEqual(await encaminharPaciente(deps, ADMIN, "p", BIA.id), { ok: false });
  assert.deepEqual(await aguardarPagamentoDoPaciente(deps, ADMIN, "p"), { ok: false });
  assert.deepEqual(await naoFechouPaciente(deps, ADMIN, "p", "preco", ""), { ok: false });
  assert.equal(historico.length, 0);

  assert.deepEqual(await mudarStatusDoPaciente(deps, ADMIN, "p", "alta", "terminou", ""), { ok: true });
  assert.equal(historico.at(-1).motivo, "terminou");
  assert.deepEqual(await mudarStatusDoPaciente(deps, ADMIN, "p", "pausa", "", ""), { ok: false });
  assert.deepEqual(await mudarStatusDoPaciente(deps, ADMIN, "p", "inventado", "", ""), { ok: false });

  for (const status of STATUS_PACIENTE) {
    const pode = acoesDoStatus(status);
    assert.equal(pode.naoFechou, ["contato", "encaminhado", "aguardando_pagamento"].includes(status), status);
    assert.equal(pode.encaminhar, ["contato", "encaminhado", "aguardando_pagamento", "nao_fechou"].includes(status), status);
  }
});

test("a mensagem copiada tem o primeiro nome e o link /pagar/<slug> do profissional certo", () => {
  const slugs = new Map(slugsDosProfissionais([ANA, BIA]).map(({ profissional, slug }) => [profissional.id, slug]));
  assert.equal(
    mensagemComLink("  Maria da Silva ", ANA.nome, slugs.get(ANA.id)),
    "Oi, Maria! Este é o link pra pagar a sessão com Ana Souza: https://somosmargem.com.br/pagar/ana-souza. Você usa o mesmo link em todas as sessões.",
  );
  assert.match(mensagemComLink("João", BIA.nome, slugs.get(BIA.id)), /\/pagar\/beatriz-lima\. /);
});

test("abas na ordem da fila, com a contagem de cada status", () => {
  assert.deepEqual(
    ABAS.map((aba) => aba.rotulo),
    ["Contato", "Encaminhado", "Aguardando pagamento", "Ativo", "Pausa", "Inativo", "Alta", "Encerrou", "Não fechou"],
  );
  // Uma aba por status. A ordem é a da T07, com Pausa antes de Inativo.
  assert.deepEqual(ABAS.map((aba) => aba.valor).sort(), [...STATUS_PACIENTE].sort());
  assert.deepEqual(Object.keys(ROTULO_MOTIVO), [...MOTIVOS_NAO_FECHOU]);
  const contagem = contarPorStatus([{ status: "contato" }, { status: "contato" }, { status: "nao_fechou" }]);
  assert.equal(contagem.contato, 2);
  assert.equal(contagem.nao_fechou, 1);
  assert.equal(contagem.ativo, 0);
});

test("busca por nome ou WhatsApp e filtro por profissional", () => {
  const lista = [
    { nome: "João Pedro", whatsapp: WHATSAPP, profissionalId: ANA.id },
    { nome: "Maria", whatsapp: "5521911112222", profissionalId: null },
  ];
  const nomes = (busca, prof = "") => filtrarPacientes(lista, busca, prof).map((p) => p.nome);
  assert.deepEqual(nomes(""), ["João Pedro", "Maria"]);
  assert.deepEqual(nomes("joao"), ["João Pedro"]);
  assert.deepEqual(nomes("(11) 98765"), ["João Pedro"]);
  assert.deepEqual(nomes("maria 11"), []);
  assert.deepEqual(nomes("", ANA.id), ["João Pedro"]);
  assert.deepEqual(nomes("maria", ANA.id), []);
});

test("Esfriou: aguardando pagamento há mais de 7 dias, no dia de São Paulo", () => {
  const base = { status: "aguardando_pagamento", statusDesde: "2026-12-02T15:00:00Z" };
  assert.equal(marcaEsfriou(base, "2026-12-09"), false);
  assert.equal(marcaEsfriou(base, "2026-12-10"), true);
  // 01h UTC do dia 3 ainda é dia 2 em São Paulo.
  assert.equal(marcaEsfriou({ ...base, statusDesde: "2026-12-03T01:00:00Z" }, "2026-12-10"), true);
  assert.equal(marcaEsfriou({ ...base, status: "contato" }, "2026-12-30"), false);
});

test("Conferir: ativo ou pausa definido pelo profissional e sem pagamento no prazo", () => {
  const hoje = "2026-12-10";
  const base = { status: "ativo", statusDefinidoPor: "profissional", ultimoPagamentoEm: "2026-11-09T12:00:00Z", pausaAte: null };
  const psicologo = prazoDias("psicologo");
  assert.equal(marcaConferir(base, psicologo, hoje), true); // 31 dias
  assert.equal(marcaConferir({ ...base, ultimoPagamentoEm: "2026-11-10T12:00:00Z" }, psicologo, hoje), false); // 30
  assert.equal(marcaConferir(base, prazoDias("psiquiatra"), hoje), false);
  assert.equal(marcaConferir({ ...base, ultimoPagamentoEm: null }, psicologo, hoje), true);
  // Fim de uma pausa que já passou conta; pausa em andamento não adia.
  assert.equal(marcaConferir({ ...base, pausaAte: "2026-12-01" }, psicologo, hoje), false);
  assert.equal(marcaConferir({ ...base, status: "pausa", pausaAte: "2027-01-10" }, psicologo, hoje), true);
  assert.equal(marcaConferir({ ...base, statusDefinidoPor: "admin" }, psicologo, hoje), false);
  assert.equal(marcaConferir({ ...base, statusDefinidoPor: "sistema" }, psicologo, hoje), false);
  assert.equal(marcaConferir({ ...base, status: "inativo" }, psicologo, hoje), false);
  assert.equal(marcaConferir(base, null, hoje), false);
});

test("formatos da tela", () => {
  assert.equal(formatarWhatsapp(WHATSAPP), "(11) 98765-4321");
  assert.equal(formatarWhatsapp("551133334444"), "(11) 3333-4444");
  assert.equal(formatarData("2026-12-03T01:00:00Z"), "02/12/2026");
  assert.equal(formatarData(null), "");
});

test("toda Server Action confere o admin e nenhuma escreve status direto", () => {
  const ler = (caminho) => readFileSync(fileURLToPath(new URL(`../${caminho}`, import.meta.url)), "utf8");
  const acoes = ler("app/admin/pacientes/acoes.ts");
  assert.match(acoes, /^"use server";/);
  const exportadas = acoes.split(/^export async function /m).slice(1);
  assert.equal(exportadas.length, 7);
  for (const corpo of exportadas) assert.match(corpo, /await exigirAdmin\(\)/, corpo.slice(0, 40));
  assert.match(ler("app/admin/pacientes/page.tsx"), /await exigirAdmin\(\)/);
  const logica = ler("lib/pacientes/admin.ts");
  assert.doesNotMatch(logica, /\.update\(\{[^}]*status/);
  assert.match(logica, /p_quem: "admin"/);
});
