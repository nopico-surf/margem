// Textos da seção "Como funciona" dos profissionais.
// Fonte: docs/profissionais/como-funciona-conteudo.md, palavra por palavra.

import { HREF_LP_FOLEGO } from "@/lib/familia/config";
import { HREF_LP_PRUMO, PRUMO_NO_AR } from "@/lib/prumo/config";

export type Link = { rotulo: string; href: string };
export type ItemTexto = { titulo: string; texto: string };
export type Pergunta = { pergunta: string; resposta: string; link?: Link };
export type GrupoFaq = { titulo: string; perguntas: Pergunta[] };
export type Fonte = { rotulo: string; url: string };
export type Especialidade = "psicologo" | "psiquiatra";

// Títulos e H1 das abas

export const TITULO_PSICOLOGOS = "Psicólogos e psiquiatras online com valor social | Margem";
export const DESCRICAO_PSICOLOGOS =
  "Atendimento online para álcool, outras drogas, apostas e saúde mental. Você escolhe quanto pagar, de R$ 75 a R$ 320, e o tempo da sessão é o mesmo.";
export const TITULO_PSIQUIATRAS = "Psiquiatras online com valor social | Margem";
export const DESCRICAO_PSIQUIATRAS =
  "Consultas online com psiquiatras e médicos que entendem de álcool, outras drogas e apostas. Você escolhe quanto pagar, de R$ 130 a R$ 320.";
export const H1_PSICOLOGOS = "Profissionais que podem ajudar";
export const H1_PSIQUIATRAS = "Médicos e psiquiatras que podem ajudar";

// Links dos botões

export const LINK_VER_PSICOLOGOS: Link = { rotulo: "Ver psicólogos", href: "/profissionais" };
export const LINK_VER_PSIQUIATRAS: Link = { rotulo: "Ver psiquiatras", href: "/profissionais/psiquiatras" };
// Topo da lista em /profissionais: destino dos botões "Ver psicólogos" e "Ver psiquiatras" da própria tela.
export const ID_LISTA_PROFISSIONAIS = "lista-profissionais";
export const LINK_CONHECER_FOLEGO: Link = { rotulo: "Conhecer o Fôlego", href: HREF_LP_FOLEGO };
export const LINK_CONHECER_PRUMO: Link = { rotulo: "Conhecer o Prumo", href: HREF_LP_PRUMO };
export const LINK_REDES_PUBLICAS: Link = { rotulo: "Ver redes de apoio públicas", href: "/redes-de-apoio?tipo=publicas" };

// A1

// Uma versão por aba (textos de 08/12/2026): psicólogos e médicos.
// `passos` é o caminho por WhatsApp e `passosDoSite` é o "Agendar pelo site", escolhidos no seletor.
type ComoFunciona = {
  titulo: string;
  texto: string;
  passos: ItemTexto[];
  passosDoSite: ItemTexto[];
  botoes: Link[];
};

const TITULO_COMO_FUNCIONA = "Como funciona o atendimento online na Margem";

export const COMO_FUNCIONA_PSICOLOGOS: ComoFunciona = {
  titulo: TITULO_COMO_FUNCIONA,
  texto:
    "Psicólogos parceiros especializados no cuidado de quem usa álcool, outras drogas ou faz apostas, e que também atendem qualquer pessoa que busque um espaço de escuta.",
  passos: [
    {
      titulo: "1. Escolha quem vai te atender",
      texto: "Veja a formação, a abordagem e os temas de cada profissional. Se não bater, você pode trocar.",
    },
    {
      titulo: "2. A Margem faz a ponte",
      texto:
        'Toque em "Agendar por WhatsApp" para abrir uma conversa com a Margem. Complete a mensagem com os dias e horários que funcionam melhor para você. Conversamos com o profissional até encontrarmos um horário bom para os dois. Você combina o pagamento, por Pix ou cartão, na hora de agendar.',
    },
    {
      titulo: "3. Sessão online",
      texto:
        "Por videochamada, no celular ou computador, de onde você se sentir à vontade. Cada sessão dura 50 minutos.",
    },
    {
      titulo: "4. Você escolhe o valor",
      texto: "De R$ 75 a R$ 250, sem precisar justificar. O tempo e o cuidado não mudam com o valor.",
    },
  ],
  passosDoSite: [
    {
      titulo: "1. Escolha quem vai te atender",
      texto: 'Veja a formação, a abordagem e os temas de cada profissional. Escolha quem tem o botão "Agendar pelo site".',
    },
    {
      titulo: "2. Escolha horários e valor",
      texto:
        'Toque em "Agendar pelo site", marque pelo menos 3 dias com os horários que funcionam melhor para você e escolha o valor, de R$ 75 a R$ 250. O tempo e o cuidado não mudam com o valor. Depois, você informa seus dados e paga por Pix.',
    },
    {
      titulo: "3. Combine com o profissional",
      texto:
        'Depois de pagar, você toca em "Chamar no WhatsApp" e envia a mensagem pronta, com seus dias e horários, para combinar direto com o profissional. Se precisar, pode pedir o dinheiro de volta.',
    },
    {
      titulo: "4. Sessão online",
      texto: "Por videochamada, no celular ou computador, de onde você se sentir à vontade. Cada sessão dura 50 minutos.",
    },
  ],
  botoes: [LINK_VER_PSICOLOGOS],
};

