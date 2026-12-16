import { Suspense } from "react";
import type { Metadata } from "next";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { avisoDeAbstinencia, modulosDoPainel } from "@/lib/prumo/conteudo";
import { buscarTodosProfissionaisAtivos } from "@/lib/supabase";
import { PainelPrumo, type ModuloDoPainelPrumo } from "./PainelPrumo";

// Painel do programa do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T04). Título e minutos dos módulos e o texto
// do aviso de abstinência vêm de content/prumo (lib/prumo/conteudo.ts), lidos no build; o resto é da pessoa
// logada e vem de /api/prumo/programa/painel, no cliente.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function PainelPrumoPage() {
  const [modulos, avisoAbstinencia] = await Promise.all([modulosDoPainel(), avisoDeAbstinencia()]);
  return (
    <Suspense fallback={<EsqueletoFamilia variante="painel" />}>
      <ComProfissionais modulos={modulos} avisoAbstinencia={avisoAbstinencia} />
    </Suspense>
  );
}

async function ComProfissionais({ modulos, avisoAbstinencia }: { modulos: ModuloDoPainelPrumo[]; avisoAbstinencia: string }) {
  return <PainelPrumo modulos={modulos} avisoAbstinencia={avisoAbstinencia} profissionais={await buscarTodosProfissionaisAtivos()} />;
}
