// Supabase de mentira, em memória. Só o cadastro público de profissionais é lido do banco real (GET).
import http from "node:http";
import fs from "node:fs";
import { randomUUID } from "node:crypto";

const env = Object.fromEntries(
  fs.readFileSync("C:/Users/vitor/OneDrive/Documents/Margem/.env.local", "utf8").split(/\r?\n/)
    .map((l) => l.match(/^([A-Z_0-9]+)=(.*)$/)).filter(Boolean).map((m) => [m[1], m[2].replace(/^"|"$/g, "")]),
);
const REAL = env.NEXT_PUBLIC_SUPABASE_URL;
const PUBLICAS = new Set(["profissionais_cadastrados"]);
const db = {};
const usuarios = new Map();
const agora = () => new Date().toISOString();
const t = (n) => (db[n] ??= []);

const PADRAO = {
  prumo_perfis: () => ({ consentimento_ia: false, consentimento_comunicacoes: false, contato_humano: false, avisos_email: true, avisos_whatsapp: false, token_avisos: randomUUID(), autolesao_alerta: false, autolesao_historico: false, abstinencia_alerta: false, passou_mal_alerta: false, criado_em: agora(), inicio_em: null }),
  prumo_acessos: () => ({ liberado_em: agora() }),
  prumo_progresso: () => ({ iniciado_em: agora(), concluido_em: null }),
  prumo_exercicios: () => ({ feito_em: agora() }),
  prumo_passos: () => ({ concluido_em: agora() }),
  prumo_vontades: () => ({ quando: agora() }),
  prumo_escorregadas: () => ({ quando: agora() }),
  prumo_frases: () => ({ criada_em: agora(), conferencia: [] }),
  prumo_meta_semana: () => ({ status: "ativa", dias_feitos: [] }),
  prumo_combinado: () => ({ dias: [], dias_feitos: [] }),
  prumo_plano_vontade: () => ({ na_hora: [], contatos: [] }),
  prumo_rede: () => ({ nomes: [], mensagens: [], grupos: [] }),
  prumo_problemas: () => ({ ideias: [], riscadas: [], risco: "", plano_b: "" }),
  prumo_simulacoes: () => ({ turnos: 0, parou_por_seguranca: false }),
};

function completar(tabela, linha) {
  return { id: randomUUID(), criado_em: agora(), atualizado_em: agora(), ...(PADRAO[tabela]?.() ?? {}), ...linha };
}

function separar(s) {
  const partes = []; let nivel = 0, atual = "";
  for (const c of s) {
    if (c === "(") nivel++;
    if (c === ")") nivel--;
    if (c === "," && !nivel) { partes.push(atual); atual = ""; } else atual += c;
  }
  if (atual) partes.push(atual);
  return partes;
}

function testa(linha, col, expr) {
  if (expr.startsWith("not.")) return !testa(linha, col, expr.slice(4));
  const i = expr.indexOf(".");
  const op = expr.slice(0, i), v = expr.slice(i + 1);
  const x = linha[col];
  if (op === "is") return v === "null" ? x == null : String(x) === v;
  if (x == null) return false;
  if (op === "eq") return String(x) === v;
  if (op === "neq") return String(x) !== v;
  if (op === "in") return separar(v.slice(1, -1)).map((a) => a.replace(/^"|"$/g, "")).includes(String(x));
  if (op === "gte") return String(x) >= v;
  if (op === "gt") return String(x) > v;
  if (op === "lte") return String(x) <= v;
  if (op === "lt") return String(x) < v;
  if (op === "ilike" || op === "like") return new RegExp("^" + v.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/[%*]/g, ".*") + "$", "i").test(String(x));
  return true;
}

function filtrar(linhas, q) {
  return linhas.filter((l) => [...q].every(([k, v]) => {
    if (["select", "order", "limit", "offset", "on_conflict", "columns"].includes(k)) return true;
    if (k === "or") return separar(v.slice(1, -1)).some((c) => { const i = c.indexOf("."); return testa(l, c.slice(0, i), c.slice(i + 1)); });
    return testa(l, k, v);
  }));
}

