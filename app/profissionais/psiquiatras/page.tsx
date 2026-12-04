import type { Metadata } from "next";
import { ProfissionaisPagina } from "../ProfissionaisPagina";
import { OG_IMAGE_PADRAO, OG_SITE_NAME } from "@/lib/metadata";
import { DESCRICAO_PSIQUIATRAS, TITULO_PSIQUIATRAS } from "@/lib/profissionais/como-funciona";

// A aba de psiquiatras virou página própria em 03/12/2026: título, descrição e canonical dela.
// Segmento estático, ganha do [slug]. O link antigo (?especialidade=) chega por redirect (next.config.mjs).
export const metadata: Metadata = {
  title: TITULO_PSIQUIATRAS,
  description: DESCRICAO_PSIQUIATRAS,
  alternates: { canonical: "/profissionais/psiquiatras" },
  openGraph: {
    type: "website",
    title: TITULO_PSIQUIATRAS,
    description: DESCRICAO_PSIQUIATRAS,
    images: [OG_IMAGE_PADRAO],
    siteName: OG_SITE_NAME,
  },
};

export default function ProfissionaisPsiquiatrasPage() {
  return <ProfissionaisPagina especialidadeInicial="psiquiatra" />;
}
