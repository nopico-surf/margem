import type { Metadata } from "next";
import { Suspense } from "react";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { avisoDeAbstinencia } from "@/lib/prumo/conteudo";
import { MetaPrumo } from "./MetaPrumo";

// Meta do programa do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T07). O aviso de abstinência é o do painel.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function MetaPrumoPage() {
  const avisoAbstinencia = await avisoDeAbstinencia();
  return (
    <Suspense fallback={<EsqueletoFamilia />}>
      <MetaPrumo avisoAbstinencia={avisoAbstinencia} />
    </Suspense>
  );
}
