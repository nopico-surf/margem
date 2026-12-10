// Testes do webhook do Asaas atualizando o paciente (fila docs/pacientes/P1-fila.md, T04), com um banco
// falso em memória no lugar do Supabase. Critérios de aceite cobertos:
// 1. paciente em aguardando_pagamento + evento de pagamento = ativo, datas preenchidas, uma linha no histórico;
// 2. paciente em alta + pagamento novo = ativo;
// 3. CONFIRMED e RECEIVED do mesmo pagamento = uma linha só no histórico;
// 4. estorno do único pagamento = aguardando_pagamento e primeiro_pagamento_em vazio;
// 5. o mesmo evento enviado duas vezes não muda nada na segunda.
// Mais: avisos juntos, falha no meio (o segundo aviso termina), evento fora de ordem, estorno com outros
// pagamentos (dentro e fora do prazo), status definido pelo profissional, pagamento sem paciente.
//
// webhook() abaixo imita lib/consulta/webhook.ts (que importa next/server e não roda no Node puro): registra
// o evento em eventos_asaas (id repetido para tudo), muda o pagamento só a partir dos status permitidos e
// chama eventoDoPaciente e atualizarPacienteDoPagamento, as mesmas funções que o webhook usa. As listas de
// status permitidos são conferidas contra o webhook.ts no último teste. mudar_status_paciente é imitada com a
// regra da 0066: mesmo status e mesmo quem não grava histórico. Roda com `npm test`.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { atualizarPacienteDoPagamento, diaEmSaoPaulo, eventoDoPaciente } from "../lib/pacientes/pagamento.ts";
import { prazoDias } from "../lib/pacientes/regras.ts";

const DE_PAGO = ["aguardando", "expirado", "cancelado"];
const DE_ESTORNADO = ["pago", "aguardando", "expirado", "cancelado"];
const AGORA = new Date("2026-12-10T15:00:00Z");
const DIA = 86_400_000;