export const COMO_FUNCIONA_MEDICOS: ComoFunciona = {
  titulo: TITULO_COMO_FUNCIONA,
  texto:
    "Psiquiatras e médicos parceiros especializados no cuidado de quem usa álcool, outras drogas ou faz apostas, e que também atendem qualquer pessoa que busque cuidado com a saúde mental.",
  passos: [
    {
      titulo: "1. Escolha quem vai te atender",
      texto: "Veja a formação, a área e os temas de cada médico. Se não bater, você pode trocar.",
    },
    {
      titulo: "2. A Margem faz a ponte",
      texto:
        'Toque em "Agendar por WhatsApp" para abrir uma conversa com a Margem. Complete a mensagem com os dias e horários que funcionam melhor para você. Conversamos com o médico até encontrarmos um horário bom para os dois. Você combina o pagamento, por Pix ou cartão, na hora de agendar.',
    },
    {
      titulo: "3. Consulta online",
      texto:
        "Por videochamada, no celular ou computador, de onde você se sentir à vontade. A consulta dura de 30 a 50 minutos, em média.",
    },
    {
      titulo: "4. Você escolhe o valor",
      texto:
        "De R$ 130 a R$ 320, sem precisar justificar, retornos incluídos. O tempo e o cuidado não mudam com o valor.",
    },
  ],
  passosDoSite: [
    {
      titulo: "1. Escolha quem vai te atender",
      texto: 'Veja a formação, a área e os temas de cada médico. Escolha quem tem o botão "Agendar pelo site".',
    },
    {
      titulo: "2. Escolha horários e valor",
      texto:
        'Toque em "Agendar pelo site", marque pelo menos 3 dias com os horários que funcionam melhor para você e escolha o valor, de R$ 130 a R$ 320, com retornos incluídos. O tempo e o cuidado não mudam com o valor. Depois, você informa seus dados e paga por Pix.',
    },
    {
      titulo: "3. Combine com o médico",
      texto:
        'Depois de pagar, você toca em "Chamar no WhatsApp" e envia a mensagem pronta, com seus dias e horários, para combinar direto com o médico. Se precisar, pode pedir o dinheiro de volta.',
    },
    {
      titulo: "4. Consulta online",
      texto: "Por videochamada, no celular ou computador, de onde você se sentir à vontade. A consulta dura de 30 a 50 minutos, em média.",
    },
  ],
  botoes: [LINK_VER_PSIQUIATRAS],
};

// A2

export const VALOR: {
  titulo: string;
  itens: string[];
  rotuloLink: string;
  painel: { titulo: string; paragrafos: string[] };
} = {
  titulo: "O valor muda. O cuidado, não.",
  itens: ["Mesmo tempo", "Mesmo profissional", "Mesmo sigilo"],
  rotuloLink: "Entender como funciona o valor",
  painel: {
    titulo: "Como funciona o valor",
    paragrafos: [
      "Todo profissional da Margem atende com valor social. Você escolhe quanto pagar dentro da faixa e não precisa explicar o motivo pra ninguém.",
      "O valor não muda nada no atendimento. Quem paga o mínimo e quem paga o máximo recebe o mesmo tempo, a mesma atenção e o mesmo sigilo. Ninguém é atendido com pressa porque pagou menos.",
      "Na psicologia, cada sessão tem 50 minutos. Na psiquiatria, a consulta dura de 30 a 50 minutos, em média. O que define a duração é o que a consulta pede, nunca o valor que você escolheu. Os retornos da psiquiatria também são pagos, dentro da mesma faixa.",
      "O pagamento é por Pix ou cartão, conforme o profissional, e alguns aceitam convênio. Você combina tudo na hora de agendar.",
      "A faixa existe porque dinheiro não deveria decidir quem recebe cuidado. Escolha o que cabe no seu mês de hoje.",
    ],
  },
};

// A3

export const FUNCIONA: {
  titulo: string;
  texto: string;
  cards: Array<{
    titulo: string;
    psicologia: string[];
    psiquiatria: string[];
    link?: Link & { complemento: string };
  }>;
} = {
  titulo: "Terapia e psiquiatria funcionam para álcool, outras drogas e apostas?",
  texto:
    "Funcionam, e isso não é opinião. É o que décadas de pesquisa mostram. Não é mágica e não é igual pra todo mundo, mas é um dos caminhos mais estudados que existem.",
  cards: [
    {
      titulo: "Álcool e outras drogas",
      psicologia: [
        "A terapia ajuda a entender o que o uso resolve pra você, a reconhecer o que dispara a vontade e a ter outro plano pra esses momentos. A terapia cognitivo-comportamental, uma das mais estudadas, funciona melhor do que não fazer nada ou fazer só o mínimo, e outras abordagens bem estruturadas chegam a resultados parecidos. Dá pra seguir o caminho que você escolher: parar de vez ou diminuir os riscos.",
      ],
      psiquiatria: [
        "Para o álcool, existem remédios que diminuem a chance de voltar a beber pesado, como a naltrexona e o acamprosato. Uma grande revisão de 118 estudos recomenda os dois como primeira escolha, junto com acompanhamento psicológico. Para opioides, o tratamento com remédio reduz o risco de morte, inclusive por overdose. Para cocaína e crack ainda não existe um remédio que trate a dependência diretamente, e o psiquiatra cuida do que vem junto: sono, ansiedade, tristeza, fissura.",
        "Se você bebe todo dia e quer parar, fale com um médico antes. Em alguns casos, parar de uma vez pode ser perigoso.",
      ],
      ...(PRUMO_NO_AR ? { link: { ...LINK_CONHECER_PRUMO, complemento: "o programa de 8 semanas da Margem para quem usa" } } : {}),
    },
    {
      titulo: "Apostas",
      psicologia: [
        'Uma revisão de 29 estudos mostrou que a terapia reduz a gravidade do problema com apostas, com a evidência mais forte para a terapia cognitivo-comportamental. Ela trabalha as ideias que prendem ("agora eu recupero", "tava quase"), a vergonha e o plano pras dívidas.',
      ],
      psiquiatria: [
        "Não existe um remédio aprovado especificamente para apostas. O psiquiatra entra no que costuma vir junto: entre quem busca tratamento por apostas, cerca de 1 em cada 4 tem um transtorno de humor, e perto de 1 em cada 5 tem ansiedade ou problema com álcool.",
      ],
    },
    {
      titulo: "Pra quem está perto",
      psicologia: [
        "Quem convive com o uso de alguém também se desgasta. A maioria dos familiares diz que o problema afetou a própria saúde emocional, e estudos encontram mais depressão nessas pessoas. A terapia é pra você, não só pra ajudar o outro.",
        "E ajuda o outro também: no CRAFT, um método em que o familiar aprende a conversar de outro jeito, a chance de a pessoa aceitar tratamento é cerca de duas vezes maior do que em outros caminhos.",
      ],
      psiquiatria: [
        "Se a ansiedade, a insônia ou a tristeza já estão pesando no corpo e no dia a dia, o psiquiatra avalia se um remédio ajuda a atravessar essa fase.",
      ],
      link: { ...LINK_CONHECER_FOLEGO, complemento: "o programa da Margem para familiares" },
    },
  ],
};

