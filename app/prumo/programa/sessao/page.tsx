import type { Metadata } from "next";
import { Suspense } from "react";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { buscarTodosProfissionaisAtivos } from "@/lib/supabase";
import { SessaoPrumo } from "./SessaoPrumo";

// Escolher ou trocar o psicólogo da primeira sessão paga do Prumo com acompanhamento (fila
// docs/prumo/P2-P4-fila.md, P4-T03). Cópia de app/familia/programa/sessao.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function SessaoPrumoPage() {
  return (
    <Suspense fallback={<EsqueletoFamilia />}>
      <Conteudo />
    </Suspense>
  );
}

async function Conteudo() {
  return <SessaoPrumo profissionais={await buscarTodosProfissionaisAtivos()} />;
}
