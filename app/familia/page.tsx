import type { Metadata } from "next";
import { LpFolego } from "@/components/familia/LpFolego";
import { resumosDosModulos } from "@/lib/familia/conteudo";
import { DESCRICAO, TITULO } from "@/lib/familia/lp";
import { OG_IMAGE_PADRAO, OG_SITE_NAME } from "@/lib/metadata";

// Landing page do programa para familiares (o conteúdo está em components/familia/LpFolego.tsx).
// Com VAGAS_ENCERRADAS_LIGADO, o proxy.ts manda quem chega aqui para a /familia/vagas (fila N14).

export const metadata: Metadata = {
  title: TITULO,
  description: DESCRICAO,
  alternates: { canonical: "/familia" },
  // O layout do /familia deixa as telas internas fora do Google; a LP é a única que entra.
  robots: { index: true, follow: true },
  openGraph: { type: "website", title: TITULO, description: DESCRICAO, images: [OG_IMAGE_PADRAO], siteName: OG_SITE_NAME },
};

export default async function FamiliaPage() {
  return <LpFolego modo="normal" modulos={await resumosDosModulos()} />;
}
