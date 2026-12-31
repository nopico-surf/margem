import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from "node:crypto";

// Só servidor. Cópia criptografada das respostas do diagnóstico (prumo_contatos.respostas_cifradas, migração
// 0089), AES-256-GCM. A chave é derivada do segredo do servidor, que fica na Vercel e não no banco. Se ele for
// trocado, as cópias pendentes deixam de abrir e a pessoa só responde o diagnóstico de novo.
function chave() {
  const segredo = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!segredo) return null;
  return Buffer.from(hkdfSync("sha256", segredo, "margem", "prumo-respostas-v1", 32));
}

export function cifrar(valor: unknown): string | null {
  const k = chave();
  if (!k) return null;
  const iv = randomBytes(12);
  const cifra = createCipheriv("aes-256-gcm", k, iv);
  const dados = Buffer.concat([cifra.update(JSON.stringify(valor), "utf8"), cifra.final()]);
  return Buffer.concat([iv, cifra.getAuthTag(), dados]).toString("base64");
}

// null quando o texto foi alterado ou a chave é outra.
export function decifrar(texto: string): unknown {
  const k = chave();
  if (!k) return null;
  try {
    const bytes = Buffer.from(texto, "base64");
    const cifra = createDecipheriv("aes-256-gcm", k, bytes.subarray(0, 12));
    cifra.setAuthTag(bytes.subarray(12, 28));
    return JSON.parse(Buffer.concat([cifra.update(bytes.subarray(28)), cifra.final()]).toString("utf8"));
  } catch {
    return null;
  }
}
