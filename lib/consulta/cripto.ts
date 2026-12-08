import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

// Guarda a chave de API da subconta de cada profissional criptografada no banco (AES-256-GCM). A chave
// de criptografia fica só na variável ASAAS_CHAVE_SUBCONTAS (64 caracteres hex), nunca no banco: quem lê
// o banco sozinho não consegue movimentar a subconta.
//
// Formato gravado: v1.<iv>.<tag>.<dados>, em base64url.

function chaveDeCriptografia() {
  const hex = process.env.ASAAS_CHAVE_SUBCONTAS;
  if (!hex || !/^[0-9a-f]{64}$/i.test(hex)) return null;
  return Buffer.from(hex, "hex");
}

export function criptografar(texto: string): string | null {
  const chave = chaveDeCriptografia();
  if (!chave) return null;
  const iv = randomBytes(12);
  const cifra = createCipheriv("aes-256-gcm", chave, iv);
  const dados = Buffer.concat([cifra.update(texto, "utf8"), cifra.final()]);
  return ["v1", iv.toString("base64url"), cifra.getAuthTag().toString("base64url"), dados.toString("base64url")].join(".");
}

export function descriptografar(gravado: string): string | null {
  const chave = chaveDeCriptografia();
  const partes = gravado.split(".");
  if (!chave || partes.length !== 4 || partes[0] !== "v1") return null;
  try {
    const decifra = createDecipheriv("aes-256-gcm", chave, Buffer.from(partes[1], "base64url"));
    decifra.setAuthTag(Buffer.from(partes[2], "base64url"));
    return Buffer.concat([decifra.update(Buffer.from(partes[3], "base64url")), decifra.final()]).toString("utf8");
  } catch {
    return null;
  }
}
