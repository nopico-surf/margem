import type { Metadata } from "next";
import { Suspense } from "react";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { FrasesPrumo } from "./FrasesPrumo";

// Frases para dizer não do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T12, item 4).
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function FrasesPrumoPage() {
  return (
    <Suspense fallback={<EsqueletoFamilia />}>
      <FrasesPrumo />
    </Suspense>
  );
}
