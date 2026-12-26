import type { Metadata } from "next";
import { Suspense } from "react";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { FichaPrumo } from "./FichaPrumo";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function FichaPrumoPage() {
  return (
    <Suspense fallback={<EsqueletoFamilia />}>
      <FichaPrumo />
    </Suspense>
  );
}
