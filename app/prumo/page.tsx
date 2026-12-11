import type { Metadata } from "next";
import { LpPrumo } from "@/components/prumo/LpPrumo";
import { OG_IMAGE_PADRAO, OG_SITE_NAME } from "@/lib/metadata";
import { PRUMO_NO_AR } from "@/lib/prumo/config";
import { DESCRICAO_PRUMO, TITULO_PRUMO } from "@/lib/prumo/lp";

// Landing page do Prumo (o conteúdo está em components/prumo/LpPrumo.tsx).

export const metadata: Metadata = {
  title: TITULO_PRUMO,
  description: DESCRICAO_PRUMO,
  alternates: { canonical: "/prumo" },
  // O layout deixa o /prumo fora do Google; a LP entra só com o Prumo no ar.
  robots: { index: PRUMO_NO_AR, follow: PRUMO_NO_AR },
  openGraph: { type: "website", title: TITULO_PRUMO, description: DESCRICAO_PRUMO, images: [OG_IMAGE_PADRAO], siteName: OG_SITE_NAME },
};

export default function PrumoPage() {
  return <LpPrumo />;
}
