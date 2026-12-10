// Testes da identificação do paciente na página de pagamento (fila docs/pacientes/P1-fila.md, T03), com
// um banco falso em memória no lugar do Supabase. Critérios de aceite cobertos:
// 1. "(11) 98765-4321" e "5511987654321" viram o mesmo número e o mesmo paciente;
// 2. pagar duas vezes com o mesmo WhatsApp no mesmo profissional cria um paciente só, e as duas linhas de
//    pagamento ficam com o mesmo paciente_id;
// 3. paciente em ativo que paga de novo continua ativo (nenhuma chamada a mudar_status_paciente);
// 4. com o banco de pacientes fora do ar (erro, demora ou sem cliente), a cobrança é criada sem paciente_id.
// Mais: contato e encaminhado passam a aguardando_pagamento pelo sistema; os outros status não mudam;
// pedidos simultâneos (índice único) não criam dois pacientes; nome e WhatsApp não vão pra log.
// O que precisa do banco de verdade (check do whatsapp, mudar_status_paciente) está na migração 0066 e no
// docs/pacientes/T02-verificacao.sql. Roda com `npm test`. O Node lê os .ts direto (tira os tipos).

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { gravarComPaciente, identificarPaciente } from "../lib/pacientes/identificar.ts";
import { normalizarWhatsapp } from "../lib/pacientes/whatsapp.ts";

const PROFISSIONAL = "prof-1";
const OUTRO_PROFISSIONAL = "prof-2";
const NOME = "Maria Teste";

// Banco falso: pacientes e pagamentos em memória, com o mesmo índice único (profissional_id, whatsapp)
// da migração 0066 e o registro das chamadas a mudar_status_paciente.
function bancoFalso() {
  const pacientes = [];
  const pagamentos = [];
  const mudancas = [];
  let proximo = 1;
  const deps = {
    async buscar(profissionalId, whatsapp) {
      const achado = pacientes.find((p) => p.profissional_id === profissionalId && p.whatsapp === whatsapp);
      return achado ? { id: achado.id, status: achado.status } : null;
    },
    async criar({ profissionalId, nome, whatsapp }) {
      if (pacientes.some((p) => p.profissional_id === profissionalId && p.whatsapp === whatsapp)) return "duplicado";
      const paciente = {
        id: `pac-${proximo++}`,
        profissional_id: profissionalId,
        nome,
        whatsapp,
        origem: "link_direto",
        status: "aguardando_pagamento",
        status_definido_por: "sistema",
      };
      pacientes.push(paciente);
      return { id: paciente.id };
    },
    async mudarStatus(pacienteId, novoStatus, quem) {
      mudancas.push({ pacienteId, novoStatus, quem });
      const paciente = pacientes.find((p) => p.id === pacienteId);
      paciente.status = novoStatus;
      paciente.status_definido_por = quem;
    },
  };
  // Imita o trecho da rota do Pix: identifica (nunca lança) e grava o pagamento com o paciente.
  async function pagar({ profissionalId = PROFISSIONAL, whatsapp, depsUsadas = deps, limiteMs } = {}) {
    const normalizado = normalizarWhatsapp(whatsapp);
    const pacienteId = normalizado
      ? await identificarPaciente(depsUsadas, { profissionalId, nome: NOME, whatsapp: normalizado }, limiteMs)
      : null;
    return gravarComPaciente(async (paciente) => {
      const linha = { id: `pag-${pagamentos.length + 1}`, profissional_id: profissionalId, paciente_id: paciente };
      pagamentos.push(linha);
      return linha.id;
    }, pacienteId);
  }
  function semear(status, whatsapp = "5511987654321", profissionalId = PROFISSIONAL) {
    const paciente = { id: `pac-${proximo++}`, profissional_id: profissionalId, nome: NOME, whatsapp, origem: "whatsapp_margem", status, status_definido_por: "admin" };
    pacientes.push(paciente);
    return paciente;
  }
  return { deps, pacientes, pagamentos, mudancas, pagar, semear };
}

// Guarda o que foi pro console.error durante fn, sem sujar a saída do teste.
async function comLogs(fn) {
  const original = console.error;
  const logs = [];
  console.error = (...args) => logs.push(args.map(String).join(" "));
  try {
    return { resultado: await fn(), logs };
  } finally {
    console.error = original;
  }
}

