import { comTelefones } from "@/lib/prumo/telefones";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { lerBlocos } from "@/lib/familia/resultado";
import { DiagnosticoPrumo } from "./DiagnosticoPrumo";

// Só os dois textos do alerta de quem pensou em se machucar, os mesmos do resultado. Qual aparece é decidido no
// navegador. O "use cache" deixa a leitura no shell estático do build. Objeto simples, e não Map, para o cliente.
async function blocosDoAlerta() {
  "use cache";
  const markdown = comTelefones(await readFile(path.join(process.cwd(), "content", "prumo", "resultado-blocos.md"), "utf8"));
  const todos = lerBlocos(markdown);
  return Object.fromEntries(["ALERTA_AUTOLESAO_AS_VEZES", "ALERTA_AUTOLESAO_FREQUENTE"].map((id) => [id, todos.get(id) ?? []]));
}

export default async function DiagnosticoPrumoPage() {
  return <DiagnosticoPrumo blocosAlerta={await blocosDoAlerta()} />;
}
