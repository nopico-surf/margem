import type { Metadata } from "next";
import { Suspense } from "react";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { buscarTodosProfissionaisAtivos } from "@/lib/supabase";
import { SessaoCliente } from "./SessaoCliente";

// Escolher ou trocar o psicólogo da primeira sessão paga do plano com acompanhamento (fila N13, T07).
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function SessaoPage() {
  return (
    <Suspense fallback={<EsqueletoFamilia />}>
      <Conteudo />
    </Suspense>
  );
}

async function Conteudo() {
  return <SessaoCliente profissionais={await buscarTodosProfissionaisAtivos()} />;
}
