import { comTelefones } from "@/lib/prumo/telefones";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { lerBlocos } from "@/lib/familia/resultado";
import { TODOS_OS_CUIDADOS } from "@/lib/prumo/cuidados";
import { CuidadosPrumo } from "./CuidadosPrumo";

// Página de cuidados do Prumo (fila docs/prumo/P1b-fila.md, T08). Grátis, sem login e sem compra. O servidor só
// manda os textos; quais aparecem sai das respostas do aparelho, no navegador, e nada daqui volta para o servidor.

// O "use cache" deixa a leitura no shell estático do build. Só os blocos de cuidados, com o título de cada um.
// Objeto simples, e não Map, para o cliente.
async function blocosDeCuidados() {
  "use cache";
  const markdown = comTelefones(await readFile(path.join(process.cwd(), "content", "prumo", "resultado-blocos.md"), "utf8"));
  const todos = lerBlocos(markdown);
  const necessarios = TODOS_OS_CUIDADOS.flatMap((bloco) => [bloco, `${bloco}_TITULO`]);
  return Object.fromEntries(necessarios.map((id) => [id, todos.get(id) ?? []]));
}

export default async function CuidadosPrumoPage() {
  return <CuidadosPrumo blocos={await blocosDeCuidados()} />;
}