function bancoFalso({ agora = AGORA } = {}) {
  const pacientes = new Map();
  const pagamentos = new Map();
  const historico = [];
  const eventos = new Set();
  const falhas = {};
  let relogio = agora.getTime() - 60_000;
  let proximo = 1;

  function falharSe(nome) {
    if (falhas[nome] > 0) {
      falhas[nome]--;
      throw new Error(`${nome}: fetch failed`);
    }
  }

  const deps = {
    async buscarPagamento(id) {
      falharSe("buscarPagamento");
      const p = pagamentos.get(id);
      return p ? { status: p.status, paciente_id: p.paciente_id, pago_em: p.pago_em } : null;
    },
    async buscarPaciente(id) {
      falharSe("buscarPaciente");
      const p = pacientes.get(id);
      return p ? { ...p } : null;
    },
    async datasPagas(pacienteId) {
      falharSe("datasPagas");
      return [...pagamentos.values()].filter((p) => p.paciente_id === pacienteId && p.status === "pago" && p.pago_em).map((p) => p.pago_em);
    },
    async registrarPagamento(pacienteId, pagoEm) {
      falharSe("registrarPagamento");
      const p = pacientes.get(pacienteId);
      if (!p.ultimo_pagamento_em || new Date(p.ultimo_pagamento_em) < new Date(pagoEm)) p.ultimo_pagamento_em = pagoEm;
      if (!p.primeiro_pagamento_em) p.primeiro_pagamento_em = pagoEm;
    },
    async definirDatas(pacienteId, { primeiro, ultimo }) {
      falharSe("definirDatas");
      const p = pacientes.get(pacienteId);
      p.primeiro_pagamento_em = primeiro;
      p.ultimo_pagamento_em = ultimo;
    },
    async mudarStatus(pacienteId, novoStatus, quem, motivo) {
      falharSe("mudarStatus");
      const p = pacientes.get(pacienteId);
      if (p.status === novoStatus && p.status_definido_por === quem) return;
      historico.push({ paciente_id: pacienteId, status_antes: p.status, status_depois: novoStatus, quem_mudou: quem, motivo });
      p.status = novoStatus;
      p.status_definido_por = quem;
    },
  };

  function paciente(status, { definidoPor = "admin", especialidade = "psicologo", ...resto } = {}) {
    const id = `pac-${proximo++}`;
    pacientes.set(id, {
      id,
      status,
      status_definido_por: definidoPor,
      primeiro_pagamento_em: null,
      ultimo_pagamento_em: null,
      pausa_ate: null,
      especialidade,
      ...resto,
    });
    return pacientes.get(id);
  }

  function pagamento(pacienteId, { status = "aguardando", pago_em = null } = {}) {
    const id = `pag-${proximo++}`;
    pagamentos.set(id, { id, status, paciente_id: pacienteId, pago_em });
    return pagamentos.get(id);
  }

  // Imita tratarEventoConsulta para PAYMENT_CONFIRMED, PAYMENT_RECEIVED e PAYMENT_REFUNDED.
  async function webhook(eventoId, tipo, pagamentoId, opcoes = {}) {
    const lido = { ...pagamentos.get(pagamentoId) };
    if (eventos.has(eventoId)) return { ok: true, repetido: true };
    eventos.add(eventoId);
    const pede = tipo === "PAYMENT_REFUNDED" ? "estornado" : "pago";
    const de = pede === "pago" ? DE_PAGO : DE_ESTORNADO;
    const prazo = { prazoDias, agora, ...opcoes };
    if (!de.includes(lido.status)) {
      const ev = eventoDoPaciente(pede, lido.status, null);
      if (ev) await atualizarPacienteDoPagamento(deps, pagamentoId, ev, prazo);
      return { ok: true };
    }
    // Pausa entre ler e gravar, para avisos simultâneos se cruzarem como no banco de verdade.
    await new Promise((resolver) => setImmediate(resolver));
    const atual = pagamentos.get(pagamentoId);
    let resultado = "nao_mudou";
    if (atual.status === lido.status) {
      atual.status = pede;
      if (pede === "pago") atual.pago_em = new Date((relogio += 1000)).toISOString();
      resultado = "mudou";
    }
    const ev = eventoDoPaciente(pede, lido.status, resultado);
    if (ev) await atualizarPacienteDoPagamento(deps, pagamentoId, ev, prazo);
    return { ok: true };
  }

  function retrato() {
    return JSON.stringify({ pacientes: [...pacientes.values()], pagamentos: [...pagamentos.values()], historico });
  }

  return { deps, pacientes, pagamentos, historico, eventos, falhas, paciente, pagamento, webhook, retrato };
}

async function semLogs(fn) {
  const original = console.error;
  const logs = [];
  console.error = (...args) => logs.push(args.map(String).join(" "));
  try {
    return { resultado: await fn(), logs };
  } finally {
    console.error = original;
  }
}

test("aceite 1: aguardando_pagamento + pagamento = ativo, datas preenchidas, uma linha no histórico", async () => {
  const b = bancoFalso();
  const pac = b.paciente("aguardando_pagamento", { definidoPor: "sistema" });
  const pag = b.pagamento(pac.id);
  await b.webhook("evt-1", "PAYMENT_CONFIRMED", pag.id);
  assert.equal(pac.status, "ativo");
  assert.equal(pac.status_definido_por, "sistema");
  assert.ok(pag.pago_em);
  assert.equal(pac.primeiro_pagamento_em, pag.pago_em);
  assert.equal(pac.ultimo_pagamento_em, pag.pago_em);
  assert.deepEqual(b.historico, [
    { paciente_id: pac.id, status_antes: "aguardando_pagamento", status_depois: "ativo", quem_mudou: "sistema", motivo: "pagamento_confirmado" },
  ]);
});

