export const OG_IMAGE_PADRAO = {
  url: "/assets/og-margem.jpg",
  width: 1200,
  height: 630,
  alt: "Margem, saúde mental e redução de danos online: duas pessoas se abraçam",
};

export const OG_SITE_NAME = "Margem";

// Imagem de prévia de todo link de um profissional (perfil, agendar, pagar): a foto dele.
// SVG não serve de prévia em WhatsApp e afins: sem foto de verdade, fica a imagem padrão.
export function imagemDoProfissional(perfil: { nome: string; foto_url?: string | null } | null) {
  const foto = perfil?.foto_url;
  return perfil && foto && !foto.toLowerCase().endsWith(".svg") ? { url: foto, alt: perfil.nome } : OG_IMAGE_PADRAO;
}
