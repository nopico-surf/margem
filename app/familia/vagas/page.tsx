import type { Metadata } from "next";
import { LpFolego } from "@/components/familia/LpFolego";
import { resumosDosModulos } from "@/lib/familia/conteudo";
import { DESCRICAO, TITULO } from "@/lib/familia/lp";
import { OG_IMAGE_PADRAO, OG_SITE_NAME } from "@/lib/metadata";

// A LP do Fôlego com as vagas encerradas (fila N14): no lugar do preço, o "Vagas encerradas" com o grupo
// do WhatsApp. Quem chega aqui ou na /familia é decidido no proxy.ts, para as duas páginas seguirem
// estáticas (nada de searchParams nem cookies aqui).
// Indexável e sem canonical: enquanto a chave estiver ligada, é ela que aparece no lugar da /familia. O
// robots repete o da /familia porque o layout do /familia deixa tudo fora do Google por padrão.

export const metadata: Metadata = {
  title: TITULO,
  description: DESCRICAO,
  robots: { index: true, follow: true },
  openGraph: { type: "website", title: TITULO, description: DESCRICAO, images: [OG_IMAGE_PADRAO], siteName: OG_SITE_NAME },
};

export default async function FamiliaVagasPage() {
  return <LpFolego modo="vagas_encerradas" modulos={await resumosDosModulos()} />;
}
