import type { Metadata } from "next";
import { Suspense } from "react";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { ProblemaCliente } from "./ProblemaCliente";

// Resolver um problema em 8 passos (fila N13, T08). Tudo no cliente: o conteúdo é da pessoa logada.
// O useSearchParams fica dentro do Suspense, como nas outras ferramentas.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function ProblemaPage() {
  return (
    <Suspense fallback={<EsqueletoFamilia />}>
      <ProblemaCliente />
    </Suspense>
  );
}
