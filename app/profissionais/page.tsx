import type { Metadata } from "next";
import { ProfissionaisPagina } from "./ProfissionaisPagina";
import { OG_IMAGE_PADRAO, OG_SITE_NAME } from "@/lib/metadata";
import { DESCRICAO_PSICOLOGOS as DESCRICAO, faqPara, TITULO_PSICOLOGOS as TITULO } from "@/lib/profissionais/como-funciona";

export const metadata: Metadata = {
  title: TITULO,
  description: DESCRICAO,
  alternates: { canonical: "/profissionais" },
  openGraph: { type: "website", title: TITULO, description: DESCRICAO, images: [OG_IMAGE_PADRAO], siteName: OG_SITE_NAME },
};

// A FAQ da tela no formato que os buscadores leem. Só aqui: nem em /profissionais/psiquiatras nem nos
// perfis, pra mesma marcação não se repetir em várias URLs.
const JSON_LD_FAQ = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqPara("psicologo").flatMap((grupo) => grupo.perguntas).map(({ pergunta, resposta }) => ({
    "@type": "Question",
    name: pergunta,
    acceptedAnswer: { "@type": "Answer", text: resposta },
  })),
};

export default function ProfissionaisPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD_FAQ).replace(/</g, "\\u003c") }} />
      <ProfissionaisPagina especialidadeInicial="psicologo" />
    </>
  );
}