export const SUBTITULO_NA_PSICOLOGIA = "Na psicologia";
export const SUBTITULO_NA_PSIQUIATRIA = "Na psiquiatria";

// A4

export const COMPARATIVO: {
  titulo: string;
  colunas: [string, string];
  linhas: Array<{ rotulo: string; psicologo: string; psiquiatra: string }>;
  paragrafos: string[];
} = {
  titulo: "Psicólogo ou psiquiatra: qual procurar?",
  colunas: ["Psicólogo", "Psiquiatra"],
  linhas: [
    {
      rotulo: "O que faz",
      psicologo: "Conversa com você pra entender padrões, emoções e rotina, e construir outros jeitos de lidar",
      psiquiatra: "É médico: avalia corpo e mente, faz diagnóstico e, quando faz sentido, receita remédio",
    },
    {
      rotulo: "Receita remédio?",
      psicologo: "Não",
      psiquiatra: "Sim, inclusive remédio controlado. Alguns também receitam cannabis medicinal",
    },
    {
      rotulo: "Frequência comum",
      psicologo: "Geralmente uma vez por semana",
      psiquiatra: "Consultas mais espaçadas, combinadas com você",
    },
    { rotulo: "Duração", psicologo: "50 minutos", psiquiatra: "De 30 a 50 minutos, em média" },
    { rotulo: "Valor", psicologo: "R$ 75 a R$ 250", psiquiatra: "R$ 130 a R$ 320, retornos incluídos na mesma faixa" },
  ],
  paragrafos: [
    "Não precisa escolher um só. Muitas vezes o melhor resultado vem dos dois juntos, e um indica o outro quando precisa. Na dúvida, comece por quem você tiver mais vontade de conversar.",
    "A exceção: se você bebe ou usa remédio calmante todo dia e quer parar, comece pelo psiquiatra.",
    "Na aba de psiquiatria você também encontra médicos de outras áreas, como medicina de família e cannabis medicinal. A área de cada um está no perfil.",
  ],
};

// A5

export const CANNABIS: {
  titulo: string;
  texto: string;
  cards: ItemTexto[];
  complementos: ItemTexto[];
  fecho: string;
} = {
  titulo: "E a cannabis medicinal?",
  texto:
    "Alguns médicos da Margem receitam cannabis medicinal. É um tratamento legal no Brasil, regulado pela Anvisa. A gente prefere te contar o que ele faz e o que ele ainda não faz, sem promessa e sem preconceito.",
  cards: [
    {
      titulo: "Onde tem evidência",
      texto:
        "O canabidiol (CBD) reduz crises em algumas epilepsias graves que não respondem a outros remédios. Também há benefício na rigidez muscular da esclerose múltipla e em alguns tipos de dor. Pra insônia e tiques, os sinais existem, mas ainda são fracos.",
    },
    {
      titulo: "No uso de outras drogas",
      texto:
        "O resultado mais promissor é pra quem quer diminuir a maconha fumada: a cannabis em forma oral, junto com terapia, ajudou a reduzir o fumo. Pra cocaína e crack aconteceu o contrário: a fissura aumentou. Por isso, nesses casos, ela não é indicada.",
    },
    {
      titulo: "Na saúde mental",
      texto:
        "A maior revisão já feita sobre o tema, com 54 estudos, publicada em 2026, não encontrou evidência de que funcione para ansiedade, depressão ou trauma. Isso não quer dizer que nunca ajude ninguém. Quer dizer que, hoje, existem tratamentos com resultado mais comprovado pra essas condições.",
    },
  ],
  complementos: [
    {
      titulo: "Cuidados",
      texto:
        "Cannabis medicinal não é o mesmo que fumar maconha: é um produto com composição conhecida, dose definida e acompanhamento médico. THC em alta concentração está ligado a mais risco de psicose e de dependência, e é por isso que a dose e o acompanhamento importam.",
    },
    {
      titulo: "Como funciona no Brasil",
      texto:
        "Os produtos são vendidos em farmácia, com receita médica, e também podem ser importados com autorização da Anvisa. O médico explica qual caminho faz sentido pra você e quanto custa.",
    },
  ],
  fecho:
    "Se você já usa maconha por conta própria pra dormir ou se acalmar, pode contar isso na consulta. Ninguém vai te julgar, e dá pra conversar sobre riscos e alternativas.",
};

// A6