function ordenar(linhas, q) {
  const ordem = q.get("order");
  if (ordem) {
    const chaves = ordem.split(",").map((p) => p.split("."));
    linhas = [...linhas].sort((a, b) => {
      for (const [c, d] of chaves) {
        const r = String(a[c] ?? "").localeCompare(String(b[c] ?? ""), undefined, { numeric: true });
        if (r) return d === "desc" ? -r : r;
      }
      return 0;
    });
  }
  const off = Number(q.get("offset") ?? 0), lim = q.get("limit");
  return linhas.slice(off, lim ? off + Number(lim) : undefined);
}

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
function sessao(user) {
  const exp = Math.floor(Date.now() / 1000) + 30 * 86400;
  const token = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: user.id, exp, role: "authenticated", aud: "authenticated", is_anonymous: user.is_anonymous, email: user.email, session_id: randomUUID() })}.fake`;
  usuarios.set(token, user);
  return { access_token: token, refresh_token: token, token_type: "bearer", expires_in: 30 * 86400, expires_at: exp, user };
}
function novoUsuario(email) {
  return { id: randomUUID(), aud: "authenticated", role: "authenticated", email: email ?? "", email_confirmed_at: email ? agora() : undefined, is_anonymous: !email, app_metadata: email ? { provider: "email" } : {}, user_metadata: {}, identities: [], created_at: agora() };
}

const DATA = /^\d{4}-\d{2}-\d{2}(T.*)?$/;
function voltar(v, dias) {
  if (typeof v === "string" && DATA.test(v)) {
    const d = new Date(v.length === 10 ? v + "T12:00:00Z" : v); d.setUTCDate(d.getUTCDate() - dias);
    return v.length === 10 ? d.toISOString().slice(0, 10) : d.toISOString();
  }
  if (Array.isArray(v)) return v.map((x) => voltar(x, dias));
  return v;
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  let corpo = "";
  for await (const p of req) corpo += p;
  const enviar = (status, dado) => {
    res.writeHead(status, { "content-type": "application/json", "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*", "access-control-expose-headers": "content-range" });
    res.end(dado === undefined ? "" : JSON.stringify(dado));
  };
  if (req.method === "OPTIONS") return enviar(204);
  const body = corpo ? JSON.parse(corpo) : {};
  const p = url.pathname;

  if (p === "/_t/login") { const u = novoUsuario(body.email); usuarios.set(u.id, u); return enviar(200, sessao(u)); }
  if (p === "/_t/pagar") { t("prumo_acessos").push(completar("prumo_acessos", { user_id: body.user_id })); return enviar(200, { ok: true }); }
  if (p === "/_t/avancar") {
    for (const linhas of Object.values(db)) for (const l of linhas) if (l.user_id === body.user_id) for (const k of Object.keys(l)) l[k] = voltar(l[k], body.dias);
    return enviar(200, { ok: true });
  }
  if (p === "/_t/db") return enviar(200, db);

  if (p.startsWith("/auth/v1/")) {
    const rota = p.slice(9);
    const token = (req.headers.authorization ?? "").replace("Bearer ", "");
    if (rota === "signup") return enviar(200, sessao(novoUsuario(body.email)));
    if (rota === "token") { const u = usuarios.get(body.refresh_token); return u ? enviar(200, sessao(u)) : enviar(400, { error: "invalid_grant" }); }
    if (rota === "user") { const u = usuarios.get(token); return u ? enviar(200, u) : enviar(401, { message: "invalid token" }); }
    if (rota.startsWith("admin/users/")) return enviar(200, [...usuarios.values()].find((u) => u.id === rota.split("/")[2]) ?? {});
    return enviar(200, {});
  }

  if (p.startsWith("/rest/v1/rpc/")) return enviar(200, null);
  if (p.startsWith("/rest/v1/")) {
    const tabela = p.slice(9), q = url.searchParams;
    if (PUBLICAS.has(tabela)) {
      if (req.method !== "GET" && req.method !== "HEAD") return enviar(403, { message: "somente leitura" });
      const r = await fetch(REAL + p + url.search, { headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`, ...(req.headers.accept ? { Accept: req.headers.accept } : {}) } });
      return enviar(r.status, await r.json().catch(() => []));
    }
    const prefer = req.headers.prefer ?? "";
    let saida = [];
    if (req.method === "GET" || req.method === "HEAD") saida = ordenar(filtrar(t(tabela), q), q);
    else if (req.method === "POST") {
      const conflito = q.get("on_conflict")?.split(",");
      for (const nova of [body].flat()) {
        const chaves = conflito ?? (tabela === "prumo_perfis" || tabela === "prumo_contatos" ? ["user_id"] : null);
        const igual = chaves && t(tabela).find((l) => chaves.every((c) => String(l[c]) === String(nova[c])));
        if (igual) {
          if (prefer.includes("ignore-duplicates")) continue;
          if (!prefer.includes("merge-duplicates")) return enviar(409, { code: "23505", message: "duplicate key" });
          Object.assign(igual, nova); saida.push(igual);
        } else { const l = completar(tabela, nova); t(tabela).push(l); saida.push(l); }
      }
    } else if (req.method === "PATCH") { saida = filtrar(t(tabela), q); saida.forEach((l) => Object.assign(l, body)); }
    else if (req.method === "DELETE") { saida = filtrar(t(tabela), q); db[tabela] = t(tabela).filter((l) => !saida.includes(l)); }
    const status = req.method === "POST" ? 201 : 200;
    if (req.method !== "GET" && req.method !== "HEAD" && !prefer.includes("return=representation")) return enviar(status === 201 ? 201 : 204);
    if (String(req.headers.accept).includes("vnd.pgrst.object")) {
      return saida.length === 1 ? enviar(status, saida[0]) : enviar(406, { code: "PGRST116", message: "no rows", details: `Results contain ${saida.length} rows` });
    }
    res.setHeader("content-range", `0-${saida.length}/${saida.length}`);
    return enviar(status, saida);
  }
  enviar(404, {});
}).listen(5599, "127.0.0.1", () => console.log("fake supabase em 5599"));
