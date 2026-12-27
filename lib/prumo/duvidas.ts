// Dúvidas do programa do Prumo (tela /prumo/programa/duvidas). Respostas curtas escritas a partir dos módulos
// (content/prumo/modulos, 2, 3 e 8) e do texto de emergência do diário, sem fato novo além do marcado abaixo.
// Sem import de runtime: o teste (scripts/prumo-duvidas.test.mjs) roda direto no .ts.
//
// Texto de saúde (nível 1), revisado contra os módulos em 21/12/2026 e ligado em PRUMO_DUVIDAS_LIGADO.
// Ponto que não está nos módulos e veio de pesquisa: "parar-de-uma-vez" (convulsão e confusão forte ao parar de
// álcool, calmantes e remédios para dormir depois de uso diário e pesado; a convulsão pode vir de 6 a 48 horas
// depois do último uso e o delirium, de 2 a 3 dias; fontes: MedlinePlus e AAFP, Alcohol Withdrawal Syndrome).

export type LinkDuvida = { rotulo: string; href: string };

export type Duvida = {
  id: string;
  pergunta: string;
  resposta: string[];
  // Palavras que a pessoa usaria e que o texto não tem. Só entram na busca, nunca aparecem.
  busca: string;
  links?: LinkDuvida[];
};

const VONTADE: LinkDuvida = { rotulo: "Abrir plano para vontade", href: "/prumo/programa/vontade" };
const ESCORREGAR: LinkDuvida = { rotulo: "Contar que usei", href: "/prumo/programa/escorregar" };
const AJUDA_AGORA: LinkDuvida = { rotulo: "Ver ajuda agora", href: "/prumo/ajuda-agora" };
const PSICOLOGO: LinkDuvida = { rotulo: "Ver psicólogos parceiros", href: "/profissionais?de=prumo" };
const PSIQUIATRA: LinkDuvida = { rotulo: "Ver psiquiatras parceiros", href: "/profissionais/psiquiatras?de=prumo" };