test("aceite 2: paciente em alta + pagamento novo = ativo", async () => {
  const b = bancoFalso();
  const antigo = new Date(AGORA.getTime() - 50 * DIA).toISOString();
  const pac = b.paciente("alta", { definidoPor: "profissional", primeiro_pagamento_em: antigo, ultimo_pagamento_em: antigo });
  b.pagamento(pac.id, { status: "pago", pago_em: antigo });
  const novo = b.pagamento(pac.id);
  await b.webhook("evt-1", "PAYMENT_RECEIVED", novo.id);
  assert.equal(pac.status, "ativo");
  assert.equal(pac.status_definido_por, "sistema");
  assert.equal(pac.primeiro_pagamento_em, antigo);
  assert.equal(pac.ultimo_pagamento_em, novo.pago_em);
  assert.equal(b.historico.length, 1);
  assert.equal(b.historico[0].status_antes, "alta");
});

test("pagamento confirmado vence qualquer status de antes", async () => {
  for (const status of ["contato", "encaminhado", "aguardando_pagamento", "inativo", "pausa", "alta", "encerrou", "nao_fechou"]) {
    const b = bancoFalso();
    const pac = b.paciente(status);
    const pag = b.pagamento(pac.id);
    await b.webhook("evt-1", "PAYMENT_CONFIRMED", pag.id);
    assert.equal(pac.status, "ativo", status);
    assert.equal(b.historico.length, 1, status);
  }
});

test("aceite 3: CONFIRMED e RECEIVED do mesmo pagamento = uma linha só no histórico", async () => {
  const b = bancoFalso();
  const pac = b.paciente("aguardando_pagamento", { definidoPor: "sistema" });
  const pag = b.pagamento(pac.id);
  await b.webhook("evt-confirmado", "PAYMENT_CONFIRMED", pag.id);
  const depoisDoPrimeiro = b.retrato();
  await b.webhook("evt-recebido", "PAYMENT_RECEIVED", pag.id);
  assert.equal(b.historico.length, 1);
  assert.equal(b.retrato(), depoisDoPrimeiro);
});

test("CONFIRMED e RECEIVED chegando juntos: uma linha só no histórico", async () => {
  const b = bancoFalso();
  const pac = b.paciente("aguardando_pagamento", { definidoPor: "sistema" });
  const pag = b.pagamento(pac.id);
  await Promise.all([b.webhook("evt-confirmado", "PAYMENT_CONFIRMED", pag.id), b.webhook("evt-recebido", "PAYMENT_RECEIVED", pag.id)]);
  assert.equal(pac.status, "ativo");
  assert.equal(b.historico.length, 1);
  assert.equal(pac.ultimo_pagamento_em, pag.pago_em);
});

test("aceite 4: estorno do único pagamento = aguardando_pagamento e primeiro_pagamento_em vazio", async () => {
  const b = bancoFalso();
  const pac = b.paciente("aguardando_pagamento", { definidoPor: "sistema" });
  const pag = b.pagamento(pac.id);
  await b.webhook("evt-1", "PAYMENT_CONFIRMED", pag.id);
  await b.webhook("evt-2", "PAYMENT_REFUNDED", pag.id);
  assert.equal(pag.status, "estornado");
  assert.equal(pac.status, "aguardando_pagamento");
  assert.equal(pac.primeiro_pagamento_em, null);
  assert.equal(pac.ultimo_pagamento_em, null);
  assert.equal(b.historico.length, 2);
  assert.deepEqual(b.historico[1], {
    paciente_id: pac.id,
    status_antes: "ativo",
    status_depois: "aguardando_pagamento",
    quem_mudou: "sistema",
    motivo: "estorno",
  });
});

