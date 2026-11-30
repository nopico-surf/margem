// Gera o "client secret" do login com a Apple (JWT ES256) para colar no Supabase, em Auth, Providers, Apple.
// O segredo vale no máximo 6 meses: o script imprime a data de vencimento. Pôr na agenda a renovação,
// 5 meses depois de gerado.
//
// Uso:
//   node scripts/apple-client-secret.mjs <caminho/AuthKey_XXXX.p8> <KEY_ID> <TEAM_ID> <SERVICES_ID>
// Ex.: node scripts/apple-client-secret.mjs ./AuthKey_ABC123.p8 ABC123 TEAM123456 br.com.somosmargem.login
// Nunca commitar o .p8: ele só baixa uma vez, na conta de desenvolvedor da Apple.
import { createPrivateKey, sign } from "node:crypto";
import { readFileSync } from "node:fs";

const [, , caminhoDaChave, keyId, teamId, servicesId] = process.argv;
if (!caminhoDaChave || !keyId || !teamId || !servicesId) {
  console.error("Uso: node scripts/apple-client-secret.mjs <AuthKey.p8> <KEY_ID> <TEAM_ID> <SERVICES_ID>");
  process.exit(1);
}

const base64url = (entrada) => Buffer.from(entrada).toString("base64url");
const agora = Math.floor(Date.now() / 1000);
// A Apple aceita no máximo 15777000 segundos (cerca de 6 meses).
const vencimento = agora + 15777000 - 60;

const cabecalho = base64url(JSON.stringify({ alg: "ES256", kid: keyId, typ: "JWT" }));
const corpo = base64url(JSON.stringify({ iss: teamId, iat: agora, exp: vencimento, aud: "https://appleid.apple.com", sub: servicesId }));
const chave = createPrivateKey(readFileSync(caminhoDaChave, "utf8"));
const assinatura = sign("sha256", Buffer.from(`${cabecalho}.${corpo}`), { key: chave, dsaEncoding: "ieee-p1363" }).toString("base64url");

console.log(`${cabecalho}.${corpo}.${assinatura}`);
console.error(`\nVence em ${new Date(vencimento * 1000).toLocaleDateString("pt-BR")}. Renovar 5 meses depois de gerar.`);
