// Os seis caminhos da home. A ordem importa: o índice é o mesmo usado pro /api/orientacao e pra
// escolher o ícone em ICONES_CAMINHO. `chave` é a chave_busca da resposta no banco; `slug` é a URL
// pública e indexável de /conversa/[slug]. `tituloSeo` substitui o título só nos metadados da página: na
// tela continua o `titulo`. `descricaoSeo` faz o mesmo com a descrição que o Google mostra.
export const CARDS_HOME: Array<{ titulo: string; tituloSeo?: string; descricao: string; descricaoSeo?: string; chave: string; slug: string }> = [
  { titulo: "Quero mudar o uso", tituloSeo: "Como reduzir ou parar o uso de álcool e outras drogas | Margem", descricao: "Passos para diminuir ou parar e contatos de apoio", descricaoSeo: "Informações práticas e orientações para quem quer reduzir ou parar", chave: "quero mudar uso", slug: "quero-mudar-o-uso" },
  { titulo: "Estou fisicamente mal", descricao: "Primeiros cuidados para agora e números de urgência", descricaoSeo: "Orientações imediatas para o seu corpo e contatos de emergência", chave: "estou fisicamente mal", slug: "estou-fisicamente-mal" },
  { titulo: "Estou emocionalmente mal", descricao: "O que fazer agora para se acalmar e onde conversar", descricaoSeo: "Orientação para lidar com o momento e canais para falar sobre o que sente", chave: "estou emocionalmente mal", slug: "estou-emocionalmente-mal" },
  { titulo: "Quero ajudar alguém próximo", descricao: "Como apoiar alguém próximo e grupos para familiares e amigos", descricaoSeo: "Formas de oferecer suporte a quem você ama e grupos de acolhimento", chave: "quero ajudar alguem proximo", slug: "quero-ajudar-alguem-proximo" },
  { titulo: "Fiz uso e quero ajuda", descricao: "O que fazer depois de usar e contatos para conversar agora", descricaoSeo: "Cuidados para você passar por isso agora e apoio acolhedor sem julgamento", chave: "fiz uso e quero ajuda", slug: "fiz-uso-e-quero-ajuda" },
  { titulo: "Estou com vontade de usar", descricao: "Ações para segurar a fissura e contatos para agora", descricaoSeo: "Dicas práticas para atravessar a fissura e canais para conversar agora", chave: "estou com vontade de usar", slug: "estou-com-vontade-de-usar" },
];

export const TITULOS_CARDS_HOME = CARDS_HOME.map((card) => card.titulo);

export function indiceDoCard(slug: string) {
  return CARDS_HOME.findIndex((card) => card.slug === slug);
}
