import type { Metadata } from "next";
import { Suspense } from "react";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { MapaPrumo } from "./MapaPrumo";

// Mapa do uso e plano para um gatilho do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T08). Tudo no cliente: o mapa
// é da pessoa logada e passa por /api/prumo/programa/mapa.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function MapaPrumoPage() {
  return (
    <Suspense fallback={<EsqueletoFamilia />}>
      <MapaPrumo />
    </Suspense>
  );
}
