import type { Metadata } from "next";
import { Suspense } from "react";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { buscarTodosProfissionaisAtivos } from "@/lib/supabase";
import { EscalaPrumo } from "./EscalaPrumo";

// Escala "Como está a sua vida" e meta pequena do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T07). Tudo no
// cliente: notas e meta são da pessoa logada. A lista de profissionais (nota muito baixa) vem da busca cacheada.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function EscalaPrumoPage() {
  return (
    <Suspense fallback={<EsqueletoFamilia />}>
      <Conteudo />
    </Suspense>
  );
}

async function Conteudo() {
  return <EscalaPrumo profissionais={await buscarTodosProfissionaisAtivos()} />;
}
