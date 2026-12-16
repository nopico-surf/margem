import { Suspense } from "react";
import type { Metadata } from "next";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { VontadePrumo } from "./VontadePrumo";

// Plano para a vontade forte do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T10). Tudo no cliente: o plano é da
// pessoa logada, passa por /api/prumo/programa/vontade e fica também no aparelho, para abrir sem rede.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function VontadePrumoPage() {
  return (
    <Suspense fallback={<EsqueletoFamilia />}>
      <VontadePrumo />
    </Suspense>
  );
}
