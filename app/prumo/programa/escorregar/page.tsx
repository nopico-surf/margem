import { Suspense } from "react";
import type { Metadata } from "next";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { buscarTodosProfissionaisAtivos } from "@/lib/supabase";
import { EscorregarPrumo } from "./EscorregarPrumo";

// "Se escorregar" do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T11). Os profissionais (carrossel de psicólogos)
// vêm do banco no servidor, como no painel; o resto é da pessoa logada e passa por /api/prumo/programa/escorregar.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function EscorregarPrumoPage() {
  return (
    <Suspense fallback={<EsqueletoFamilia />}>
      <ComProfissionais />
    </Suspense>
  );
}

async function ComProfissionais() {
  return <EscorregarPrumo profissionais={await buscarTodosProfissionaisAtivos()} />;
}