export const ALEM_DO_USO: { titulo: string; paragrafos: string[]; cards: ItemTexto[] } = {
  titulo: "A Margem também atende quem não está em uso",
  paragrafos: [
    "A especialidade da Margem é o cuidado de quem usa álcool e outras drogas ou faz apostas, mas a porta não fecha pra mais ninguém. Se você não usa nada e quer cuidar de ansiedade, tristeza, luto, de um relacionamento ou só entender melhor o que está sentindo, também é aqui. E se o uso vem junto com outro sofrimento, a gente cuida dos dois ao mesmo tempo, que costuma funcionar melhor.",
  ],
  cards: [
    {
      titulo: "Ansiedade",
      texto:
        "Preocupação que não desliga, coração acelerado, sensação de que algo ruim vai acontecer. Segundo a OMS, o Brasil tem a maior taxa de transtornos de ansiedade do mundo: quase 1 em cada 10 pessoas. A terapia ensina a baixar o volume do alarme. O psiquiatra avalia se um remédio ajuda.",
    },
    {
      titulo: "Depressão",
      texto:
        "Tristeza ou vazio que duram semanas, falta de energia, nada mais dá prazer. Atinge perto de 6 em cada 100 brasileiros, segundo a OMS. Terapia e remédio funcionam, sozinhos ou juntos, dependendo do caso.",
    },
    {
      titulo: "Trauma",
      texto:
        "Depois de uma violência, uma perda ou um susto muito grande, o corpo continua em alerta: pesadelos, lembranças que invadem, evitar lugares e pessoas. Existem terapias feitas especificamente pra trauma.",
    },
    {
      titulo: "TDAH",
      texto:
        "Dificuldade antiga, desde a infância, de manter a atenção, se organizar e frear impulsos. Quem tem TDAH sem tratamento corre mais risco de ter problema com uso. O diagnóstico é médico, e a terapia ajuda a montar uma rotina que funcione.",
    },
    {
      titulo: "Transtorno bipolar",
      texto:
        "Fases de muita energia, pouco sono e impulsividade, que se alternam com fases de baixa. Aqui o psiquiatra é peça central, porque o tratamento costuma envolver remédio. A terapia ajuda a reconhecer os sinais de cada fase.",
    },
  ],
};

// A7

export const NEM_TUDO_E_DOENCA: {
  titulo: string;
  texto: string;
  itens: ItemTexto[];
  paragrafos: string[];
} = {
  titulo: "Nem tudo que dói é doença",
  texto:
    "Tristeza depois de uma perda, raiva de uma injustiça, medo diante de uma conta que não fecha. Isso é ser gente, não é diagnóstico. Muito do que a gente sente é resposta a uma vida pesada: trabalho que não paga o mês, cidade que cansa, gente que falta. A terapia não serve pra te dar um rótulo. Serve pra você ter onde colocar isso.",
  // O título de cada item não inclui os dois-pontos do original.
  itens: [
    { titulo: "Tristeza", texto: "o jeito de o corpo dizer que algo importou." },
    { titulo: "Luto", texto: "por alguém que morreu, por uma relação que acabou, por uma vida que você imaginou." },
    { titulo: "Raiva", texto: "muitas vezes avisa que um limite foi atravessado." },
    { titulo: "Medo e preocupação", texto: "com dinheiro, com o futuro, com alguém que você ama." },
    { titulo: "Solidão", texto: "mesmo no meio de gente." },
    { titulo: "Culpa e vergonha", texto: "pelo que você fez, pelo que deixou de fazer, pelo que fizeram com você." },
    { titulo: "Cansaço", texto: "de carregar tudo sozinho." },
  ],
  paragrafos: [
    "Vale olhar com mais atenção quando dura semanas sem trégua, atrapalha comer, dormir ou trabalhar, ou quando o uso vira o único jeito de aguentar. Aí o psicólogo ou o psiquiatra ajudam a entender se é um momento difícil ou algo que precisa de tratamento.",
    "Sentir não é defeito. É sinal de que alguma coisa em você ainda se importa.",
  ],
};

// A8

export const SE_CONHECER: { titulo: string; texto: string; cards: ItemTexto[]; faixa: string[] } = {
  titulo: "Terapia também é pra se conhecer",
  texto:
    "Muita gente chega querendo parar de usar e descobre que o assunto era outro: o que dói, o que falta, o que não faz sentido. A bebida, a droga ou a aposta resolvem rápido, mas só por um tempo. A terapia ajuda a cuidar do que está embaixo.",
  cards: [
    { titulo: "Se conhecer", texto: "Entender seus padrões, de onde eles vêm e o que você quer pra você daqui pra frente." },
    {
      titulo: "Lidar com o que sente",
      texto:
        "O nome técnico é regulação emocional. Pesquisas mostram que pessoas com uso problemático costumam ter mais dificuldade nisso, e que treinar essas habilidades ajuda a diminuir o uso.",
    },
    { titulo: "Atravessar a vontade", texto: "Reconhecer o que dispara a vontade e ter um plano pros minutos mais difíceis." },
    { titulo: "Colocar limites", texto: "Dizer não sem culpa e sem briga: no trabalho, na família, na roda de amigos." },
    { titulo: "Cuidar do corpo e da rotina", texto: "Sono, comida, movimento. Coisas pequenas que seguram o dia." },
    {
      titulo: "Encontrar sentido",
      texto:
        "O que te faz querer acordar amanhã. Pode ser gente, fé, arte, natureza, um projeto. Sem religião obrigatória e sem resposta certa.",
    },
  ],
  faixa: [
    "Se conhecer",
    "Lidar com o que sente",
    "Atravessar a vontade",
    "Colocar limites",
    "Cuidar do corpo",
    "Encontrar sentido",
  ],
};

// A9

export const SEM_JULGAMENTO: ItemTexto = {
  titulo: "Sem julgamento",
  texto:
    "Aqui ninguém vai te chamar de nada. Quem atende na Margem respeita a redução de danos: parar de vez ou diminuir os riscos é uma decisão sua, e o profissional caminha com você na que você escolher.",
};

// A10

export const PRIVACIDADE: ItemTexto & { botoes: Link[] } = {
  titulo: "Sua privacidade",
  texto:
    "A mensagem de agendamento chega na equipe da Margem, que usa seu contato só pra combinar o horário com o profissional. O que você conta na sessão fica só entre você e quem te atende: psicólogos e médicos têm o dever de guardar segredo, previsto no código de ética de cada profissão. Esse sigilo só pode ser quebrado em situação de risco sério à vida, e mesmo assim só no mínimo necessário. Ninguém da sua família, do seu trabalho ou da Margem fica sabendo do que é falado na sessão.",
  botoes: [LINK_VER_PSICOLOGOS, LINK_VER_PSIQUIATRAS],
};