export const DUVIDAS_PRUMO: Duvida[] = [
  {
    id: "a-vontade-passa",
    pergunta: "A vontade vai passar mesmo?",
    resposta: [
      "A vontade forte é uma resposta que o corpo aprendeu: um lugar, uma pessoa, um horário ou um sentimento viram sinal. Ela sobe, chega no pico e desce.",
      "Sem uso, costuma passar em menos de uma hora, mesmo quando parece que não vai passar. E cada vez que ela passa sem uso, você ganha mais uma prova de que dá para atravessar.",
    ],
    busca: "fissura craving vontade passa tempo quanto dura onda",
    links: [VONTADE],
  },
  {
    id: "primeiros-minutos",
    pergunta: "O que fazer nos primeiros minutos da vontade?",
    resposta: [
      "Espere 15 minutos antes de decidir. Depois, veja de novo como está.",
      "Enquanto isso, mexa o corpo (andar, subir uma escada, tomar um banho, respirar devagar), fale com alguém (um \"oi\" já muda o momento) e lembre o que vem depois do uso, pensando no filme inteiro, não só no começo.",
    ],
    busca: "fissura agora socorro o que faço distrair esperar",
    links: [VONTADE],
  },
  {
    id: "surfar-a-onda",
    pergunta: "O que é surfar a onda?",
    resposta: [
      "Em vez de brigar com a vontade ou ceder, dá para observar. Onde ela aparece no corpo? Está subindo, parada ou descendo?",
      "Respire devagar e descreva para você o que sente, como quem olha uma onda da areia. Muita gente percebe que ela tem começo, meio e fim. Você não precisa vencer a onda: só deixar que ela passe.",
    ],
    busca: "respiracao mindfulness observar atencao plena",
  },
  {
    id: "dia-bom",
    pergunta: "A vontade pode vir num dia bom?",
    resposta: [
      "Pode. Nem todo risco vem da tristeza: dinheiro inesperado, uma comemoração e uma notícia boa também puxam para o uso.",
      "Deixe no plano o que fazer nesses dias: com quem comemorar, onde, e o que levar no lugar.",
    ],
    busca: "festa comemoracao dinheiro gatilho",
    links: [VONTADE],
  },
  {
    id: "escorreguei",
    pergunta: "Usei fora do que combinei. Estraguei tudo?",
    resposta: [
      "Não estragou. Uma escorregada é um uso fora do combinado, e o que aconteceu diz mais sobre a situação do que sobre quem você é. Também não é permissão para continuar: é informação para ajustar o plano.",
      "Pare onde está e saia do lugar, se der. Avise alguém do seu plano. Não decida nada grande nas próximas horas. No dia seguinte, olhe o que veio antes e em que ponto dava para virar.",
    ],
    busca: "recaida recai escorregada voltei usei de novo fracasso culpa",
    links: [ESCORREGAR],
  },
  {
    id: "parar-de-uma-vez",
    pergunta: "Posso parar de uma vez?",
    resposta: [
      "Depende da substância e de como foi o uso. Com álcool, calmantes e remédios para dormir, parar de uma vez depois de uso diário e pesado pode causar convulsão e confusão forte, e isso pode ser grave.",
      "Nesses casos, converse com um médico antes de parar. Se aparecer tremor forte, confusão, alucinação ou convulsão, ligue 192.",
    ],
    busca: "abstinencia parar largar cortar seco bebida alcool calmante remedio tremor sindrome",
    links: [PSIQUIATRA],
  },
  {
    id: "mais-ajuda",
    pergunta: "Quando procurar mais ajuda?",
    resposta: [
      "Procure um serviço ou um profissional se o seu corpo reagir quando você fica sem usar, por exemplo, com tremor, suor ou coração disparado, se as escorregadas se repetirem por duas semanas, se você passar mal por causa do uso, se o humor cair, o sono piorar muito ou vier vontade de sumir, ou se a meta parecer cada vez mais longe.",
      "Se vier vontade de sumir, ligue 188 agora.",
      "Procurar mais ajuda faz parte do plano.",
    ],
    busca: "medico psicologo psiquiatra tratamento terapia profissional",
    links: [PSICOLOGO, PSIQUIATRA],
  },
  {
    id: "passei-mal",
    pergunta: "Passei mal depois de usar. E agora?",
    resposta: [
      "Se ainda estiver passando mal, ou alguém perto de você, ligue 192 agora: dificuldade para respirar, desmaio, convulsão, dor no peito ou confusão forte são sinais de emergência.",
    ],
    busca: "overdose emergencia samu mal-estar socorro intoxicacao",
    links: [AJUDA_AGORA],
  },
  {
    id: "vontade-de-se-machucar",
    pergunta: "A vontade veio junto com vontade de me machucar. O que fazer?",
    resposta: [
      "Ligue 188 para conversar com o CVV, de graça e a qualquer hora. Se sentir que pode se machucar, ligue 192 e chame alguém de confiança para ficar com você.",
    ],
    busca: "suicidio sumir autolesao me machucar cvv crise",
    links: [AJUDA_AGORA],
  },
  {
    id: "ajuda-sem-pagar",
    pergunta: "Onde buscar ajuda sem pagar?",
    resposta: [
      "O CAPS AD e a UBS fazem atendimento do SUS, sem custo, também para quando a vontade aperta muito. Grupos como Alcoólicos Anônimos, Narcóticos Anônimos e Jogadores Anônimos são gratuitos e dão com quem falar nos dias difíceis.",
      "O CVV, no 188, atende a qualquer hora, e o SAMU, no 192, atende emergências.",
    ],
    busca: "caps ubs sus gratis gratuito grupo aa na ja",
    links: [AJUDA_AGORA],
  },
];

export const TEXTOS_DUVIDAS_PRUMO = {
  titulo: "Dúvidas",
  intro: "Respostas curtas sobre a vontade, o uso e onde ter ajuda. Não substituem uma consulta.",
  campo: "O que você quer saber?",
  nenhuma: 'Não achei nada com essas palavras. Tente uma só, como "vontade" ou "médico".',
  naoAchou: "Não achou? Um psicólogo parceiro pode responder numa sessão, paga à parte.",
};

// Tira acento e caixa para a busca achar "abstinencia" em "abstinência".
export function normalizarBusca(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

// Todas as palavras digitadas precisam aparecer na pergunta, na resposta ou nas palavras de busca. Busca vazia
// devolve todas, na ordem da lista.
export function buscarDuvidas(termo: string, duvidas: Duvida[] = DUVIDAS_PRUMO): Duvida[] {
  const palavras = normalizarBusca(termo).split(/\s+/).filter(Boolean);
  if (palavras.length === 0) return duvidas;
  return duvidas.filter((duvida) => {
    const texto = normalizarBusca([duvida.pergunta, ...duvida.resposta, duvida.busca].join(" "));
    return palavras.every((palavra) => texto.includes(palavra));
  });
}