test("normalizarWhatsapp: só dígitos, 55 na frente, 12 ou 13 dígitos", () => {
  assert.equal(normalizarWhatsapp("(11) 98765-4321"), "5511987654321");
  assert.equal(normalizarWhatsapp("5511987654321"), "5511987654321");
  assert.equal(normalizarWhatsapp("+55 (11) 98765-4321"), "5511987654321");
  assert.equal(normalizarWhatsapp("11 98765 4321"), "5511987654321");
  assert.equal(normalizarWhatsapp("(11) 3456-7890"), "551134567890");
  assert.equal(normalizarWhatsapp("551134567890"), "551134567890");
  // DDD 55 (RS) sem o código do país: 11 dígitos, ganha o 55.
  assert.equal(normalizarWhatsapp("(55) 99123-4567"), "5555991234567");
});

test("normalizarWhatsapp recusa o que não tem DDD e 8 ou 9 dígitos", () => {
  for (const invalido of ["", "   ", "98765-4321", "123456789", "441134567890", "4411987654321", "55119876543210", "abc", "(11) 9876-543"]) {
    assert.equal(normalizarWhatsapp(invalido), null, `deveria recusar ${JSON.stringify(invalido)}`);
  }
  for (const naoTexto of [undefined, null, 11987654321, {}, []]) {
    assert.equal(normalizarWhatsapp(naoTexto), null);
  }
});

test("normalizarWhatsapp passa no check da coluna pacientes.whatsapp da migração 0066", () => {
  const sql = readFileSync(fileURLToPath(new URL("../supabase/migrations/0066_pacientes.sql", import.meta.url)), "utf8");
  const achado = sql.match(/whatsapp text not null check \(whatsapp ~ '([^']+)'\)/);
  assert.ok(achado, "check do whatsapp não encontrado na migração");
  const check = new RegExp(achado[1]);
  for (const entrada of ["(11) 98765-4321", "(11) 3456-7890", "5511987654321", "(55) 99123-4567"]) {
    assert.match(normalizarWhatsapp(entrada), check);
  }
});

test("(11) 98765-4321 e 5511987654321 viram o mesmo paciente", async () => {
  const banco = bancoFalso();
  await banco.pagar({ whatsapp: "(11) 98765-4321" });
  await banco.pagar({ whatsapp: "5511987654321" });
  assert.equal(banco.pacientes.length, 1);
  assert.equal(banco.pacientes[0].whatsapp, "5511987654321");
  assert.equal(banco.pagamentos[0].paciente_id, banco.pacientes[0].id);
  assert.equal(banco.pagamentos[1].paciente_id, banco.pacientes[0].id);
});

test("pagar duas vezes com o mesmo WhatsApp no mesmo profissional: um paciente, dois pagamentos com o mesmo paciente_id", async () => {
  const banco = bancoFalso();
  await banco.pagar({ whatsapp: "(11) 98765-4321" });
  await banco.pagar({ whatsapp: "(11) 98765-4321" });
  assert.equal(banco.pacientes.length, 1);
  assert.equal(banco.pagamentos.length, 2);
  assert.ok(banco.pagamentos[0].paciente_id);
  assert.equal(banco.pagamentos[0].paciente_id, banco.pagamentos[1].paciente_id);
});

test("paciente novo nasce com origem link_direto e aguardando_pagamento pelo sistema", async () => {
  const banco = bancoFalso();
  await banco.pagar({ whatsapp: "(11) 98765-4321" });
  const [paciente] = banco.pacientes;
  assert.equal(paciente.origem, "link_direto");
  assert.equal(paciente.status, "aguardando_pagamento");
  assert.equal(paciente.status_definido_por, "sistema");
  assert.equal(paciente.profissional_id, PROFISSIONAL);
  assert.equal(paciente.nome, NOME);
  // Criar não é mudar status: não passa pela mudar_status_paciente.
  assert.equal(banco.mudancas.length, 0);
});

test("mesmo WhatsApp com outro profissional é outro paciente", async () => {
  const banco = bancoFalso();
  await banco.pagar({ whatsapp: "(11) 98765-4321" });
  await banco.pagar({ whatsapp: "(11) 98765-4321", profissionalId: OUTRO_PROFISSIONAL });
  assert.equal(banco.pacientes.length, 2);
  assert.notEqual(banco.pagamentos[0].paciente_id, banco.pagamentos[1].paciente_id);
});