// A11

export const SEM_PAGAR: { titulo: string; itens: ItemTexto[]; link: Link } = {
  titulo: "Se agora nem R$ 75 cabe, você ainda tem pra onde ir",
  // O título de cada item não inclui os dois-pontos do original.
  itens: [
    {
      titulo: "CAPS AD",
      texto:
        "serviço do SUS para quem tem problema com álcool e outras drogas, com equipe de vários profissionais. Não precisa de encaminhamento.",
    },
    {
      titulo: "UBS (posto de saúde)",
      texto: "a porta de entrada do SUS. Pode te encaminhar para psicólogo e psiquiatra da rede pública.",
    },
    {
      titulo: "Clínicas-escola de psicologia",
      texto: "faculdades de psicologia atendem de graça ou a preço baixo, com supervisão de professores.",
    },
    {
      titulo: "AA, NA e Jogadores Anônimos",
      texto: "grupos gratuitos, presenciais e online, para quem quer parar de beber, de usar ou de apostar.",
    },
    { titulo: "Al-Anon e Nar-Anon", texto: "grupos gratuitos para familiares e amigos." },
    { titulo: "CVV, 188", texto: "pra conversar quando está difícil. Gratuito, 24 horas." },
    { titulo: "SAMU, 192", texto: "emergência médica." },
  ],
  link: LINK_REDES_PUBLICAS,
};

// A12

export const ANTES_DA_PRIMEIRA_SESSAO: { titulo: string; itens: string[] } = {
  titulo: "Antes da primeira sessão",
  itens: [
    "Escolha um ou dois profissionais cujo perfil te chamou atenção.",
    "Pense em dois ou três horários possíveis na semana antes de mandar a mensagem.",
    "Se tiver convênio, pergunte ao agendar se o profissional aceita.",
    "Ache um canto onde dê pra falar à vontade.",
    "Teste a internet, deixe o celular carregando e, se tiver, separe um fone.",
    'Escreva numa frase o que te trouxe. Vale "não sei bem, só sei que tá pesado".',
    "Se você toma algum remédio, deixe o nome à mão. Na psiquiatria, isso faz diferença.",
    "Decida o valor que cabe no seu mês.",
    "Lembre: na primeira sessão você não precisa contar tudo.",
  ],
};

// A13

export const TITULO_FAQ = "Perguntas frequentes";

