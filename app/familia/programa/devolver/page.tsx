import type { Metadata } from "next";
import { Suspense } from "react";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { DevolverCliente } from "./DevolverCliente";

// Devolver o que é de quem você ama (fila N13, T08). Tudo no cliente: o conteúdo é da pessoa logada.
// O useSearchParams fica dentro do Suspense, como nas outras ferramentas.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function DevolverPage() {
  return (
    <Suspense fallback={<EsqueletoFamilia />}>
      <DevolverCliente />
    </Suspense>
  );
}
