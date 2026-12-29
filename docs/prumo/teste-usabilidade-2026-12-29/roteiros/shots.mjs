// Prints de antes e depois dos 8 itens. O "depois" é só montagem na tela do teste.
// Uso: node shots.mjs 2 4 8   (sem argumentos, todos)
import fs from "node:fs";
import { chromium } from "playwright-core";

const BASE = "http://localhost:3300", FAKE = "http://localhost:5599", PASTA = "../prints";
fs.mkdirSync(PASTA, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const agora = () => new Date().toISOString();

async function celular(email) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 780 }, isMobile: true, hasTouch: true, locale: "pt-BR", timezoneId: "America/Sao_Paulo" });
  await ctx.route("**/*", (r) => (/^(http:\/\/localhost|data:|blob:)/.test(r.request().url()) ? r.continue() : r.abort()));
  const page = await ctx.newPage();
  let id = null;
  if (email) {
    const s = await (await fetch(FAKE + "/_t/login", { method: "POST", body: JSON.stringify({ email }) })).json();
    id = s.user.id;
    await fetch(FAKE + "/_t/pagar", { method: "POST", body: JSON.stringify({ user_id: id }) });
    await page.goto(BASE + "/prumo", { waitUntil: "domcontentloaded" });
    await page.evaluate((v) => localStorage.setItem("margem-prumo-auth", v), JSON.stringify(s));
  }
  return { ctx, page, id };
}

const gravar = (tabela, linha) =>
  fetch(`${FAKE}/rest/v1/${tabela}`, { method: "POST", headers: { "content-type": "application/json", prefer: "resolution=merge-duplicates" }, body: JSON.stringify(linha) });
const perfil = (id, extra = {}) =>
  gravar("prumo_perfis", { user_id: id, consentimento_dados_em: agora(), consentimento_ia: true, inicio_em: agora(), respostas: {}, meta: "usar_menos", ...extra });

const ir = async (page, rota) => {
  await page.goto(BASE + rota, { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(1500);
};
const foto = async (page, nome) => {
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${PASTA}/${nome}.png` });
  console.log("ok", nome);
};
// Contorno vermelho no trecho com o problema (o menor elemento que contém o texto).
const marcar = (page, texto, subir = 0) =>
  page.evaluate(([t, n]) => {
    let alvo = [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().height && e.innerText?.includes(t)).pop();
    if (!alvo) return console.log("sem alvo");
    for (let i = 0; i < n; i++) alvo = alvo.parentElement;
    alvo.scrollIntoView({ block: "center" });
    alvo.style.outline = "3px solid #d92d20";
    alvo.style.outlineOffset = "4px";
    return alvo.innerText.slice(0, 80);
  }, [texto, subir]);
const botaoLigar = (numero) =>
  `<a class="NOVO" href="tel:${numero}">Ligar ${numero}</a>`;

export const itens = {};
const quais = process.argv.slice(2);
const cenas = (await import("./cenas.mjs")).default({ celular, gravar, perfil, ir, foto, marcar, botaoLigar, FAKE, agora });
for (const [n, cena] of Object.entries(cenas)) {
  if (quais.length && !quais.includes(n)) continue;
  try { await cena(); } catch (e) { console.log("FALHOU", n, e.message.split("\n").slice(0, 4).join(" | ")); }
}
await browser.close();