export const GRUPOS_FAQ: GrupoFaq[] = [
  {
    titulo: "Sobre o atendimento",
    perguntas: [
      {
        pergunta: "Como é a primeira sessão?",
        resposta:
          "É uma conversa pra vocês se conhecerem. O profissional pergunta o que te trouxe e como está sua vida, e você pode perguntar como ele trabalha. Você conta só o que quiser, no seu ritmo.",
      },
      {
        pergunta: "Terapia online funciona tão bem quanto a presencial?",
        resposta:
          "Funciona. Revisões que juntaram dezenas de estudos encontraram resultados praticamente iguais entre a sessão por vídeo e a presencial, inclusive para ansiedade e depressão. No Brasil, o atendimento online é regulamentado pelo Conselho Federal de Psicologia e, na medicina, pelas regras de telemedicina do Conselho Federal de Medicina.",
      },
      {
        pergunta: "Como é o agendamento?",
        resposta:
          'Você toca em "Agendar por WhatsApp" e diz os horários que ficam bons pra você. A equipe da Margem conversa com o profissional e volta com você. Se o horário não der, a gente propõe outro, até achar um que funcione pros dois. Em quem tem o botão "Agendar pelo site", você também pode indicar dias e horários, pagar por Pix e receber o WhatsApp do profissional.',
      },
      {
        pergunta: "Quanto tempo dura a sessão?",
        resposta:
          "Na psicologia, cada sessão tem 50 minutos. Na psiquiatria, a consulta dura de 30 a 50 minutos, em média. O que define a duração é o que a consulta pede, nunca o valor que você escolheu.",
      },
      {
        pergunta: "De quanto em quanto tempo são as sessões?",
        resposta:
          "Na psicologia, o mais comum é uma vez por semana. Na psiquiatria, as consultas são mais espaçadas. Em qualquer caso, você combina com o profissional.",
      },
      {
        pergunta: "E se eu não gostar do profissional?",
        resposta:
          "Acontece, e é normal. A relação com quem te atende conta muito. Você pode escolher outra pessoa da lista quando quiser.",
      },
      {
        pergunta: "Preciso remarcar. Como faço?",
        resposta: "Avise pelo WhatsApp assim que souber, e a gente combina outro horário com o profissional.",
      },
      ...(PRUMO_NO_AR
        ? [
            {
              pergunta: "Existe algo pra fazer entre uma sessão e outra?",
              resposta:
                "Existe o Prumo, um programa gratuito da Margem, de 8 semanas pra quem quer mudar a relação com o álcool, outras drogas ou apostas, com um tema por semana e um plano pra quando a vontade apertar. Ele complementa a terapia e não a substitui.",
              link: LINK_CONHECER_PRUMO,
            },
          ]
        : []),
    ],
  },
  {
    titulo: "Sobre o valor",
    perguntas: [
      {
        pergunta: "Se eu pagar menos, a sessão fica mais curta?",
        resposta: "Não. O tempo, o profissional e o cuidado são os mesmos em qualquer valor da faixa.",
      },
      { pergunta: "Preciso comprovar renda?", resposta: "Não. Você escolhe o valor e não precisa justificar." },
      {
        pergunta: "Como eu pago?",
        resposta: "Por Pix ou cartão, dependendo do profissional. Você combina a forma de pagamento na hora de agendar.",
      },
      {
        pergunta: "Aceita convênio?",
        resposta:
          "Alguns profissionais aceitam. Pergunte quando for agendar por WhatsApp. Se o seu plano reembolsa consulta particular, avise que vai precisar de recibo.",
      },
      {
        pergunta: "O retorno da psiquiatria é pago?",
        resposta:
          "É. Cada consulta, inclusive o retorno, é paga, e você escolhe o valor dentro da mesma faixa, de R$ 130 a R$ 320.",
      },
    ],
  },
  {
    titulo: "Sobre psiquiatria",
    perguntas: [
      {
        pergunta: "Vou ter que tomar remédio?",
        resposta:
          "Não necessariamente. O psiquiatra avalia e, se achar que um remédio ajuda, explica o porquê, os efeitos e as alternativas. A decisão é conversada com você.",
      },
      {
        pergunta: "Psiquiatra online pode receitar remédio controlado?",
        resposta:
          "Pode. Desde 30 de setembro de 2026, até as receitas azul e amarela podem ser emitidas em formato digital, com QR Code e validade no país todo. O papel continua valendo, então quem te atende explica como a sua receita vai chegar.",
      },
      {
        pergunta: "Remédio pra parar de beber vicia?",
        resposta:
          "Naltrexona e acamprosato, os mais usados, não causam dependência. Eles ajudam a diminuir a vontade e a chance de voltar a beber pesado.",
      },
      {
        pergunta: "Posso parar de beber de uma vez?",
        resposta:
          "Se você bebe muito e todo dia, converse com um médico antes. Parar de repente pode causar tremor, convulsão e outras complicações sérias. Com acompanhamento, dá pra fazer com segurança. O mesmo vale para remédio calmante usado todo dia.",
      },
    ],
  },
  {
    titulo: "Sobre cannabis medicinal",
    perguntas: [
      {
        pergunta: "Os médicos da Margem receitam cannabis medicinal?",
        resposta: "Alguns sim. A área de cada médico está no perfil. Se você quiser conversar sobre isso, diga ao agendar.",
      },
      {
        pergunta: "Cannabis medicinal ajuda a parar de usar outras drogas?",
        resposta:
          "Depende da droga. Pra quem quer diminuir a maconha fumada, a forma oral junto com terapia mostrou resultado. Pra cocaína e crack, os estudos viram a fissura aumentar, então não é indicada. Pra ansiedade e depressão, ainda não há evidência de que funcione.",
      },
    ],
  },
  {
    titulo: "Se você está por perto de quem usa",
    perguntas: [
      {
        pergunta: "Posso fazer terapia por causa do uso de outra pessoa?",
        resposta:
          "Pode, e faz muito sentido. O sofrimento de quem está perto é real e merece cuidado próprio, independente do que a outra pessoa decidir.",
      },
      {
        pergunta: "Posso marcar uma consulta pra alguém que não quer ir?",
        resposta:
          "A consulta precisa ser vontade de quem vai. O que você pode fazer é cuidar de você e aprender a conversar de um jeito que aumenta a chance de a pessoa aceitar ajuda. O Fôlego foi feito pra isso.",
        link: LINK_CONHECER_FOLEGO,
      },
    ],
  },
  {
    titulo: "Privacidade e segurança",
    perguntas: [
      {
        pergunta: "Alguém vai ficar sabendo?",
        resposta:
          "A equipe da Margem só vê sua mensagem de agendamento, pra combinar o horário. O que é falado na sessão é sigiloso por lei e pelo código de ética, e fica entre você e o profissional. Ninguém precisa saber que você está em atendimento.",
      },
      {
        pergunta: "E se eu estiver em crise agora?",
        resposta:
          "O atendimento com hora marcada não é pra emergência. Se você corre risco agora, ligue 192 (SAMU) ou vá a uma UPA ou pronto-socorro. Pra conversar com alguém agora, ligue 188 (CVV), 24 horas. Se houver violência ou ameaça, ligue 190.",
      },
    ],
  },
];

// A14

export const TITULO_FONTES = "De onde vêm esses dados";

export const FONTES: Fonte[] = [
  {
    rotulo: "Terapia cognitivo-comportamental para álcool e outras drogas: Magill e colegas, 2019, revisão de 30 estudos.",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6856400/",
  },
  {
    rotulo: "Remédios para álcool: McPheeters e colegas, JAMA, 2023, revisão de 118 estudos.",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10630900/",
  },
  {
    rotulo: "Remédio para opioides e risco de morte: Santo e colegas, JAMA Psychiatry, 2021.",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8173472",
  },
  {
    rotulo: "Terapia para apostas: Eriksen e colegas, Journal of Behavioral Addictions, 2023, revisão de 29 estudos.",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10562823",
  },
  {
    rotulo: "O que vem junto com apostas (humor, ansiedade, álcool): dados de Dowling e colegas, 2015, citados em revisão de 2023.",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10444908",
  },
  { rotulo: "CRAFT para familiares: Archer e colegas, Addiction, 2020.", url: "https://www.pubmed.gov/31770469/" },
  {
    rotulo:
      "Saúde de familiares: Gallup, pesquisa com famílias; e estudo populacional alemão resumido pelo Recovery Research Institute. (1)",
    url: "https://news.gallup.com/poll/24256/families-drug-alcohol-abusers-pay-emotional-toll.aspx",
  },
  {
    rotulo:
      "Saúde de familiares: Gallup, pesquisa com famílias; e estudo populacional alemão resumido pelo Recovery Research Institute. (2)",
    url: "https://www.recoveryanswers.org/research-post/experiencing-addiction-family-linked-with-poorer-health-greater-depression/",
  },
  {
    rotulo: "Ansiedade e depressão no Brasil: OMS, relatório de estimativas globais de 2017.",
    url: "https://istoe.com.br/brasil-tem-maior-taxa-de-transtorno-de-ansiedade-do-mundo-diz-oms",
  },
  {
    rotulo: "Regulação emocional e uso: Stellern e colegas, Addiction, 2022.",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10087816",
  },
  {
    rotulo: "Terapia por vídeo e presencial: Fernandez e colegas, 2021; Batastini e colegas, Clinical Psychology Review, 2021. (1)",
    url: "https://stanfordhealthcare.org/publications/809/809484.html",
  },
  {
    rotulo: "Terapia por vídeo e presencial: Fernandez e colegas, 2021; Batastini e colegas, Clinical Psychology Review, 2021. (2)",
    url: "https://digitalcommons.memphis.edu/facpubs/10170",
  },
  {
    rotulo: "Atendimento psicológico online no Brasil: Resolução CFP nº 9/2024.",
    url: "https://www.normasbrasil.com.br/norma/resolucao-9-2024_462577.html",
  },
  {
    rotulo: "Receita digital de remédio controlado: RDC Anvisa nº 1.000/2025.",
    url: "https://med.estrategia.com/portal/noticias/receita-amarela-azul-eletronica-controlados/",
  },
  {
    rotulo:
      "Cannabis medicinal e saúde mental: Wilson e colegas, The Lancet Psychiatry, 2026, revisão de 54 estudos (inclui o resultado para maconha e para cocaína).",
    url: "https://www.eurekalert.org/news-releases/1119717",
  },
  {
    rotulo: "Canabidiol em epilepsias graves: Silvinato e colegas, Revista da Associação Médica Brasileira, 2022.",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9683917",
  },
  {
    rotulo: "Potência do THC, psicose e dependência: Petrilli e colegas, The Lancet Psychiatry, 2022.",
    url: "https://pubmed.ncbi.nlm.nih.gov/35901795/",
  },
  {
    rotulo: "Regras atuais da cannabis medicinal no Brasil: Anvisa, novas resoluções de 2026.",
    url: "https://agenciagov.ebc.com.br/noticias/202601/conheca-novas-regras-para-producao-e-venda-de-canabidiol-no-brasil",
  },
];

