import type { MetadataRoute } from "next";
import { CARDS_HOME } from "@/lib/cards-home";
import { GUIAS } from "@/lib/guias";
import { PRUMO_NO_AR } from "@/lib/prumo/config";
import { buscarTodosProfissionaisAtivos } from "@/lib/supabase";
import { slugsDosProfissionais } from "@/lib/slug-profissional";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const profissionais = slugsDosProfissionais(await buscarTodosProfissionaisAtivos());

  return [
    { url: "https://www.somosmargem.com.br/inicio" },
    { url: "https://www.somosmargem.com.br/privacidade" },
    { url: "https://www.somosmargem.com.br/termos" },
    { url: "https://www.somosmargem.com.br/profissionais" },
    { url: "https://www.somosmargem.com.br/profissionais/psiquiatras" },
    { url: "https://www.somosmargem.com.br/redes-de-apoio" },
    { url: "https://www.somosmargem.com.br/mochila" },
    { url: "https://www.somosmargem.com.br/blog" },
    { url: "https://www.somosmargem.com.br/quem-somos", images: ["https://www.somosmargem.com.br/assets/og-margem.jpg"] },
    // Só a LP do programa para familiares: as outras telas do /familia são da pessoa logada (noindex).
    { url: "https://www.somosmargem.com.br/familia" },
    ...(PRUMO_NO_AR ? [{ url: "https://www.somosmargem.com.br/prumo" }, { url: "https://www.somosmargem.com.br/prumo/misturas" }] : []),
    ...GUIAS.map((guia) => ({ url: `https://www.somosmargem.com.br/blog/${guia.slug}`, lastModified: guia.atualizadoEm })),
    ...profissionais.map(({ slug }) => ({ url: `https://www.somosmargem.com.br/profissionais/${slug}` })),
    ...CARDS_HOME.map((card) => ({ url: `https://www.somosmargem.com.br/conversa/${card.slug}` })),
  ];
}