test("aceite 5: o mesmo evento enviado duas vezes não muda nada na segunda", async () => {
  for (const tipo of ["PAYMENT_CONFIRMED", "PAYMENT_RECEIVED"]) {
    const b = bancoFalso();
    const pac = b.paciente("aguardando_pagamento", { definidoPor: "sistema" });
    const pag = b.pagamento(pac.id);
    await b.webhook("evt-1", tipo, pag.id);
    const depoisDoPrimeiro = b.retrato();
    const segundo = await b.webhook("evt-1", tipo, pag.id);
    assert.equal(segundo.repetido, true);
    assert.equal(b.retrato(), depoisDoPrimeiro, tipo);
    assert.equal(b.historico.length, 1);
  }
  // O estorno reenviado também.
  const b = bancoFalso();
  const pac = b.paciente("aguardando_pagamento", { definidoPor: "sistema" });
  const pag = b.pagamento(pac.id);
  await b.webhook("evt-1", "PAYMENT_CONFIRMED", pag.id);
  await b.webhook("evt-2", "PAYMENT_REFUNDED", pag.id);
  const depoisDoEstorno = b.retrato();
  await b.webhook("evt-2", "PAYMENT_REFUNDED", pag.id);
  assert.equal(b.retrato(), depoisDoEstorno);
});

test("falha no meio (status): o webhook segue com 200 e o segundo aviso do mesmo pagamento termina", async () => {
  const b = bancoFalso();
  const pac = b.paciente("aguardando_pagamento", { definidoPor: "sistema" });
  const pag = b.pagamento(pac.id);
  b.falhas.mudarStatus = 1;
  const { resultado, logs } = await semLogs(() => b.webhook("evt-confirmado", "PAYMENT_CONFIRMED", pag.id));
  assert.deepEqual(resultado, { ok: true });
  assert.equal(pag.status, "pago");
  assert.equal(pac.status, "aguardando_pagamento");
  assert.equal(pac.ultimo_pagamento_em, null);
  assert.ok(logs.some((l) => l.includes(`[pacientes] pagamento ${pag.id} (pago) não atualizou o paciente`)));
  await b.webhook("evt-recebido", "PAYMENT_RECEIVED", pag.id);
  assert.equal(pac.status, "ativo");
  assert.equal(pac.ultimo_pagamento_em, pag.pago_em);
  assert.equal(pac.primeiro_pagamento_em, pag.pago_em);
  assert.equal(b.historico.length, 1);
});

test("falha no meio (datas): o segundo aviso grava as datas sem repetir o histórico", async () => {
  const b = bancoFalso();
  const pac = b.paciente("aguardando_pagamento", { definidoPor: "sistema" });
  const pag = b.pagamento(pac.id);
  b.falhas.registrarPagamento = 1;
  await semLogs(() => b.webhook("evt-confirmado", "PAYMENT_CONFIRMED", pag.id));
  assert.equal(pac.status, "ativo");
  assert.equal(pac.ultimo_pagamento_em, null);
  await b.webhook("evt-recebido", "PAYMENT_RECEIVED", pag.id);
  assert.equal(pac.ultimo_pagamento_em, pag.pago_em);
  assert.equal(b.historico.length, 1);
});

test("banco do paciente fora do ar ou sem cliente: não lança", async () => {
  const b = bancoFalso();
  const pac = b.paciente("aguardando_pagamento");
  const pag = b.pagamento(pac.id, { status: "pago", pago_em: AGORA.toISOString() });
  b.falhas.buscarPagamento = 1;
  const fora = await semLogs(() => atualizarPacienteDoPagamento(b.deps, pag.id, "pago", { prazoDias }));
  assert.equal(fora.resultado, "erro");
  const semCliente = await semLogs(() => atualizarPacienteDoPagamento(null, pag.id, "pago", { prazoDias }));
  assert.equal(semCliente.resultado, "erro");
  assert.equal(pac.status, "aguardando_pagamento");
});

