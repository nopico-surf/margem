import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { duvidasPrumoFechadas } from "@/lib/prumo/config";
import { DuvidasPrumo } from "./DuvidasPrumo";

// Dúvidas do programa (fila N2, fase 2): busca e respostas curtas. Atrás de PRUMO_DUVIDAS_LIGADO até o fundador
// revisar o texto: em produção, desligada, dá 404. O acesso à conta é conferido pelo hook da tela.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function DuvidasPrumoPage() {
  if (duvidasPrumoFechadas()) notFound();
  return <DuvidasPrumo />;
}
