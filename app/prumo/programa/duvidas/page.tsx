import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { duvidasPrumoFechadas } from "@/lib/prumo/config";
import { DuvidasPrumo } from "./DuvidasPrumo";

// Dúvidas do programa: busca e respostas curtas. Com PRUMO_DUVIDAS_LIGADO desligado, dá 404 em produção. O acesso
// à conta é conferido pelo hook da tela.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function DuvidasPrumoPage() {
  if (duvidasPrumoFechadas()) notFound();
  return <DuvidasPrumo />;
}
