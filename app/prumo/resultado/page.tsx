import { comTelefones } from "@/lib/prumo/telefones";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { Suspense } from "react";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { lerBlocos } from "@/lib/familia/resultado";
import { buscarTodosProfissionaisAtivos } from "@/lib/supabase";
import { ResultadoPrumo } from "./ResultadoPrumo";

// Resultado do diagnóstico do Prumo (fila P1, T04). O resultado sai das respostas do aparelho: o servidor
// manda os blocos de texto e os profissionais, e o resultado é montado no navegador.

// O "use cache" deixa a leitura no shell estático do build. Objeto simples, e não Map, para o cliente.
async function blocosDoResultado() {
  "use cache";
  const markdown = comTelefones(await readFile(path.join(process.cwd(), "content", "prumo", "resultado-blocos.md"), "utf8"));
  return Object.fromEntries(lerBlocos(markdown));
}

export default async function ResultadoPrumoPage() {
  const blocos = await blocosDoResultado();
  return (
    <Suspense fallback={<EsqueletoFamilia variante="resultado" />}>
      <ComProfissionais blocos={blocos} />
    </Suspense>
  );
}

async function ComProfissionais({ blocos }: { blocos: Record<string, string[]> }) {
  return <ResultadoPrumo blocos={blocos} profissionais={await buscarTodosProfissionaisAtivos()} />;
}
