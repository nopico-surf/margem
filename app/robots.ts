import type { MetadataRoute } from "next";

// A entrada (/inicio), a política e as respostas dos cards (/conversa/[slug], conteúdo fixo do banco)
// ficam no índice. "/conversa" sozinho é o resultado do campo livre, gerado por IA por sessão: fica de
// fora. "$" marca fim de URL pro Google, senão o prefixo bloquearia os slugs também.
// Admin e área do profissional (dados de pacientes) ficam de fora. "/profissional" sozinho, como
// prefixo, bloquearia também a lista pública /profissionais: por isso "/profissional$" e "/profissional/".
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/conversa$", "/ui", "/api/", "/admin", "/profissional$", "/profissional/"],
    },
    sitemap: "https://www.somosmargem.com.br/sitemap.xml",
  };
}
