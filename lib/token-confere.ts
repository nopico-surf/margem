import { createHash, timingSafeEqual } from "node:crypto";

// Compara pelo hash pra os dois lados terem o mesmo tamanho e a comparação levar o mesmo tempo
// acerte ou erre: assim não dá pra descobrir o token medindo quanto a resposta demora.
export function tokenConfere(recebido: string | null, esperado: string) {
  if (!recebido) return false;
  const a = createHash("sha256").update(recebido).digest();
  const b = createHash("sha256").update(esperado).digest();
  return timingSafeEqual(a, b);
}
