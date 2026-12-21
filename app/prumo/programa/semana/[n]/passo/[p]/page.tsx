import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { destinoDoPasso, PASSOS_DA_SEMANA, TOTAL_MODULOS_PRUMO } from "@/lib/prumo/painel";

type Props = { params: Promise<{ n: string; p: string }> };

// Não há mais tela de passo: o passo da semana abre direto o que a pessoa tem que fazer (destinoDoPasso). Esta rota
// fica só para os links antigos, e leva ao mesmo destino.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export async function generateStaticParams() {
  return Array.from({ length: TOTAL_MODULOS_PRUMO }, (_, semana) =>
    PASSOS_DA_SEMANA.map((passo) => ({ n: String(semana + 1), p: String(passo.numero) })),
  ).flat();
}

// O params fica dentro do Suspense (exigência do cacheComponents).
export default function PassoPrumoPage({ params }: Props) {
  return (
    <Suspense fallback={<EsqueletoFamilia variante="painel" />}>
      <Conteudo params={params} />
    </Suspense>
  );
}

async function Conteudo({ params }: Props) {
  const { n, p } = await params;
  const semana = Number(n);
  const passo = Number(p);
  if (!Number.isInteger(semana) || semana < 1 || semana > TOTAL_MODULOS_PRUMO) notFound();
  if (!Number.isInteger(passo) || passo < 1 || passo > PASSOS_DA_SEMANA.length) notFound();
  return redirect(destinoDoPasso(semana, passo));
}
