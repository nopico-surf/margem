// Conta de teste do Prumo, para conferir o programa logado no localhost sem depender de ninguém.
// Uso: node scripts/conta-teste-prumo.mjs
// Cria a conta (se não existir), põe o e-mail em PRUMO_TESTADORES no .env.local e imprime um código de entrada
// de uso único. O domínio .test é reservado: nenhum e-mail é enviado.
//
// Para entrar, no console do navegador em localhost, com o código impresso:
//   POST {SUPABASE_URL}/auth/v1/verify { type: "magiclink", token_hash } com o header apikey (chave anônima),
//   e guardar a resposta em localStorage["margem-prumo-auth"], somando expires_at.
import { readFileSync, writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const EMAIL = "claude@teste.margem.test";
const ARQUIVO = ".env.local";

let env = readFileSync(ARQUIVO, "utf8");
const ler = (nome) => env.match(new RegExp(`^${nome}=(.*)$`, "m"))?.[1].trim().replace(/^"|"$/g, "") ?? "";

const testadores = ler("PRUMO_TESTADORES").split(",").map((item) => item.trim()).filter(Boolean);
if (!testadores.includes(EMAIL)) {
  const linha = `PRUMO_TESTADORES="${[...testadores, EMAIL].join(",")}"`;
  env = /^PRUMO_TESTADORES=/m.test(env) ? env.replace(/^PRUMO_TESTADORES=.*$/m, () => linha) : `${env.trimEnd()}\n${linha}\n`;
  writeFileSync(ARQUIVO, env);
  console.log("E-mail de teste incluído em PRUMO_TESTADORES (reinicie o next dev).");
}

const supabase = createClient(ler("NEXT_PUBLIC_SUPABASE_URL"), ler("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });
const criada = await supabase.auth.admin.createUser({ email: EMAIL, email_confirm: true, user_metadata: { conta_de_teste: true } });
if (criada.error && criada.error.code !== "email_exists") throw criada.error;
const { data, error } = await supabase.auth.admin.generateLink({ type: "magiclink", email: EMAIL });
if (error) throw error;
console.log(`token_hash=${data.properties.hashed_token}`);