test("fora de ordem: estorno antes do pagamento não toca no paciente, e o pago que chega depois também não", async () => {
  const b = bancoFalso();
  const pac = b.paciente("aguardando_pagamento", { definidoPor: "sistema" });
  const pag = b.pagamento(pac.id);
  await b.webhook("evt-estorno", "PAYMENT_REFUNDED", pag.id);
  await b.webhook("evt-confirmado", "PAYMENT_CONFIRMED", pag.id);
  assert.equal(pag.status, "estornado");
  assert.equal(pac.status, "aguardando_pagamento");
  assert.equal(pac.ultimo_pagamento_em, null);
  assert.equal(b.historico.length, 0);
});

test("fora de ordem: RECEIVED depois do estorno não reativa", async () => {
  const b = bancoFalso();
  const pac = b.paciente("aguardando_pagamento", { definidoPor: "sistema" });
  const pag = b.pagamento(pac.id);
  await b.webhook("evt-confirmado", "PAYMENT_CONFIRMED", pag.id);
  await b.webhook("evt-estorno", "PAYMENT_REFUNDED", pag.id);
  await b.webhook("evt-recebido", "PAYMENT_RECEIVED", pag.id);
  assert.equal(pac.status, "aguardando_pagamento");
  assert.equal(b.historico.length, 2);
});

test("estorno com outro pagamento dentro do prazo: continua ativo e as datas são recalculadas", async () => {
  const b = bancoFalso();
  const antigo = new Date(AGORA.getTime() - 10 * DIA).toISOString();
  const pac = b.paciente("ativo", { definidoPor: "sistema", primeiro_pagamento_em: antigo, ultimo_pagamento_em: antigo });
  b.pagamento(pac.id, { status: "pago", pago_em: antigo });
  const novo = b.pagamento(pac.id);
  await b.webhook("evt-1", "PAYMENT_CONFIRMED", novo.id);
  assert.equal(pac.ultimo_pagamento_em, novo.pago_em);
  await b.webhook("evt-2", "PAYMENT_REFUNDED", novo.id);
  assert.equal(pac.status, "ativo");
  assert.equal(pac.ultimo_pagamento_em, antigo);
  assert.equal(pac.primeiro_pagamento_em, antigo);
  assert.equal(b.historico.length, 0);
});

test("estorno do primeiro pagamento: primeiro_pagamento_em passa para o mais antigo que sobrou", async () => {
  const b = bancoFalso();
  const pac = b.paciente("aguardando_pagamento", { definidoPor: "sistema" });
  const primeiro = b.pagamento(pac.id);
  const segundo = b.pagamento(pac.id);
  await b.webhook("evt-1", "PAYMENT_CONFIRMED", primeiro.id);
  await b.webhook("evt-2", "PAYMENT_CONFIRMED", segundo.id);
  await b.webhook("evt-3", "PAYMENT_REFUNDED", primeiro.id);
  assert.equal(pac.primeiro_pagamento_em, segundo.pago_em);
  assert.equal(pac.ultimo_pagamento_em, segundo.pago_em);
  assert.equal(pac.status, "ativo");
});

test("estorno com o pagamento que sobrou fora do prazo: inativo", async () => {
  const b = bancoFalso();
  // Psicólogo: 30 dias. 31 dias atrás em São Paulo fica fora, 30 fica dentro (mesma conta da rotina 0067).
  for (const [dias, esperado] of [
    [31, "inativo"],
    [30, "ativo"],
  ]) {
    const antigo = new Date(AGORA.getTime() - dias * DIA).toISOString();
    const pac = b.paciente("ativo", { definidoPor: "sistema", primeiro_pagamento_em: antigo, ultimo_pagamento_em: antigo });
    b.pagamento(pac.id, { status: "pago", pago_em: antigo });
    const novo = b.pagamento(pac.id);
    await b.webhook(`evt-${dias}-a`, "PAYMENT_CONFIRMED", novo.id);
    await b.webhook(`evt-${dias}-b`, "PAYMENT_REFUNDED", novo.id);
    assert.equal(pac.status, esperado, `${dias} dias`);
    assert.equal(pac.ultimo_pagamento_em, antigo);
  }
  // Psiquiatra: 90 dias.
  const antigo = new Date(AGORA.getTime() - 60 * DIA).toISOString();
  const psiq = b.paciente("ativo", { definidoPor: "sistema", especialidade: "psiquiatra", ultimo_pagamento_em: antigo, primeiro_pagamento_em: antigo });
  b.pagamento(psiq.id, { status: "pago", pago_em: antigo });
  const novo = b.pagamento(psiq.id);
  await b.webhook("evt-psiq-a", "PAYMENT_CONFIRMED", novo.id);
  await b.webhook("evt-psiq-b", "PAYMENT_REFUNDED", novo.id);
  assert.equal(psiq.status, "ativo");
});

