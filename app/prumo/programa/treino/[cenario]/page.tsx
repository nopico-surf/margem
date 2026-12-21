import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { VoltarPrumo } from "@/components/prumo/VoltarPrumo";
import { lerCenario } from "@/lib/prumo/conteudo";
import { cenarioDoTreino, CENARIOS_TREINO_PRUMO } from "@/lib/prumo/treino";
import { TreinoPrumo } from "./TreinoPrumo";

// Treino de recusa do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T12). Só abre os 5 cenários da fila; outro id dá 404.
export const metadata: Metadata = { robots: { index: false, follow: false } };

type Props = { params: Promise<{ cenario: string }> };

export function generateStaticParams() {
  return CENARIOS_TREINO_PRUMO.map(({ id }) => ({ cenario: id }));
}

// O params fica dentro do Suspense, como no simulador do Fôlego (exigência do cacheComponents).
export default function TreinoPrumoPage({ params }: Props) {
  return (
    <Suspense fallback={<EsqueletoFamilia />}>
      <Conteudo params={params} />
    </Suspense>
  );
}

async function Conteudo({ params }: Props) {
  const { cenario: id } = await params;
  const cenario = cenarioDoTreino(id) ? await lerCenario(id) : null;
  if (!cenario) notFound();
  // Só o que a tela mostra: a nota do personagem e o foco do retorno ficam no servidor.
  return (
    <>
      <VoltarPrumo href="/prumo/programa" rotulo="Voltar ao início" />
      <TreinoPrumo cenario={{ id: cenario.id, titulo: cenario.titulo, contexto: cenario.contexto, objetivo: cenario.objetivo }} />
    </>
  );
}