test("paciente em ativo que paga de novo continua ativo", async () => {
  const banco = bancoFalso();
  const ativo = banco.semear("ativo");
  await banco.pagar({ whatsapp: "(11) 98765-4321" });
  assert.equal(ativo.status, "ativo");
  assert.equal(banco.mudancas.length, 0);
  assert.equal(banco.pagamentos[0].paciente_id, ativo.id);
  assert.equal(banco.pacientes.length, 1);
});

test("contato e encaminhado passam a aguardando_pagamento, com quem = sistema", async () => {
  for (const status of ["contato", "encaminhado"]) {
    const banco = bancoFalso();
    const paciente = banco.semear(status);
    await banco.pagar({ whatsapp: "(11) 98765-4321" });
    assert.deepEqual(banco.mudancas, [{ pacienteId: paciente.id, novoStatus: "aguardando_pagamento", quem: "sistema" }]);
    assert.equal(paciente.status, "aguardando_pagamento");
    assert.equal(banco.pagamentos[0].paciente_id, paciente.id);
  }
});

test("os outros status não mudam", async () => {
  for (const status of ["aguardando_pagamento", "ativo", "inativo", "pausa", "alta", "encerrou", "nao_fechou"]) {
    const banco = bancoFalso();
    const paciente = banco.semear(status);
    await banco.pagar({ whatsapp: "(11) 98765-4321" });
    assert.equal(paciente.status, status, status);
    assert.equal(banco.mudancas.length, 0, status);
    assert.equal(banco.pagamentos[0].paciente_id, paciente.id, status);
  }
});

test("dois Pix gerados juntos não criam dois pacientes", async () => {
  const banco = bancoFalso();
  // O segundo pedido busca antes de o primeiro gravar: os dois tentam criar, o índice único barra um.
  const buscar = banco.deps.buscar;
  let buscas = 0;
  const deps = {
    ...banco.deps,
    async buscar(...args) {
      buscas++;
      if (buscas <= 2) return null;
      return buscar(...args);
    },
  };
  const [primeiro, segundo] = await Promise.all([
    identificarPaciente(deps, { profissionalId: PROFISSIONAL, nome: NOME, whatsapp: "5511987654321" }),
    identificarPaciente(deps, { profissionalId: PROFISSIONAL, nome: NOME, whatsapp: "5511987654321" }),
  ]);
  assert.equal(banco.pacientes.length, 1);
  assert.equal(primeiro, banco.pacientes[0].id);
  assert.equal(segundo, banco.pacientes[0].id);
});

test("banco de pacientes fora do ar: a cobrança é criada sem paciente_id", async () => {
  const banco = bancoFalso();
  const fora = {
    buscar: async () => {
      throw new Error("buscar: fetch failed");
    },
    criar: async () => {
      throw new Error("criar: fetch failed");
    },
    mudarStatus: async () => {
      throw new Error("mudar_status_paciente: fetch failed");
    },
  };
  const { resultado, logs } = await comLogs(() => banco.pagar({ whatsapp: "(11) 98765-4321", depsUsadas: fora }));
  assert.equal(resultado, "pag-1");
  assert.equal(banco.pagamentos.length, 1);
  assert.equal(banco.pagamentos[0].paciente_id, null);
  assert.ok(logs.some((linha) => linha.includes("[pacientes] identificar falhou")));
});

test("falha só ao criar o paciente: a cobrança é criada sem paciente_id", async () => {
  const banco = bancoFalso();
  const deps = {
    ...banco.deps,
    criar: async () => {
      throw new Error("criar: violates check constraint");
    },
  };
  const { resultado } = await comLogs(() => banco.pagar({ whatsapp: "(11) 98765-4321", depsUsadas: deps }));
  assert.equal(resultado, "pag-1");
  assert.equal(banco.pagamentos[0].paciente_id, null);
});

test("sem cliente do banco configurado: a cobrança é criada sem paciente_id", async () => {
  const banco = bancoFalso();
  const { resultado } = await comLogs(() => banco.pagar({ whatsapp: "(11) 98765-4321", depsUsadas: null }));
  assert.equal(resultado, "pag-1");
  assert.equal(banco.pagamentos[0].paciente_id, null);
});