// B1

export function tituloComoFuncionaCom(nome: string): string {
  return `Como funciona com ${nome}`;
}

// Quem recebe pelo site tem um passo a passo por caminho, escolhido no seletor da página. Sem `caminho`
// é o profissional que só agenda por WhatsApp pela Margem, sem seletor.
export type CaminhoDoAgendamento = "site" | "whatsapp";

export function passosComProfissional(
  nome: string,
  especialidade: Especialidade,
  caminho?: CaminhoDoAgendamento,
): ItemTexto[] {
  const psicologo = especialidade === "psicologo";
  const online = psicologo
    ? "Por videochamada, de onde você estiver. Cada sessão dura 50 minutos."
    : "Por videochamada, de onde você estiver. A consulta dura de 30 a 50 minutos, em média, conforme o que ela pede.";
  const tituloOnline = psicologo ? "Sessão online" : "Consulta online";

  if (caminho === "site") {
    const faixa = psicologo ? "de R$ 75 a R$ 250" : "de R$ 130 a R$ 320, com retornos incluídos";
    return [
      {
        titulo: "1. Escolha horários e valor",
        texto: `Toque em "Agendar pelo site", marque pelo menos 3 dias com os horários que funcionam melhor para você e escolha o valor, ${faixa}. O tempo e o cuidado não mudam com o valor.`,
      },
      { titulo: "2. Pague por Pix", texto: "Você informa seus dados e paga por Pix." },
      {
        titulo: "3. Envie a mensagem",
        texto:
          'Depois de pagar, você toca em "Chamar no WhatsApp" e envia a mensagem pronta com seus dias e horários para combinar direto. Se precisar, pode pedir o dinheiro de volta.',
      },
      { titulo: `4. ${tituloOnline}`, texto: online },
    ];
  }

  return [
    {
      titulo: "1. Envie os dias e horários que você pode",
      texto:
        caminho === "whatsapp"
          ? 'Toque em "Agendar por WhatsApp" para abrir uma conversa com a Margem. Complete a mensagem com os dias e horários que funcionam melhor para você.'
          : 'Toque em "Agendar por WhatsApp" e conte quais dias e horários funcionam melhor para você.',
    },
    {
      titulo: "2. A Margem faz a ponte",
      texto: `Conversamos com ${nome} e retornamos para você até encontrarmos um horário bom para os dois.${caminho === "whatsapp" ? " Você combina o pagamento, por Pix ou cartão, na hora de agendar." : ""}`,
    },
    { titulo: `3. ${tituloOnline}`, texto: online },
    {
      titulo: "4. Você escolhe o valor",
      texto: psicologo
        ? "De R$ 75 a R$ 250, sem precisar justificar. O tempo e o cuidado não mudam com o valor."
        : "De R$ 130 a R$ 320, sem justificar, retornos incluídos. O tempo não muda com o valor.",
    },
  ];
}

// B2 ("psiquiatra" vale também para os demais médicos)

export function papelDoProfissional(nome: string, especialidade: Especialidade): string {
  return especialidade === "psicologo"
    ? `Psicólogos não receitam remédio. Se fizer sentido, ${nome} pode sugerir uma avaliação com um psiquiatra da Margem.`
    : `${nome} pode avaliar, fazer diagnóstico e, se fizer sentido, receitar, inclusive remédio controlado, com receita digital. Remédio não é obrigatório: a decisão é conversada com você.`;
}

// Versão por especialidade (ajuste do fundador, 04/12/2026): o que é de psiquiatria aparece só em
// psiquiatria e o que é de psicologia só em psicologia. Nos textos que misturam as duas, a frase da
// outra sai, sem reescrever o resto. O comparativo (A4) é igual nas duas.

// Troca um trecho e quebra o build se o trecho mudar, pra o recorte não falhar calado.
function trocar(texto: string, trecho: string, por = ""): string {
  if (!texto.includes(trecho)) throw new Error(`Trecho não encontrado: ${trecho}`);
  return texto.replace(trecho, por).trim();
}

export function comoFuncionaPara(especialidade: Especialidade): ComoFunciona {
  return especialidade === "psicologo" ? COMO_FUNCIONA_PSICOLOGOS : COMO_FUNCIONA_MEDICOS;
}

