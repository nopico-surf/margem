import { Suspense } from "react";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { blocosDoResultado } from "@/lib/prumo/blocos-do-resultado";
import { buscarTodosProfissionaisAtivos } from "@/lib/supabase";
import { ResultadoPrumo } from "./ResultadoPrumo";

// Resultado do diagnóstico do Prumo (fila P1, T04). O resultado sai das respostas do aparelho: o servidor
// manda os blocos de texto e os profissionais, e o resultado é montado no navegador.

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
