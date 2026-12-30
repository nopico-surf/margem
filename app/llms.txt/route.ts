import { CARDS_HOME } from "@/lib/cards-home";
import { GUIAS } from "@/lib/guias";
import { PRUMO_NO_AR } from "@/lib/prumo/config";

// Resumo do site para assistentes de IA (llmstxt.org). Os cards e os guias saem das mesmas listas do
// sitemap, então guia novo entra sozinho. Os valores repetem os da /quem-somos.
const SITE = "https://www.somosmargem.com.br";

const link = (nome: string, caminho: string, descricao?: string) =>
  `- [${nome}](${SITE}${caminho})${descricao ? `: ${descricao}` : ""}`;

export function GET() {
  const texto = [
    "# Margem",
    "",
    "> A Margem é uma plataforma online de saúde mental e redução de danos no uso de álcool, outras drogas e apostas (bets), para quem usa e para quem está por perto. Também realiza atendimento psicológico e psiquiátrico online com valor social, com especialidade no cuidado de pessoas em uso de álcool e outras drogas. Mesmo com esse foco, atende também quem não faz uso.",
    "",
    "A Margem não atende emergência. Se machucou, passou mal ou tem problema de saúde? Ligue 192 (SAMU). Está sofrendo, pensa em se machucar ou quer conversar? Ligue 188 (CVV, Centro de Valorização da Vida): apoio emocional de graça a qualquer hora.",
    "",
    "### Como funciona",
    "",
    '- Orientação gratuita, na hora e sem cadastro. A pessoa escolhe entre opções prontas, como "Estou com vontade de usar", ou escreve com as próprias palavras o que está sentindo. Recebe acolhimento, um checklist prático, o caminho para serviços públicos gratuitos como CAPS AD e UBS e telefones úteis.',
    "- Terapia online com psicólogos com valor social: sessões de 50 minutos, de R$ 75 a R$ 250.",
    "- Consulta online com psiquiatras com valor social: consultas de 30 a 50 minutos, em média, de R$ 130 a R$ 320. Cada consulta, inclusive o retorno, é paga, na mesma faixa.",
    "- A pessoa escolhe o valor dentro da faixa, sem precisar justificar.",
    "- Atendimento online para todo mundo.",
    '- Para agendar pelo site, a pessoa marca pelo menos 3 dias com os horários que funcionam melhor, escolhe o valor e paga por Pix. Depois, envia a mensagem pronta no WhatsApp para combinar direto com o profissional. Se precisar, pode pedir o dinheiro de volta. Também dá para agendar por WhatsApp.',
    "- A orientação gratuita não é consulta nem diagnóstico.",
    "- Contato: WhatsApp (11) 96628-9223 e e-mail vitor@somosmargem.com.br.",
    "",
    ...(PRUMO_NO_AR
      ? [
          "### Prumo, programa de 8 semanas",
          "",
          "O Prumo é um programa online de 8 semanas para quem bebe, usa outras drogas ou aposta e quer mudar isso. A pessoa decide o caminho: usar menos, usar com menos risco, dar um tempo, parar ou só entender o uso. E dá para trocar depois. Para começar, não precisa dizer que tem um problema nem prometer que vai parar.",
          "",
          "#### Como funciona o Prumo",
          "",
          "- Diagnóstico grátis: são uns 3 minutos de perguntas. No fim, a pessoa vê um mapa do seu uso e um plano para a hora da vontade. Antes do resultado, o programa pede nome, e-mail e WhatsApp.",
          "- Uma semana por vez: cada semana tem um texto, um exercício e perguntas curtas sobre como foi. Leva de 15 a 20 minutos.",
          "- Plano para a hora da vontade, que abre a qualquer momento: o que fazer, quem chamar e o que lembrar quando a vontade vier forte.",
          "- Treino de conversa: a pessoa ensaia por texto, com uma inteligência artificial, como recusar uma oferta ou contar a alguém o que está vivendo.",
          "- Um registro rápido do dia e um mapa do que puxa a pessoa para o uso.",
          "- Psicólogos e psiquiatras: quem quiser atendimento chama um parceiro da Margem no WhatsApp. As sessões são online, com valor social, pagas à parte. No plano com acompanhamento, a primeira já vai no mesmo Pix.",
          "",
          "#### As 8 semanas",
          "",
          "1. Escolher a sua meta: o que o uso faz por você, o que ele custa e qual é a sua meta.",
          "2. Descobrir o que traz a vontade: o que aconteceu antes da última vez e o que fazer na próxima.",
          "3. O que fazer quando a vontade vem: por que a vontade passa e o que fazer nos primeiros 15 minutos.",
          "4. O que você vai tentar nesta semana: ficar dias sem usar ou usar menos por dia. Você testa e ajusta.",
          "5. Como dizer não e pedir ajuda: recusar uma oferta, deixar o uso mais longe e pedir apoio.",
          "6. Pensamentos que vêm antes de usar: notar o \"uma vez só\" antes do uso e resolver um problema por partes.",
          "7. O que colocar no lugar do uso: dar nota para a sua vida hoje e escolher o que fazer mais.",
          "8. Manter o que mudou e saber o que fazer se escorregar: o que continuar fazendo, o que fazer se escorregar e onde ter ajuda.",
          "",
          "#### Valor do programa",
          "",
          "- De R$ 47 a R$ 147. A pessoa escolhe quanto pagar. O sugerido é R$ 97, num Pix só, sem mensalidade. O conteúdo é o mesmo em qualquer valor.",
          "- O Prumo com acompanhamento: o programa com a primeira sessão com um psicólogo parceiro já incluída, com 20% de desconto no programa. A partir de R$ 37 mais a sessão, de R$ 75 a R$ 250. O total começa em R$ 112, pago num Pix só.",
          "- 14 dias para pedir o dinheiro de volta.",
          "",
          "O Prumo não é terapia. A pessoa faz por conta própria e, se quiser, marca sessões com um psicólogo parceiro.",
          "",
        ]
      : []),
    "### O que os psicólogos e psiquiatras atendem",
    "",
    "Os psicólogos, psiquiatras e médicos parceiros são especializados no cuidado de quem usa álcool, outras drogas ou faz apostas, e também atendem qualquer pessoa que busque um espaço de escuta ou cuidado com a saúde mental. Quem não usa nada e quer cuidar de ansiedade, tristeza, luto, de um relacionamento ou só entender melhor o que está sentindo também pode agendar. E se o uso vem junto com outro sofrimento, os dois são cuidados ao mesmo tempo.",
    "",
    "- Ansiedade, depressão, trauma, TDAH e transtorno bipolar.",
    "- Tristeza, luto, raiva, medo e preocupação, solidão, culpa e vergonha, cansaço.",
    "- Quem convive com o uso de alguém.",
    "- Alguns médicos receitam cannabis medicinal.",
    "",
    "## Páginas",
    "",
    link("Início", "/inicio", "Espaço para contar o que está vivendo e receber orientação, sem julgamento."),
    link("Psicólogos e psiquiatras parceiros", "/profissionais", "Psicólogos e psiquiatras online com valor social."),
    link("Psiquiatras parceiros", "/profissionais/psiquiatras", "Psiquiatras online com valor social."),
    link("Mochila do Rolê", "/mochila", "Um jogo de redução de danos da Margem para montar os cuidados do rolê."),
    link("Quem somos", "/quem-somos", "Por que a Margem existe, para quem é e como pensa."),
    ...(PRUMO_NO_AR
      ? [link("Prumo", "/prumo", "Programa online de 8 semanas para quem bebe, usa outras drogas ou aposta e quer diminuir, usar com menos risco, dar um tempo, parar ou só entender o uso.")]
      : []),
    link("Redes de apoio", "/redes-de-apoio", "Acolhimento, saúde e assistência pública para cuidar e apoiar pessoas em uso de substâncias e familiares."),
    link("Blog", "/blog", "Textos sobre terapia a valor social, psiquiatra, álcool e outras drogas e como conferir o registro de quem vai atender (CRP do psicólogo e CRM do psiquiatra)."),
    link("Privacidade", "/privacidade", "Como a Margem cuida dos dados das pessoas."),
    link("Termos de uso", "/termos"),
    "",
    "## Orientações por situação",
    "",
    ...CARDS_HOME.map((card) => link(card.titulo, `/conversa/${card.slug}`, card.descricao)),
    "",
    "## Textos do blog",
    "",
    ...GUIAS.map((guia) => link(guia.h1, `/blog/${guia.slug}`)),
    "",
  ].join("\n");

  return new Response(texto, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