export function valorPara(especialidade: Especialidade): string[] {
  const [faixa, igual, duracao, pagamento, motivo] = VALOR.painel.paragrafos;
  const corte = duracao.indexOf("Na psiquiatria");
  const daEspecialidade =
    especialidade === "psicologo"
      ? duracao.slice(0, corte).trim()
      : duracao.slice(corte);
  return [faixa, igual, daEspecialidade, pagamento, motivo];
}

export function funcionaPara(especialidade: Especialidade) {
  const psi = especialidade === "psicologo";
  return {
    titulo: trocar(FUNCIONA.titulo, "Terapia e psiquiatria funcionam", psi ? "Terapia funciona" : "Psiquiatria funciona"),
    texto: trocar(FUNCIONA.texto, "Funcionam,", "Funciona,"),
    subtitulo: psi ? SUBTITULO_NA_PSICOLOGIA : SUBTITULO_NA_PSIQUIATRIA,
    cards: FUNCIONA.cards.map((card) => ({
      titulo: card.titulo,
      paragrafos: psi ? card.psicologia : card.psiquiatria,
      link: card.link,
    })),
  };
}

export function alemDoUsoPara(especialidade: Especialidade) {
  // Frases que saem de cada card quando a aba é a outra.
  const fora: Record<string, string> =
    especialidade === "psicologo"
      ? {
          Ansiedade: " O psiquiatra avalia se um remédio ajuda.",
          TDAH: " O diagnóstico é médico, e a terapia ajuda a montar uma rotina que funcione.",
          "Transtorno bipolar": " Aqui o psiquiatra é peça central, porque o tratamento costuma envolver remédio.",
        }
      : {
          Ansiedade: " A terapia ensina a baixar o volume do alarme.",
          TDAH: ", e a terapia ajuda a montar uma rotina que funcione",
          "Transtorno bipolar": " A terapia ajuda a reconhecer os sinais de cada fase.",
        };
  const volta: Record<string, string> =
    especialidade === "psicologo" ? { TDAH: " A terapia ajuda a montar uma rotina que funcione." } : {};
  return {
    ...ALEM_DO_USO,
    cards: ALEM_DO_USO.cards.map((card) =>
      fora[card.titulo]
        ? { ...card, texto: trocar(card.texto, fora[card.titulo]) + (volta[card.titulo] ?? "") }
        : card,
    ),
  };
}

export function antesDaPrimeiraSessaoPara(especialidade: Especialidade): string[] {
  if (especialidade === "psiquiatra") return ANTES_DA_PRIMEIRA_SESSAO.itens;
  return ANTES_DA_PRIMEIRA_SESSAO.itens.map((item) => item.replace(" Na psiquiatria, isso faz diferença.", ""));
}

const GRUPOS_SO_DA_PSIQUIATRIA = ["Sobre psiquiatria", "Sobre cannabis medicinal"];
const SO_DA_PSIQUIATRIA = ["O retorno da psiquiatria é pago?"];
const SO_DA_PSICOLOGIA = ["Terapia online funciona tão bem quanto a presencial?", "Posso fazer terapia por causa do uso de outra pessoa?"];

function respostaPara(item: Pergunta, especialidade: Especialidade): string {
  const psi = especialidade === "psicologo";
  if (item.pergunta === "Terapia online funciona tão bem quanto a presencial?") {
    return trocar(item.resposta, " e, na medicina, pelas regras de telemedicina do Conselho Federal de Medicina");
  }
  if (item.pergunta === "Quanto tempo dura a sessão?") {
    return psi
      ? trocar(item.resposta, " Na psiquiatria, a consulta dura de 30 a 50 minutos, em média. O que define a duração é o que a consulta pede, nunca o valor que você escolheu.")
      : trocar(item.resposta, "Na psicologia, cada sessão tem 50 minutos. ");
  }
  if (item.pergunta === "De quanto em quanto tempo são as sessões?") {
    return trocar(
      item.resposta,
      psi ? " Na psiquiatria, as consultas são mais espaçadas." : "Na psicologia, o mais comum é uma vez por semana. ",
    );
  }
  return item.resposta;
}

// Sem especialidade (assistente social), vale o FAQ inteiro. `semPagamento` é o perfil, que por
// enquanto não fala de forma de pagamento.
export function faqPara(especialidade: Especialidade | null, { semPagamento = false } = {}): GrupoFaq[] {
  return GRUPOS_FAQ.filter((grupo) => especialidade !== "psicologo" || !GRUPOS_SO_DA_PSIQUIATRIA.includes(grupo.titulo)).map(
    (grupo) => ({
      titulo: grupo.titulo,
      perguntas: grupo.perguntas
        .filter((item) => !(semPagamento && item.pergunta === "Como eu pago?"))
        .filter((item) => !(especialidade === "psicologo" && SO_DA_PSIQUIATRIA.includes(item.pergunta)))
        .filter((item) => !(especialidade === "psiquiatra" && SO_DA_PSICOLOGIA.includes(item.pergunta)))
        .map((item) => (especialidade ? { ...item, resposta: respostaPara(item, especialidade) } : item)),
    }),
  );
}

// Fontes que sustentam só texto de uma das duas, pelo começo do rótulo.
const FONTES_DA_PSIQUIATRIA = ["Remédio", "Receita digital", "Cannabis", "Canabidiol", "Potência do THC", "Regras atuais da cannabis"];
const FONTES_DA_PSICOLOGIA = ["Terapia", "CRAFT", "Regulação emocional", "Atendimento psicológico"];

export function fontesPara(especialidade: Especialidade): Fonte[] {
  const fora = especialidade === "psicologo" ? FONTES_DA_PSIQUIATRIA : FONTES_DA_PSICOLOGIA;
  return FONTES.filter((fonte) => !fora.some((comeco) => fonte.rotulo.startsWith(comeco)));
}
