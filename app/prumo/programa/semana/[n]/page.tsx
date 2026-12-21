import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { modulosDoPainel } from "@/lib/prumo/conteudo";
import { TOTAL_MODULOS_PRUMO } from "@/lib/prumo/painel";
import { SemanaPrumo } from "./SemanaPrumo";

type Props = { params: Promise<{ n: string }> };

// Uma semana do programa (redesenho do painel, etapa 1): resumo e os 4 passos. O texto do módulo continua em
// /prumo/programa/modulo/[n], que confere acesso e liberação.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export async function generateStaticParams() {
  return Array.from({ length: TOTAL_MODULOS_PRUMO }, (_, indice) => ({ n: String(indice + 1) }));
}

// O params fica dentro do Suspense (exigência do cacheComponents).
export default function SemanaPrumoPage({ params }: Props) {
  return (
    <Suspense fallback={<EsqueletoFamilia variante="painel" />}>
      <Conteudo params={params} />
    </Suspense>
  );
}

async function Conteudo({ params }: Props) {
  const { n } = await params;
  const numero = Number(n);
  if (!Number.isInteger(numero) || numero < 1 || numero > TOTAL_MODULOS_PRUMO) notFound();
  return <SemanaPrumo key={numero} numero={numero} modulos={await modulosDoPainel()} />;
}
