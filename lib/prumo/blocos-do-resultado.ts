import { readFile } from "node:fs/promises";
import path from "node:path";
import { lerBlocos } from "@/lib/familia/resultado";
import { comTelefones } from "./telefones";

// Só servidor. Textos do resultado, usados em /prumo/resultado e no mapa dentro do programa. O "use cache" deixa
// a leitura no shell estático do build. Objeto simples, e não Map, para o cliente.
export async function blocosDoResultado() {
  "use cache";
  const markdown = comTelefones(await readFile(path.join(process.cwd(), "content", "prumo", "resultado-blocos.md"), "utf8"));
  return Object.fromEntries(lerBlocos(markdown));
}
