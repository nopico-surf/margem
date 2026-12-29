import type { Metadata, ResolvingMetadata } from "next";
import { Suspense } from "react";
import { LoaderTela } from "@/components/ui/LoaderTela";
import { buscarProfissionalQueRecebe } from "@/lib/consulta/registro";
import { faixaDaConsulta } from "@/lib/consulta/valores";
import { imagemDoProfissional, OG_SITE_NAME } from "@/lib/metadata";
import { buscarProfissionalPorSlug } from "@/lib/supabase";
import { PagarCliente } from "./PagarCliente";

// Link fixo de pagamento da consulta de cada profissional: /pagar/<slug do perfil>. O profissional manda
// o mesmo link na primeira consulta e nas seguintes. Sem medição nenhuma (lib/sem-medicao.ts) e fora do
// Google. Ver lib/consulta/valores.ts para os valores e o repasse.
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props, pai: ResolvingMetadata): Promise<Metadata> {
  const { slug } = await params;
  const imagem = imagemDoProfissional(await buscarProfissionalPorSlug(slug));
  // openGraph e twitter substituem os do layout inteiros: o título e a descrição da prévia vêm de lá.
  const { openGraph, description } = await pai;
  return {
    title: "Pagar consulta",
    robots: { index: false, follow: false },
    openGraph: { type: "website", title: openGraph?.title ?? OG_SITE_NAME, description: description ?? undefined, images: [imagem], siteName: OG_SITE_NAME },
    twitter: { card: "summary_large_image", images: [imagem] },
  };
}

export default function PagarPage({ params }: Props) {
  return (
    <Suspense fallback={<LoaderTela />}>
      <Conteudo params={params} />
    </Suspense>
  );
}

async function Conteudo({ params }: Props) {
  const { slug } = await params;
  const perfil = await buscarProfissionalPorSlug(slug);
  const profissional = perfil ? await buscarProfissionalQueRecebe(perfil.id) : null;
  // A faixa da primeira consulta é a que a tela mostra; o servidor confere a certa ao gerar o Pix
  // (psicólogos terão valores diferentes pra primeira e pras seguintes).
  const faixa = profissional ? faixaDaConsulta(profissional.especialidade, true) : null;
  if (!profissional || !faixa) return <PagarCliente slug={slug} profissional={null} />;
  return (
    <PagarCliente
      slug={slug}
      profissional={{ nome: profissional.nome, especialidade: profissional.especialidade, minimo: faixa.minimo, maximo: faixa.maximo, opcoes: [...faixa.opcoes] }}
    />
  );
}
