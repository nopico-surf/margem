import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CardResultado } from "@/components/conversa/CardResultado";
import { CARDS_HOME, indiceDoCard } from "@/lib/cards-home";
import { detectarRisco } from "@/lib/risco";
import { OG_IMAGE_PADRAO, OG_SITE_NAME } from "@/lib/metadata";
import { buscarRespostaPorChave } from "@/lib/supabase";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return CARDS_HOME.map((card) => ({ slug: card.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const indice = indiceDoCard(slug);
  if (indice === -1) return {};
  const card = CARDS_HOME[indice];
  const titulo = card.tituloSeo ?? card.titulo;
  const descricao = card.descricaoSeo ?? card.descricao;
  return {
    title: titulo,
    description: descricao,
    alternates: { canonical: `/conversa/${card.slug}` },
    openGraph: { type: "website", title: titulo, description: descricao, images: [OG_IMAGE_PADRAO], siteName: OG_SITE_NAME },
  };
}

export default async function ConversaCardPage({ params }: Props) {
  const { slug } = await params;
  const indice = indiceDoCard(slug);
  if (indice === -1) notFound();
  const card = CARDS_HOME[indice];

  const resposta = await buscarRespostaPorChave(card.chave);

  if (!resposta) notFound();

  const orientation = {
    acolhimento: resposta.acolhimento,
    orientacao: resposta.orientacao,
    pilula_espiritual: resposta.pilula_espiritual,
    checklist_agora: resposta.checklist_agora,
    checklist_proximo: resposta.checklist_proximo,
    perguntas_aprofundamento: resposta.perguntas_aprofundamento,
  };

  // h1 escondido com o mesmo texto do <title>, sem o " | Margem" do fim: a tela não tem título
  // visível (é conversa), e sem h1 o Google e as IAs ficam sem a frase que diz do que a página trata.
  const tituloDaPagina = (card.tituloSeo ?? card.titulo).replace(/ \| Margem$/, "");
  return (
    <>
      <h1 className="figma-oculto-visual">{tituloDaPagina}</h1>
      <CardResultado
        cardIndex={indice}
        slug={card.slug}
        message={card.titulo}
        orientation={orientation}
        riscoEmergency={detectarRisco(card.chave).emergency}
      />
    </>
  );
}
