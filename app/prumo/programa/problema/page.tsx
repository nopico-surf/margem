import type { Metadata } from "next";
import { Suspense } from "react";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { ProblemaPrumo } from "./ProblemaPrumo";

// Resolver um problema e registro de pensamento (fila docs/prumo/P2-P4-fila.md, P3-T13).
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function ProblemaPrumoPage() {
  return (
    <Suspense fallback={<EsqueletoFamilia />}>
      <ProblemaPrumo />
    </Suspense>
  );
}
