import { Suspense } from "react";
import type { Metadata } from "next";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { avisoDeAbstinencia } from "@/lib/prumo/conteudo";
import { buscarTodosProfissionaisAtivos } from "@/lib/supabase";
import { CombinadoPrumo } from "./CombinadoPrumo";

// Combinado de dias do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T09, módulo 4). O texto do aviso de abstinência
// (o mesmo do painel) e os psiquiatras vêm do servidor; o resto é da pessoa logada e passa por
// /api/prumo/programa/combinado.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function CombinadoPrumoPage() {
  return (
    <Suspense fallback={<EsqueletoFamilia />}>
      <ComProfissionais />
    </Suspense>
  );
}

async function ComProfissionais() {
  const [avisoAbstinencia, profissionais] = await Promise.all([avisoDeAbstinencia(), buscarTodosProfissionaisAtivos()]);
  return (
    <CombinadoPrumo avisoAbstinencia={avisoAbstinencia} profissionais={profissionais} />
  );
}