test("estorno fora do prazo mas com pausa recente ou terminando no futuro: não inativa (a rotina decide)", async () => {
  const b = bancoFalso();
  const antigo = new Date(AGORA.getTime() - 40 * DIA).toISOString();
  const ontem = diaEmSaoPaulo(new Date(AGORA.getTime() - DIA));
  const futuro = diaEmSaoPaulo(new Date(AGORA.getTime() + 20 * DIA));
  for (const pausa_ate of [ontem, futuro]) {
    const pac = b.paciente("ativo", { definidoPor: "sistema", pausa_ate, ultimo_pagamento_em: antigo, primeiro_pagamento_em: antigo });
    b.pagamento(pac.id, { status: "pago", pago_em: antigo });
    const novo = b.pagamento(pac.id);
    await b.webhook(`evt-${pausa_ate}-a`, "PAYMENT_CONFIRMED", novo.id);
    await b.webhook(`evt-${pausa_ate}-b`, "PAYMENT_REFUNDED", novo.id);
    assert.equal(pac.status, "ativo", pausa_ate);
  }
});

test("estorno não desfaz status decidido pelo profissional ou pelo admin: só recalcula as datas", async () => {
  for (const [status, definidoPor] of [
    ["ativo", "profissional"],
    ["ativo", "admin"],
    ["alta", "profissional"],
    ["pausa", "profissional"],
    ["encerrou", "admin"],
  ]) {
    const b = bancoFalso();
    const pago_em = new Date(AGORA.getTime() - 5 * DIA).toISOString();
    const pac = b.paciente(status, { definidoPor, primeiro_pagamento_em: pago_em, ultimo_pagamento_em: pago_em, pausa_ate: status === "pausa" ? "2027-01-10" : null });
    const pag = b.pagamento(pac.id, { status: "pago", pago_em });
    await b.webhook("evt-1", "PAYMENT_REFUNDED", pag.id);
    assert.equal(pac.status, status, `${status}/${definidoPor}`);
    assert.equal(pac.status_definido_por, definidoPor);
    assert.equal(pac.primeiro_pagamento_em, null);
    assert.equal(pac.ultimo_pagamento_em, null);
    assert.equal(b.historico.length, 0);
  }
});

test("estorno de inativo pelo sistema sem nenhum pagamento: aguardando_pagamento", async () => {
  const b = bancoFalso();
  const pago_em = new Date(AGORA.getTime() - 45 * DIA).toISOString();
  const pac = b.paciente("inativo", { definidoPor: "sistema", primeiro_pagamento_em: pago_em, ultimo_pagamento_em: pago_em });
  const pag = b.pagamento(pac.id, { status: "pago", pago_em });
  await b.webhook("evt-1", "PAYMENT_REFUNDED", pag.id);
  assert.equal(pac.status, "aguardando_pagamento");
});

