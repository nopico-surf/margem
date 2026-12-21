import { Suspense } from "react";
import type { Metadata } from "next";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { modulosDoPainel } from "@/lib/prumo/conteudo";
import { SemanasPrumo } from "./SemanasPrumo";

// Programa: as 8 semanas (redesenho do painel, etapa 1). Os títulos vêm de content/prumo, lidos no build; o
// estado de cada semana é da pessoa logada.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function SemanasPrumoPage() {
  return (
    <Suspense fallback={<EsqueletoFamilia variante="painel" />}>
      <Conteudo />
    </Suspense>
  );
}

async function Conteudo() {
  return <SemanasPrumo modulos={await modulosDoPainel()} />;
}
