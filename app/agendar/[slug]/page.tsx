import type { Metadata, ResolvingMetadata } from "next";
import { Suspense } from "react";
import { PagarCliente } from "@/app/pagar/[slug]/PagarCliente";
import { LoaderTela } from "@/components/ui/LoaderTela";
import { buscarProfissionalQueRecebe } from "@/lib/consulta/registro";
import { faixaDaConsulta } from "@/lib/consulta/valores";
import { imagemDoProfissional, OG_SITE_NAME } from "@/lib/metadata";
import { buscarProfissionalPorSlug } from "@/lib/supabase";
import { AgendarCliente } from "./AgendarCliente";

// Agendamento pelo site de um profissional que recebe pela Margem: /agendar/<slug do perfil>. Sem medição
// nenhuma (lib/sem-medicao.ts), como o /pagar, e fora do Google.
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props, pai: ResolvingMetadata): Promise<Metadata> {
  const { slug } = await params;
  const imagem = imagemDoProfissional(await buscarProfissionalPorSlug(slug));
  // openGraph e twitter substituem os do layout inteiros: o título e a descrição da prévia vêm de lá.
  const { openGraph, description } = await pai;
  return {
    title: "Agendar sessão",
    robots: { index: false, follow: false },
    openGraph: { type: "website", title: openGraph?.title ?? OG_SITE_NAME, description: description ?? undefined, images: [imagem], siteName: OG_SITE_NAME },
    twitter: { card: "summary_large_image", images: [imagem] },
  };
}

export default function AgendarPage({ params }: Props) {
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
  const faixa = profissional ? faixaDaConsulta(profissional.especialidade, true) : null;
  // Sem o profissional recebendo pela Margem não há o que pagar: o mesmo aviso do /pagar.
  if (!perfil || !profissional || !faixa) return <PagarCliente slug={slug} profissional={null} />;
  return (
    <AgendarCliente
      slug={slug}
      perfil={perfil}
      pagamento={{ nome: profissional.nome, especialidade: profissional.especialidade, minimo: faixa.minimo, maximo: faixa.maximo, opcoes: [...faixa.opcoes] }}
    />
  );
}
