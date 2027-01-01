import type { Metadata } from "next";
import { OG_IMAGE_PADRAO, OG_SITE_NAME } from "@/lib/metadata";
import { PRUMO_NO_AR } from "@/lib/prumo/config";
import { MisturasPrumo } from "./MisturasPrumo";

const TITULO = "Posso misturar álcool e outras drogas? · Prumo";
const DESCRICAO = "Escolha duas ou mais substâncias e veja os riscos da mistura, os sinais de perigo e o que fazer. De graça e sem cadastro.";

export const metadata: Metadata = {
  title: TITULO,
  description: DESCRICAO,
  alternates: { canonical: "/prumo/misturas" },
  // O layout deixa o /prumo fora do Google; esta página é pública e entra, como a LP.
  robots: { index: PRUMO_NO_AR, follow: PRUMO_NO_AR },
  openGraph: { type: "website", title: TITULO, description: DESCRICAO, images: [OG_IMAGE_PADRAO], siteName: OG_SITE_NAME },
};

export default function MisturasPrumoPage() {
  return <MisturasPrumo />;
}