test("banco de pacientes que não responde: passa do limite e a cobrança segue sem esperar", async () => {
  const banco = bancoFalso();
  const parado = { ...banco.deps, buscar: () => new Promise(() => {}) };
  const inicio = Date.now();
  const { resultado, logs } = await comLogs(() => banco.pagar({ whatsapp: "(11) 98765-4321", depsUsadas: parado, limiteMs: 50 }));
  assert.ok(Date.now() - inicio < 1000, "demorou demais");
  assert.equal(resultado, "pag-1");
  assert.equal(banco.pagamentos[0].paciente_id, null);
  assert.ok(logs.some((linha) => linha.includes("passou de 50 ms")));
});

test("o limite padrão é curto o suficiente pra não atrasar o Pix", async () => {
  const { LIMITE_IDENTIFICAR_MS } = await import("../lib/pacientes/identificar.ts");
  assert.ok(LIMITE_IDENTIFICAR_MS > 0 && LIMITE_IDENTIFICAR_MS <= 3000);
});

test("falha ao mudar o status: o paciente continua ligado ao pagamento", async () => {
  const banco = bancoFalso();
  const paciente = banco.semear("contato");
  const deps = {
    ...banco.deps,
    mudarStatus: async () => {
      throw new Error("mudar_status_paciente: timeout");
    },
  };
  const { resultado, logs } = await comLogs(() => banco.pagar({ whatsapp: "(11) 98765-4321", depsUsadas: deps }));
  assert.equal(resultado, "pag-1");
  assert.equal(banco.pagamentos[0].paciente_id, paciente.id);
  assert.ok(logs.some((linha) => linha.includes("aguardando_pagamento falhou")));
});

test("WhatsApp inválido ou ausente no pedido: a cobrança sai sem paciente e sem tocar no banco de pacientes", async () => {
  const banco = bancoFalso();
  let chamadas = 0;
  const contando = {
    buscar: async () => {
      chamadas++;
      return null;
    },
    criar: async () => {
      chamadas++;
      return { id: "x" };
    },
    mudarStatus: async () => {
      chamadas++;
    },
  };
  assert.equal(await banco.pagar({ whatsapp: undefined, depsUsadas: contando }), "pag-1");
  assert.equal(await banco.pagar({ whatsapp: "123", depsUsadas: contando }), "pag-2");
  assert.equal(chamadas, 0);
  assert.deepEqual(banco.pagamentos.map((p) => p.paciente_id), [null, null]);
});

test("gravarComPaciente: se a gravação com paciente falha, grava de novo sem ele", async () => {
  const tentativas = [];
  const { resultado } = await comLogs(() =>
    gravarComPaciente(async (pacienteId) => {
      tentativas.push(pacienteId);
      return pacienteId ? null : "pag-1";
    }, "pac-1"),
  );
  assert.equal(resultado, "pag-1");
  assert.deepEqual(tentativas, ["pac-1", null]);
});

test("gravarComPaciente: sem paciente, tenta uma vez só; falha do banco continua falha", async () => {
  const tentativas = [];
  const resultado = await gravarComPaciente(async (pacienteId) => {
    tentativas.push(pacienteId);
    return null;
  }, null);
  assert.equal(resultado, null);
  assert.deepEqual(tentativas, [null]);
});

test("nome e WhatsApp não vão pra log", async () => {
  const banco = bancoFalso();
  const fora = {
    buscar: async () => {
      throw new Error("buscar: fetch failed");
    },
    criar: async () => ({ id: "x" }),
    mudarStatus: async () => {},
  };
  const { logs } = await comLogs(async () => {
    await banco.pagar({ whatsapp: "(11) 98765-4321", depsUsadas: fora });
    await banco.pagar({ whatsapp: "(11) 98765-4321", depsUsadas: { ...fora, buscar: () => new Promise(() => {}) }, limiteMs: 10 });
  });
  assert.ok(logs.length >= 2);
  for (const linha of logs) {
    assert.equal(linha.includes(NOME), false);
    assert.equal(/98765|4321/.test(linha), false);
  }
});
