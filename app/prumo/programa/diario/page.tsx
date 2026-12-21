import type { Metadata } from "next";
import { VoltarPrumo } from "@/components/prumo/VoltarPrumo";
import { DiarioPrumo } from "./DiarioPrumo";

// Diário de uso do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T06). Tudo no cliente: os registros são da pessoa
// logada e passam por /api/prumo/programa/diario. A mesma peça aparece em linha no painel (cartão 8).
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function DiarioPrumoPage() {
  return (
    <>
      <VoltarPrumo href="/prumo/programa/ferramentas" rotulo="Voltar às ferramentas" />
      <DiarioPrumo />
    </>
  );
}
