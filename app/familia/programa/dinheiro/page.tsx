import type { Metadata } from "next";
import { Suspense } from "react";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { DinheiroCliente } from "./DinheiroCliente";

// Cuidar do dinheiro da casa (fila N13, T08). Tudo no cliente: o conteúdo é da pessoa logada.
// O useSearchParams fica dentro do Suspense, como nas outras ferramentas.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function DinheiroPage() {
  return (
    <Suspense fallback={<EsqueletoFamilia />}>
      <DinheiroCliente />
    </Suspense>
  );
}
