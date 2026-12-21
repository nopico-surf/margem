import { Suspense } from "react";
import type { Metadata } from "next";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { buscarTodosProfissionaisAtivos } from "@/lib/supabase";
import { CheckinPrumo } from "./CheckinPrumo";

// Check-in semanal do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T14). Os profissionais (carrossel de psicólogos)
// vêm do banco no servidor, como no painel; o resto é da pessoa logada e passa por /api/prumo/programa/checkin.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function CheckinPrumoPage() {
  return (
    <Suspense fallback={<EsqueletoFamilia />}>
      <ComProfissionais />
    </Suspense>
  );
}

async function ComProfissionais() {
  return <CheckinPrumo profissionais={await buscarTodosProfissionaisAtivos()} />;
}
