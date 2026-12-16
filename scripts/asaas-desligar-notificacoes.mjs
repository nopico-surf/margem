// Uso único: desliga as notificações do Asaas (cobradas por cobrança paga) em todos os clientes já
// cadastrados. Cliente novo já nasce desligado (lib/asaas.ts). Pode rodar de novo: só mexe em quem falta.
//
//   node scripts/asaas-desligar-notificacoes.mjs
//
// Sem ASAAS_API_KEY no ambiente, pergunta a chave sem mostrá-la na tela. Não imprime nome, CPF nem e-mail.
import { createInterface } from "node:readline";
import { Writable } from "node:stream";

function perguntarChave() {
  let mudo = false;
  const saida = new Writable({
    write(pedaco, codificacao, pronto) {
      if (!mudo) process.stdout.write(pedaco, codificacao);
      pronto();
    },
  });
  const leitura = createInterface({ input: process.stdin, output: saida, terminal: true });
  return new Promise((resolver) => {
    leitura.question("Cole a chave do Asaas e aperte Enter: ", (resposta) => {
      leitura.close();
      process.stdout.write("\n");
      resolver(resposta);
    });
    mudo = true;
  });
}

// No .env.local a chave tem uma barra antes do $.
const chave = (process.env.ASAAS_API_KEY ?? (await perguntarChave())).trim().replace(/^\\/, "");
const base = chave.startsWith("$aact_prod_")
  ? "https://api.asaas.com/v3"
  : chave.startsWith("$aact_hmlg_")
    ? "https://api-sandbox.asaas.com/v3"
    : null;
if (!base) {
  console.error("Chave não reconhecida: precisa começar com $aact_prod_ ou $aact_hmlg_.");
  process.exit(1);
}

async function chamar(metodo, caminho, corpo) {
  const resposta = await fetch(`${base}${caminho}`, {
    method: metodo,
    headers: { "Content-Type": "application/json", "User-Agent": "Margem", access_token: chave },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
    signal: AbortSignal.timeout(15000),
  });
  if (!resposta.ok) throw new Error(`${metodo} customers: http ${resposta.status}`);
  return resposta.json();
}

let total = 0;
let desligados = 0;
let falhas = 0;
for (let inicio = 0; ; inicio += 100) {
  const pagina = await chamar("GET", `/customers?offset=${inicio}&limit=100`);
  for (const cliente of pagina.data) {
    total += 1;
    if (cliente.notificationDisabled === true) continue;
    try {
      await chamar("PUT", `/customers/${encodeURIComponent(cliente.id)}`, { notificationDisabled: true });
      desligados += 1;
    } catch (erro) {
      falhas += 1;
      console.error(`${cliente.id}: ${erro.message}`);
    }
  }
  if (!pagina.hasMore) break;
}

console.log(`${base.includes("sandbox") ? "Sandbox" : "Produção"}: ${total} clientes, ${desligados} desligados agora, ${falhas} falhas.`);
if (falhas) process.exit(1);