test("já ativo marcado pelo profissional: pagamento atualiza as datas e não mexe no status nem no histórico", async () => {
  const b = bancoFalso();
  const pac = b.paciente("ativo", { definidoPor: "profissional" });
  const pag = b.pagamento(pac.id);
  await b.webhook("evt-1", "PAYMENT_CONFIRMED", pag.id);
  assert.equal(pac.status, "ativo");
  assert.equal(pac.status_definido_por, "profissional");
  assert.equal(pac.ultimo_pagamento_em, pag.pago_em);
  assert.equal(pac.primeiro_pagamento_em, pag.pago_em);
  assert.equal(b.historico.length, 0);
});

test("pagamento sem paciente (Pix gerado sem WhatsApp ou com o banco de pacientes fora): nada acontece", async () => {
  const b = bancoFalso();
  const pag = b.pagamento(null);
  const { logs } = await semLogs(async () => {
    await b.webhook("evt-1", "PAYMENT_CONFIRMED", pag.id);
    await b.webhook("evt-2", "PAYMENT_REFUNDED", pag.id);
  });
  assert.equal(pag.status, "estornado");
  assert.equal(b.historico.length, 0);
  assert.equal(logs.length, 0);
});

test("paciente apagado depois do Pix: nada acontece e não lança", async () => {
  const b = bancoFalso();
  const pag = b.pagamento("pac-apagado");
  const r = await atualizarPacienteDoPagamento(b.deps, pag.id, "pago", { prazoDias });
  assert.equal(r, "fora_do_estado");
  pag.status = "pago";
  pag.pago_em = AGORA.toISOString();
  assert.equal(await atualizarPacienteDoPagamento(b.deps, pag.id, "pago", { prazoDias }), "sem_paciente");
});

test("eventoDoPaciente: o que cada aviso significa para o paciente", () => {
  assert.equal(eventoDoPaciente("pago", "aguardando", "mudou"), "pago");
  assert.equal(eventoDoPaciente("pago", "aguardando", "nao_mudou"), "pago_repetido");
  assert.equal(eventoDoPaciente("pago", "pago", null), "pago_repetido");
  assert.equal(eventoDoPaciente("pago", "estornado", null), null);
  assert.equal(eventoDoPaciente("pago", "falhou", null), null);
  assert.equal(eventoDoPaciente("estornado", "pago", "mudou"), "estornado");
  assert.equal(eventoDoPaciente("estornado", "aguardando", "mudou"), null);
  assert.equal(eventoDoPaciente("estornado", "pago", "nao_mudou"), null);
  assert.equal(eventoDoPaciente("expirado", "aguardando", "mudou"), null);
  assert.equal(eventoDoPaciente("cancelado", "aguardando", "mudou"), null);
  assert.equal(eventoDoPaciente(undefined, "pago", null), null);
});

test("diaEmSaoPaulo usa o dia de Brasília", () => {
  assert.equal(diaEmSaoPaulo(new Date("2026-12-10T02:30:00Z")), "2026-12-09");
  assert.equal(diaEmSaoPaulo(new Date("2026-12-10T03:30:00Z")), "2026-12-10");
});

test("as listas de status permitidos deste teste são as do lib/consulta/webhook.ts", () => {
  const fonte = readFileSync(fileURLToPath(new URL("../lib/consulta/webhook.ts", import.meta.url)), "utf8");
  const lista = (status) => {
    const achado = fonte.match(new RegExp(`de: \\[([^\\]]*)\\], campos: \\{ status: "${status}"`));
    assert.ok(achado, `mudança para ${status} não encontrada no webhook`);
    return achado[1].split(",").map((s) => s.trim().replace(/"/g, ""));
  };
  assert.deepEqual(lista("pago"), DE_PAGO);
  assert.deepEqual(lista("estornado"), DE_ESTORNADO);
  assert.match(fonte, /eventoDoPaciente\(mudanca\?\.campos\.status, pagamento\.status, null\)/);
  assert.match(fonte, /eventoDoPaciente\(mudanca\.campos\.status, pagamento\.status, resultado\)/);
});
