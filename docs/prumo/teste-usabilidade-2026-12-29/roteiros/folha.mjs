// Junta capturas numa folha para conferir: node folha.mjs saida.png arq1 arq2 ...
import fs from "node:fs";
import { chromium } from "playwright-core";
const [saida, ...arqs] = process.argv.slice(2);
const b = await chromium.launch({ channel: "chrome", headless: true });
const p = await b.newPage({ viewport: { width: 1600, height: 100 } });
await p.setContent(`<body style="margin:0;display:flex;flex-wrap:wrap;gap:10px;background:#333">${arqs.map((a) => `<div style="color:#fff;font:14px sans-serif;width:310px">${a.split("/").pop()}<br><img style="width:310px;border:1px solid #888" src="data:image/png;base64,${fs.readFileSync(a).toString("base64")}"></div>`).join("")}</body>`);
await p.screenshot({ path: saida, fullPage: true });
await b.close();
