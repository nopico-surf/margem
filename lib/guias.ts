import { PRUMO_NO_AR } from "@/lib/prumo/config";
// Conteúdo dos textos do blog (/blog e /blog/[slug]). Os quatro primeiros vieram aprovados do briefing de
// 31/10/2026 e ganharam acréscimos na revisão de 06/11/2026: as regras de copy da seção 7 do CLAUDE.md não
// valem aqui (H2 em pergunta e termos de busca como "dependência química" são de propósito).
//
// Links internos ficam no próprio texto, no formato markdown `[texto](/rota)` (ver TextoComLinks em
// app/blog/[slug]/page.tsx). Este arquivo é lido só no servidor.

export type EspecialidadeGuia = "psicologo" | "psiquiatra";

// Mesmas URLs de urlDaEspecialidade (components/conversa/FiltroEspecialidade.tsx). Copiadas porque
// aquele arquivo é "use client" e a função não pode ser chamada no servidor.
export const URL_PROFISSIONAIS: Record<EspecialidadeGuia, string> = {
  psicologo: "/profissionais",
  psiquiatra: "/profissionais/psiquiatras",
};

export const TEXTO_VER_TODOS: Record<EspecialidadeGuia, string> = {
  psicologo: "Ver todos os psicólogos a valor social",
  psiquiatra: "Ver todos os psiquiatras a valor social",
};

export type BlocoGuia =
  | { tipo: "paragrafo"; texto: string }
  | { tipo: "lista-numerada"; itens: string[] }
  | { tipo: "lista"; itens: string[] }
  // A primeira célula de cada linha é o título da linha.
  | { tipo: "tabela"; legenda: string; colunas: string[]; linhas: string[][] }
  | { tipo: "botoes"; botoes: { texto: string; href: string }[] };

export type SecaoGuia = { titulo: string; blocos: BlocoGuia[] };

export type Guia = {
  slug: string;
  // Datas em AAAA-MM-DD, preenchidas à mão. Trocar `atualizadoEm` só quando o texto mudar de verdade:
  // troca de imagem não conta. Ela aparece na página e vai pro JSON-LD, Open Graph e sitemap.
  publicadoEm: string;
  atualizadoEm: string;
  title: string;
  descricao: string;
  h1: string;
  // Parágrafos separados por linha em branco ("\n\n").
  abertura: string;
  // Quem aparece no carrossel do topo e do fim. Vazio: a página não tem carrossel.
  carrossel: EspecialidadeGuia[];
  // false: o carrossel aparece só no fim da página (o guia do registro é de consulta, e quem lê
  // chega aos profissionais depois de entender como conferir o registro).
  carrosselTopo: boolean;
  // Quantas seções vêm antes do carrossel do topo. Sem ele, o carrossel fica logo depois da abertura.
  carrosselAposSecoes?: number;
  secoes: SecaoGuia[];
  perguntas: { pergunta: string; resposta: string }[];
  // A imagem do topo fica em /public/blog/<slug>.webp. Enquanto o arquivo não existir, `imagem` fica
  // false e o espaço aparece só com o fundo neutro. Ao subir a imagem, virar pra true e preencher o alt:
  // ela passa a ser também a imagem de Open Graph da página.
  imagem: boolean;
  imagemAlt: string;
  // Recorte mais aproximado pro card da lista, em /public/blog/<slug>-card.webp (proporção próxima de 2:1).
  // Sem ele, o card usa a imagem do topo.
  imagemCard?: boolean;
  // Onde o card ancora a foto (object-position), quando o centro corta o rosto das pessoas: o card tem
  // altura fixa e, numa coluna larga, mostra só a faixa do meio. Sem ele, "center".
  posicaoDaFotoDoCard?: string;
};

const p = (texto: string): BlocoGuia => ({ tipo: "paragrafo", texto });

// Link do Prumo no fim dos guias de parar ou reduzir o uso (22/12/2026). Some com PRUMO_NO_AR desligado. Nos de
// álcool, o aviso de que parar de uma vez pode ser perigoso vem junto, antes do convite.
const PRUMO_GERAL: BlocoGuia[] = PRUMO_NO_AR
  ? [p("Se você quer mudar a sua relação com o uso ao longo de semanas, o Prumo é um programa gratuito da Margem, de 8 semanas, com um tema por semana, um plano pra quando a vontade apertar e um mapa do seu uso pra começar. Ele complementa o cuidado com profissionais de saúde e não o substitui. [Conhecer o Prumo](/prumo)")]
  : [];
const PRUMO_ALCOOL: BlocoGuia[] = PRUMO_NO_AR
  ? [p("Se você bebe muito e todo dia, converse com um médico antes de parar de uma vez. Pra acompanhar a mudança ao longo de semanas, o Prumo é um programa gratuito da Margem, de 8 semanas, com um tema por semana, um plano pra quando a vontade apertar e um mapa do seu uso pra começar. Ele complementa o cuidado com profissionais de saúde e não o substitui. [Conhecer o Prumo](/prumo)")]
  : [];

// Âncora da seção: o título sem acento, em minúsculas e com hífen. Os links internos usam `#<isso>`.
export function idDaSecao(titulo: string): string {
  return titulo
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export const GUIAS: Guia[] = [
  // Os quatro primeiros guias foram revisados em 06/11/2026 com a pesquisa dos 10 primeiros do Google
  // (docs/pesquisas-blog/<slug>.md). Títulos em pergunta.
  {
    slug: "terapia-barata",
    publicadoEm: "2026-10-31",
    atualizadoEm: "2026-11-06",
    title: "Terapia barata: psicólogo online a partir de R$ 75 | Margem",
    descricao:
      "Sessão com psicólogo registrado no CRP, de R$ 75 a 250, a valor social. Você escolhe quanto paga dentro da faixa. Veja como funciona.",
    h1: "Terapia barata com psicólogo registrado: como funciona o valor social",
    abertura:
      "Cuidar da saúde mental não deveria ser luxo. Mesmo assim, o valor das sessões é um dos motivos mais comuns pra muita gente adiar esse cuidado. Não é falta de vontade, é conta que não fecha. Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e quem decide quanto paga dentro dessa faixa é você.",
    carrossel: ["psicologo"],
    carrosselTopo: true,
    secoes: [
      {
        titulo: "O que é terapia a valor social?",
        blocos: [
          p("Valor social é um valor reduzido que o profissional escolhe oferecer pra que mais gente consiga fazer terapia. O atendimento não muda: mesma formação, mesmo registro no Conselho Regional de Psicologia, mesmo sigilo. O que muda é quanto você paga."),
        ],
      },
      {
        titulo: "Quanto custa uma sessão de terapia na Margem?",
        blocos: [
          p("De R$ 75 a R$ 250 por sessão. Você olha pro seu mês e escolhe um valor dentro dessa faixa. Se o orçamento apertar mais pra frente, dá pra conversar com o profissional sobre isso."),
          p("Você não precisa explicar por que escolheu esse valor. A Margem existe pra que pessoas em situação de vulnerabilidade consigam ser atendidas, e a faixa de valores é pensada pra isso."),
        ],
      },
      {
        titulo: "Como pedir valor social a um psicólogo?",
        blocos: [
          p("Fora da Margem, dá pra perguntar direto, já no primeiro contato: muitos psicólogos têm algumas vagas com valor reduzido. Diga quanto cabe no seu mês, sem precisar se justificar. Se não houver vaga, vale pedir indicação de colegas. Na Margem, o valor social já vem combinado: você escolhe dentro da faixa."),
        ],
      },
      {
        titulo: "Terapia barata é pior?",
        blocos: [
          p("Não por ser mais barata. O que pesa no resultado é a formação de quem atende e o vínculo que vocês constroem. Antes de entrar na Margem, cada profissional passa por uma aprovação. E você pode conferir o registro de qualquer psicólogo sozinho, em poucos minutos. [Ver como conferir o registro de um psicólogo](/blog/como-saber-se-o-psicologo-e-registrado)"),
        ],
      },
      {
        titulo: "Terapia online funciona?",
        blocos: [
          p("Funciona. Estudos que juntaram dezenas de pesquisas encontraram resultados muito parecidos entre terapia por vídeo e terapia presencial, principalmente em ansiedade e depressão. No Brasil, o atendimento psicológico online é regulamentado pelo Conselho Federal de Psicologia, e o profissional precisa ter registro ativo no CRP."),
          p("Uma dica prática: se em casa não tem um canto com privacidade, muita gente faz a sessão no carro, numa praça mais vazia ou andando com fone de ouvido. O importante é você conseguir falar sem medo de ser ouvido."),
        ],
      },
      {
        titulo: "Com que frequência eu faria terapia?",
        blocos: [
          p("Muita gente começa com uma sessão por semana. Isso se combina com o profissional, de acordo com o que você está vivendo e com o que cabe no bolso. Não existe um número certo de sessões que valha pra todo mundo."),
        ],
      },
      {
        titulo: "E se eu também precisar de psiquiatra?",
        blocos: [
          p("Às vezes faz sentido ter os dois juntos: o psicólogo cuida da conversa e do que está por baixo do que você sente, o psiquiatra avalia se um remédio pode ajudar. A Margem também tem psiquiatras a valor social. [Ver psiquiatras a valor social](/blog/psiquiatra-barato)"),
        ],
      },
      {
        titulo: "E se nem o valor social couber agora?",
        blocos: [
          p("Acontece, e não diz nada sobre você. Pelo SUS, a porta de entrada é a Unidade Básica de Saúde do seu bairro, e o CAPS atende sem precisar de encaminhamento. Muitas faculdades de psicologia também têm clínicas-escola, com atendimento feito por estudantes supervisionados por professores. Algumas atendem online. A fila costuma ser longa, mas é um caminho real. Projetos sociais e ONGs da sua cidade também podem ter atendimento gratuito. [Ver serviços públicos presenciais e online](/redes-de-apoio)"),
          p("Se você está num momento muito difícil e precisa conversar agora, o CVV atende 24 horas pelo 188."),
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Quanto custa terapia barata na Margem?",
        resposta:
          "De R$ 75 a R$ 250 por sessão, e você escolhe o valor dentro dessa faixa. Não precisa justificar a escolha: a Margem existe pra que pessoas em situação de vulnerabilidade consigam ser atendidas.",
      },
      {
        pergunta: "Psicólogo a valor social tem registro no CRP?",
        resposta:
          "Tem. Valor social muda o valor da sessão, não a formação nem o registro. Você pode conferir o registro de qualquer psicólogo no Cadastro Nacional do Conselho Federal de Psicologia.",
      },
      {
        pergunta: "Terapia online é confiável?",
        resposta:
          "É regulamentada pelo Conselho Federal de Psicologia e, segundo pesquisas, tem resultados parecidos com a presencial em muitas situações, como ansiedade e depressão.",
      },
      {
        pergunta: "Dá pra fazer terapia pelo SUS?",
        resposta:
          "Dá, mas fora da Margem: a Margem não faz parte do SUS nem tem parceria com o governo. No SUS, a porta de entrada é a Unidade Básica de Saúde, e o CAPS atende sem encaminhamento. A espera costuma ser maior.",
      },
      {
        pergunta: "Existe terapia online grátis?",
        resposta:
          "Algumas clínicas-escola de faculdades de psicologia e alguns projetos sociais atendem online sem custo, geralmente com fila. O CVV, no 188, não é terapia, mas atende 24 horas quem precisa conversar.",
      },
      {
        pergunta: "Como pedir valor social a um psicólogo?",
        resposta:
          "Pergunte direto no primeiro contato e diga quanto cabe no seu mês, sem precisar se justificar. Na Margem, o valor social já vem combinado.",
      },
      {
        pergunta: "Preciso comprovar renda pra pagar valor social na Margem?",
        resposta: "Não. Você escolhe o valor dentro da faixa, de R$ 75 a R$ 250, sem precisar comprovar nada nem explicar por quê.",
      },
      {
        pergunta: "Como saber se uma terapia barata é confiável?",
        resposta:
          "Confira o registro do psicólogo no Cadastro Nacional do Conselho Federal de Psicologia, pergunte o que está incluído, como a duração da sessão e se é por vídeo, e desconfie de quem promete resultado garantido.",
      },
    ],
    imagem: true,
    imagemAlt: "Psicóloga sorrindo diante de um notebook, em videochamada com um paciente.",
    imagemCard: true,
  },
  {
    slug: "psiquiatra-barato",
    publicadoEm: "2026-10-31",
    atualizadoEm: "2026-11-06",
    title: "Psiquiatra barato: consulta online a partir de R$ 130 | Margem",
    descricao:
      "Consulta com psiquiatra, de R$ 130 a 320, online e com receita digital, a valor social. Veja como funciona e como conferir o CRM do médico.",
    h1: "Psiquiatra barato: consulta com médico registrado no CRM, a valor social",
    abertura:
      "Uma consulta com psiquiatra particular pesa no bolso de muita gente, e a espera pelo SUS pode demorar. No meio disso, muita gente fica sem cuidado justamente quando mais precisa. Na Margem, a consulta com psiquiatra custa de R$ 130 a R$ 320. Você escolhe o valor dentro dessa faixa e não precisa explicar por quê: a Margem existe pra que pessoas em situação de vulnerabilidade consigam ser atendidas.",
    carrossel: ["psiquiatra"],
    carrosselTopo: true,
    secoes: [
      {
        titulo: "O que faz um psiquiatra?",
        blocos: [
          p("O psiquiatra é um médico especializado em saúde mental. Ele avalia o que você está vivendo, pode fazer um diagnóstico e, se fizer sentido, receitar e acompanhar um remédio. O psicólogo não receita remédio, e por isso os dois costumam trabalhar bem juntos."),
        ],
      },
      {
        titulo: "Quando vale procurar um psiquiatra?",
        blocos: [
          p("Quando o que você sente está atrapalhando o sono, o trabalho, os estudos ou as relações há semanas. Quando a terapia sozinha não está dando conta. Quando o uso de [álcool ou outras drogas](/blog/psicologo-alcool-e-drogas) ficou difícil de controlar. Ou quando você já toma um remédio e precisa de alguém acompanhando. Não precisa esperar chegar no limite."),
        ],
      },
      {
        titulo: "Preciso de encaminhamento pra consultar com psiquiatra?",
        blocos: [
          p("No atendimento particular, não. Você pode marcar direto. Encaminhamento é o caminho do SUS, que explicamos mais abaixo."),
        ],
      },
      {
        titulo: "Consulta online com psiquiatra funciona?",
        blocos: [
          p("Funciona e é permitida pelo Conselho Federal de Medicina, inclusive na primeira consulta. Em alguns casos o médico pode indicar um encontro presencial ao longo do tratamento."),
        ],
      },
      {
        titulo: "Quando a consulta online não é o melhor caminho?",
        blocos: [
          p("Em crise, com risco à vida ou quando alguém não está conseguindo se proteger, o caminho é o atendimento de urgência: UPA, pronto-socorro ou SAMU no 192. A consulta online também tem limite quando o médico precisa de um exame físico. Nesses casos, ele pode pedir um encontro presencial ou exames."),
        ],
      },
      {
        titulo: "Psiquiatra online pode passar receita?",
        blocos: [
          p("Pode. A receita digital tem a mesma validade da receita em papel e vem com assinatura eletrônica. Pra alguns remédios controlados, vale confirmar com a farmácia como ela recebe a receita antes de ir."),
        ],
      },
      {
        titulo: "Psiquiatra online pode dar atestado?",
        blocos: [
          p("Pode, quando há indicação médica. Atestado, laudo e receita emitidos na consulta online têm a mesma validade dos emitidos na presencial. Quem decide se cabe um atestado é o médico, a partir do que avaliou na consulta."),
        ],
      },
      {
        titulo: "Como é a primeira consulta?",
        blocos: [
          p("A primeira costuma ser a mais longa. O médico vai querer entender sua história, como você está dormindo, comendo, trabalhando, se usa álcool ou outras drogas, e o que já tentou. Não existe resposta errada. Quanto mais sincera a conversa, melhor ele consegue te ajudar. Depois, os retornos dependem do tratamento."),
        ],
      },
      {
        titulo: "E o custo do remédio?",
        blocos: [
          p("Se o remédio pesar no bolso, fale isso na consulta. Muitas vezes existe uma opção mais barata ou disponível na farmácia da Unidade Básica de Saúde. E nunca pare um remédio de uma vez sem conversar com o médico, porque alguns precisam ser reduzidos aos poucos."),
          p("Remédio não muda quem você é. Quando bem indicado, ele pode abrir espaço pra você voltar a se reconhecer."),
        ],
      },
      {
        titulo: "Psiquiatra e psicólogo juntos",
        blocos: [
          p("Em muitas situações, o melhor resultado vem dos dois juntos: o remédio ajuda a estabilizar, a terapia ajuda a entender e mudar o que está por baixo. [Ver psicólogos a valor social](/blog/terapia-barata)"),
        ],
      },
      {
        titulo: "Como saber se o psiquiatra é especialista?",
        blocos: [
          p("Todo médico tem registro no CRM. Quem é especialista em psiquiatria também tem um número de RQE, que aparece na busca pública do Conselho Federal de Medicina. [Ver como conferir o CRM de um psiquiatra](/blog/como-saber-se-o-psicologo-e-registrado)"),
        ],
      },
      {
        titulo: "Dá pra consultar com psiquiatra pelo SUS?",
        blocos: [
          p("Dá, mas fora da Margem: a Margem não faz parte do SUS nem tem parceria com o governo. No SUS, o caminho começa na Unidade Básica de Saúde: o médico da unidade avalia e, se precisar, encaminha pra psiquiatra ou pro CAPS. O CAPS também atende sem encaminhamento, indo direto na unidade. A espera costuma ser maior. [Ver serviços públicos presenciais e online](/redes-de-apoio)"),
          p("Em crise, procure uma UPA ou ligue para o SAMU no 192. Se precisa conversar agora, o CVV atende 24 horas pelo 188."),
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Quanto custa uma consulta com psiquiatra barato na Margem?",
        resposta:
          "De R$ 130 a R$ 320 por consulta, e você escolhe o valor dentro dessa faixa. Não precisa justificar a escolha: a Margem existe pra que pessoas em situação de vulnerabilidade consigam ser atendidas.",
      },
      {
        pergunta: "Quanto custa em média um psiquiatra?",
        resposta:
          "No particular, o valor varia muito de cidade pra cidade e costuma ficar acima da faixa da Margem, que vai de R$ 130 a R$ 320. Pelo SUS, a consulta é gratuita, com espera maior.",
      },
      {
        pergunta: "Onde achar psiquiatra gratuito?",
        resposta:
          "Pelo SUS: na Unidade Básica de Saúde, que encaminha quando precisa, ou direto no CAPS, que atende sem encaminhamento. Em crise, procure uma UPA ou ligue para o SAMU no 192.",
      },
      {
        pergunta: "Tem psiquiatra online gratuito?",
        resposta:
          "O atendimento gratuito com psiquiatra é pelo SUS, em geral presencial, na Unidade Básica de Saúde ou no CAPS. Na Margem, a consulta online custa de R$ 130 a R$ 320, e você escolhe o valor dentro da faixa.",
      },
      {
        pergunta: "Atestado de psiquiatra online é válido?",
        resposta: "É. Atestado, laudo e receita da consulta online têm a mesma validade dos da presencial, quando há indicação médica.",
      },
      {
        pergunta: "Precisa de encaminhamento pra ir ao psiquiatra?",
        resposta: "No particular, não. No SUS, o caminho começa na Unidade Básica de Saúde ou no CAPS.",
      },
      {
        pergunta: "Psiquiatra online pode receitar remédio?",
        resposta: "Pode. A receita digital tem a mesma validade da receita em papel.",
      },
      {
        pergunta: "Qual a diferença entre psiquiatra e psicólogo?",
        resposta: "O psiquiatra é médico e pode receitar remédio. O psicólogo conduz a terapia e não receita.",
      },
      {
        pergunta: "Como saber se o psiquiatra é especialista?",
        resposta: "Pela busca pública do Conselho Federal de Medicina, que mostra o CRM e o RQE de especialista.",
      },
    ],
    imagem: true,
    imagemAlt: "Psiquiatra de jaleco diante de um notebook, em videochamada com um paciente, num consultório.",
    imagemCard: true,
  },
  // Revisado em 06/11/2026 com a pesquisa dos 10 primeiros do Google pra "psicólogo para dependência química"
  // (docs/pesquisas-blog/psicologo-alcool-e-drogas.md). O h1 passou a ter o termo da busca. Títulos em pergunta.
  {
    slug: "psicologo-alcool-e-drogas",
    publicadoEm: "2026-10-31",
    atualizadoEm: "2026-11-06",
    title: "Dependência química e álcool: terapia a valor social | Margem",
    descricao:
      "Psicólogo e psiquiatra pra quem quer mudar a relação com álcool e outras drogas, a valor social e com sigilo. Sem julgamento e sem internação.",
    h1: "Psicólogo e psiquiatra para dependência química, álcool e drogas",
    abertura:
      "Se você está aqui, alguma coisa no seu uso de álcool ou de outras drogas, ou no de alguém que você ama, está pedindo atenção. Isso não faz de ninguém uma pessoa fraca. Muita gente usa pra aliviar algo que dói, cansa ou falta, e funciona por um tempo, até começar a cobrar caro. Na Margem, você encontra psicólogos e psiquiatras a valor social que conversam sobre isso sem julgamento.",
    // O banco não tem campo que diga quem atende álcool e outras drogas (só tags livres), então
    // aparecem todos, como o briefing pede.
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    secoes: [
      {
        titulo: "Psicólogo ajuda quem tem dependência química?",
        blocos: [
          p("Ajuda. A terapia não começa perguntando como parar, e sim o que o uso está resolvendo na sua vida. Quando isso fica claro, dá pra buscar outros jeitos de cuidar daquilo que está por baixo. Parar sem mexer no que está por baixo costuma levar de volta ao mesmo lugar."),
          p("Na prática, o psicólogo ajuda a reconhecer o que costuma vir antes da vontade de usar, a montar um plano pra atravessar a fissura, a lidar com ansiedade, tristeza e conflitos sem depender da substância e a pensar no que fazer se acontecer uma recaída."),
        ],
      },
      {
        titulo: "Qual a melhor terapia pra dependência química?",
        blocos: [
          p("Não existe uma única melhor pra todo mundo. Algumas abordagens têm bastante pesquisa no cuidado com álcool e outras drogas:"),
          {
            tipo: "lista",
            itens: [
              "Terapia cognitivo-comportamental (TCC), que trabalha os pensamentos e as situações ligadas ao uso",
              "Entrevista motivacional, que ajuda a pessoa a encontrar os próprios motivos pra mudar, sem pressão",
              "Prevenção de recaída, que prepara pros momentos de maior risco",
              "Terapia familiar, que inclui quem convive com a pessoa",
            ],
          },
          p("Muitos profissionais combinam essas abordagens. Tão importante quanto a técnica é você se sentir à vontade com quem atende. Se não rolar com um profissional, tudo bem procurar outro."),
        ],
      },
      {
        titulo: "Terapeuta em dependência química é psicólogo?",
        blocos: [
          p("Nem sempre. \"Terapeuta em dependência química\" é nome de curso, não de profissão regulamentada. Quem se apresenta como psicólogo precisa ter registro no CRP, e quem se apresenta como psiquiatra precisa ter CRM e RQE. [Ver como conferir o registro de um psicólogo](/blog/como-saber-se-o-psicologo-e-registrado)"),
        ],
      },
      {
        titulo: "Preciso parar de usar pra começar?",
        blocos: [
          p("Não. Você pode começar do jeito que está. Pra algumas pessoas, o caminho é parar de vez. Pra outras, é usar menos e com menos risco, o que se chama [redução de danos](/blog/reducao-de-danos). Os dois são caminhos de cuidado, e quem escolhe é você, junto com o profissional."),
          p("Se você quer entender esse caminho por substância, a gente tem textos sobre [como parar de beber](/blog/como-parar-de-beber), [como parar de fumar](/blog/como-parar-de-fumar), [como parar de fumar maconha](/blog/como-parar-de-fumar-maconha) e [como parar de usar cocaína](/blog/como-parar-de-usar-cocaina)."),
        ],
      },
      {
        titulo: "Quando procurar um psiquiatra?",
        blocos: [
          p("Quando o uso vem junto com ansiedade, tristeza ou insônia que não passam. Quando você já tentou diminuir e não conseguiu. E principalmente se você bebe muito há bastante tempo e quer parar: parar o álcool de uma vez, nessa situação, pode ser perigoso pro corpo. Com acompanhamento médico, isso fica mais seguro."),
        ],
      },
      {
        titulo: "Vou ser internado se procurar ajuda?",
        blocos: [
          p("Não. Conversar com psicólogo ou psiquiatra não leva a internação. A lei brasileira trata internação como exceção, e na grande maioria das vezes o cuidado acontece com você seguindo a sua vida, trabalhando, morando onde mora."),
        ],
      },
      {
        titulo: "O que eu contar fica entre a gente?",
        blocos: [
          p("Fica. Psicólogos e médicos têm sigilo profissional garantido pelos seus códigos de ética. Eles não avisam polícia, família nem trabalho sobre o que você conta. As exceções são raras e envolvem risco sério à vida."),
        ],
      },
      {
        titulo: "Quanto custa?",
        blocos: [
          p("Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Tudo online."),
          p("Você escolhe o valor dentro da faixa e não precisa explicar por quê. A Margem existe pra que pessoas em situação de vulnerabilidade consigam ser atendidas, e a faixa de valores é pensada pra isso."),
        ],
      },
      {
        titulo: "Estou aqui por alguém que eu amo. E agora?",
        blocos: [
          p("Acompanhar alguém que faz uso cansa e assusta. Você também merece cuidado, e não precisa esperar a outra pessoa aceitar ajuda pra buscar o seu. Uma terapia pra você pode ajudar a entender o que está ao seu alcance e o que não está."),
          p("Se a pessoa não quer ajuda agora, cobrança e ultimato costumam afastar. Costuma funcionar melhor dizer o que você está vendo, sem acusar, deixar claro que você está por perto e mostrar os caminhos quando ela estiver pronta. Grupos como Al-Anon e Nar-Anon reúnem familiares que passam pela mesma coisa."),
        ],
      },
      {
        titulo: "Dá pra internar alguém contra a vontade?",
        blocos: [
          p("A lei brasileira permite a internação involuntária só em situações específicas: um médico precisa avaliar e autorizar, ela só acontece quando outros tratamentos não deram conta e dura o tempo necessário pra desintoxicação. A internação precisa ser comunicada ao Ministério Público."),
          p("Na maior parte das vezes, o cuidado funciona melhor quando a pessoa participa da decisão. Antes de pensar em internação, o CAPS AD pode ajudar a família a entender o momento e os caminhos possíveis, e uma terapia pra você ajuda a atravessar esse período."),
        ],
      },
      {
        titulo: "E se acontecer uma recaída?",
        blocos: [
          p("Recaída não quer dizer que o tratamento falhou nem que você voltou à estaca zero. Ela acontece com muita gente e pode mostrar o que precisa de mais apoio. Contar pro profissional que te acompanha ajuda a ajustar o caminho."),
        ],
      },
      {
        titulo: "Grupos de apoio também ajudam",
        blocos: [
          p("Alcoólicos Anônimos e Narcóticos Anônimos têm reuniões presenciais e online, sem custo. Pra familiares, existem o Al-Anon e o Nar-Anon. Muita gente combina grupo e terapia. Pelo SUS, o CAPS AD é especializado em álcool e outras drogas e atende sem encaminhamento. [Ver serviços públicos presenciais e online](/redes-de-apoio) [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
          p("Ninguém precisa ter a resposta inteira pra dar o primeiro passo."),
          p("Em emergência, como sinais de intoxicação grave, ligue para o SAMU no 192. Se precisa conversar agora, o CVV atende 24 horas pelo 188."),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          // A /conversa sem texto volta pra /inicio: é na /inicio que fica o campo pra contar.
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Psicólogo trata dependência química?",
        resposta: "Trata. A terapia ajuda a entender o que o uso resolve na sua vida e a buscar outros jeitos de lidar com isso.",
      },
      {
        pergunta: "Qual a melhor terapia para dependência química?",
        resposta:
          "Não existe uma única melhor pra todo mundo. Terapia cognitivo-comportamental, entrevista motivacional e prevenção de recaída têm bastante pesquisa, e muitos profissionais combinam essas abordagens.",
      },
      {
        pergunta: "Qual o melhor profissional para tratar o alcoolismo?",
        resposta:
          "Psicólogo e psiquiatra costumam trabalhar juntos: o psicólogo conduz a terapia, e o psiquiatra avalia se um remédio ajuda e acompanha a abstinência quando ela pode ser perigosa.",
      },
      {
        pergunta: "Terapeuta em dependência química é psicólogo?",
        resposta: "Nem sempre. É nome de curso, não de profissão regulamentada. Psicólogo precisa ter registro no CRP.",
      },
      {
        pergunta: "Preciso parar de beber ou usar pra começar a terapia?",
        resposta: "Não. Dá pra começar do jeito que você está, buscando parar ou usar com menos risco.",
      },
      {
        pergunta: "Procurar psiquiatra para alcoolismo leva a internação?",
        resposta: "Não. Internação é exceção, e a maior parte do cuidado acontece sem sair da sua rotina.",
      },
      {
        pergunta: "O psicólogo conta pra alguém sobre o meu uso de drogas?",
        resposta: "Não. Psicólogos e médicos têm sigilo profissional. As exceções são raras e envolvem risco sério à vida.",
      },
      {
        pergunta: "Quanto custa terapia para dependência química na Margem?",
        resposta:
          "De R$ 75 a R$ 250 por sessão com psicólogo e de R$ 130 a R$ 320 por consulta com psiquiatra. Você escolhe o valor dentro da faixa, sem precisar justificar a escolha: a Margem existe pra que pessoas em situação de vulnerabilidade consigam ser atendidas.",
      },
    ],
    imagem: true,
    imagemAlt: "Psiquiatra de jaleco e psicóloga conversando frente a frente, sentados a uma mesa, num consultório.",
    imagemCard: true,
  },
  {
    slug: "como-saber-se-o-psicologo-e-registrado",
    publicadoEm: "2026-10-31",
    atualizadoEm: "2026-11-07",
    title: "Psicólogo tem CRM? Como conferir o registro pelo nome | Margem",
    descricao:
      "Psicólogo tem CRP, e CRM é de médico. Consulte pelo nome, de graça, se o registro está ativo, e veja os sinais de alerta.",
    h1: "Como saber se o psicólogo ou o psiquiatra é registrado",
    abertura:
      "Quando o atendimento é barato e online, é normal bater a dúvida: será que essa pessoa é profissional mesmo? Desconfiar é um jeito de se cuidar. A boa notícia é que dá pra conferir sozinho, de graça, em poucos minutos.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: false,
    secoes: [
      {
        titulo: "Psicólogo tem CRM?",
        blocos: [
          p("Não. Psicólogo tem CRP, o registro no Conselho Regional de Psicologia. CRM é o registro dos médicos, como o psiquiatra."),
        ],
      },
      {
        titulo: "Como consultar o CRP de um psicólogo",
        blocos: [
          {
            tipo: "lista-numerada",
            itens: [
              "Entrar no Cadastro Nacional de Profissionais de Psicologia, do Conselho Federal de Psicologia, em cadastro.cfp.org.br",
              "Buscar pelo nome completo, pelo número do CRP ou pelo CPF",
              "Conferir se o nome aparece com a inscrição ativa",
            ],
          },
          p("O número do CRP tem a região antes da barra, como CRP 06/12345. Se quiser, dá pra conferir também no site do Conselho Regional do estado onde a pessoa é registrada."),
        ],
      },
      {
        titulo: "Como consultar o CRM de um psiquiatra",
        blocos: [
          {
            tipo: "lista-numerada",
            itens: [
              "Entrar no site do Conselho Federal de Medicina e abrir a Busca por médicos",
              "Buscar pelo nome ou pelo número do CRM e o estado",
              "Conferir se o registro está ativo e se aparece a especialidade em psiquiatria com número de RQE",
            ],
          },
          p("Todo médico precisa de CRM. O RQE é o registro de especialista. Um médico só pode se apresentar como psiquiatra se tiver o RQE em psiquiatria."),
        ],
      },
      {
        titulo: "Psicólogo online precisa de autorização especial?",
        blocos: [
          p("Não mais. Desde 2024, a regra do Conselho Federal de Psicologia acabou com o cadastro separado pra atender online, chamado e-Psi. Hoje basta o psicólogo ter inscrição ativa no CRP."),
        ],
      },
      {
        titulo: "Psiquiatra pode atender online?",
        blocos: [
          p("Pode. O Conselho Federal de Medicina permite a consulta online, inclusive a primeira, e a receita digital tem a mesma validade da de papel."),
        ],
      },
      {
        titulo: "Coach, terapeuta e psicanalista são a mesma coisa que psicólogo?",
        blocos: [
          p("Não. Coach e terapeuta holístico não são profissões de saúde regulamentadas como a psicologia e a medicina. A psicanálise também não é uma profissão regulamentada por conselho próprio: um psicanalista pode ou não ser psicólogo ou médico. Se alguém se apresenta como psicólogo, precisa ter CRP. Se diz que é psiquiatra, precisa ter CRM e RQE."),
        ],
      },
      {
        titulo: "Sinais de alerta",
        blocos: [
          {
            tipo: "lista",
            itens: [
              "Não informa o número de registro ou fica desconfortável quando você pergunta",
              "Promete cura rápida ou resultado garantido",
              "Pede que você fale da sua vida num lugar sem privacidade, como grupo de mensagem",
              "Receita remédio sem ser médico",
            ],
          },
          p("Atender como psicólogo sem registro ativo no CRP é exercício ilegal da profissão. Se isso acontecer, dá pra denunciar ao Conselho Regional de Psicologia do estado."),
        ],
      },
      {
        titulo: "E na Margem?",
        blocos: [
          p("Antes de entrar na Margem, cada profissional passa por aprovação. Mesmo assim, você tem todo o direito de conferir o registro de quem vai te atender, e a gente incentiva isso."),
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Como saber se um psicólogo é registrado?",
        resposta: "Pelo Cadastro Nacional do Conselho Federal de Psicologia, buscando pelo nome, pelo número do CRP ou pelo CPF.",
      },
      {
        pergunta: "Como consultar o CRM de um médico?",
        resposta: "Na Busca por médicos do site do Conselho Federal de Medicina, pelo nome ou pelo número do CRM.",
      },
      {
        pergunta: "O que é RQE?",
        resposta: "É o registro que mostra que o médico é especialista, como em psiquiatria.",
      },
      {
        pergunta: "Psicólogo precisa de e-Psi pra atender online?",
        resposta: "Não. Desde 2024, basta inscrição ativa no CRP.",
      },
      {
        pergunta: "Coach é psicólogo?",
        resposta: "Não. Coach não é uma profissão de saúde regulamentada.",
      },
      {
        pergunta: "Psicólogo tem CRP ou CRM?",
        resposta: "CRP, o registro no Conselho Regional de Psicologia. CRM é o registro dos médicos, como o psiquiatra.",
      },
      {
        pergunta: "Como é o número do CRP?",
        resposta:
          "Tem duas partes separadas por uma barra: o número da região do conselho, como 06 em São Paulo, e o número de inscrição do psicólogo. Por exemplo, CRP 06/12345.",
      },
      {
        pergunta: "Psicólogo precisa ter carimbo?",
        resposta:
          "Não precisa ser carimbo. Todo documento assinado por psicólogo precisa trazer o nome completo e o número do CRP, que podem vir impressos ou digitados. Em documento digital, vale a assinatura eletrônica.",
      },
      {
        pergunta: "O que fazer se o psicólogo não tem registro?",
        resposta:
          "Atender como psicólogo sem registro ativo é exercício ilegal da profissão. Dá pra denunciar ao Conselho Regional de Psicologia do estado.",
      },
    ],
    imagem: true,
    imagemAlt: "Jovem de cabelo ruivo sentada num sofá, olhando para o celular.",
    imagemCard: true,
  },
  // Textos de redução de danos e de como parar (01/11/2026). Um texto central de redução de danos, ligado
  // aos quatro por substância e de volta. Mesma exceção de copy do briefing, autorizada de novo pelo Vitor.
  // Revisado em 06/11/2026 com a pesquisa dos 10 primeiros do Google (docs/pesquisas-blog/reducao-de-danos.md).
  {
    slug: "reducao-de-danos",
    publicadoEm: "2026-11-01",
    atualizadoEm: "2026-12-22",
    title: "Redução de danos: o que é e como funciona na prática | Margem",
    descricao:
      "Redução de danos é cuidar de quem usa álcool ou outras drogas sem exigir que a pessoa pare. Entenda o que é, para quem serve e como começar.",
    h1: "O que é redução de danos e como ela funciona na prática",
    abertura:
      "Nem toda pessoa que usa álcool ou outras drogas quer ou consegue parar agora. Isso não significa que não exista nada a fazer. Redução de danos é um jeito de cuidar que parte do momento em que você está: o que dá pra mudar hoje pra que o uso traga menos risco pra sua saúde e pra sua vida. Na Margem, você encontra psicólogos e psiquiatras a valor social que conversam sobre isso sem julgamento.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    secoes: [
      {
        titulo: "O que é redução de danos?",
        blocos: [
          p("É um conjunto de práticas, serviços e políticas que buscam diminuir os problemas ligados ao uso de álcool e outras drogas, sem colocar a abstinência como condição pra cuidar de alguém. Esses problemas podem ser de saúde, mas também sociais e legais: perder o trabalho, ficar sem ter onde morar, ter medo de ir ao posto de saúde."),
          p("A lógica é parecida com a do cinto de segurança. Ele não elimina o risco de andar de carro, mas reduz o estrago se algo der errado."),
        ],
      },
      {
        titulo: "Quais são os princípios da redução de danos?",
        blocos: [
          {
            tipo: "lista",
            itens: [
              "Começar de onde a pessoa está, e não de onde alguém acha que ela deveria estar",
              "Cuidar sem julgamento e sem exigir que a pessoa pare",
              "Reconhecer que quem decide sobre o próprio uso é a pessoa",
              "Valorizar qualquer mudança que diminua riscos, mesmo pequena",
              "Lembrar que moradia, trabalho, preconceito e acesso à saúde também pesam nos danos",
              "Ouvir quem usa na hora de pensar serviços e políticas",
            ],
          },
        ],
      },
      {
        titulo: "Redução de danos incentiva o uso de drogas?",
        blocos: [
          p("Não. Ela parte de um fato: tem gente usando hoje, e essas pessoas merecem informação e cuidado hoje, não só no dia em que pararem. Reduzir risco também não quer dizer que o uso ficou seguro. Risco menor não é risco zero."),
        ],
      },
      {
        titulo: "Redução de danos é o contrário de parar?",
        blocos: [
          p("Não. Parar pode ser um dos caminhos, e a redução de danos não fecha essa porta. Tem gente que começa reduzindo riscos e depois decide diminuir ou parar. Tem gente que muda só algumas coisas e segue assim. Quem decide é você, e essa decisão pode mudar com o tempo."),
        ],
      },
      {
        titulo: "Redução de danos existe no Brasil?",
        blocos: [
          p("Existe. Uma das primeiras iniciativas foi um programa de troca de seringas em Santos, em 1989, durante a epidemia de HIV. Em 2003, a redução de danos entrou na política do Ministério da Saúde para álcool e outras drogas. Hoje ela faz parte das diretrizes dos CAPS AD, os serviços do SUS especializados em álcool e outras drogas."),
        ],
      },
      {
        titulo: "Como praticar redução de danos no dia a dia?",
        blocos: [
          p("Nem tudo cabe em toda situação. Vale olhar pra lista e pensar no que faz sentido pra você:"),
          {
            tipo: "lista",
            itens: [
              "Evitar misturar substâncias, inclusive álcool e remédios",
              "Decidir antes quanto usar, quanto gastar e a hora de parar",
              "Não dirigir depois de usar e combinar a volta antes de sair",
              "Não compartilhar canudo, cachimbo, seringa ou outro material",
              "Comer, beber água e dormir entre um uso e outro",
              "Estar com alguém de confiança que saiba o que fazer numa emergência",
              "Ter camisinha à mão, porque o uso pode mudar as decisões sobre sexo",
              "Fazer teste de HIV e de hepatites, que é gratuito no SUS, se você compartilhou material",
            ],
          },
          p("Se quiser pensar nisso de um jeito mais leve antes de sair de casa, a gente criou um jogo sobre os cuidados do rolê. [Jogar a Mochila do Rolê](/mochila)"),
        ],
      },
      {
        titulo: "Como reduzir danos com álcool, cigarro, maconha e cocaína?",
        blocos: [
          p("Cada substância pede cuidados diferentes, e cada texto abaixo traz os dois caminhos: reduzir riscos e parar."),
          p("Com álcool, ajuda comer antes, intercalar com água e não misturar com remédios. E quem bebe muito há bastante tempo precisa de um cuidado a mais antes de parar de repente. [Ler sobre redução de danos e como parar de beber](/blog/como-parar-de-beber)"),
          p("Com cigarro, não existe quantidade sem risco, mas manter a casa e o carro sem fumaça e usar o tratamento gratuito do SUS são passos concretos. [Ler sobre como parar de fumar](/blog/como-parar-de-fumar)"),
          p("Com maconha, evitar o uso diário, não prender a fumaça e não dirigir depois de usar diminuem riscos importantes. [Ler sobre redução de danos e como parar de fumar maconha](/blog/como-parar-de-fumar-maconha)"),
          p("Com cocaína, os cuidados centrais são não misturar com álcool, não compartilhar canudo e conhecer os sinais de emergência. [Ler sobre redução de danos e como parar de usar cocaína](/blog/como-parar-de-usar-cocaina)"),
        ],
      },
      {
        titulo: "Preciso de um profissional pra fazer redução de danos?",
        blocos: [
          p("Pra começar, não. Mas ter com quem conversar pode ajudar a entender o que o uso está resolvendo na sua vida e quais mudanças cabem na sua realidade. Você não precisa prometer que vai parar pra ser atendido, e o que você conta fica em sigilo. [Entender como funciona o atendimento com psicólogo e psiquiatra](/blog/psicologo-alcool-e-drogas)"),
          p("Fora da Margem, pelo SUS, o CAPS AD atende sem encaminhamento e sem custo. [Ver serviços públicos presenciais e online](/redes-de-apoio)"),
        ],
      },
      {
        titulo: "O que faz um redutor de danos?",
        blocos: [
          p("Redutores de danos são pessoas que vão até onde quem usa está: na rua, em festas, em comunidades. Muitas vezes trabalham com o CAPS AD ou com o Consultório na Rua. Elas conversam sem julgamento, levam informação e materiais como camisinha e ajudam a pessoa a chegar aos serviços de saúde quando ela quiser. Algumas têm experiência própria com o uso, o que ajuda a criar confiança."),
        ],
      },
      {
        titulo: "Quando é emergência?",
        blocos: [
          p("Se alguém está desacordado, com dificuldade pra respirar, tem uma convulsão, dor forte no peito ou fica muito confuso, ligue para o SAMU no 192 e, se puder, diga o que foi usado: isso ajuda no atendimento. Enquanto espera, não deixe a pessoa sozinha. Se ela estiver desacordada e respirando, deixar de lado ajuda a evitar que engasgue com vômito."),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188."),
          ...(PRUMO_GERAL),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "O que é redução de danos?",
        resposta:
          "É um jeito de cuidar de quem usa álcool ou outras drogas que busca diminuir os riscos e os problemas ligados ao uso, sem exigir que a pessoa pare.",
      },
      {
        pergunta: "Redução de danos incentiva o uso de drogas?",
        resposta: "Não. Ela oferece informação e cuidado pra quem já usa. Reduzir risco não quer dizer que o uso ficou seguro.",
      },
      {
        pergunta: "Preciso parar de usar pra receber cuidado?",
        resposta: "Não. Você pode buscar apoio do jeito que está, com o objetivo de parar, de usar menos ou de usar com menos risco.",
      },
      {
        pergunta: "Redução de danos é contra a abstinência?",
        resposta: "Não. Parar é um dos caminhos possíveis, e muita gente chega nele depois de começar reduzindo riscos.",
      },
      {
        pergunta: "Onde encontrar redução de danos pelo SUS?",
        resposta: "No CAPS AD, serviço do SUS especializado em álcool e outras drogas, que atende sem encaminhamento.",
      },
      {
        pergunta: "O que faz um redutor de danos?",
        resposta:
          "Vai até onde quem usa está, conversa sem julgamento, leva informação e materiais como camisinha e ajuda a pessoa a chegar aos serviços de saúde quando ela quiser.",
      },
      {
        pergunta: "Quais são os princípios da redução de danos?",
        resposta:
          "Começar de onde a pessoa está, cuidar sem julgamento e sem exigir que ela pare, respeitar a decisão de quem usa e valorizar qualquer mudança que diminua riscos.",
      },
    ],
    imagem: true,
    imagemAlt: "Homem tatuado, de óculos escuros, bebendo água num copo, sentado ao balcão de um bar.",
    imagemCard: true,
  },
  // Revisado em 06/11/2026 com a pesquisa dos 10 primeiros do Google (docs/pesquisas-blog/como-parar-de-beber.md).
  // Títulos em pergunta.
  {
    slug: "como-parar-de-beber",
    publicadoEm: "2026-11-01",
    atualizadoEm: "2026-12-22",
    title: "Como parar de beber: sinais, riscos e onde buscar apoio | Margem",
    descricao:
      "Quer parar ou diminuir a bebida? Veja quando parar de uma vez pode ser perigoso, o que acontece no corpo e onde encontrar apoio sem julgamento.",
    h1: "Como parar de beber com mais segurança",
    abertura:
      "Se você chegou até aqui, talvez a bebida esteja ocupando mais espaço do que você gostaria. Pode ser o corpo reclamando, a conta, uma briga em casa ou só uma sensação difícil de explicar. Isso não é uma questão de força de vontade, e não existe um único jeito de mudar. Pra algumas pessoas o caminho é parar, pra outras é diminuir. Este texto fala dos dois, e de um cuidado importante antes de começar.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    secoes: [
      {
        titulo: "É perigoso parar de beber de uma vez?",
        blocos: [
          p("Pode ser, principalmente pra quem bebe muito há bastante tempo, todos os dias ou quase todos. Quando o corpo está acostumado com o álcool, parar de uma hora pra outra pode provocar abstinência, e em alguns casos ela é grave."),
          p("Se você costuma sentir tremor, suor, enjoo ou ansiedade quando fica sem beber, vale falar com um médico antes de parar. Com acompanhamento, isso fica mais seguro. Pode ser um psiquiatra, a Unidade Básica de Saúde ou o CAPS AD. [Ver como funciona a consulta com psiquiatra a valor social](/blog/psiquiatra-barato)"),
        ],
      },
      {
        titulo: "Quais são os sintomas de abstinência de álcool?",
        blocos: [
          p("Costumam começar de 6 a 12 horas depois da última dose, ficam mais fortes entre o primeiro e o terceiro dia e, na maioria das vezes, duram de 3 a 7 dias. Alguns podem levar mais tempo pra passar. Os mais comuns são:"),
          {
            tipo: "lista",
            itens: [
              "Tremor, principalmente nas mãos",
              "Suor, enjoo e vômito",
              "Ansiedade e irritação",
              "Dificuldade pra dormir",
              "Coração acelerado",
            ],
          },
          p("Convulsão, confusão, ver ou ouvir coisas que não estão ali, febre e agitação intensa são sinais de emergência. Nesses casos, ligue para o SAMU no 192 ou procure uma UPA ou um pronto-socorro."),
        ],
      },
      {
        titulo: "Como saber se o meu jeito de beber virou um problema?",
        blocos: [
          p("Alcoolismo é como muita gente chama o que os profissionais de saúde chamam de transtorno por uso de álcool. Mais útil do que procurar um rótulo é olhar pra alguns sinais:"),
          {
            tipo: "lista",
            itens: [
              "Você bebe mais ou por mais tempo do que tinha planejado",
              "Já tentou diminuir e não conseguiu",
              "Precisa beber mais pra sentir o mesmo efeito",
              "Sente mal-estar quando fica sem beber",
              "A bebida atrapalha o sono, o trabalho ou as suas relações",
              "Continua bebendo mesmo com esses prejuízos",
            ],
          },
          p("Nada disso define quem você é. Mas, se você se reconheceu em algum ponto, pode valer conversar com um profissional."),
        ],
      },
      {
        titulo: "Dá pra diminuir a bebida em vez de parar?",
        blocos: [
          p("Pra muita gente, dá. Dependendo da sua saúde e de como foram as tentativas anteriores, um profissional pode sugerir parar em vez de diminuir. E, se você tem sintomas de abstinência, mesmo uma redução grande e repentina pede orientação médica."),
          p("A Organização Mundial da Saúde considera que não existe quantidade de álcool sem risco. Isso não quer dizer que só parar vale a pena: cada dose a menos já diminui o risco."),
        ],
      },
      {
        titulo: "O que ajuda a beber menos ou parar?",
        blocos: [
          {
            tipo: "lista",
            itens: [
              "Anotar por alguns dias quanto você bebe, no caderno ou no celular",
              "Decidir antes em que dias vai beber e quanto",
              "Intercalar com água ou refrigerante, ou escolher bebidas com menos álcool",
              "Contar pra alguém de confiança o que você está tentando fazer",
              "Evitar, por um tempo, lugares e horários em que a vontade costuma aparecer",
              "Tirar a bebida de casa, ou deixar só o que você decidiu beber",
              "Ter à mão uma bebida sem álcool de que você goste. Pra algumas pessoas a cerveja sem álcool ajuda, pra outras lembra demais a bebida: vale reparar como é com você",
              "Colocar outra coisa na hora que era da bebida",
            ],
          },
          p("A vontade costuma vir em ondas. Pode ajudar esperar um pouco, sair de onde você está e reparar no que veio antes: fome, cansaço, uma briga, um dia ruim. Se uma tentativa não der certo, isso não diz nada sobre você. Também é informação sobre o que precisa de mais apoio."),
        ],
      },
      {
        titulo: "Dá pra parar de beber sozinho?",
        blocos: [
          p("Muita gente consegue diminuir ou parar sem tratamento. Mas sozinho não precisa querer dizer sem ninguém: contar pra uma pessoa de confiança, ir a um grupo ou conversar com um profissional costuma deixar o caminho mais leve."),
          p("Tem uma exceção importante: se você sente tremor, suor, enjoo ou ansiedade quando fica sem beber, parar sem acompanhamento pode ser perigoso. Nesse caso, fale com um médico antes."),
        ],
      },
      {
        titulo: "O que acontece quando eu paro de beber?",
        blocos: [
          p("Nos primeiros dias, quem bebia com frequência pode ter os sintomas de abstinência descritos acima. O sono costuma ficar bagunçado no começo e melhorar depois de algumas semanas. A ansiedade e o humor também podem oscilar nesse período."),
          p("Com algumas semanas sem beber, muita gente nota mais disposição, sono melhor e mais dinheiro sobrando no fim do mês. O fígado começa a se recuperar, principalmente se ainda não tem uma lesão avançada, e a pressão pode baixar. Cada corpo tem o seu tempo, e um mês sem beber já pode mostrar bastante coisa sobre a sua relação com a bebida."),
        ],
      },
      {
        titulo: "Existe remédio pra parar de beber?",
        blocos: [
          p("Existe. Naltrexona, acamprosato e dissulfiram são alguns dos remédios usados pra reduzir a vontade de beber ou ajudar a evitar uma recaída. Todos pedem receita, e o médico avalia se algum faz sentido no seu caso. Tomar por conta própria pode ser perigoso: o dissulfiram, por exemplo, provoca uma reação forte se a pessoa beber."),
          p("Remédio caseiro, bicarbonato e chás não têm evidência de que ajudem a parar de beber. Desconfie de produto que promete resultado em poucos dias."),
        ],
      },
      {
        titulo: "Existe pó pra parar de beber? Dá pra dar escondido?",
        blocos: [
          p("O pó que muita gente procura costuma ser o dissulfiram. Ele não tira a vontade de beber: faz a pessoa passar muito mal se beber depois de tomar. Os sintomas incluem vermelhidão no rosto, enjoo, vômito, coração acelerado, queda de pressão e falta de ar, e a reação pode ser grave."),
          p("Por isso ele só pode ser usado com a pessoa sabendo e com acompanhamento médico. Dar escondido, na comida ou na bebida, coloca a vida dela em risco. Produtos vendidos sem receita que prometem tirar a vontade de beber também não têm evidência."),
        ],
      },
      {
        titulo: "E se eu não quero parar de beber agora?",
        blocos: [
          p("Você ainda pode diminuir riscos. É o que se chama de [redução de danos](/blog/reducao-de-danos). Alguns cuidados:"),
          {
            tipo: "lista",
            itens: [
              "Comer antes e enquanto bebe",
              "Intercalar com água",
              "Não misturar com remédios, principalmente calmantes e remédios pra dormir",
              "Não dirigir e combinar a volta antes de sair",
              "Definir antes um limite de doses e de dinheiro",
              "Ficar perto de gente de confiança",
            ],
          },
          p("Beber junto com outras drogas aumenta os riscos. [Ler sobre os riscos de misturar álcool e cocaína](/blog/como-parar-de-usar-cocaina)"),
          p("Se alguém bebeu muito e não acorda, vomita sem parar ou respira devagar, ligue para o SAMU no 192. Enquanto espera, não deixe a pessoa sozinha e, se ela estiver desacordada e respirando, deixe de lado pra evitar que engasgue com vômito."),
        ],
      },
      {
        titulo: "E se quem bebe é alguém que eu amo?",
        blocos: [
          p("Você não controla a decisão da outra pessoa, mas pode dizer o que está vendo, sem acusação, e mostrar os caminhos de apoio. O Al-Anon reúne familiares e amigos de pessoas que bebem, sem custo. E uma terapia pra você também é cuidado, mesmo que a outra pessoa não queira buscar ajuda agora."),
          p("Nunca coloque remédio escondido na comida ou na bebida de alguém. Além de desrespeitar a pessoa, pode ser perigoso."),
        ],
      },
      {
        titulo: "Onde encontrar apoio pra parar de beber?",
        blocos: [
          p("Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Procurar esse cuidado não leva a internação, e o que você conta fica em sigilo. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
          p("Fora da Margem, o CAPS AD atende pelo SUS sem encaminhamento, e os Alcoólicos Anônimos têm reuniões presenciais e online, sem custo. Muita gente combina mais de um desses caminhos. [Ver serviços públicos presenciais e online](/redes-de-apoio) [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188."),
          ...(PRUMO_ALCOOL),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "É perigoso parar de beber de uma vez?",
        resposta:
          "Pode ser, principalmente pra quem bebe muito há bastante tempo. Se você sente tremor, suor, enjoo ou ansiedade quando fica sem beber, vale falar com um médico antes de parar.",
      },
      {
        pergunta: "Quanto tempo dura a abstinência de álcool?",
        resposta:
          "Os sintomas costumam começar de 6 a 12 horas depois da última dose e, na maioria das vezes, duram de 3 a 7 dias. Alguns podem levar mais tempo pra passar.",
      },
      {
        pergunta: "Quais sintomas de abstinência de álcool são emergência?",
        resposta:
          "Convulsão, confusão, ver ou ouvir coisas que não estão ali, febre e agitação intensa. Nesses casos, ligue para o SAMU no 192 ou procure uma UPA ou um pronto-socorro.",
      },
      {
        pergunta: "Existe remédio pra parar de beber?",
        resposta: "Existe. Alguns ajudam a reduzir a vontade de beber ou a evitar uma recaída, e quem avalia é o médico.",
      },
      {
        pergunta: "Existe pó pra parar de beber?",
        resposta:
          "O pó que muita gente procura costuma ser o dissulfiram, que faz a pessoa passar muito mal se beber. Ele só pode ser usado com a pessoa sabendo e com acompanhamento médico. Dar escondido coloca a vida dela em risco.",
      },
      {
        pergunta: "Qual o pior dia da abstinência de álcool?",
        resposta:
          "Os sintomas costumam ficar mais fortes entre o primeiro e o terceiro dia depois da última dose. Convulsão, confusão e ver coisas que não estão ali são sinais de emergência: ligue para o SAMU no 192.",
      },
      {
        pergunta: "Remédio caseiro ajuda a parar de beber?",
        resposta: "Não há evidência de que remédio caseiro, bicarbonato ou chá ajudem a parar de beber. Os remédios que ajudam pedem receita e acompanhamento médico.",
      },
      {
        pergunta: "Dá pra parar de beber sozinho?",
        resposta:
          "Muita gente consegue, e ter apoio costuma deixar o caminho mais leve. Se você sente tremor, suor, enjoo ou ansiedade quando fica sem beber, fale com um médico antes de parar.",
      },
      {
        pergunta: "O que acontece depois de 30 dias sem beber?",
        resposta:
          "Muita gente nota sono melhor, mais disposição e o humor mais estável. O fígado começa a se recuperar, principalmente se ainda não tem uma lesão avançada. Cada corpo tem o seu tempo.",
      },
      {
        pergunta: "Onde conseguir ajuda pra parar de beber sem pagar?",
        resposta: "No CAPS AD, que atende pelo SUS sem encaminhamento, e nos Alcoólicos Anônimos, que têm reuniões presenciais e online.",
      },
    ],
    imagem: true,
    imagemAlt: "Garrafa de cerveja vazia sendo solta por uma mão sobre uma lixeira.",
    imagemCard: true,
  },
  // Revisado em 06/11/2026 com a pesquisa dos 10 primeiros do Google (docs/pesquisas-blog/como-parar-de-fumar.md).
  // Títulos em pergunta.
  {
    slug: "como-parar-de-fumar",
    publicadoEm: "2026-11-01",
    atualizadoEm: "2026-11-06",
    title: "Como parar de fumar: abstinência, SUS e apoio | Margem",
    descricao:
      "Parar de fumar pode levar mais de uma tentativa. Veja o que sentir nos primeiros dias, como lidar com a vontade e como buscar tratamento gratuito.",
    h1: "Como parar de fumar: o que esperar e onde buscar apoio",
    abertura:
      "Cigarro raramente é só cigarro. Ele está na pausa do trabalho, no café, depois da comida, na hora do nervoso. Por isso parar costuma ser difícil, e muita gente precisa de mais de uma tentativa. Isso não é falta de força de vontade: a nicotina causa dependência, e o hábito está amarrado à sua rotina. Existe tratamento gratuito no SUS e profissionais que podem ajudar, então você não precisa passar por isso sem apoio.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    secoes: [
      {
        titulo: "Qual é a melhor forma de parar de fumar?",
        blocos: [
          p("O Instituto Nacional de Câncer (INCA) apresenta dois caminhos. O primeiro, e mais recomendado, é a parada imediata: você escolhe uma data e, a partir dela, deixa de fumar. Vale afastar os cigarros e planejar algo pra se distrair nesse dia."),
          p("O segundo é a parada gradual: ir reduzindo a quantidade de cigarros por dia ou atrasando o horário do primeiro. Nesse caso, a orientação é não levar mais de duas semanas no processo."),
          p("Uma revisão de dezenas de estudos encontrou resultados parecidos entre quem parou de uma vez e quem reduziu antes de parar. Então vale escolher o caminho que parece mais possível pra você agora."),
        ],
      },
      {
        titulo: "O que acontece quando eu paro de fumar?",
        blocos: [
          p("Os sintomas de abstinência de nicotina costumam começar nas primeiras horas, ficam mais fortes nos primeiros dias e tendem a melhorar em algumas semanas. A intensidade varia de pessoa pra pessoa. A vontade de fumar pode voltar mesmo depois disso. Os sintomas mais comuns são:"),
          {
            tipo: "lista",
            itens: [
              "Vontade forte de fumar",
              "Irritação e ansiedade",
              "Dificuldade de concentração",
              "Mudanças no sono",
              "Dor de cabeça, tontura e tosse",
            ],
          },
          p("Se vier uma tristeza que não passa ou se você já trata depressão ou ansiedade, vale avisar o profissional que acompanha você."),
        ],
      },
      {
        titulo: "Quais são os benefícios de parar de fumar?",
        blocos: [
          p("O corpo começa a responder rápido, mesmo enquanto a vontade ainda incomoda:"),
          {
            tipo: "lista",
            itens: [
              "Em 20 minutos, a pressão e os batimentos começam a voltar ao normal",
              "Em cerca de 12 horas, o monóxido de carbono no sangue volta ao nível normal",
              "Em 2 ou 3 dias, o olfato e o paladar começam a melhorar",
              "Em algumas semanas, a respiração fica mais fácil e a circulação melhora",
              "Em 1 ano, o risco de infarto cai pela metade",
            ],
          },
          p("Os primeiros três dias costumam ser os mais difíceis pra vontade, justamente quando o corpo já está melhorando. Também sobra dinheiro: vale fazer a conta do que ia pro cigarro."),
        ],
      },
      {
        titulo: "Como lidar com a vontade de fumar?",
        blocos: [
          p("A vontade forte costuma durar poucos minutos. Com algumas semanas sem fumar, ela aparece cada vez menos, mas pode voltar por meses em situações ligadas ao cigarro, como uma festa ou um dia de nervoso. Nem sempre é fácil atravessar esses minutos, e pode ajudar ter um plano:"),
          {
            tipo: "lista",
            itens: [
              "Esperar alguns minutos antes de decidir",
              "Beber água e respirar fundo",
              "Sair do lugar em que você costuma fumar",
              "Deixar as mãos e a boca ocupadas, com um chiclete sem açúcar, por exemplo",
              "Mudar por um tempo os rituais do cigarro, como o café ou a pausa",
              "Chamar alguém pra conversar",
            ],
          },
          p("Se o cigarro costuma vir junto com a bebida, cuidar das duas coisas ao mesmo tempo pode ajudar. [Ler sobre como parar de beber](/blog/como-parar-de-beber)"),
        ],
      },
      {
        titulo: "O SUS tem tratamento pra parar de fumar?",
        blocos: [
          p("Tem, e é gratuito. O programa é coordenado pelo INCA e inclui consultas, grupos de apoio e acompanhamento. Quando a equipe indica, também oferece adesivo, goma e pastilha de nicotina e bupropiona, um remédio que ajuda a reduzir os sintomas."),
          p("A porta de entrada é a Unidade Básica de Saúde. O Disque Saúde, no 136, pode ajudar a descobrir onde o tratamento é oferecido na sua cidade. [Ver serviços públicos presenciais e online](/redes-de-apoio)"),
        ],
      },
      {
        titulo: "Existe remédio pra parar de fumar?",
        blocos: [
          p("Existe. Os mais usados são:"),
          {
            tipo: "lista",
            itens: [
              "Reposição de nicotina, em adesivo, goma ou pastilha, que diminui os sintomas da falta do cigarro",
              "Bupropiona, que ajuda na vontade de fumar e no humor",
              "Vareniclina, que diminui a vontade e o prazer de fumar",
            ],
          },
          p("Bupropiona e vareniclina precisam de receita. A reposição de nicotina é vendida em farmácia, mas com orientação de um profissional fica mais fácil acertar a dose e o tempo de uso. Remédio caseiro não tem evidência de que ajude a parar de fumar."),
        ],
      },
      {
        titulo: "Cigarro eletrônico ajuda a parar de fumar?",
        blocos: [
          p("O cigarro eletrônico não faz parte do tratamento oferecido pelo SUS, e a venda é proibida no Brasil pela Anvisa. Muitos têm nicotina, então a dependência pode continuar. Se você usa vape ou quer parar com ele, pode falar disso na consulta do mesmo jeito."),
          p("Pra parar com o pod valem os mesmos passos do cigarro: escolher uma data, não deixar o aparelho e o refil à mão e ter um plano pra vontade. Muitos pods têm bastante nicotina, então a abstinência pode ser forte nos primeiros dias, e o tratamento do SUS também serve pra quem usa vape."),
        ],
      },
      {
        titulo: "Terapia ajuda a parar de fumar?",
        blocos: [
          p("Pode ajudar, principalmente quando o cigarro é o jeito de lidar com ansiedade, cansaço ou tristeza. A terapia ajuda a entender o que o cigarro resolve na sua vida e a encontrar outras formas de lidar com isso. [Ver como funciona a terapia a valor social](/blog/terapia-barata)"),
          p("Um psiquiatra também pode avaliar se um remédio faz sentido no seu caso. [Ver como funciona a consulta com psiquiatra a valor social](/blog/psiquiatra-barato)"),
        ],
      },
      {
        titulo: "E se eu não quero parar de fumar agora?",
        blocos: [
          p("Não existe quantidade de cigarro sem risco, mas ainda dá pra cuidar de você e de quem está por perto. É o que se chama de [redução de danos](/blog/reducao-de-danos):"),
          {
            tipo: "lista",
            itens: [
              "Manter a casa e o carro sem fumaça",
              "Fumar menos pode ser um passo, mesmo sem ser o último",
              "Não trocar por cigarro de palha ou narguilé achando que é mais seguro",
              "Fazer os exames de rotina e contar pro médico que você fuma",
              "Conversar com um profissional sobre adesivo ou goma de nicotina",
            ],
          },
          p("Se você também fuma maconha com tabaco, a nicotina entra nessa conta. [Ler sobre como parar de fumar maconha](/blog/como-parar-de-fumar-maconha)"),
        ],
      },
      {
        titulo: "Como ajudar alguém a parar de fumar?",
        blocos: [
          p("A decisão é da outra pessoa, mas apoio faz diferença. Pergunte como você pode ajudar, não fume perto dela, tenha paciência com a irritação dos primeiros dias e não trate uma recaída como fracasso. Contar onde tem tratamento gratuito também ajuda."),
        ],
      },
      {
        titulo: "Voltei a fumar. Perdi tudo?",
        blocos: [
          p("Não. Muita gente tenta mais de uma vez. Voltar a fumar não apaga o que você aprendeu na tentativa anterior. Reparar no que veio antes da recaída pode mostrar onde você vai precisar de mais apoio da próxima vez, se você decidir tentar de novo."),
          p("Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Se precisa conversar agora, o CVV atende 24 horas pelo 188."),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Qual é a melhor forma de parar de fumar?",
        resposta:
          "O INCA apresenta como primeira opção a parada imediata, com uma data escolhida. A parada gradual também é um caminho, sem levar mais de duas semanas no processo.",
      },
      {
        pergunta: "Quanto tempo dura a abstinência de cigarro?",
        resposta:
          "Os sintomas costumam ser mais fortes nos primeiros dias e tendem a melhorar em algumas semanas. A intensidade varia de pessoa pra pessoa, e a vontade de fumar pode voltar depois disso.",
      },
      {
        pergunta: "Dá pra parar de fumar pelo SUS?",
        resposta:
          "Dá, de graça. A porta de entrada é a Unidade Básica de Saúde, e o tratamento pode incluir grupos, consultas, adesivo, goma e pastilha de nicotina e bupropiona.",
      },
      {
        pergunta: "Cigarro eletrônico ajuda a parar de fumar?",
        resposta: "Ele não faz parte do tratamento oferecido pelo SUS, e a venda é proibida no Brasil pela Anvisa. Muitos têm nicotina, então a dependência pode continuar.",
      },
      {
        pergunta: "Existe remédio pra parar de fumar?",
        resposta:
          "Existe. Os mais usados são a reposição de nicotina, em adesivo, goma ou pastilha, a bupropiona e a vareniclina. Bupropiona e vareniclina precisam de receita, e o SUS oferece reposição de nicotina e bupropiona de graça.",
      },
      {
        pergunta: "O que acontece em 3 dias sem fumar?",
        resposta:
          "O olfato e o paladar começam a melhorar, e o monóxido de carbono no sangue já voltou ao nível normal. Também costumam ser os dias em que a vontade de fumar está mais forte.",
      },
      {
        pergunta: "Quanto tempo leva pra passar a vontade de fumar?",
        resposta:
          "Cada vontade forte costuma durar poucos minutos. Com algumas semanas sem fumar, ela aparece cada vez menos, mas pode voltar por meses em situações ligadas ao cigarro.",
      },
      {
        pergunta: "Como parar de usar pod?",
        resposta:
          "Com os mesmos passos do cigarro: escolher uma data, não deixar o aparelho à mão e ter um plano pra vontade. O tratamento gratuito do SUS também serve pra quem usa vape.",
      },
    ],
    imagem: true,
    imagemAlt: "Mão soltando uma bituca de cigarro sobre uma lixeira.",
    imagemCard: true,
  },
  // Revisado em 06/11/2026 com a pesquisa dos 10 primeiros do Google (docs/pesquisas-blog/como-parar-de-fumar-maconha.md).
  // Títulos em pergunta.
  {
    slug: "como-parar-de-fumar-maconha",
    publicadoEm: "2026-11-01",
    atualizadoEm: "2026-12-22",
    title: "Como parar de fumar maconha ou diminuir o uso | Margem",
    descricao:
      "Como parar de fumar maconha, no seu ritmo: passo a passo, o que esperar da abstinência, como diminuir riscos e onde buscar apoio sem julgamento.",
    h1: "Como parar de fumar maconha: passo a passo, abstinência e apoio",
    abertura:
      "Pra parar de fumar maconha, você pode escolher entre parar de vez ou diminuir aos poucos, e o que costuma ajudar é ter um plano simples, saber o que esperar da abstinência e contar com apoio.\n\nTem gente que usa maconha sem grande problema, e tem gente que percebe que ela começou a ocupar lugar demais: o dia só engrena depois de fumar, o sono depende dela, ou o que era escolha virou automático. Perceber isso não precisa vir com culpa.\n\nAqui a gente mostra como parar com a maconha ou diminuir o uso, passo a passo, o que costuma acontecer nos primeiros dias e o que ajuda nesse período. Se você não quer parar agora, também tem uma seção sobre como diminuir riscos, que é um caminho válido.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    carrosselAposSecoes: 1,
    secoes: [
      {
        titulo: "Como parar de fumar maconha: passo a passo",
        blocos: [
          p("Não existe um jeito único e certo de parar. Este passo a passo é um ponto de partida, e você pode adaptar cada etapa ao seu ritmo."),
          {
            tipo: "lista-numerada",
            itens: [
              "Observe o seu uso por uma semana. Anote, no caderno ou no celular, quando você fuma, onde, com quem, quanto e como se sentia antes e depois. Isso mostra em quais momentos o uso acontece no automático e onde vai ser mais difícil mudar.",
              "Escreva por que você quer mudar. Pode ser o sono, o dinheiro, uma relação, o trabalho, os estudos ou só a vontade de ter mais controle. Guarde essa lista no celular pra reler nos dias em que a vontade apertar.",
              "Escolha como começar. Você pode marcar uma data e parar de vez, ou diminuir aos poucos, por exemplo deixando de fumar de manhã. Em qualquer caso, uma meta pequena e possível, como \"esta semana, nada antes das 18h\", é mais fácil de cumprir do que uma meta grande. Veja mais em [É melhor parar de vez ou diminuir aos poucos?](#e-melhor-parar-de-vez-ou-diminuir-aos-poucos).",
              "Arrume o ambiente e a rotina. Guarde longe ou se desfaça do que você usa pra fumar, mantenha um horário regular pra dormir e planeje o que vai fazer nos horários em que costumava usar, como caminhar, tomar banho ou ligar pra alguém.",
              "Tenha um plano pra quando a vontade aparecer. A vontade costuma vir em onda e passar. Tente adiar o uso por cinco minutos e fazer outra coisa nesse tempo, como assistir a um vídeo ou arrumar a casa. Nas próximas vezes, aumente esse tempo aos poucos.",
              "Conte com alguém. Avise uma pessoa de confiança do que você está tentando fazer. Se fazer sozinho estiver difícil, ou se a abstinência pesar, um psicólogo, um psiquiatra ou o CAPS AD podem montar um plano com você. Pedir apoio faz parte do processo, não é sinal de fracasso.",
            ],
          },
          p("Se você voltar a usar no meio do caminho, isso acontece com muita gente e não apaga o que você já mudou. Veja [E se eu voltar a fumar maconha?](#e-se-eu-voltar-a-fumar-maconha). Se parar não é o que você quer agora, vá pra [E se eu não quero parar de fumar maconha agora?](#e-se-eu-nao-quero-parar-de-fumar-maconha-agora)."),
        ],
      },
      {
        titulo: "Maconha causa dependência?",
        blocos: [
          p("Pode causar, mas nem toda pessoa que usa vai ter esse problema. Alguns sinais de que vale prestar atenção:"),
          {
            tipo: "lista",
            itens: [
              "Você usa mais do que tinha planejado",
              "Já tentou diminuir e não conseguiu",
              "Precisa de mais pra sentir o mesmo efeito",
              "Fica mal quando não usa",
              "O uso atrapalha o trabalho, os estudos ou as suas relações",
            ],
          },
        ],
      },
      {
        titulo: "Existe abstinência de maconha? Quanto tempo dura?",
        blocos: [
          p("Existe. Em estudos com pessoas que usam com regularidade ou de forma problemática, quase metade relatou sintomas ao parar ou diminuir muito. Eles costumam começar de 24 a 48 horas depois do último uso e ficam mais fortes entre o segundo e o sexto dia. Em geral, a maior parte dos sintomas dura de quatro dias a duas semanas. Em quem usava muito e com frequência, alguns podem durar três semanas ou mais. Os mais comuns são:"),
          {
            tipo: "lista",
            itens: [
              "Irritação e raiva",
              "Ansiedade",
              "Insônia e sonhos intensos",
              "Tristeza",
              "Falta de apetite",
            ],
          },
          p("Em menos casos, também aparecem dor de cabeça, suor, calafrio e dor de barriga. Se a tristeza pesar muito, ou se você tem outro problema de saúde mental ou usa outras substâncias, vale buscar acompanhamento."),
          p("A abstinência de maconha costuma ser desconfortável, mas em geral não é perigosa pra vida. Mesmo assim, procure ajuda se você sentir que não está conseguindo se manter seguro, ou se aparecerem pensamentos de se machucar. Em uma emergência, ligue pro SAMU no 192. Pra conversar agora, o CVV atende 24 horas pelo 188."),
        ],
      },
      {
        titulo: "É melhor parar de vez ou diminuir aos poucos?",
        blocos: [
          p("Depende de quanto você usa, do que quer mudar e de como foram as vezes em que você já tentou. Nenhum dos dois jeitos é o certo pra todo mundo."),
          {
            tipo: "lista",
            itens: [
              "Parar de vez: você escolhe uma data e para. É mais direto, e os sintomas de abstinência, se vierem, aparecem nos primeiros dias.",
              "Diminuir aos poucos: você reduz os dias ou a quantidade, por exemplo deixando de fumar de manhã ou empurrando o primeiro uso pra mais tarde. Ajuda anotar uma meta simples, como \"nesta semana, nada de fumar antes das 18h\".",
            ],
          },
          p("A intensidade e a duração da abstinência costumam acompanhar o quanto a pessoa usava antes. Por isso, se você usa muito e com frequência, vale planejar com a ajuda de um profissional."),
          p("Se você fuma maconha com tabaco, os sintomas da falta de nicotina podem aparecer junto. [Ler sobre como parar de fumar](/blog/como-parar-de-fumar)"),
          p("Se você usa cannabis com prescrição, vale conversar com quem prescreveu antes de mudar o tratamento."),
        ],
      },
      {
        titulo: "O que ajuda quando a vontade aparece?",
        blocos: [
          {
            tipo: "lista",
            itens: [
              "Guardar longe ou se desfazer do que você usa pra fumar",
              "Manter um horário regular pra dormir e diminuir o café no fim do dia",
              "Se mexer: caminhar também ajuda a passar a irritação",
              "Fazer refeições menores, se a fome estiver baixa",
              "Evitar, por um tempo, os momentos e as companhias ligados ao uso",
              "Contar pra alguém de confiança o que você está tentando fazer",
            ],
          },
          p("Trocar a maconha por bebida ou por remédio pra dormir sem orientação pode criar outro problema. [Ler sobre como parar de beber](/blog/como-parar-de-beber)"),
        ],
      },
      {
        titulo: "O que melhora quando eu paro de fumar maconha?",
        blocos: [
          p("Depois das primeiras semanas, muita gente percebe o sono mais regular, a memória e a concentração melhores e mais disposição de manhã. Os sonhos podem ficar intensos no começo, e isso tende a passar."),
          p("A fumaça da maconha irrita os pulmões e pode causar tosse e catarro. Parar de fumar costuma melhorar esses sintomas, ainda mais se você misturava com tabaco."),
        ],
      },
      {
        titulo: "Terapia ajuda a parar de fumar maconha? Existe remédio?",
        blocos: [
          p("A terapia e o acompanhamento psicossocial são o primeiro caminho recomendado. Uma revisão da Cochrane de 2025 concluiu que, hoje, os tratamentos psicológicos são os únicos recomendados pra quem tem dificuldade de parar de usar cannabis, e que não existe um remédio específico pra isso. Um psiquiatra pode avaliar sintomas como ansiedade e insônia durante a abstinência. [Ver como funciona a consulta com psiquiatra a valor social](/blog/psiquiatra-barato)"),
          p("O canabidiol (CBD) já foi testado em estudos pra ajudar quem quer parar, e a revisão da Cochrane concluiu que ele provavelmente não ajuda a interromper o uso, embora ainda existam poucos estudos. Se você pensa em usar CBD por esse motivo, converse antes com um médico."),
          p("A terapia ajuda a entender o que a maconha resolve na sua vida e a encontrar outras formas de lidar com isso. [Ver como funciona a terapia a valor social](/blog/terapia-barata)"),
        ],
      },
      {
        titulo: "E se eu não quero parar de fumar maconha agora?",
        blocos: [
          p("Tudo bem: parar não é a única escolha. Você pode diminuir riscos sem parar, e isso se chama [redução de danos](/blog/reducao-de-danos). Alguns cuidados:"),
          {
            tipo: "lista",
            itens: [
              "Evitar o uso diário ou quase diário",
              "Não prender a fumaça nem tragar fundo",
              "Não dirigir depois de usar, e esperar pelo menos seis horas",
              "Evitar misturar com álcool ou tabaco",
              "Não usar maconha sintética, que pode ser muito mais perigosa",
              "Adiar o uso o máximo possível na adolescência, quando os riscos são maiores",
              "Evitar o uso na gravidez ou se você ou sua família têm histórico de psicose",
            ],
          },
          p("Maconha também pode provocar pânico ou paranoia. Costuma ajudar ir pra um lugar calmo com alguém de confiança. Se vier confusão intensa, dor no peito ou se os sintomas não passarem, ligue para o SAMU no 192."),
        ],
      },
      {
        titulo: "Como ajudar um filho ou alguém próximo a parar de fumar maconha?",
        blocos: [
          p("Ameaça e briga costumam afastar. Ajuda mais escolher um momento calmo, dizer o que você está vendo sem acusar e perguntar o que a maconha está resolvendo pra pessoa. Se for um adolescente, os riscos são maiores e vale buscar orientação: o CAPS AD e o CAPS infantojuvenil atendem pelo SUS, e uma terapia pra você ajuda a atravessar esse momento. Pra familiares, existe também o Nar-Anon."),
        ],
      },
      {
        titulo: "E se eu voltar a fumar maconha?",
        blocos: [
          p("Acontece com muita gente e não apaga o que você já mudou. Vale reparar no que veio antes: um dia ruim, uma companhia, uma noite sem sono. Isso mostra onde você vai precisar de mais apoio se decidir tentar de novo."),
        ],
      },
      {
        titulo: "Onde encontrar apoio pra parar de fumar maconha?",
        blocos: [
          p("Na Margem, o valor da sessão com psicólogo vai de R$ 75 a R$ 250, e o da consulta com psiquiatra, de R$ 130 a R$ 320. Procurar esse cuidado não leva a internação, e o que você conta fica em sigilo. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
          p("Fora da Margem, o CAPS AD atende pelo SUS sem encaminhamento, e os Narcóticos Anônimos têm reuniões presenciais e online, sem custo. Pra familiares, existe o Nar-Anon. [Ver serviços públicos presenciais e online](/redes-de-apoio) [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188."),
          ...(PRUMO_GERAL),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Quanto tempo dura a abstinência de maconha?",
        resposta:
          "Os sintomas costumam começar de 24 a 48 horas depois do último uso e ficam mais fortes entre o segundo e o sexto dia. Em geral, a maior parte dura de quatro dias a duas semanas. Com uso intenso, alguns podem durar três semanas ou mais.",
      },
      {
        pergunta: "Quais são os sintomas de abstinência de maconha?",
        resposta: "Os mais comuns são irritação, ansiedade, insônia, sonhos intensos, tristeza e falta de apetite.",
      },
      {
        pergunta: "Existe remédio pra parar de fumar maconha?",
        resposta:
          "Hoje não existe um remédio específico pra ajudar a parar de usar cannabis. Os tratamentos recomendados são os psicológicos, e um psiquiatra pode avaliar sintomas como ansiedade e insônia durante a abstinência.",
      },
      {
        pergunta: "Canabidiol ajuda a parar de fumar maconha?",
        resposta:
          "Uma revisão da Cochrane de 2025 concluiu que o CBD provavelmente não ajuda a interromper o uso de cannabis, embora ainda existam poucos estudos. Se você pensa em usar CBD por esse motivo, converse antes com um médico.",
      },
      {
        pergunta: "Parar de fumar maconha melhora o pulmão?",
        resposta:
          "A fumaça da maconha irrita os pulmões e pode causar tosse e catarro. Parar costuma melhorar esses sintomas, ainda mais se você misturava com tabaco.",
      },
      {
        pergunta: "Dá pra usar maconha com menos risco?",
        resposta:
          "Dá pra diminuir alguns riscos: evitar o uso diário, não prender a fumaça, não misturar com álcool ou tabaco e não dirigir depois de usar. Risco menor não é risco zero.",
      },
      {
        pergunta: "O que fazer quando bate a vontade de fumar maconha?",
        resposta:
          "A vontade costuma vir em onda e passar. Tente adiar o uso por cinco minutos e fazer outra coisa nesse tempo: caminhar, tomar banho, falar com alguém ou mudar de ambiente. Se der certo, aumente o tempo na próxima vez. Evite trocar a maconha por bebida alcoólica ou por remédio pra dormir sem orientação, porque isso pode criar outro problema.",
      },
      {
        pergunta: "Como parar de fumar haxixe?",
        resposta:
          "O passo a passo é o mesmo. O haxixe é feito com a resina da planta de cannabis, a mesma da maconha, então a abstinência e os cuidados também são parecidos. Quanto mais frequente e intenso era o uso, maior a chance de sintomas mais fortes ao parar. Siga os passos acima e busque apoio se ficar difícil.",
      },
      {
        pergunta: "Dá pra parar de fumar maconha sozinho?",
        resposta:
          "Você pode começar por conta própria, e tudo bem. Se você já tentou e não conseguiu, se a abstinência está pesando ou se o uso está atrapalhando o trabalho, os estudos ou as relações, vale conversar com um psicólogo, um psiquiatra ou o CAPS AD. Pedir apoio não é fracasso, é mais um recurso no seu plano.",
      },
      {
        pergunta: "Existe detox de maconha?",
        resposta:
          "Quando as pessoas falam em \"detox\" de maconha, em geral estão falando da fase de abstinência: os dias em que o corpo se ajusta sem a substância. O que ajuda nessa fase é cuidar do sono, da alimentação, da rotina e ter apoio, como descrito acima. Em exames de urina, a maconha pode ser detectada por dias e, em alguns casos, por semanas.",
      },
    ],
    imagem: true,
    imagemAlt: "Mão soltando um baseado sobre uma lixeira.",
    imagemCard: true,
  },
  // Revisado em 06/11/2026 com a pesquisa dos 10 primeiros do Google (docs/pesquisas-blog/como-parar-de-usar-cocaina.md).
  // Títulos em pergunta.
  {
    slug: "como-parar-de-usar-cocaina",
    publicadoEm: "2026-11-01",
    atualizadoEm: "2026-12-22",
    title: "Como parar de usar cocaína: abstinência e apoio | Margem",
    descricao:
      "Quer parar ou diminuir o uso de cocaína? Entenda a abstinência, a fissura, os sinais de emergência e onde encontrar apoio com sigilo e sem julgamento.",
    h1: "Como parar de usar cocaína: abstinência, fissura e apoio",
    abertura:
      "Muita gente que usa cocaína se reconhece em algum destes momentos: prometeu que seria só hoje, gastou mais do que podia, virou a noite e passou o dia seguinte se sentindo mal, ou começou a ter medo do próprio uso. Nada disso faz de você uma pessoa fraca. Tem a ver com o efeito da substância e também com o que está acontecendo na sua vida. Existem caminhos pra quem quer parar e cuidados pra quem ainda não quer.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    secoes: [
      {
        titulo: "Como parar de usar cocaína?",
        blocos: [
          p("Não existe uma receita única. Costuma ajudar ter apoio de alguém da área da saúde, entender o que leva ao uso e mudar o que torna o acesso mais fácil. Alguns passos que muita gente usa:"),
          {
            tipo: "lista",
            itens: [
              "Apagar o contato de quem vende",
              "Andar com menos dinheiro e deixar o cartão com alguém de confiança nos dias mais difíceis",
              "Reparar nos gatilhos, como dia de pagamento, sexta à noite, bebida ou um dia ruim",
              "Ter um plano pra esses momentos: com quem falar, pra onde ir",
              "Contar pra uma pessoa de confiança o que você está tentando fazer",
            ],
          },
          p("Se a cocaína costuma vir junto com a bebida, cuidar das duas coisas pode ajudar. Se você bebe muito há bastante tempo, vale falar com um médico antes de parar o álcool de repente. [Ler sobre como parar de beber](/blog/como-parar-de-beber)"),
        ],
      },
      {
        titulo: "Dá pra parar de usar cocaína sozinho?",
        blocos: [
          p("Tem gente que consegue. Mas a queda de humor e a fissura das primeiras semanas costumam ser mais leves com alguém do lado: uma pessoa de confiança, um grupo ou um profissional. Sozinho não precisa querer dizer sem ninguém."),
          p("Se junto com a cocaína você usa muito álcool ou calmantes, fale com um médico antes de parar: parar essas substâncias de repente pode ser perigoso."),
        ],
      },
      {
        titulo: "Quais são os sintomas de abstinência de cocaína?",
        blocos: [
          p("Eles aparecem pouco depois do último uso e podem durar de várias semanas a alguns meses. Os mais comuns são:"),
          {
            tipo: "lista",
            itens: [
              "Tristeza e desânimo",
              "Cansaço e sono",
              "Dificuldade de concentração",
              "Mais fome",
              "Vontade intensa de usar",
            ],
          },
          p("A queda no humor merece atenção. Se a tristeza ficar pesada ou vierem pensamentos de morte, vale buscar um profissional o quanto antes. Se precisa conversar agora, o CVV atende 24 horas pelo 188. Em risco imediato, ligue para o SAMU no 192."),
        ],
      },
      {
        titulo: "Como lidar com a fissura?",
        blocos: [
          p("Fissura é aquela vontade muito forte de usar. Ela pode aparecer mesmo depois de bastante tempo sem usar e não significa que você fracassou. Na hora em que ela vem, pode ajudar:"),
          {
            tipo: "lista",
            itens: [
              "Sair do lugar em que você está",
              "Ligar pra alguém que saiba o que você está tentando fazer",
              "Comer, beber água e ocupar a cabeça até a onda baixar",
              "Ficar longe de bebida nesse momento, se o álcool costuma puxar o uso",
              "Não ficar com dinheiro à mão",
            ],
          },
          p("Trocar a cocaína por outra droga ou por remédio tomado por conta própria costuma só mudar o problema de lugar. O que ajuda a ocupar o espaço é o que dá algum alívio de verdade: dormir, comer, gente por perto, uma atividade que prenda a atenção."),
          p("Se você voltar a usar, isso não apaga o que você já construiu. Pode ser uma forma de entender onde você precisa de mais apoio."),
        ],
      },
      {
        titulo: "Quanto tempo a cocaína fica no corpo?",
        blocos: [
          p("O efeito passa em menos de uma hora, mas o que o corpo produz ao processar a cocaína fica mais tempo. No exame de urina, costuma aparecer por 2 a 4 dias depois do último uso. Em quem usa muito e com frequência, pode aparecer por mais tempo. No exame de cabelo, aparece por meses."),
          p("Sair do corpo não é o mesmo que passar a fissura: a vontade pode continuar aparecendo depois que o exame já não mostra nada."),
        ],
      },
      {
        titulo: "Existe remédio pra parar de usar cocaína?",
        blocos: [
          p("Até aqui, não existe um remédio aprovado especificamente pra isso, e vale desconfiar de quem promete cura rápida. Remédio natural, chá e simpatia também não têm evidência. Um psiquiatra pode tratar o que vem junto, como depressão, ansiedade e insônia. [Ver como funciona a consulta com psiquiatra a valor social](/blog/psiquiatra-barato)"),
          p("A terapia ajuda a entender o que o uso está resolvendo na sua vida e a montar outros jeitos de lidar com isso. [Ver como funciona a terapia a valor social](/blog/terapia-barata)"),
        ],
      },
      {
        titulo: "Preciso me internar pra parar de usar cocaína?",
        blocos: [
          p("Na maior parte das vezes, não. A internação costuma ser indicada em situações mais graves de saúde, física ou mental, ou quando o cuidado sem internação já foi tentado várias vezes sem funcionar. E conversar com psicólogo ou psiquiatra sobre o seu uso não leva a internação. O que você conta fica em sigilo. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
        ],
      },
      {
        titulo: "E se o uso é de crack?",
        blocos: [
          p("Crack é cocaína em forma de pedra, fumada. O efeito chega mais rápido e passa mais rápido, então a fissura costuma ser mais forte e o uso em sequência mais comum. Os caminhos de cuidado são os mesmos deste texto: o CAPS AD atende sem encaminhamento, o Consultório na Rua vai até quem está em situação de rua e os Narcóticos Anônimos têm reuniões sem custo."),
          p("Pra quem vai usar, ter o próprio cachimbo, não compartilhar e cuidar dos lábios e das mãos contra queimaduras diminui riscos. Comer, beber água e dormir entre um uso e outro também faz diferença."),
        ],
      },
      {
        titulo: "E se eu não quero parar de usar cocaína agora?",
        blocos: [
          p("Você ainda pode diminuir riscos. É o que se chama de [redução de danos](/blog/reducao-de-danos). Risco menor não é risco zero, mas estes cuidados fazem diferença:"),
          {
            tipo: "lista",
            itens: [
              "Não misturar com álcool: juntos, eles formam uma substância mais tóxica pro coração e pro fígado, que fica mais tempo no corpo",
              "Não misturar com remédios ou outras drogas",
              "Não compartilhar canudo ou nota, que podem transmitir hepatite B, hepatite C e HIV",
              "Usar uma superfície limpa, longe de chaves, celular ou banheiro sujo",
              "Definir antes um limite de quantidade e de dinheiro",
              "Começar com pouco e esperar, porque a força e a mistura da cocaína variam muito",
              "Fazer pausas, beber água e descansar",
              "Lavar o nariz depois de usar",
              "Estar com alguém de confiança que possa ajudar numa emergência",
              "Não dirigir depois de usar",
              "Ter ainda mais cuidado se você tem algum problema no coração",
            ],
          },
          p("Se você compartilhou material, vale fazer os testes de HIV e de hepatites, gratuitos no SUS. Se o uso é de crack ou injetável, ter o próprio cachimbo ou a própria seringa também reduz riscos, e o CAPS AD pode ajudar. [Ver serviços públicos presenciais e online](/redes-de-apoio)"),
        ],
      },
      {
        titulo: "Quais são os sinais de emergência?",
        blocos: [
          {
            tipo: "lista",
            itens: [
              "Dor ou aperto no peito",
              "Coração muito acelerado",
              "Corpo muito quente",
              "Falta de ar",
              "Convulsão ou desmaio",
              "Fala enrolada ou fraqueza de um lado do corpo",
              "Pânico ou paranoia muito fortes",
            ],
          },
          p("Nesses casos, ligue para o SAMU no 192 e, se puder, diga o que foi usado: isso ajuda no atendimento. Enquanto espera, não deixe a pessoa sozinha. Se ela estiver desacordada e respirando, deixar de lado ajuda a evitar que engasgue com vômito."),
        ],
      },
      {
        titulo: "Onde encontrar apoio pra parar de usar cocaína?",
        blocos: [
          p("Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Tudo online."),
          p("Fora da Margem, o CAPS AD atende pelo SUS sem encaminhamento, e os Narcóticos Anônimos têm reuniões presenciais e online, sem custo. Se quem usa é alguém que você ama, o Nar-Anon reúne familiares, e você também pode buscar uma terapia pra você. [Ver serviços públicos presenciais e online](/redes-de-apoio) [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
          ...(PRUMO_GERAL),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Quanto tempo dura a abstinência de cocaína?",
        resposta: "Os sintomas aparecem pouco depois do último uso e podem durar de várias semanas a alguns meses.",
      },
      {
        pergunta: "Dá pra parar de usar cocaína sozinho?",
        resposta:
          "Tem gente que consegue, e ter apoio costuma deixar as primeiras semanas mais leves. Se você também usa muito álcool ou calmantes, fale com um médico antes de parar.",
      },
      {
        pergunta: "Quanto tempo a cocaína fica no corpo?",
        resposta:
          "No exame de urina, costuma aparecer por 2 a 4 dias depois do último uso, e por mais tempo em quem usa muito e com frequência. No exame de cabelo, aparece por meses.",
      },
      {
        pergunta: "Existe remédio pra parar de usar cocaína?",
        resposta:
          "Até aqui, não existe um remédio aprovado especificamente pra isso. Um psiquiatra pode tratar o que vem junto, como depressão, ansiedade e insônia, e a terapia ajuda a lidar com o que está por trás do uso.",
      },
      {
        pergunta: "Preciso me internar pra parar de usar cocaína?",
        resposta:
          "Na maior parte das vezes, não. A internação costuma ser indicada em situações mais graves de saúde ou quando o cuidado sem internação já foi tentado várias vezes sem funcionar.",
      },
      {
        pergunta: "Como parar de usar crack?",
        resposta:
          "Os caminhos são os mesmos da cocaína: apoio de alguém da saúde, um plano pra fissura e menos acesso fácil. O CAPS AD atende sem encaminhamento, e o Consultório na Rua vai até quem está em situação de rua.",
      },
      {
        pergunta: "Por que é perigoso misturar cocaína e álcool?",
        resposta: "Juntos, eles formam uma substância mais tóxica pro coração e pro fígado, que fica mais tempo no corpo.",
      },
      {
        pergunta: "Quais são os sinais de emergência no uso de cocaína?",
        resposta:
          "Dor no peito, coração muito acelerado, corpo muito quente, falta de ar, convulsão, desmaio, fala enrolada, fraqueza de um lado do corpo, pânico ou paranoia muito fortes. Nesses casos, ligue para o SAMU no 192.",
      },
    ],
    imagem: true,
    imagemAlt: "Mão soltando um saquinho com pó branco sobre uma lixeira.",
    imagemCard: true,
  },
  // Texto sobre a Lei de Drogas (03/11/2026). Mesma exceção de copy, autorizada pelo Vitor pra SEO. Conferido
  // na tese do Tema 506 e na lei, sem revisão de advogado. Se o CNJ regulamentar ou a PEC 45 andar, atualizar.
  // Revisado em 06/11/2026 com a pesquisa do Google (docs/pesquisas-blog/lei-de-drogas.md): só uma pergunta frequente.
  {
    slug: "lei-de-drogas",
    publicadoEm: "2026-11-03",
    atualizadoEm: "2026-11-06",
    title: "Lei de Drogas: artigo 28, 40 g de maconha e STF | Margem",
    descricao:
      "Entenda a Lei de Drogas: artigos 28 e 33, o limite de 40 g de maconha definido pelo STF, seus direitos numa abordagem e onde encontrar apoio sem julgamento.",
    h1: "Lei de Drogas: o que diz o artigo 28, o que mudou com o STF e onde buscar apoio",
    abertura:
      "Muita gente procura a Lei de Drogas com medo: depois de uma abordagem, por causa de alguém que ama, ou pra saber se o próprio uso pode dar problema com a polícia. A lei é confusa, e a decisão do Supremo Tribunal Federal (STF) sobre maconha mudou parte dela, não tudo. Aqui a gente explica o que vale hoje e onde encontrar apoio. Este texto informa, mas não substitui a orientação de um advogado ou da Defensoria Pública sobre o seu caso.",
    carrossel: ["psicologo", "psiquiatra"],
    // No topo, logo depois de falar da lei, "Profissionais que podem ajudar" parecia oferecer advogado.
    carrosselTopo: false,
    secoes: [
      {
        titulo: "O que é a Lei de Drogas?",
        blocos: [
          p("É a Lei nº 11.343, de 2006. Ela reúne as regras sobre prevenção, cuidado e repressão ao tráfico no Brasil. Os dois artigos mais procurados são o 28, sobre uso pessoal, e o 33, sobre tráfico."),
          p("O que conta como droga pra essa lei é definido por uma lista do Ministério da Saúde, a Portaria SVS/MS nº 344, de 1998. Álcool e tabaco ficam fora dessa regra, mesmo podendo causar dependência e pedir cuidado."),
        ],
      },
      {
        titulo: "O que diz o artigo 28 da Lei de Drogas?",
        blocos: [
          p("O artigo 28 trata de quem compra, guarda, transporta ou leva droga consigo pra consumo pessoal, e também de quem cultiva uma pequena quantidade pra uso próprio. A lei não prevê prisão nesses casos. As medidas previstas no texto são:"),
          {
            tipo: "lista",
            itens: [
              "Advertência sobre os efeitos da droga",
              "Prestação de serviços à comunidade",
              "Comparecimento a programa ou curso educativo",
            ],
          },
          p("Pra decidir se a droga era pra uso pessoal, o juiz olha a substância e a quantidade, o local e as condições da apreensão, as circunstâncias sociais e pessoais e os antecedentes da pessoa."),
          p("O texto da lei nunca definiu uma quantidade. Na prática, isso deixou a diferença entre uso e tráfico nas mãos da polícia e da Justiça, e diferentes estudos mostram que o peso caiu mais sobre pessoas negras e pobres."),
        ],
      },
      {
        titulo: "O que diz o artigo 33 da Lei de Drogas?",
        blocos: [
          p("O artigo 33 trata do tráfico, e vai além de vender: inclui também oferecer, transportar, guardar ou entregar droga a alguém, mesmo de graça. A pena é de 5 a 15 anos de reclusão, mais multa. O tráfico é equiparado a crime hediondo, o que torna mais duras as regras de cumprimento da pena."),
          p("Existe uma exceção importante, chamada tráfico privilegiado. A pena pode cair de um sexto a dois terços quando a pessoa é primária, tem bons antecedentes, não se dedica a atividades criminosas e não integra organização criminosa. O STF definiu, na Súmula Vinculante 63, que esse caso não é crime hediondo."),
          p("Desde março de 2026, a Lei nº 15.358 também prevê pena em dobro quando o crime é cometido por integrante de organização criminosa ultraviolenta, grupo paramilitar ou milícia privada."),
        ],
      },
      {
        titulo: "O que o STF decidiu sobre o porte de maconha?",
        blocos: [
          p("Em junho de 2024, no julgamento conhecido como Tema 506 (Recurso Extraordinário 635.659), o STF decidiu que ter maconha pra consumo pessoal não é crime. Em fevereiro de 2025, o tribunal rejeitou por unanimidade os recursos contra essa decisão. O que vale hoje:"),
          {
            tipo: "lista",
            itens: [
              "Comprar, guardar, transportar ou levar maconha pra consumo pessoal não é infração penal",
              "Continua sendo proibido: a droga é apreendida e a conduta segue ilícita, só que fora da área criminal",
              "A polícia apreende a maconha e notifica a pessoa pra comparecer à Justiça",
              "O juiz pode aplicar advertência e curso educativo, sem nenhum efeito criminal. Serviços à comunidade ficam de fora",
              "O STF mandou o Conselho Nacional de Justiça (CNJ) regulamentar esse procedimento. Até isso acontecer, os casos ficam nos Juizados Especiais Criminais, sem efeito penal na sentença",
            ],
          },
          p("A decisão não legalizou a maconha. Vender continua sendo tráfico, e fumar em local público continua proibido."),
        ],
      },
      {
        titulo: "Quantas gramas de maconha é considerado uso pessoal?",
        blocos: [
          p("Até 40 gramas ou seis plantas fêmeas. Quem está nesse limite é presumido usuário, e a regra vale até o Congresso aprovar uma lei sobre isso. Só que esse número não funciona como garantia, e também não define tráfico sozinho."),
          p("Com menos de 40 gramas, a polícia ainda pode prender por tráfico se houver elementos que indiquem venda, como:"),
          {
            tipo: "lista",
            itens: [
              "A forma como a droga está embalada",
              "As circunstâncias da apreensão",
              "A variedade de substâncias",
              "Balança",
              "Registros de vendas",
              "Celular com contatos de pessoas que compram ou vendem",
            ],
          },
          p("Nesses casos, o delegado precisa justificar em detalhes, sem critérios subjetivos arbitrários, e o juiz avalia essas razões na audiência de custódia."),
          p("Com mais de 40 gramas, o juiz ainda pode concluir que era uso pessoal, se houver prova suficiente. Ao julgar os recursos, o relator do caso, ministro Gilmar Mendes, reforçou que a quantidade é só um dos critérios."),
        ],
      },
      {
        titulo: "A decisão do STF vale pra cocaína e outras drogas?",
        blocos: [
          p("Não. Ela vale só pra maconha. Ao julgar os recursos, o relator também afirmou que o entendimento não se estende a haxixe nem a skunk."),
          p("Pra cocaína, crack, MDMA e as outras substâncias da lista, continua valendo o artigo 28 como está na lei. Ter essas drogas pra uso pessoal segue sendo crime, mas sem pena de prisão e sem prisão em flagrante: a pessoa vai ao juiz ou assina um compromisso de comparecer, e é feito um termo circunstanciado, o registro da ocorrência. Pra essas drogas não existe quantidade definida, e o juiz decide pelos critérios do artigo 28."),
        ],
      },
      {
        titulo: "Qual a diferença entre usuário e traficante na Lei de Drogas?",
        blocos: [
          p("A diferença está na finalidade, não só na quantidade: o artigo 28 trata de quem tem droga pra consumo pessoal, e o artigo 33, de quem vende ou fornece. Esta tabela resume como cada situação é tratada hoje:"),
          {
            tipo: "tabela",
            legenda: "Como a lei trata a maconha pra uso pessoal, as outras drogas pra uso pessoal e o tráfico",
            colunas: ["Ponto", "Maconha pra uso pessoal", "Outras drogas pra uso pessoal", "Tráfico"],
            linhas: [
              ["Artigo da lei", "Artigo 28, com a decisão do STF", "Artigo 28", "Artigo 33"],
              ["É crime?", "Não. É um ilícito fora da área criminal", "Sim, de menor potencial ofensivo", "Sim. É equiparado a hediondo, menos no tráfico privilegiado"],
              ["Quantidade", "Até 40 g ou 6 plantas fêmeas é presumido uso pessoal, mas essa presunção pode ser afastada", "Não há quantidade definida. O juiz decide pelos critérios do artigo 28", "Não há quantidade definida. Conta o que indica venda ou fornecimento"],
              ["O que a lei prevê", "Advertência e curso educativo, sem efeito criminal", "Advertência, serviços à comunidade ou curso educativo", "De 5 a 15 anos de reclusão e multa"],
              ["O que a polícia faz", "Apreende a droga e notifica a pessoa pra comparecer à Justiça", "Faz o termo circunstanciado, sem prisão em flagrante", "Pode prender em flagrante e abrir inquérito"],
              ["Ficha", "Sem registro de antecedentes criminais", "Não gera reincidência, segundo o STJ, e há decisões afastando os maus antecedentes", "Gera antecedentes criminais e pode gerar reincidência"],
            ],
          },
          p("A tabela mostra a regra geral. A polícia pode entender uma situação de um jeito e a Justiça decidir de outro, e cada caso depende das circunstâncias. Responder a um processo não impede de buscar cuidado."),
        ],
      },
      {
        titulo: "O que acontece se eu for pego com maconha?",
        blocos: [
          p("Se a polícia entender que é uso pessoal, ela apreende a maconha e notifica você pra comparecer à Justiça. Ainda assim, a polícia pode levar a pessoa à delegacia, principalmente se suspeitar de tráfico, e a ocorrência pode ficar registrada. A aplicação da decisão também ainda varia de um lugar pra outro."),
          p("Se a polícia entender que há indícios de venda, pode haver prisão em flagrante por tráfico, e aí valem as regras do artigo 33. Nesse caso, ter um advogado ou defensor desde o começo faz muita diferença."),
        ],
      },
      {
        titulo: "Quais são os meus direitos numa abordagem policial?",
        blocos: [
          {
            tipo: "lista",
            itens: [
              "A revista sem mandado depende de fundada suspeita, baseada em algo concreto. O STJ tem decidido que nervosismo isolado ou denúncia anônima sem outros elementos não bastam",
              "Você tem direito de ficar em silêncio e não precisa produzir prova contra si",
              "Ninguém pode sofrer tortura nem tratamento desumano ou degradante",
              "Se houver prisão, você tem direito a advogado ou defensor, a avisar a família e a saber quem está prendendo",
            ],
          },
          p("Se você achar que seus direitos não foram respeitados, costuma ser mais seguro questionar depois do que durante a abordagem. Vale anotar local, horário e o que conseguir identificar dos policiais e da viatura. Em alguns casos, a Justiça anula provas de uma revista ilegal."),
          p("Se você não tem como pagar advogado, a Defensoria Pública do seu estado atende de graça quem não tem condições."),
        ],
      },
      {
        titulo: "Porte de drogas deixa ficha suja?",
        blocos: [
          {
            tipo: "lista",
            itens: [
              "Maconha pra uso pessoal: o STF afastou o registro na ficha de antecedentes criminais",
              "Outras drogas pra uso pessoal: o Superior Tribunal de Justiça (STJ) entende que a condenação pelo artigo 28 não gera reincidência, e há decisões afastando também os maus antecedentes. O processo, porém, continua existindo",
              "Tráfico: a condenação gera antecedentes criminais e pode gerar reincidência",
            ],
          },
        ],
      },
      {
        titulo: "O que é a PEC das Drogas e em que pé ela está?",
        blocos: [
          p("É a Proposta de Emenda à Constituição nº 45, de 2023, apresentada pelo senador Rodrigo Pacheco durante o julgamento do STF. Ela quer colocar na Constituição que a posse e o porte de droga sem autorização são crime, em qualquer quantidade, mantendo a distinção entre traficante e usuário."),
          p("O Senado aprovou o texto em abril de 2024, e a Comissão de Constituição e Justiça da Câmara aprovou a admissibilidade em junho do mesmo ano. A partir daí, a proposta parou. Em novembro de 2026, a ficha da Câmara mostra que ela ainda aguarda a formação da comissão especial. Enquanto não for aprovada pelos deputados e promulgada, a PEC não muda nada, e segue valendo a decisão do STF."),
        ],
      },
      {
        titulo: "Contar sobre o uso pra um profissional pode me complicar?",
        blocos: [
          p("Psicólogos e médicos têm sigilo profissional garantido pelos seus códigos de ética. Eles não avisam polícia, família nem trabalho sobre o que você conta. As exceções são raras e envolvem risco sério à vida. Conversar com esses profissionais também não leva a internação. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
        ],
      },
      {
        titulo: "Preciso parar de usar pra procurar ajuda?",
        blocos: [
          p("Não. Nem toda pessoa que usa quer ou precisa parar, e dá pra buscar cuidado do jeito que você está. Pra algumas pessoas, o caminho é parar de vez. Pra outras, é usar menos e com menos risco. [Ler sobre redução de danos](/blog/reducao-de-danos)"),
          p("Vale prestar atenção se você precisa de mais pra sentir o mesmo efeito, já tentou diminuir e não conseguiu, ou o uso começou a atrapalhar o trabalho, os estudos ou as suas relações. [Ler sobre como parar de fumar maconha](/blog/como-parar-de-fumar-maconha) [Ler sobre como parar de usar cocaína](/blog/como-parar-de-usar-cocaina)"),
        ],
      },
      {
        titulo: "Onde encontrar apoio?",
        blocos: [
          p("Na Margem, você escolhe o valor dentro da faixa e não precisa explicar por quê. A sessão com psicólogo registrado no CRP custa de R$ 75 a R$ 250, e a consulta online com psiquiatra registrado no CRM, de R$ 130 a R$ 320. [Ver como conferir o registro de um profissional](/blog/como-saber-se-o-psicologo-e-registrado)"),
          p("Fora da Margem, o CAPS AD atende pelo SUS sem encaminhamento, e os Narcóticos Anônimos e Alcoólicos Anônimos têm reuniões presenciais e online, sem custo. Pra familiares, existe o Nar-Anon. [Ver serviços públicos presenciais e online](/redes-de-apoio) [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188. Numa emergência de saúde, o SAMU atende no 192."),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Porte de maconha é crime?",
        resposta:
          "Pra consumo pessoal, não. Em 2024, o STF decidiu que não é infração penal, mas continua proibido: a droga é apreendida e o juiz pode aplicar advertência e curso educativo, sem efeito criminal. Vender continua sendo tráfico.",
      },
      {
        pergunta: "Qual a diferença entre usuário e traficante?",
        resposta:
          "A diferença está na finalidade: o artigo 28 trata de quem tem droga pra consumo pessoal, e o artigo 33, de quem vende ou fornece, mesmo de graça. Pra maconha, até 40 gramas ou seis plantas fêmeas é presumido uso pessoal, mas essa presunção pode ser afastada.",
      },
      {
        pergunta: "Posso ser preso com menos de 40 gramas de maconha?",
        resposta:
          "Pode, se houver elementos que indiquem venda, como balança, registros de vendas ou a forma de embalar. Nesse caso, o delegado precisa justificar em detalhes, e o juiz avalia as razões na audiência de custódia.",
      },
      {
        pergunta: "Mais de 40 gramas de maconha é tráfico?",
        resposta:
          "Não automaticamente. O juiz pode concluir que era uso pessoal, se houver prova suficiente. A quantidade é só um dos critérios.",
      },
      {
        pergunta: "Fumar maconha na rua é permitido?",
        resposta: "Não. A decisão do STF não legalizou a maconha, e fumar em local público continua proibido.",
      },
      {
        pergunta: "A maconha foi legalizada no Brasil?",
        resposta:
          "Não. O STF decidiu que ter maconha pra consumo pessoal não é crime, mas continua proibido: a droga é apreendida e o caso vai pra Justiça fora da área criminal. Vender continua sendo tráfico.",
      },
      {
        pergunta: "A decisão do STF vale pra cocaína?",
        resposta:
          "Não, ela vale só pra maconha. Ter cocaína pra uso pessoal segue sendo crime pelo artigo 28, mas sem pena de prisão.",
      },
      {
        pergunta: "Porte de drogas gera antecedentes criminais?",
        resposta:
          "Pra maconha de uso pessoal, o STF afastou o registro na ficha de antecedentes. Pra outras drogas, o STJ entende que a condenação pelo artigo 28 não gera reincidência, e há decisões afastando também os maus antecedentes. Já a condenação por tráfico gera antecedentes criminais.",
      },
      {
        pergunta: "Tenho uma condenação antiga por maconha. A decisão do STF me ajuda?",
        resposta:
          "Pode ajudar. O STF não limitou a decisão no tempo e mandou fazer mutirões pra revisar prisões fora dos novos parâmetros. Cada caso depende do processo, e a Defensoria Pública pode orientar.",
      },
      {
        pergunta: "A PEC das Drogas já está valendo?",
        resposta:
          "Não. O Senado aprovou o texto em 2024, mas em novembro de 2026 ele ainda aguardava a formação de uma comissão especial na Câmara.",
      },
      {
        pergunta: "Preciso parar de usar pra fazer terapia na Margem?",
        resposta:
          "Não. Você pode começar do jeito que está e, junto com o profissional, escolher o caminho: parar de vez ou usar menos e com menos risco.",
      },
    ],
    imagem: true,
    imagemAlt: "Juiz batendo o martelo em frente a um cigarro de maconha embalado sobre a mesa.",
    imagemCard: true,
  },
  // Guia geral (06/11/2026), escrito depois da pesquisa dos 10 primeiros do Google (docs/pesquisas-blog/
  // como-parar-de-usar-drogas.md). Mesma exceção de copy dos outros guias.
  {
    slug: "como-parar-de-usar-drogas",
    publicadoEm: "2026-11-06",
    atualizadoEm: "2026-12-22",
    title: "Como parar de usar drogas: primeiros passos e apoio | Margem",
    descricao:
      "Quer parar ou diminuir o uso de drogas? Veja os primeiros passos, como lidar com a vontade, quando parar de vez é arriscado e onde buscar apoio sem julgamento.",
    h1: "Como parar de usar drogas: primeiros passos, fissura e onde buscar apoio",
    abertura:
      "Talvez você já tenha prometido pra si mesmo que ia parar, e não deu. Talvez o uso esteja pesando no corpo, no bolso, no trabalho ou em casa. Ou talvez você só queira entender o que está acontecendo. Nada disso é falta de caráter ou de força de vontade: tem a ver com o efeito da substância e com o que está acontecendo na sua vida. Existem caminhos pra quem quer parar, pra quem quer diminuir e pra quem ainda não sabe.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    secoes: [
      {
        titulo: "Como parar de usar drogas?",
        blocos: [
          p("Não existe uma receita que sirva pra todo mundo. O que funciona depende da substância, de há quanto tempo e com que frequência você usa, e do que o uso está resolvendo na sua vida. Alguns passos que muita gente usa pra começar:"),
          {
            tipo: "lista",
            itens: [
              "Reparar nos gatilhos: horários, lugares, pessoas, emoções e situações em que a vontade aparece",
              "Dificultar o acesso, como apagar o contato de quem vende e andar com menos dinheiro nos dias mais difíceis",
              "Contar pra uma pessoa de confiança o que você está tentando fazer",
              "Ter um plano pros momentos de vontade: com quem falar, pra onde ir, o que fazer até passar",
              "Cuidar do básico: dormir, comer e ter algo pra fazer nas horas que eram do uso",
              "Conversar com um profissional de saúde, principalmente antes de parar álcool, calmantes ou opioides",
            ],
          },
          p("Se você usa mais de uma substância, vale olhar pra elas juntas. Muitas vezes uma puxa a outra, como a bebida que abre caminho pra cocaína."),
          p("Cada substância tem seus próprios riscos e cuidados. Se você quer entender uma delas mais a fundo: [Ler sobre como parar de beber](/blog/como-parar-de-beber) [Ler sobre como parar de fumar maconha](/blog/como-parar-de-fumar-maconha) [Ler sobre como parar de usar cocaína](/blog/como-parar-de-usar-cocaina) [Ler sobre como parar de fumar cigarro](/blog/como-parar-de-fumar) [Ler sobre opioides](/blog/opioides)"),
        ],
      },
      {
        titulo: "Dá pra parar de usar drogas sozinho?",
        blocos: [
          p("Algumas pessoas conseguem diminuir ou parar sem tratamento formal. Mas sozinho não precisa significar isolado. Ter com quem contar costuma fazer diferença, seja um amigo, um grupo de apoio ou um profissional de saúde."),
          p("Também não é preciso esperar chegar no fundo do poço pra buscar cuidado. Dá pra conversar com alguém agora, do jeito que você está, mesmo sem ter decidido se quer parar."),
        ],
      },
      {
        titulo: "É perigoso parar de usar de uma vez?",
        blocos: [
          p("Depende da substância. Pra algumas, parar de repente pode ser arriscado e pede acompanhamento médico:"),
          {
            tipo: "lista",
            itens: [
              "Álcool, quando o uso é diário ou quase diário há bastante tempo: a abstinência pode causar convulsão e confusão mental",
              "Calmantes e remédios pra dormir, como clonazepam e diazepam: também podem causar convulsão e, por isso, costumam ser retirados aos poucos, com orientação médica",
              "Opioides, como morfina, codeína, tramadol e outros analgésicos fortes: a abstinência é muito desconfortável, e o médico pode indicar remédios que ajudam",
            ],
          },
          p("Pra cocaína, crack e maconha, parar de uma vez não costuma trazer esse risco físico, mas a abstinência pode pesar no humor e no sono. Em qualquer caso, se aparecer uma tristeza muito forte ou pensamentos de morte, vale buscar um profissional o quanto antes. Se precisa conversar agora, o CVV atende 24 horas pelo 188."),
        ],
      },
      {
        titulo: "O que diminui a vontade de usar drogas?",
        blocos: [
          p("A vontade forte de usar, a fissura, costuma vir em ondas: sobe, chega num pico e baixa. Ela pode aparecer mesmo depois de bastante tempo sem usar, e isso não significa que você fracassou. Na hora em que ela vem, pode ajudar:"),
          {
            tipo: "lista",
            itens: [
              "Sair do lugar em que você está",
              "Ligar ou mandar mensagem pra alguém que saiba o que você está tentando fazer",
              "Comer, beber água e ocupar as mãos e a cabeça até a onda baixar",
              "Fazer alguma atividade física, mesmo uma caminhada curta",
              "Ficar longe da bebida nesse momento, se o álcool costuma puxar o uso",
              "Ler os motivos que fizeram você querer mudar, anotados antes no celular pra essas horas",
            ],
          },
          p("Com o tempo, a terapia ajuda a entender o que está por trás da vontade e a montar outros jeitos de lidar com ela. [Ver como funciona a terapia a valor social](/blog/terapia-barata)"),
        ],
      },
      {
        titulo: "Existe remédio pra parar de usar drogas?",
        blocos: [
          p("Depende da droga. Pra álcool, cigarro e opioides, existem remédios que ajudam a reduzir a vontade ou a evitar recaídas. Pra cocaína, crack e maconha, até aqui não existe um remédio aprovado especificamente pra isso, mas um psiquiatra pode tratar o que vem junto, como ansiedade, depressão e insônia. [Ver como funciona a consulta com psiquiatra a valor social](/blog/psiquiatra-barato)"),
          p("Remédio pra isso precisa de avaliação médica: tomar por conta própria pode ser perigoso. Vale desconfiar de quem promete cura rápida, remédio milagroso ou um remédio pra colocar escondido na comida de alguém. Se a fé faz parte da sua vida, ela pode ser um apoio importante, junto com o cuidado de saúde, não no lugar dele."),
        ],
      },
      {
        titulo: "Preciso me internar pra parar de usar drogas?",
        blocos: [
          p("Na maior parte das vezes, não. Muita gente faz o cuidado sem sair de casa, com consultas, terapia, CAPS AD e grupos de apoio. A internação costuma ser indicada em situações mais graves, como abstinência perigosa, risco à vida ou crise de saúde mental, ou quando o cuidado sem internação já foi tentado várias vezes sem funcionar."),
          p("Conversar com psicólogo ou psiquiatra sobre o seu uso não leva a internação, e o que você conta fica em sigilo. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
        ],
      },
      {
        titulo: "E se eu não quero parar de usar agora?",
        blocos: [
          p("Nem toda pessoa que usa quer ou precisa parar, e dá pra buscar cuidado do jeito que você está. Usar menos e com menos risco também é um caminho, e se chama [redução de danos](/blog/reducao-de-danos). Risco menor não é risco zero, mas alguns cuidados valem pra quase toda substância:"),
          {
            tipo: "lista",
            itens: [
              "Não misturar drogas entre si, nem com álcool ou remédios",
              "Começar com pouco e esperar, porque a força e a composição variam muito",
              "Não usar sozinho e estar com alguém de confiança que possa ajudar numa emergência",
              "Não compartilhar canudo, cachimbo ou seringa",
              "Definir antes um limite de quantidade e de dinheiro",
              "Beber água, comer e descansar",
              "Não dirigir depois de usar",
            ],
          },
        ],
      },
      {
        titulo: "E se eu voltar a usar?",
        blocos: [
          p("Voltar a usar é comum em quem está tentando parar e não apaga o que você já construiu. Pode ser uma forma de entender onde você precisa de mais apoio: o que veio antes, que situação pesou, o que faltou."),
          p("Um cuidado importante: depois de um tempo sem usar, o corpo perde a tolerância. Se você voltar a usar, a quantidade de antes pode ser demais, principalmente com álcool, calmantes e opioides. Começar com menos e não estar sozinho reduz esse risco."),
        ],
      },
      {
        titulo: "Quais são os sinais de emergência?",
        blocos: [
          {
            tipo: "lista",
            itens: [
              "A pessoa não acorda ou não responde",
              "Respiração muito lenta, fraca ou com um ronco estranho",
              "Lábios ou unhas arroxeados",
              "Dor ou aperto no peito, ou coração muito acelerado",
              "Convulsão",
              "Corpo muito quente",
              "Confusão, pânico ou paranoia muito fortes",
            ],
          },
          p("Nesses casos, ligue para o SAMU no 192 e, se puder, diga o que foi usado: isso ajuda no atendimento. Enquanto espera, não deixe a pessoa sozinha. Se ela estiver desacordada e respirando, deixar de lado ajuda a evitar que engasgue com vômito."),
        ],
      },
      {
        titulo: "Como ajudar alguém que quer parar de usar drogas?",
        blocos: [
          p("Você não controla a decisão da outra pessoa, mas pode fazer diferença. Ajuda falar do que você está vendo, sem acusação, escutar mais do que aconselhar e mostrar os caminhos de apoio quando ela estiver aberta. Brigas, ameaças e humilhação costumam afastar, não aproximar."),
          p("Cuidar de você também conta. O Nar-Anon reúne familiares e amigos de pessoas que usam drogas, sem custo, e uma terapia pra você também é cuidado, mesmo que a outra pessoa não queira buscar ajuda agora."),
        ],
      },
      {
        titulo: "Onde encontrar apoio pra parar de usar drogas?",
        blocos: [
          p("Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Tudo online, e você escolhe o valor dentro da faixa."),
          p("Fora da Margem, o CAPS AD atende pelo SUS sem encaminhamento, a Unidade Básica de Saúde pode fazer o primeiro acolhimento, e os Narcóticos Anônimos têm reuniões presenciais e online, sem custo. Muita gente combina mais de um desses caminhos. [Ver serviços públicos presenciais e online](/redes-de-apoio) [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188. Numa emergência de saúde, o SAMU atende no 192."),
          ...(PRUMO_GERAL),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Dá pra parar de usar drogas sozinho?",
        resposta:
          "Algumas pessoas conseguem diminuir ou parar sem tratamento formal, mas ter com quem contar costuma fazer diferença. Pra álcool, calmantes e opioides, parar de repente pode ser perigoso e pede acompanhamento médico.",
      },
      {
        pergunta: "O que diminui a vontade de usar drogas?",
        resposta:
          "A vontade costuma vir em ondas. Sair do lugar, falar com alguém de confiança, comer, beber água e ocupar a cabeça ajudam a esperar a onda baixar. A terapia ajuda a lidar com o que está por trás dela.",
      },
      {
        pergunta: "Existe remédio pra parar de usar drogas?",
        resposta:
          "Pra álcool, cigarro e opioides, existem remédios que ajudam. Pra cocaína, crack e maconha, ainda não existe um aprovado especificamente pra isso, mas um psiquiatra pode tratar o que vem junto. Remédio pra isso sempre precisa de avaliação médica.",
      },
      {
        pergunta: "Preciso me internar pra parar de usar drogas?",
        resposta:
          "Na maior parte das vezes, não. A internação costuma ser indicada em situações mais graves, como abstinência perigosa, risco à vida ou crise de saúde mental.",
      },
      {
        pergunta: "Onde conseguir ajuda pra parar de usar drogas sem pagar?",
        resposta:
          "No CAPS AD, que atende pelo SUS sem encaminhamento, na Unidade Básica de Saúde e nos Narcóticos Anônimos, que têm reuniões presenciais e online.",
      },
    ],
    imagem: true,
    imagemAlt: "Mão aberta erguida em sinal de pare, com árvores desfocadas ao fundo.",
    imagemCard: true,
  },
  // Guia de entrada sobre terapia (06/11/2026), escrito depois da pesquisa dos 10 primeiros do Google
  // (docs/pesquisas-blog/o-que-e-terapia.md). A pedido do Vitor, os títulos das seções são afirmativos e as
  // perguntas ficam só nas perguntas frequentes. Mesma exceção de copy dos outros guias.
  {
    slug: "o-que-e-terapia",
    publicadoEm: "2026-11-06",
    atualizadoEm: "2026-11-06",
    title: "O que é terapia, como funciona e quando procurar | Margem",
    descricao:
      "Entenda o que é terapia, como é uma sessão, os principais tipos, o que fica em sigilo e onde fazer, inclusive a valor social. Sem precisar estar em crise.",
    h1: "O que é terapia, como funciona e quando procurar",
    abertura:
      "Muita gente pensa em fazer terapia e adia porque não sabe direito como é. Não sabe o que vai acontecer na primeira sessão, o que falar, quanto custa ou se o que está vivendo é sério o bastante. Aqui você encontra o básico pra decidir com mais calma: o que é terapia, como ela funciona na prática e onde dá pra começar.",
    carrossel: ["psicologo"],
    carrosselTopo: true,
    secoes: [
      {
        titulo: "Terapia é uma conversa com método",
        blocos: [
          p("Terapia, ou psicoterapia, é um acompanhamento feito por um profissional preparado pra isso, em geral um psicólogo, em que você fala sobre o que está sentindo, pensando e vivendo. Parece uma conversa, mas não é uma conversa qualquer: o profissional tem formação, segue uma abordagem estudada, guarda sigilo sobre o que você conta e não está ali pra te julgar."),
          p("Também não é o lugar de receber conselho pronto. O psicólogo escuta, faz perguntas, aponta repetições que você talvez não tenha percebido e ajuda você a encontrar os seus próprios jeitos de lidar com o que está difícil. O ritmo e os assuntos são construídos junto com você."),
        ],
      },
      {
        titulo: "Pra que serve a terapia",
        blocos: [
          p("A terapia pode ajudar em situações bem diferentes. Algumas das mais comuns:"),
          {
            tipo: "lista",
            itens: [
              "Ansiedade, tristeza que não passa, irritação ou cansaço constante",
              "Luto, separação, demissão e outras mudanças grandes",
              "Brigas e dificuldades em casa, no relacionamento ou no trabalho",
              "Uso de álcool ou outras drogas que está pesando, ou que você só quer entender melhor",
              "Conviver com alguém que usa álcool ou outras drogas",
              "Situações de violência, traumas e lembranças que continuam doendo",
              "Vontade de se entender melhor e tomar decisões com mais clareza",
            ],
          },
          p("Ninguém consegue garantir o resultado de uma terapia. O que ela oferece é um espaço regular, com alguém preparado, pra olhar pro que está acontecendo com mais calma do que o dia a dia permite."),
        ],
      },
      {
        titulo: "Não precisa estar em crise pra começar",
        blocos: [
          p("Muita gente espera a situação ficar insustentável pra procurar ajuda. Não precisa. Terapia não é só pra quem tem um diagnóstico ou está no limite: dá pra começar com uma dúvida, um incômodo ou uma fase mais pesada. E começar mais cedo costuma ser mais leve do que começar no meio de uma crise."),
          p("Alguns sinais de que pode valer a pena: o mesmo assunto ocupa sua cabeça há semanas, o sono ou o apetite mudaram, você está se afastando das pessoas, ou alguém próximo comentou que está preocupado com você."),
        ],
      },
      {
        titulo: "Como é uma sessão de terapia",
        blocos: [
          p("Uma sessão costuma durar entre 40 e 60 minutos e, no começo, é comum ser uma vez por semana. A frequência e o valor são combinados com o profissional, de acordo com o que você está vivendo e com o que cabe no seu mês."),
          p("A primeira sessão serve pra vocês se conhecerem. O psicólogo vai perguntar o que te trouxe até ali, um pouco da sua história e o que você espera. Você não precisa contar tudo de uma vez nem chegar com nada preparado. Também pode perguntar como ele trabalha, como funciona o sigilo e o que fazer se precisar faltar."),
          p("Se você não souber o que dizer, pode começar exatamente por aí. Silêncio, confusão e \"não sei por onde começar\" também são assunto de terapia, e faz parte do trabalho do psicólogo ajudar você a encontrar o fio."),
        ],
      },
      {
        titulo: "Os principais tipos de terapia",
        blocos: [
          p("Existem várias abordagens, que são os jeitos diferentes de entender o sofrimento e de conduzir as sessões. As mais conhecidas no Brasil:"),
          {
            tipo: "lista",
            itens: [
              "Terapia cognitivo-comportamental (TCC): olha pra relação entre pensamentos, emoções e comportamentos, com foco no presente e, às vezes, com tarefas entre as sessões",
              "Psicanálise: trabalha com a sua história, os desejos e o que fica fora da consciência, a partir do que você fala livremente",
              "Abordagens humanistas, como a Gestalt-terapia: dão ênfase à sua experiência no momento presente e às suas escolhas",
              "Terapia sistêmica: olha pra família, o casal e os padrões das relações, e pode ser feita com mais de uma pessoa na sala",
            ],
          },
          p("Nenhuma abordagem é a certa pra todo mundo. Mais do que a teoria, costuma pesar a confiança que você sente no profissional. Se quiser, pergunte na primeira sessão qual abordagem ele usa e como isso aparece no dia a dia."),
        ],
      },
      {
        titulo: "Psicólogo, terapeuta e psiquiatra não são a mesma coisa",
        blocos: [
          {
            tipo: "tabela",
            legenda: "Diferença entre psicólogo, terapeuta e psiquiatra",
            colunas: ["Quem", "Formação", "O que faz"],
            linhas: [
              ["Psicólogo", "Graduação em psicologia e registro no Conselho Regional de Psicologia (CRP)", "Faz psicoterapia e avaliação psicológica. Não receita remédio"],
              ["Psiquiatra", "Medicina, especialização em psiquiatria e registro no Conselho Regional de Medicina (CRM)", "Avalia, diagnostica e pode receitar remédio. Alguns também fazem psicoterapia"],
              ["Terapeuta", "Depende de quem usa o nome", "É um nome amplo, que qualquer pessoa pode usar, com ou sem formação reconhecida"],
            ],
          },
          p("Por isso vale conferir o registro de quem vai te atender. Leva poucos minutos. [Ver como conferir o registro de um psicólogo](/blog/como-saber-se-o-psicologo-e-registrado)"),
          p("Às vezes faz sentido ter psicólogo e psiquiatra juntos: um cuida da conversa e do que está por baixo do que você sente, o outro avalia se um remédio pode ajudar. [Ver como funciona a consulta com psiquiatra a valor social](/blog/psiquiatra-barato)"),
          p("Terapia ocupacional é outra profissão, com conselho próprio. O terapeuta ocupacional trabalha a autonomia nas atividades do dia a dia, como cuidar de si, estudar e trabalhar, e não é o mesmo que fazer psicoterapia."),
        ],
      },
      {
        titulo: "O que você fala na terapia fica entre vocês",
        blocos: [
          p("O sigilo é um dever do psicólogo, previsto no Código de Ética da profissão. O que você conta não vai pra sua família, pro seu trabalho nem pra polícia. Ele só pode ser quebrado em situações muito específicas, como um risco sério à sua vida ou à de outra pessoa, e mesmo assim só no que for estritamente necessário."),
          p("Com quem tem menos de 18 anos, o psicólogo pode conversar com os responsáveis sobre o que for essencial pro cuidado. Isso costuma ser combinado logo no começo, e dá pra perguntar como vai funcionar no seu caso."),
        ],
      },
      {
        titulo: "Dá pra falar de álcool e outras drogas na terapia",
        blocos: [
          p("Dá, e você não precisa ter parado de usar pra começar. A terapia pode ajudar a entender o que o uso está resolvendo na sua vida, o que vem antes da vontade e o que você quer fazer com isso: parar, diminuir ou só usar com menos risco, que é o que se chama de [redução de danos](/blog/reducao-de-danos). Abordagens como a entrevista motivacional foram pensadas justamente pra quem ainda está em dúvida sobre mudar."),
          p("Contar sobre o seu uso não leva a internação nem a denúncia. Se você convive com alguém que usa, a terapia também é um espaço pra você, mesmo que a outra pessoa não queira buscar ajuda agora. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
        ],
      },
      {
        titulo: "Online ou presencial",
        blocos: [
          p("Os dois formatos funcionam. Pesquisas que compararam terapia por vídeo e presencial encontraram resultados parecidos em muitas situações, como ansiedade e depressão, e no Brasil o atendimento online é regulamentado pelo Conselho Federal de Psicologia."),
          p("O online facilita pra quem mora longe, tem pouco tempo ou não tem dinheiro pro transporte. O que importa é ter um lugar em que você consiga falar sem medo de ser ouvido: muita gente faz a sessão no carro, numa praça mais vazia ou andando com fone de ouvido."),
        ],
      },
      {
        titulo: "Quanto tempo dura e como perceber se está ajudando",
        blocos: [
          p("Não existe um número certo de sessões. Algumas pessoas fazem por alguns meses pra atravessar uma fase específica, outras ficam anos. Isso é revisto com o profissional ao longo do caminho."),
          p("A mudança costuma ser gradual. Alguns sinais de que a terapia está ajudando: você entende melhor o que sente, reage de um jeito um pouco diferente a situações que antes te derrubavam, ou consegue falar de assuntos que antes evitava. Também é normal algumas sessões serem pesadas: mexer em coisas difíceis pode incomodar antes de aliviar."),
          p("Se você não se sentir à vontade com o profissional, pode falar isso com ele ou procurar outro. Trocar de psicólogo é comum e não significa que a terapia não é pra você."),
        ],
      },
      {
        titulo: "Onde fazer terapia",
        blocos: [
          p("Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, online, e você escolhe o valor dentro dessa faixa, sem precisar justificar. Todo profissional passa por uma aprovação antes de entrar. [Ver como funciona a terapia a valor social](/blog/terapia-barata)"),
          p("Fora da Margem, a porta de entrada do SUS é a Unidade Básica de Saúde do seu bairro, e o CAPS atende sem precisar de encaminhamento. Muitas faculdades de psicologia têm clínicas-escola, com atendimento feito por estudantes supervisionados por professores. A espera costuma ser maior, mas é um caminho real. [Ver serviços públicos presenciais e online](/redes-de-apoio)"),
          p("Se você está num momento muito difícil e precisa conversar agora, o CVV atende 24 horas pelo 188."),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "O que é terapia?",
        resposta:
          "É um acompanhamento feito por um profissional preparado, em geral um psicólogo, em que você fala sobre o que sente, pensa e vive. Tem método, sigilo e não é o lugar de receber julgamento nem conselho pronto.",
      },
      {
        pergunta: "Como é feita uma terapia?",
        resposta:
          "Em sessões de 40 a 60 minutos, presenciais ou online, em geral uma vez por semana no começo. Na primeira, vocês se conhecem e o psicólogo pergunta o que te trouxe até ali. Você não precisa chegar com nada preparado.",
      },
      {
        pergunta: "Qual a diferença entre psicólogo e terapeuta?",
        resposta:
          "Psicólogo é formado em psicologia e tem registro no CRP. Terapeuta é um nome amplo, que qualquer pessoa pode usar. Por isso vale conferir o registro de quem vai te atender.",
      },
      {
        pergunta: "Quais são os tipos de terapia?",
        resposta:
          "As abordagens mais conhecidas no Brasil são a terapia cognitivo-comportamental, a psicanálise, as abordagens humanistas, como a Gestalt-terapia, e a terapia sistêmica. Nenhuma é a certa pra todo mundo.",
      },
      {
        pergunta: "O que eu falo na terapia fica em sigilo?",
        resposta:
          "Fica. O sigilo é um dever do psicólogo, previsto no Código de Ética da profissão. Ele só pode ser quebrado em situações muito específicas, como risco sério à vida, e só no que for estritamente necessário.",
      },
      {
        pergunta: "Quanto custa fazer terapia?",
        resposta:
          "Depende do profissional. Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e você escolhe o valor dentro da faixa. Pelo SUS e em clínicas-escola de faculdades, o atendimento é gratuito, com espera maior.",
      },
    ],
    imagem: true,
    imagemAlt: "Mulher sentada à mesa em videochamada com um terapeuta pelo notebook.",
    imagemCard: true,
  },
  // Guia de abstinência (06/11/2026), escrito depois da pesquisa dos 10 primeiros do Google (docs/pesquisas-blog/
  // sintomas-de-abstinencia.md). Formato dos títulos: perguntas (os guias alternam com o afirmativo pra comparar,
  // ver .claude/skills/pesquisa-serp-blog). Prazos e sintomas batem com os guias de cada substância.
  // Mesma exceção de copy dos outros guias.
  {
    slug: "sintomas-de-abstinencia",
    publicadoEm: "2026-11-06",
    atualizadoEm: "2026-11-06",
    title: "Sintomas de abstinência: quanto duram e quando é perigoso | Margem",
    descricao:
      "Entenda os sintomas de abstinência de álcool, cigarro, maconha, cocaína, calmantes e opioides, quanto tempo duram, quando é emergência e onde buscar apoio.",
    h1: "Sintomas de abstinência: o que são, quanto tempo duram e quando é perigoso",
    abertura:
      "Talvez você tenha parado ou diminuído o uso e o corpo esteja reclamando: tremor, suor, insônia, irritação, uma vontade que não larga. Talvez seja alguém próximo de você. Isso tem nome, abstinência, e não é fraqueza nem falta de força de vontade: é o corpo se reajustando sem uma substância com que ele já estava acostumado. Na maior parte das vezes, passa. Em alguns casos, pede cuidado médico.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    secoes: [
      {
        titulo: "O que é abstinência?",
        blocos: [
          p("É o conjunto de sintomas que aparece quando alguém para ou diminui de repente uma substância que vinha usando com frequência. Com o uso repetido, o corpo e o cérebro se adaptam a funcionar com ela. Quando ela falta, leva um tempo pra se reorganizar, e é nesse tempo que vêm os sintomas."),
          p("Isso pode acontecer com álcool, cigarro, vape, maconha, cocaína, crack e outras drogas, e também com remédios de uso contínuo, como calmantes e alguns analgésicos fortes. Quando alguém diz que uma pessoa está com abstinência, é disso que está falando."),
          p("Abstinência e fissura andam juntas, mas não são a mesma coisa. A abstinência é o mal-estar do corpo e do humor nos dias ou semanas depois de parar. A fissura é a vontade forte de usar, que pode vir durante a abstinência e também voltar meses depois, diante de um lugar, uma pessoa ou uma emoção que lembram o uso."),
        ],
      },
      {
        titulo: "Quais são os sintomas de abstinência?",
        blocos: [
          p("Eles mudam de acordo com a substância, a quantidade, o tempo de uso e a saúde de cada pessoa. Os mais comuns no corpo são:"),
          {
            tipo: "lista",
            itens: [
              "Tremor, principalmente nas mãos",
              "Suor e calafrio",
              "Enjoo, vômito e diarreia",
              "Dor de cabeça e dor no corpo",
              "Coração acelerado",
              "Cansaço ou sono demais, ou dificuldade pra dormir",
              "Mudança no apetite",
            ],
          },
          p("E no humor e na cabeça:"),
          {
            tipo: "lista",
            itens: [
              "Ansiedade e inquietação",
              "Irritação e raiva",
              "Tristeza e desânimo",
              "Dificuldade de concentração",
              "Vontade forte de usar",
            ],
          },
          p("Se aparecer uma tristeza muito pesada ou pensamentos de morte, vale buscar um profissional o quanto antes. Se precisa conversar agora, o CVV atende 24 horas pelo 188."),
        ],
      },
      {
        titulo: "Como é a abstinência de cada substância?",
        blocos: [
          p("Os prazos abaixo são uma média. Cada corpo tem seu tempo, e quem usa mais de uma substância pode sentir uma mistura de sintomas."),
          {
            tipo: "tabela",
            legenda: "Quando a abstinência costuma começar, quanto tempo dura e se parar de repente pede acompanhamento médico, por substância",
            colunas: ["Substância", "Quando começa", "Quanto tempo costuma durar", "Parar de repente pede acompanhamento médico?"],
            linhas: [
              ["Álcool", "De 6 a 12 horas depois da última dose", "De 3 a 7 dias, e alguns sintomas podem levar mais tempo", "Sim, quando o uso é diário ou quase diário há bastante tempo"],
              ["Calmantes e remédios pra dormir", "Depende do remédio, de algumas horas a alguns dias", "Pode levar semanas", "Sim. Costumam ser retirados aos poucos, com orientação médica"],
              ["Opioides, como morfina, codeína e tramadol", "Algumas horas depois da última dose", "Os sintomas mais fortes costumam passar em cerca de uma semana", "Sim. O médico pode indicar remédios que aliviam"],
              ["Cigarro, vape e pod", "Nas primeiras horas", "Mais forte nos primeiros dias, melhora em algumas semanas", "Não costuma ser perigoso, mas o tratamento ajuda a passar"],
              ["Maconha", "De 24 a 48 horas depois do último uso", "De duas a três semanas quando o uso era intenso, e o sono pode levar mais", "Não costuma ser perigoso"],
              ["Cocaína e crack", "Pouco depois do último uso", "De várias semanas a alguns meses", "Não costuma trazer risco físico, mas a queda no humor merece atenção"],
            ],
          },
          p("Se você quer entender uma delas mais a fundo: [Ler sobre como parar de beber](/blog/como-parar-de-beber) [Ler sobre como parar de fumar cigarro](/blog/como-parar-de-fumar) [Ler sobre como parar de fumar maconha](/blog/como-parar-de-fumar-maconha) [Ler sobre como parar de usar cocaína](/blog/como-parar-de-usar-cocaina)"),
        ],
      },
      {
        titulo: "Qual a pior fase da abstinência?",
        blocos: [
          p("Pra maioria das substâncias, os primeiros dias são os mais difíceis. No álcool, os sintomas costumam ficar mais fortes entre o primeiro e o terceiro dia. No cigarro e na maconha, também nos primeiros dias. Depois disso, o corpo tende a melhorar aos poucos."),
          p("O humor e o sono podem demorar mais do que o corpo pra voltar ao normal, principalmente depois de cocaína e crack. E a fissura pode aparecer de novo bem depois de os outros sintomas terem passado. Isso não quer dizer que você voltou pra estaca zero."),
        ],
      },
      {
        titulo: "Quanto tempo dura a abstinência de remédio?",
        blocos: [
          p("Depende do remédio, da dose e de há quanto tempo você toma. A abstinência de calmantes e remédios pra dormir, como clonazepam e diazepam, pode durar semanas, e parar de repente pode causar convulsão. Por isso eles costumam ser retirados aos poucos."),
          p("Antidepressivos e outros remédios de uso contínuo também podem causar sintomas quando são interrompidos de uma vez, como tontura, enjoo e irritação. Se você quer parar ou diminuir um remédio receitado, converse antes com quem receitou. Se não tem mais contato com essa pessoa, um psiquiatra ou o médico da Unidade Básica de Saúde pode montar o plano com você."),
        ],
      },
      {
        titulo: "A abstinência pode ser perigosa?",
        blocos: [
          p("Na maioria das vezes, ela é muito desconfortável, mas não coloca a vida em risco. As exceções são o álcool, quando o uso é diário ou quase diário há bastante tempo, e os calmantes e remédios pra dormir: parar de repente pode causar convulsão e um estado de confusão grave. Nesses casos, o ideal é conversar com um profissional de saúde antes de parar, ou logo no começo."),
          p("A abstinência de opioides não costuma ser perigosa pro corpo, mas vômito e diarreia fortes podem desidratar, e o médico pode indicar remédios que aliviam. Na abstinência de cocaína e crack, o maior cuidado é com a queda no humor."),
          p("Também merece atenção quem tem problema no coração, convulsão em outra época, outra doença séria, está grávida ou já teve abstinência forte antes."),
        ],
      },
      {
        titulo: "O que ajuda a passar a abstinência?",
        blocos: [
          p("Quando não há sinal de risco, alguns cuidados aliviam os dias mais difíceis:"),
          {
            tipo: "lista",
            itens: [
              "Beber água ao longo do dia e comer alguma coisa leve, mesmo sem fome",
              "Manter horários pra dormir e acordar, mesmo que o sono demore a vir",
              "Ficar num lugar calmo e com alguém por perto, principalmente nos primeiros dias",
              "Fazer alguma atividade leve, como uma caminhada curta",
              "Contar pra uma pessoa de confiança o que você está passando",
              "Ter um plano pra quando a vontade apertar: com quem falar, pra onde ir, o que fazer até a onda baixar",
              "Evitar trocar uma substância por outra, como beber pra conseguir dormir",
            ],
          },
          p("Um profissional pode deixar esse caminho mais leve. Pra algumas substâncias, existem remédios que aliviam os sintomas, e eles sempre precisam de avaliação médica. [Ver como funciona a consulta com psiquiatra a valor social](/blog/psiquiatra-barato)"),
        ],
      },
      {
        titulo: "Quais sinais de abstinência são emergência?",
        blocos: [
          {
            tipo: "lista",
            itens: [
              "Convulsão",
              "Confusão, sem saber onde está ou sem reconhecer as pessoas",
              "Ver ou ouvir coisas que não estão ali",
              "Febre ou corpo muito quente",
              "Tremor muito forte com agitação intensa",
              "Dor ou aperto no peito, ou coração muito acelerado",
              "Vômito ou diarreia que não param",
              "Pensamentos de morte ou de se machucar",
            ],
          },
          p("Nesses casos, ligue para o SAMU no 192 ou procure uma UPA ou um pronto-socorro. Se puder, diga o que a pessoa usava e quando parou: isso ajuda no atendimento. Enquanto espera, não deixe a pessoa sozinha."),
        ],
      },
      {
        titulo: "Como ajudar alguém que está em abstinência?",
        blocos: [
          p("Ficar perto já ajuda muito. Ofereça água e comida leve, deixe o ambiente calmo e fique atento aos sinais de emergência, principalmente se a pessoa bebia todos os dias ou tomava calmantes."),
          p("A irritação e a tristeza fazem parte da abstinência. Sermão, briga e cobrança nesse momento costumam pesar mais do que ajudar. Escutar, lembrar que vai passar e mostrar os caminhos de apoio quando ela estiver aberta costuma fazer mais diferença."),
          p("Cuidar de você também conta. O Al-Anon e o Nar-Anon reúnem familiares e amigos de pessoas que usam álcool e outras drogas, sem custo, e uma terapia pra você também é cuidado."),
        ],
      },
      {
        titulo: "E se eu voltar a usar?",
        blocos: [
          p("Voltar a usar pra aliviar a abstinência é comum e não apaga o que você já construiu. Pode ser um sinal de que você precisa de mais apoio nessa fase, e não de que não consegue."),
          p("Um cuidado importante: depois de alguns dias sem usar, o corpo perde a tolerância. A quantidade de antes pode ser demais, principalmente com álcool, calmantes e opioides. Começar com menos, não misturar substâncias e não usar sozinho reduz esse risco. [Ler sobre redução de danos](/blog/reducao-de-danos)"),
        ],
      },
      {
        titulo: "Onde encontrar apoio na abstinência?",
        blocos: [
          p("Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Tudo online, e você escolhe o valor dentro da faixa. O que você conta fica em sigilo, e conversar sobre o seu uso não leva a internação. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
          p("Fora da Margem, o CAPS AD atende pelo SUS sem encaminhamento, a Unidade Básica de Saúde pode fazer o primeiro acolhimento e ajudar a parar de fumar, e os Alcoólicos Anônimos e os Narcóticos Anônimos têm reuniões presenciais e online, sem custo. [Ver serviços públicos presenciais e online](/redes-de-apoio) [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188. Numa emergência de saúde, o SAMU atende no 192."),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Quanto tempo dura a abstinência?",
        resposta:
          "Depende da substância. No álcool, costuma durar de 3 a 7 dias. No cigarro e na maconha, melhora em algumas semanas. Na cocaína e no crack, pode durar de várias semanas a alguns meses. A vontade de usar pode voltar mesmo depois disso.",
      },
      {
        pergunta: "Qual a pior fase da abstinência?",
        resposta:
          "Pra maioria das substâncias, os primeiros dias. Depois o corpo tende a melhorar aos poucos, mas o humor e o sono podem demorar mais pra voltar ao normal.",
      },
      {
        pergunta: "Quanto tempo dura a abstinência de remédio?",
        resposta:
          "Depende do remédio, da dose e do tempo de uso. A de calmantes e remédios pra dormir pode durar semanas, e parar de repente pode causar convulsão. Converse com quem receitou antes de parar ou diminuir.",
      },
      {
        pergunta: "A abstinência pode matar?",
        resposta:
          "A de álcool, quando o uso é diário ou quase diário há bastante tempo, e a de calmantes podem ser graves e pedem acompanhamento médico. Na maioria das outras substâncias, a abstinência é muito desconfortável, mas não costuma colocar a vida em risco.",
      },
      {
        pergunta: "O que fazer para passar a abstinência?",
        resposta:
          "Beber água, comer algo leve, manter horários de sono, ficar num lugar calmo e com alguém por perto. Um profissional pode indicar remédios que aliviam, e convulsão, confusão ou febre são emergência: ligue para o SAMU no 192.",
      },
    ],
    imagem: true,
    imagemAlt: "Homem sentado a uma mesa, com a mão na testa e os olhos fechados, diante de um prato com sanduíche e batata chips e uma garrafa de água.",
    imagemCard: true,
  },
  // Guia de opioides (06/11/2026), escrito depois da pesquisa dos 10 primeiros do Google (docs/pesquisas-blog/
  // opioides.md). Formato dos títulos: afirmativo (o anterior, sintomas-de-abstinencia, usou perguntas).
  // Prazos e cuidados da abstinência batem com os guias de abstinência e de como parar de usar drogas.
  // Mesma exceção de copy dos outros guias.
  {
    slug: "opioides",
    publicadoEm: "2026-11-06",
    atualizadoEm: "2026-11-06",
    title: "Opioides: o que são, efeitos, riscos e abstinência | Margem",
    descricao:
      "Entenda o que são opioides, quais são os mais comuns, os efeitos, a abstinência, os sinais de overdose e onde buscar apoio sem julgamento.",
    h1: "Opioides: o que são, quais são os mais comuns, riscos e onde buscar apoio",
    abertura:
      "Talvez um médico tenha receitado um opioide e você queira entender o que está tomando. Talvez você esteja usando mais do que devia, ou sem receita, e já sinta falta quando atrasa uma dose. Ou talvez seja alguém próximo de você. Opioides são remédios importantes contra a dor e, ao mesmo tempo, pedem cuidado. Nada disso é falta de caráter: tem a ver com o efeito da substância no corpo, e existem caminhos pra cada uma dessas situações.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    secoes: [
      {
        titulo: "O que são opioides",
        blocos: [
          p("Opioides são substâncias que agem no cérebro e na medula diminuindo a sensação de dor. Também dão sono, relaxamento e, em algumas pessoas, uma sensação forte de bem-estar."),
          p("Alguns vêm da papoula, como a morfina e a codeína. Outros são modificados em laboratório a partir deles, como a oxicodona e a heroína. E outros são feitos inteiramente em laboratório, como o tramadol, a metadona e o fentanil. Opiáceo é o nome dos que vêm direto da papoula. Opioide é o nome do grupo todo."),
          p("A maioria é remédio, vendido só com receita especial, que fica retida na farmácia. A heroína não tem uso médico no Brasil."),
        ],
      },
      {
        titulo: "Os opioides mais comuns, dos mais fracos aos mais fortes",
        blocos: [
          {
            tipo: "tabela",
            legenda: "Opioides mais comuns, do mais fraco ao mais forte, e onde costumam aparecer",
            colunas: ["Opioide", "Força", "Onde costuma aparecer"],
            linhas: [
              ["Codeína", "Mais fraco", "Remédios pra dor e pra tosse, muitas vezes junto com paracetamol"],
              ["Tramadol", "Mais fraco", "Remédios pra dor moderada"],
              ["Morfina", "Forte", "Dor intensa, como depois de cirurgia, em câncer e em cuidados paliativos"],
              ["Oxicodona", "Forte", "Dor intensa ou que dura muito tempo"],
              ["Metadona", "Forte", "Dor intensa que dura muito tempo e tratamento de quem quer parar outros opioides"],
              ["Fentanil", "Muito forte, muitas vezes mais que a morfina", "Anestesia e dor intensa, em injeção ou adesivo"],
              ["Heroína", "Muito forte", "Não tem uso médico no Brasil"],
            ],
          },
          p("Mais fraco não quer dizer sem risco. Codeína e tramadol também podem causar dependência e abstinência, principalmente em doses altas ou por muito tempo."),
        ],
      },
      {
        titulo: "A diferença entre um analgésico comum e um opioide",
        blocos: [
          p("Todo opioide é um analgésico, mas nem todo analgésico é um opioide. Dipirona, paracetamol e ibuprofeno são analgésicos comuns: aliviam a dor de outro jeito, não dão a sensação de bem-estar dos opioides e não causam esse tipo de dependência. Isso não quer dizer que não tenham riscos. Em dose alta, o paracetamol pode fazer mal ao fígado, por exemplo."),
          p("Alguns remédios juntam os dois num comprimido só, como paracetamol com codeína. Se você não sabe se o seu remédio tem opioide, a bula e o farmacêutico respondem. Uma pista: os que têm costumam exigir receita especial."),
        ],
      },
      {
        titulo: "Pra que servem os opioides",
        blocos: [
          p("Pra dor moderada e intensa: depois de cirurgia, fratura ou queimadura, em câncer, em cuidados paliativos e em algumas dores que duram muito tempo. Também são usados na anestesia e, em alguns casos, contra tosse."),
          p("Usados com acompanhamento médico, são seguros e muito importantes. O medo de opioide também faz mal: tem gente que deixa de tratar uma dor forte por receio de ficar dependente. Se esse é o seu caso, vale conversar sobre isso com quem receitou."),
        ],
      },
      {
        titulo: "Os efeitos e os efeitos colaterais dos opioides",
        blocos: [
          p("Além de aliviar a dor, os opioides costumam causar:"),
          {
            tipo: "lista",
            itens: [
              "Sono e moleza",
              "Prisão de ventre",
              "Enjoo e vômito",
              "Coceira",
              "Pupilas pequenas",
              "Confusão, principalmente em pessoas mais velhas",
            ],
          },
          p("O efeito mais perigoso é a respiração ficar lenta demais. Esse risco aumenta com doses altas, com opioides mais fortes e quando eles são misturados com álcool, calmantes como clonazepam e diazepam, remédios pra dormir ou outros opioides."),
        ],
      },
      {
        titulo: "Tomar opioide com receita e o risco de dependência",
        blocos: [
          p("Usar opioide por alguns dias pra uma dor forte, com acompanhamento médico, raramente leva à dependência. O risco cresce com o uso por semanas ou meses, com doses altas e quando o remédio passa a ser usado pra outras coisas além da dor."),
          p("Com o uso contínuo, o corpo se acostuma e o mesmo efeito pede uma dose maior. Isso se chama tolerância, e pode acontecer com qualquer pessoa que usa por um tempo. Ter tolerância não quer dizer, sozinho, que o uso virou um problema. Alguns sinais de que vale conversar com alguém:"),
          {
            tipo: "lista",
            itens: [
              "Tomar mais do que foi receitado, ou por mais tempo",
              "Usar pra dormir, pra acalmar a ansiedade ou pra aguentar o dia, e não só pra dor",
              "Ficar mal quando atrasa uma dose",
              "Procurar receita com mais de um médico ou usar remédio de outra pessoa",
              "Esconder quanto está usando",
              "Querer diminuir e não conseguir",
            ],
          },
        ],
      },
      {
        titulo: "A abstinência de opioides e o cuidado ao parar",
        blocos: [
          p("Quando alguém que usa opioide com frequência para ou diminui de repente, o corpo reage. Os sintomas costumam começar algumas horas depois da última dose, e os mais fortes passam em cerca de uma semana. O sono e a vontade de usar podem levar mais tempo."),
          {
            tipo: "lista",
            itens: [
              "Dor no corpo e nos ossos",
              "Diarreia, cólica, enjoo e vômito",
              "Nariz escorrendo, olhos lacrimejando e muitos bocejos",
              "Suor, arrepios e calafrio",
              "Ansiedade, irritação e insônia",
              "Vontade forte de usar",
            ],
          },
          p("A abstinência de opioides é muito desconfortável, mas não costuma ser perigosa pro corpo. Vômito e diarreia fortes podem desidratar, e o médico pode indicar remédios que aliviam. Se você toma opioide receitado, não pare nem mude a dose por conta própria: quem receitou pode diminuir aos poucos com você. Se você está grávida, converse com um profissional antes de mudar qualquer coisa, porque parar de repente também afeta o bebê."),
          p("Se aparecer uma tristeza muito pesada ou pensamentos de morte, vale buscar um profissional o quanto antes. Se precisa conversar agora, o CVV atende 24 horas pelo 188. [Ler sobre sintomas de abstinência](/blog/sintomas-de-abstinencia)"),
        ],
      },
      {
        titulo: "Os sinais de overdose de opioide e o que fazer",
        blocos: [
          {
            tipo: "lista",
            itens: [
              "A pessoa não acorda ou não responde, mesmo chamando alto",
              "Respiração muito lenta, fraca, parada ou com um ronco estranho",
              "Lábios ou unhas arroxeados",
              "Pupilas muito pequenas",
              "Pele fria ou pálida",
            ],
          },
          p("Nesses casos, ligue para o SAMU no 192 na hora e, se puder, diga o que foi usado. Os serviços de emergência têm um remédio, a naloxona, que pode reverter a overdose de opioide, por isso ligar rápido faz diferença. Enquanto espera, chame a pessoa pelo nome e não deixe ela sozinha. Se ela estiver desacordada e respirando, deixar de lado ajuda a evitar que engasgue com vômito."),
          p("Mesmo que a pessoa melhore, ela precisa ser avaliada: o efeito de alguns opioides dura mais do que o do remédio que reverte a overdose."),
        ],
      },
      {
        titulo: "Como usar opioides com menos risco",
        blocos: [
          p("Nem toda pessoa que usa quer ou consegue parar agora, e dá pra buscar cuidado do jeito que você está. Usar com menos risco também é um caminho, e se chama [redução de danos](/blog/reducao-de-danos). Risco menor não é risco zero, mas alguns cuidados fazem diferença:"),
          {
            tipo: "lista",
            itens: [
              "Não misturar com álcool, calmantes, remédios pra dormir ou outros opioides",
              "Não usar sozinho e estar com alguém de confiança que saiba o que fazer numa emergência",
              "Começar com pouco e esperar, principalmente com uma substância ou um remédio novo",
              "Depois de alguns dias sem usar, começar com bem menos: o corpo perde a tolerância, e a quantidade de antes pode ser demais",
              "Desconfiar de comprimido comprado sem receita: a dose e a composição podem não ser as que dizem",
              "Não compartilhar seringa nem agulha",
              "Guardar o remédio longe de crianças e de outras pessoas da casa",
              "Não dirigir depois de usar",
            ],
          },
        ],
      },
      {
        titulo: "O tratamento pro uso de opioides",
        blocos: [
          p("Existe tratamento, e ele não começa necessariamente com internação. Na maior parte das vezes, o cuidado acontece com consultas, terapia, CAPS AD e grupos de apoio. A internação costuma ser indicada em situações mais graves, como risco à vida ou crise de saúde mental."),
          p("Pra opioides, existem remédios que ajudam a passar a abstinência e a evitar recaídas. Alguns, como a metadona e a buprenorfina, ocupam o lugar do opioide de forma controlada e são diminuídos aos poucos ou mantidos por um tempo. No Brasil, esse tratamento ainda não está disponível em todo lugar, e quem avalia se faz sentido é o médico. [Ver como funciona a consulta com psiquiatra a valor social](/blog/psiquiatra-barato)"),
          p("Se o uso começou por causa de uma dor, a dor também precisa de cuidado. Parar o remédio sem tratar o que dói costuma não se sustentar. A terapia ajuda com o que vem junto, como ansiedade, insônia e o que o uso estava aliviando. Conversar com psicólogo ou psiquiatra sobre o seu uso não leva a internação, e o que você conta fica em sigilo. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
        ],
      },
      {
        titulo: "Como ajudar alguém que usa opioides",
        blocos: [
          p("Você não controla a decisão da outra pessoa, mas pode fazer diferença. Ajuda falar do que você está vendo, sem acusação, escutar mais do que aconselhar e mostrar os caminhos de apoio quando ela estiver aberta. Brigas, ameaças e humilhação costumam afastar, não aproximar."),
          p("Vale também conhecer os sinais de overdose e o que fazer, principalmente se a pessoa mistura opioide com álcool ou calmantes. Cuidar de você também conta. O Nar-Anon reúne familiares e amigos de pessoas que usam drogas, sem custo, e uma terapia pra você também é cuidado, mesmo que a outra pessoa não queira buscar ajuda agora."),
        ],
      },
      {
        titulo: "Onde encontrar apoio",
        blocos: [
          p("Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Tudo online, e você escolhe o valor dentro da faixa."),
          p("Fora da Margem, o CAPS AD atende pelo SUS sem encaminhamento, a Unidade Básica de Saúde pode fazer o primeiro acolhimento, e os Narcóticos Anônimos têm reuniões presenciais e online, sem custo. [Ver serviços públicos presenciais e online](/redes-de-apoio) [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188. Numa emergência de saúde, o SAMU atende no 192."),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Quais são as drogas opioides?",
        resposta:
          "Os mais comuns são codeína, tramadol, morfina, oxicodona, metadona e fentanil, que são remédios vendidos com receita especial, e a heroína, que não tem uso médico no Brasil.",
      },
      {
        pergunta: "Quais são os opioides mais fortes?",
        resposta:
          "Entre os mais usados, o fentanil é o mais forte, muitas vezes mais que a morfina. Morfina, oxicodona e metadona também são fortes. Codeína e tramadol são os mais fracos, mas também podem causar dependência.",
      },
      {
        pergunta: "Qual a diferença entre analgésico e opioide?",
        resposta:
          "Todo opioide é um analgésico, mas nem todo analgésico é opioide. Dipirona, paracetamol e ibuprofeno são analgésicos comuns e não causam o mesmo tipo de dependência. Os opioides são mais fortes e pedem receita especial.",
      },
      {
        pergunta: "O Tramal é morfina?",
        resposta:
          "Não. Tramal é um dos nomes comerciais do tramadol, que é um opioide mais fraco que a morfina. Mesmo assim, pode causar dependência e abstinência, e a dose deve ser a que o médico receitou.",
      },
      {
        pergunta: "Opioide pode matar?",
        resposta:
          "Pode, principalmente em dose alta ou misturado com álcool e calmantes, porque a respiração fica lenta demais. Se a pessoa não acorda, respira muito devagar ou está com os lábios arroxeados, ligue para o SAMU no 192.",
      },
    ],
    imagem: true,
    imagemAlt: "Mão segurando um pequeno frasco de vidro com líquido transparente, com um quarto claro e plantas desfocados ao fundo.",
    imagemCard: true,
  },
  // Guia de ketamina (07/11/2026), escrito depois da pesquisa dos 10 primeiros do Google (docs/pesquisas-blog/
  // ketamina.md). Formato dos títulos: perguntas (o anterior, opioides, usou afirmativos).
  // Mesma exceção de copy dos outros guias.
  {
    slug: "ketamina",
    publicadoEm: "2026-11-07",
    atualizadoEm: "2026-11-07",
    title: "Ketamina: o que é, para que serve, efeitos e riscos | Margem",
    descricao:
      "Entenda o que é ketamina (cetamina), para que serve na medicina e na depressão, os efeitos, os riscos do uso fora do hospital e onde buscar apoio sem julgamento.",
    h1: "Ketamina: o que é, para que serve, efeitos, riscos e onde buscar apoio",
    abertura:
      "Talvez você tenha visto a ketamina numa notícia e queira entender o que ela é. Talvez um médico tenha falado dela pra tratar uma depressão. Talvez você use em festa, ou já esteja usando mais do que gostaria. Ou talvez seja alguém próximo de você. A ketamina é um remédio importante no hospital e, fora dele, pede cuidado. Aqui a gente explica as duas coisas, sem julgamento, e mostra onde encontrar apoio.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    secoes: [
      {
        titulo: "O que é ketamina?",
        blocos: [
          p("A ketamina, também escrita cetamina ou quetamina, é um anestésico. Foi criada nos anos 1960 e é usada até hoje em hospitais, em cirurgias, em emergências e pra aliviar dor forte. Ela é chamada de anestésico dissociativo porque, além de tirar a dor, dá a sensação de que a mente se separa do corpo e do ambiente."),
          p("Como remédio, no Brasil, ela vem em líquido pra injeção, com nomes comerciais como Ketamin e Cetamin. É um medicamento controlado, que só pode ser usado com receita e acompanhamento. Fora do hospital, costuma circular em pó, cheirado, e também é conhecida como \"K\" ou \"Special K\"."),
          p("Ela também é usada em veterinária, inclusive em animais grandes, e é por isso que tanta gente fala em \"remédio de cavalo\". A substância é a mesma, mas a ketamina desviada de clínicas veterinárias ou feita fora de qualquer controle pode vir com outra concentração ou misturada com outras coisas."),
        ],
      },
      {
        titulo: "Pra que é indicada a ketamina?",
        blocos: [
          {
            tipo: "lista",
            itens: [
              "Anestesia em cirurgias e exames, principalmente quando é importante manter a respiração e a pressão estáveis",
              "Sedação em emergências e em UTI",
              "Alívio de dor forte, em doses menores",
              "Tratamento de depressão que não melhorou com outros remédios, em clínica e com acompanhamento",
            ],
          },
          p("Nesses usos, quem aplica é um profissional, a dose é calculada pra pessoa e alguém acompanha a pressão, o coração e a respiração o tempo todo."),
        ],
      },
      {
        titulo: "Como a ketamina é usada no tratamento da depressão?",
        blocos: [
          p("Em algumas pessoas com depressão que não melhorou com pelo menos dois antidepressivos, ou com pensamentos de morte muito fortes, a ketamina pode aliviar os sintomas em horas ou dias, bem mais rápido que os antidepressivos comuns."),
          p("No Brasil, existe a escetamina em spray nasal, aprovada pela Anvisa pra esses casos. Ela é aplicada no consultório ou na clínica, junto com um antidepressivo, e a pessoa fica em observação depois de cada sessão. Alguns psiquiatras também usam a ketamina na veia, fora do que está escrito na bula. Nos dois casos, o efeito costuma diminuir com o tempo e o tratamento pede várias sessões, então não é uma solução de uma vez só."),
          p("Esse tratamento não serve pra todo mundo. Pressão alta sem controle, alguns problemas no coração e histórico de psicose, por exemplo, pedem uma avaliação cuidadosa. Usar ketamina por conta própria pra se tratar não é a mesma coisa: sem a dose certa, o ambiente certo e alguém acompanhando, os riscos são outros."),
          p("Se você está com depressão e os remédios não estão ajudando, um psiquiatra pode avaliar quais caminhos fazem sentido pra você. [Ver como funciona a consulta com psiquiatra a valor social](/blog/psiquiatra-barato)"),
        ],
      },
      {
        titulo: "O que a ketamina faz no cérebro?",
        blocos: [
          p("A ketamina bloqueia um dos receptores do glutamato, uma substância que o cérebro usa pra passar mensagens entre os neurônios. Com isso, a comunicação entre o que o corpo sente e o que a mente percebe fica alterada: a dor diminui, o tempo e o espaço parecem diferentes e a pessoa pode sentir que está fora do próprio corpo."),
          p("Esse mesmo mecanismo parece ajudar o cérebro a formar novas conexões, e é isso que os pesquisadores estudam no tratamento da depressão."),
        ],
      },
      {
        titulo: "Quais são os efeitos e os efeitos colaterais da ketamina?",
        blocos: [
          p("Cheirada, o efeito costuma começar em poucos minutos e durar cerca de uma hora, mas a pessoa pode seguir confusa ou cansada por mais algumas horas. Os efeitos mais comuns são:"),
          {
            tipo: "lista",
            itens: [
              "Sensação de leveza, de flutuar ou de estar sonhando",
              "Percepção diferente do tempo, do espaço, dos sons e das luzes",
              "Dificuldade de se mexer, de manter o equilíbrio e de falar",
              "Dormência e pouca sensação de dor",
              "Enjoo e vômito",
              "Coração acelerado e pressão alta",
              "Confusão e esquecimento do que aconteceu",
            ],
          },
          p("Em dose alta, a pessoa pode entrar no chamado K-hole: fica desligada do corpo e do ambiente, sem conseguir se mexer ou falar direito. Pra algumas pessoas é uma experiência muito assustadora, com medo, pânico ou sensação de estar morrendo. Também podem aparecer alucinações e pensamentos confusos, principalmente em quem já teve psicose."),
        ],
      },
      {
        titulo: "Ketamina causa dependência?",
        blocos: [
          p("Pode causar. O corpo se acostuma rápido, e com o uso frequente o mesmo efeito pede uma dose maior. Algumas pessoas passam a usar cada vez mais vezes e sentem uma vontade forte de usar quando ficam sem. Alguns sinais de que vale conversar com alguém:"),
          {
            tipo: "lista",
            itens: [
              "Usar com mais frequência ou em mais quantidade do que planejava",
              "Usar sozinho, pra dormir, pra aliviar tristeza ou ansiedade, e não só em festa",
              "Precisar de cada vez mais pra sentir o mesmo efeito",
              "Esquecer coisas, ter dificuldade de concentração ou perder compromissos",
              "Querer diminuir e não conseguir",
            ],
          },
          p("Quem para depois de um tempo usando com frequência costuma sentir vontade forte de usar, ansiedade, cansaço, tristeza e dificuldade pra dormir. Em geral não são sintomas perigosos pro corpo, mas podem ser difíceis de atravessar sem apoio. [Ler sobre sintomas de abstinência](/blog/sintomas-de-abstinencia)"),
          p("O uso frequente também pode machucar a bexiga. Os primeiros sinais são dor pra urinar, vontade de urinar o tempo todo e com urgência, sangue na urina e dor na barriga, embaixo do umbigo. Quando o uso para cedo, a bexiga costuma melhorar. Se continuar, o dano pode ficar. Se você notar algum desses sinais, procure um médico e conte que usa ketamina: isso muda o tratamento, e o que você conta fica em sigilo."),
        ],
      },
      {
        titulo: "Quando a ketamina é perigosa e o que fazer?",
        blocos: [
          p("Boa parte dos problemas graves com ketamina vem de acidentes. Como ela tira a dor, a coordenação e a noção do que está acontecendo, a pessoa pode cair, se queimar, se afogar ou ficar exposta em lugar inseguro sem conseguir reagir. O risco também cresce muito quando ela é misturada com álcool, calmantes como clonazepam e diazepam, opioides ou GHB, porque a respiração pode ficar lenta demais e a pessoa pode vomitar sem acordar."),
          p("Ligue para o SAMU no 192 se a pessoa:"),
          {
            tipo: "lista",
            itens: [
              "Não acorda ou não responde, mesmo chamando alto",
              "Respira com dificuldade, muito devagar ou com um ronco estranho",
              "Tem convulsão",
              "Sente dor no peito ou o coração muito disparado",
              "Está muito agitada, confusa ou com medo e não melhora",
            ],
          },
          p("Enquanto espera, não deixe a pessoa sozinha. Se ela estiver desacordada e respirando, deixar de lado ajuda a evitar que engasgue com vômito. Se puder, diga à equipe o que foi usado e se teve mistura. Se ela estiver assustada, mas acordada, um lugar calmo, com pouca luz e pouco barulho, e alguém de confiança falando com calma, costumam ajudar."),
        ],
      },
      {
        titulo: "Como usar ketamina com menos risco?",
        blocos: [
          p("Nem toda pessoa que usa quer ou consegue parar agora, e dá pra buscar cuidado do jeito que você está. Usar com menos risco também é um caminho, e se chama [redução de danos](/blog/reducao-de-danos). Risco menor não é risco zero, mas alguns cuidados fazem diferença:"),
          {
            tipo: "lista",
            itens: [
              "Não misturar com álcool, calmantes, opioides ou GHB",
              "Não usar sozinho e estar com alguém de confiança que não esteja usando",
              "Nunca usar perto de água, como banheira, piscina, mar ou rio",
              "Estar sentado ou deitado, num lugar seguro, antes de o efeito começar",
              "Começar com pouco e esperar, principalmente com uma ketamina nova",
              "Desconfiar da procedência: o pó pode ter outra concentração ou outra substância",
              "Não compartilhar canudo ou nota pra cheirar",
              "Dar intervalos entre um uso e outro, pra não aumentar a dose e pra poupar a bexiga",
              "Não dirigir depois de usar",
            ],
          },
        ],
      },
      {
        titulo: "Ketamina é crime?",
        blocos: [
          p("Usar ketamina com receita, num tratamento ou numa anestesia, não é crime. Fora disso, a ketamina está na lista de substâncias controladas do Ministério da Saúde, a mesma que define o que conta como droga pra Lei de Drogas. Por isso, ter ketamina sem receita pode ser enquadrado nessa lei."),
          p("Pra uso pessoal, a lei não prevê prisão: as medidas são advertência, serviços à comunidade ou curso educativo. Vender ou passar pra outra pessoa pode ser tratado como tráfico. A decisão do STF sobre uso pessoal vale só pra maconha. Se você passou por uma abordagem, vale buscar a Defensoria Pública ou um advogado. [Entender o que diz a Lei de Drogas](/blog/lei-de-drogas)"),
        ],
      },
      {
        titulo: "Qual é o tratamento pro uso de ketamina?",
        blocos: [
          p("Existe tratamento, e ele não começa necessariamente com internação. Na maior parte das vezes, o cuidado acontece com consultas, terapia, CAPS AD e grupos de apoio. A internação costuma ser indicada em situações mais graves, como risco à vida ou crise de saúde mental."),
          p("Não existe um remédio específico pro uso de ketamina. O médico pode ajudar com o que vem junto, como insônia, ansiedade, depressão e os problemas na bexiga. A terapia ajuda a entender o que o uso estava aliviando e a montar outro jeito de lidar com isso. Conversar com psicólogo ou psiquiatra sobre o seu uso não leva a internação, e o que você conta fica em sigilo. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
        ],
      },
      {
        titulo: "Como ajudar alguém que usa ketamina?",
        blocos: [
          p("Você não controla a decisão da outra pessoa, mas pode fazer diferença. Ajuda falar do que você está vendo, sem acusação, escutar mais do que aconselhar e mostrar os caminhos de apoio quando ela estiver aberta. Brigas, ameaças e humilhação costumam afastar, não aproximar."),
          p("Se vocês saem juntos, vale conhecer os sinais de emergência e combinar de não deixar ninguém sozinho. Cuidar de você também conta. O Nar-Anon reúne familiares e amigos de pessoas que usam drogas, sem custo, e uma terapia pra você também é cuidado, mesmo que a outra pessoa não queira buscar ajuda agora."),
        ],
      },
      {
        titulo: "Onde encontrar apoio?",
        blocos: [
          p("Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Tudo online, e você escolhe o valor dentro da faixa."),
          p("Fora da Margem, o CAPS AD atende pelo SUS sem encaminhamento, a Unidade Básica de Saúde pode fazer o primeiro acolhimento, e os Narcóticos Anônimos têm reuniões presenciais e online, sem custo. [Ver serviços públicos presenciais e online](/redes-de-apoio) [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188. Numa emergência de saúde, o SAMU atende no 192."),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Ketamina e cetamina são a mesma coisa?",
        resposta:
          "Sim. Ketamina, cetamina e quetamina são nomes da mesma substância. A escetamina é uma forma derivada dela, usada no tratamento da depressão.",
      },
      {
        pergunta: "A cetamina é um opioide?",
        resposta:
          "Não. A ketamina é um anestésico dissociativo e age de outro jeito no cérebro. Mas misturar ketamina com opioides, álcool ou calmantes aumenta o risco de a respiração ficar lenta demais.",
      },
      {
        pergunta: "Ketamina é sedativo?",
        resposta:
          "Ela é usada pra sedação no hospital, mas não é um calmante como o clonazepam. É um anestésico dissociativo: além de dar sono em dose alta, muda a percepção do corpo e do ambiente.",
      },
      {
        pergunta: "O que aconteceu com Matthew Perry e a ketamina?",
        resposta:
          "O ator de Friends morreu em 2023. A autópsia apontou os efeitos agudos da ketamina como causa da morte, com o afogamento entre os fatores. Ele fazia tratamento com ketamina pra depressão, mas a última sessão tinha sido dias antes e não explicava a quantidade encontrada. É um exemplo de como a ketamina perto da água e sem acompanhamento pode ser perigosa.",
      },
      {
        pergunta: "Ketamina pode matar?",
        resposta:
          "Pode, principalmente por acidentes, como quedas e afogamento, e quando é misturada com álcool, calmantes ou opioides. Se a pessoa não acorda, respira com dificuldade ou tem convulsão, ligue para o SAMU no 192.",
      },
    ],
    imagem: true,
    imagemAlt: "Saquinho plástico com pó branco ao lado de um frasco de vidro com líquido transparente e rótulo prateado, sobre uma mesa de madeira, com um ambiente claro e plantas desfocados ao fundo.",
    imagemCard: true,
  },
  // Guia de MDMA (07/11/2026), escrito depois da pesquisa dos 10 primeiros do Google (docs/pesquisas-blog/
  // mdma.md). Formato dos títulos: afirmativo (o anterior, ketamina, usou perguntas).
  // Efeitos, riscos e misturas conferidos com o NIDA e o MSD. Mesma exceção de copy dos outros guias.
  {
    slug: "mdma",
    publicadoEm: "2026-11-07",
    atualizadoEm: "2026-11-07",
    title: "MDMA, bala e MD: o que é, efeitos e riscos | Margem",
    descricao:
      "Entenda o que é MDMA, a diferença entre bala, MD, molly e MDA, os efeitos, os riscos, como reduzir danos, o que fazer se alguém passar mal e onde buscar apoio.",
    h1: "MDMA, bala e MD: o que é, efeitos, riscos e como reduzir danos",
    abertura:
      "Talvez você vá usar bala ou MD numa festa e queira saber o que está tomando. Talvez já tenha usado e esteja se sentindo estranho nos dias seguintes. Talvez esteja usando mais vezes do que gostaria. Ou talvez seja alguém próximo de você. Aqui a gente explica o que é o MDMA, o que ele faz no corpo e como diminuir os riscos, sem julgamento e sem exagero, e mostra onde encontrar apoio.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    secoes: [
      {
        titulo: "O que é MDMA",
        blocos: [
          p("MDMA é a sigla de metilenodioximetanfetamina, uma substância feita em laboratório, parente das anfetaminas. Ela é estimulante, dá energia e deixa a pessoa mais acordada, e também muda a forma de sentir: aumenta a sensação de proximidade com os outros, o prazer com a música e com o toque, e às vezes altera um pouco a percepção de cores e sons."),
          p("Ela age no cérebro liberando de uma vez grandes quantidades de serotonina, dopamina e noradrenalina, substâncias ligadas ao humor, ao prazer e à energia. É por isso que o efeito é tão intenso e também por isso que muita gente se sente para baixo nos dias seguintes."),
          p("No Brasil, o MDMA está na lista de substâncias proibidas da Anvisa e não tem uso médico aprovado. Por isso, o que circula é sempre feito e vendido sem nenhum controle. [Entender o que diz a Lei de Drogas](/blog/lei-de-drogas)"),
        ],
      },
      {
        titulo: "A diferença entre MDMA, bala, MD, molly e MDA",
        blocos: [
          p("Os nomes se misturam, e nenhum deles garante o que tem dentro:"),
          {
            tipo: "tabela",
            legenda: "Nomes mais comuns do MDMA e de substâncias parecidas, e como costumam aparecer",
            colunas: ["Nome", "Como costuma aparecer", "O que é, em tese"],
            linhas: [
              ["Bala, balinha ou ecstasy", "Comprimido colorido, muitas vezes com um desenho", "MDMA, mas é a forma que mais vem misturada ou trocada por outra coisa"],
              ["MD", "Cristal ou pó, colocado na boca com o dedo, diluído em bebida ou em cápsula", "MDMA em cristal, vendido como mais puro do que a bala"],
              ["Molly", "Cristal, pó ou cápsula", "Nome usado nos Estados Unidos pro MDMA em cristal"],
              ["MDA", "Cristal, pó ou comprimido, muitas vezes vendido como MD", "Outra substância, parecida com o MDMA, com efeito mais longo e mais visual"],
              ["Droga do amor", "Qualquer uma das formas acima", "Apelido do MDMA, por causa da sensação de proximidade"],
            ],
          },
          p("Bala é o MDMA em comprimido, e MD é o MDMA em cristal. Na prática, a diferença está mais na forma de vender do que no conteúdo. Análises de comprimidos e cristais apreendidos no Brasil e em outros países já encontraram de tudo: pouco ou nenhum MDMA, MDA, metanfetamina, cafeína, ketamina e catinonas sintéticas. Cristal não quer dizer puro, e um comprimido igual ao da última vez pode ter outra coisa dentro."),
          p("O MDA costuma durar mais, de 6 a 8 horas, e dar mais alteração visual. É considerado mais arriscado que o MDMA, principalmente pro calor do corpo, e quem toma achando que é MD pode se surpreender com a força e a duração."),
        ],
      },
      {
        titulo: "Os efeitos do MDMA e quanto tempo duram",
        blocos: [
          p("O efeito costuma começar entre 30 minutos e 1 hora depois de tomar, e dura em média de 3 a 6 horas. No estômago cheio, pode demorar mais pra começar. Durante o efeito, é comum sentir:"),
          {
            tipo: "lista",
            itens: [
              "Euforia, energia e vontade de dançar",
              "Mais vontade de conversar e de estar perto das pessoas",
              "Tato, música e luzes mais intensos",
              "Calor e suor",
              "Mandíbula travada e dentes rangendo",
              "Coração acelerado e pressão mais alta",
              "Pupilas grandes",
              "Falta de fome e de sono",
            ],
          },
          p("Quando o efeito vai embora, costumam vir cansaço, fome, dificuldade pra dormir e uma queda no humor. Isso pode durar alguns dias, como a gente explica mais abaixo."),
        ],
      },
      {
        titulo: "Os riscos do MDMA",
        blocos: [
          p("A maioria das pessoas que usa MDMA não passa por uma emergência, mas ela acontece, inclusive na primeira vez e com pouca quantidade. Os riscos mais importantes são:"),
          {
            tipo: "lista",
            itens: [
              "Calor do corpo subir demais: o MDMA aumenta a temperatura, e lugar quente, cheio e com muita dança soma a isso. É a causa mais comum das emergências graves",
              "Desidratação, principalmente com álcool e sem pausas",
              "Água demais: beber muita água de uma vez pode baixar o sódio do sangue, o que causa dor de cabeça, vômito, confusão e, em casos graves, convulsão",
              "Coração e pressão: o risco é maior pra quem tem problema no coração, pressão alta ou já teve AVC",
              "Ansiedade, ataque de pânico e, mais raramente, paranoia",
              "Comprimido ou cristal com outra substância, que pode ter efeitos diferentes e mais fortes",
              "Fígado: raro, mas pode acontecer",
            ],
          },
          p("Na gravidez, o MDMA pode afetar o bebê. Se você está grávida, o mais seguro é não usar."),
        ],
      },
      {
        titulo: "As misturas mais perigosas",
        blocos: [
          p("Muitas emergências com MDMA envolvem mistura. Merecem atenção especial:"),
          {
            tipo: "lista",
            itens: [
              "Antidepressivos, principalmente os da classe IMAO, mas também fluoxetina, sertralina, escitalopram e outros: podem causar síndrome serotoninérgica, uma reação grave com febre, tremor, rigidez e confusão. Alguns também cortam o efeito do MDMA, e a pessoa acaba tomando mais",
              "Tramadol, lítio e alguns remédios pra HIV",
              "Álcool: desidrata ainda mais e faz a pessoa perceber menos o que está sentindo",
              "Cocaína, anfetamina e outros estimulantes: sobrecarregam o coração e aumentam o calor",
              "Outra bala ou mais MD em pouco tempo",
            ],
          },
          p("Se você toma algum remédio de uso contínuo, não pare por conta própria pra poder usar. Vale conversar com quem receitou: o que você contar sobre uso de drogas fica em sigilo."),
        ],
      },
      {
        titulo: "Como usar MDMA com menos risco",
        blocos: [
          p("O jeito de não correr risco é não usar. Mas se você vai usar, alguns cuidados fazem diferença. Isso se chama [redução de danos](/blog/reducao-de-danos), e risco menor não é risco zero:"),
          {
            tipo: "lista",
            itens: [
              "Começar com pouco, como metade da bala, e esperar pelo menos duas horas antes de pensar em tomar mais. Repetir porque \"não bateu\" é um dos jeitos mais comuns de passar mal",
              "Fazer pausas pra sair da pista e se refrescar",
              "Beber água aos poucos: mais ou menos meio litro por hora se estiver dançando, e menos se estiver parado. Uma bebida com sais, como isotônico, ajuda",
              "Evitar álcool e outras drogas junto",
              "Estar com alguém de confiança e combinar de um cuidar do outro",
              "Saber onde fica o posto médico do evento",
              "Comer antes e descansar depois",
              "Levar camisinha: o MDMA aumenta a desinibição, e vale combinar antes os limites",
              "Dar um intervalo longo entre um uso e outro, de semanas ou meses. Usar com frequência aumenta a ressaca e os riscos",
            ],
          },
          p("Em alguns festivais e projetos de redução de danos, dá pra testar a substância com reagentes. O teste ajuda a saber se tem MDMA e alguns adulterantes, mas não mostra a quantidade nem tudo o que tem misturado."),
        ],
      },
      {
        titulo: "Os sinais de que alguém passou mal e o que fazer",
        blocos: [
          {
            tipo: "lista",
            itens: [
              "Muito calor, pele quente e vermelha, ou suor que para de repente",
              "Confusão, fala enrolada ou não reconhecer as pessoas",
              "Desmaio, convulsão ou dificuldade pra acordar",
              "Dor no peito ou coração muito acelerado que não diminui",
              "Músculos duros, tremores fortes ou movimentos que a pessoa não controla",
              "Dor de cabeça forte com vômito, principalmente depois de beber muita água",
            ],
          },
          p("Nesses casos, ligue para o SAMU no 192 ou procure o posto médico do evento na hora, e conte o que a pessoa usou. Não esconder o que foi tomado ajuda a equipe a cuidar mais rápido. O SAMU é um serviço de saúde, não de polícia."),
          p("Enquanto a ajuda não chega, leve a pessoa pra um lugar fresco e com ar, molhe a pele dela e abane, não deixe ela sozinha e não force a pessoa a beber muita água. Se ela estiver desacordada e respirando, deixe de lado, pra não engasgar com vômito."),
          p("Ansiedade forte também acontece. Se a pessoa está assustada, mas consciente, ajuda ir pra um lugar mais calmo, com alguém de confiança, e lembrar que o efeito passa. Se piorar ou aparecer qualquer sinal da lista, peça ajuda."),
        ],
      },
      {
        titulo: "A ressaca dos dias seguintes",
        blocos: [
          p("Depois do efeito, o cérebro fica um tempo com menos serotonina disponível. Por isso, muita gente sente, um ou dois dias depois, tristeza, irritação, cansaço, dificuldade de concentração, ansiedade e sono ruim. Isso costuma passar em alguns dias."),
          p("Ajuda dormir, comer bem, beber água, evitar álcool e outras drogas e não tomar outra bala pra melhorar, o que só adia e aumenta a queda. Também ajuda não tomar decisões importantes nesses dias."),
          p("Se a tristeza estiver muito pesada, durar mais de uma semana ou vierem pensamentos de morte, vale buscar um profissional o quanto antes. Se precisa conversar agora, o CVV atende 24 horas pelo 188."),
        ],
      },
      {
        titulo: "MDMA e dependência",
        blocos: [
          p("A maioria das pessoas que usa MDMA usa de vez em quando, em festas. Mas ele pode, sim, causar dependência, principalmente com uso frequente. Com o tempo, o corpo se acostuma, o efeito fica mais fraco e a ressaca, mais pesada. Alguns sinais de que vale conversar com alguém:"),
          {
            tipo: "lista",
            itens: [
              "Usar com mais frequência, ou em mais situações além de festas",
              "Precisar de mais quantidade pro mesmo efeito",
              "Não conseguir se divertir ou se aproximar das pessoas sem usar",
              "Ficar mal por dias depois de usar e mesmo assim voltar a usar",
              "Faltar ao trabalho ou aos estudos por causa do uso ou da ressaca",
              "Querer diminuir e não conseguir",
            ],
          },
          p("Quem usa com frequência e para pode sentir cansaço, desânimo, sono e fome por um tempo. [Ler sobre sintomas de abstinência](/blog/sintomas-de-abstinencia)"),
        ],
      },
      {
        titulo: "Como ajudar alguém que usa MDMA",
        blocos: [
          p("Se você vai a uma festa com alguém que vai usar, conhecer os sinais de que a pessoa passou mal e o que fazer já é uma ajuda grande. Combinar de não deixar ninguém sozinho também."),
          p("Se o uso está te preocupando, ajuda falar do que você está vendo, sem acusação, escutar mais do que aconselhar e mostrar os caminhos de apoio quando a pessoa estiver aberta. Brigas, ameaças e humilhação costumam afastar, não aproximar. Cuidar de você também conta, e uma terapia pra você também é cuidado, mesmo que a outra pessoa não queira buscar ajuda agora."),
        ],
      },
      {
        titulo: "Onde encontrar apoio",
        blocos: [
          p("Conversar com um profissional sobre o seu uso não leva a internação, e o que você conta fica em sigilo. Você não precisa ter decidido parar pra buscar apoio. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
          p("Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Tudo online, e você escolhe o valor dentro da faixa."),
          p("Fora da Margem, o CAPS AD atende pelo SUS sem encaminhamento, a Unidade Básica de Saúde pode fazer o primeiro acolhimento, e os Narcóticos Anônimos têm reuniões presenciais e online, sem custo. [Ver serviços públicos presenciais e online](/redes-de-apoio) [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188. Numa emergência de saúde, o SAMU atende no 192."),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Qual a diferença entre MDMA e bala?",
        resposta:
          "Bala é o nome popular do comprimido de ecstasy, que em tese tem MDMA. MD é o MDMA em cristal. Mas nem a bala nem o MD garantem o que tem dentro: os dois podem vir com pouco MDMA ou com outras substâncias.",
      },
      {
        pergunta: "Qual a diferença entre MDMA e MDA?",
        resposta:
          "São substâncias diferentes, mas parecidas. O MDA costuma durar mais, de 6 a 8 horas, dá mais alteração visual e é considerado mais arriscado. Muitas vezes é vendido como se fosse MD.",
      },
      {
        pergunta: "Quanto tempo dura o efeito do MD?",
        resposta:
          "O efeito costuma começar entre 30 minutos e 1 hora depois de tomar e durar de 3 a 6 horas. Cansaço e queda no humor podem durar alguns dias depois.",
      },
      {
        pergunta: "Quanto tempo o MDMA fica no corpo?",
        resposta:
          "Na urina, costuma aparecer por 2 a 4 dias depois do uso. No exame toxicológico de cabelo, que é o pedido pra carteira de motorista profissional, pode aparecer por meses.",
      },
      {
        pergunta: "Pode misturar MDMA com álcool?",
        resposta:
          "Não é recomendado. O álcool desidrata ainda mais, aumenta o risco de passar mal com o calor e faz a pessoa perceber menos o que está sentindo.",
      },
      {
        pergunta: "MDMA é ilegal?",
        resposta:
          "Sim. No Brasil, o MDMA está na lista de substâncias proibidas da Anvisa. Ter pra uso pessoal é crime, mas sem pena de prisão.",
      },
      {
        pergunta: "MDMA é usado em tratamento?",
        resposta:
          "Ele vem sendo estudado junto com psicoterapia pro estresse pós-traumático, sempre com acompanhamento médico. Na Austrália, psiquiatras autorizados podem usar desde 2023. Nos Estados Unidos, a FDA recusou a aprovação em 2024 e pediu mais estudos. No Brasil, não é aprovado, e usar por conta própria não é tratamento.",
      },
      {
        pergunta: "MDMA pode matar?",
        resposta:
          "Pode, mas é raro. As mortes costumam envolver calor do corpo muito alto, água demais, mistura com outras substâncias ou comprimido com outra droga dentro. Se a pessoa está muito quente, confusa, desmaia ou tem convulsão, ligue para o SAMU no 192.",
      },
    ],
    imagem: true,
    imagemAlt: "Mão segurando um saquinho plástico fechado com cristais cor de âmbar, com uma cozinha clara e plantas desfocadas ao fundo.",
    imagemCard: true,
  },
  // Guia do CAPS AD (08/11/2026), escrito depois da pesquisa dos 10 primeiros do Google (docs/pesquisas-blog/
  // caps-ad.md). Formato dos títulos: perguntas (o anterior, mdma, usou afirmativos). Tipos, porta aberta e
  // encaminhamentos conferidos com a página do Ministério da Saúde. O carrossel fica só no fim: quem chega
  // aqui quer o serviço gratuito primeiro. Mesma exceção de copy dos outros guias.
  {
    slug: "caps-ad",
    publicadoEm: "2026-11-08",
    atualizadoEm: "2026-11-08",
    title: "CAPS AD: o que é, como funciona e como ser atendido | Margem",
    descricao:
      "Entenda o que é o CAPS AD, o que ele oferece, como dar entrada sem encaminhamento, se precisa parar de usar pra ir, se interna e o que fazer se a sua cidade não tem.",
    h1: "CAPS AD: o que é, como funciona e como ser atendido pelo SUS",
    abertura:
      "Talvez alguém tenha falado do CAPS AD pra você e você não saiba direito o que acontece lá. Talvez dê medo de ir: de ser julgado, de ser internado, de alguém ficar sabendo. Ou talvez você esteja procurando um lugar pra alguém que você ama. Aqui a gente explica o que é o CAPS AD, como chegar e o que esperar, pra que a primeira ida pese menos.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: false,
    secoes: [
      {
        titulo: "O que é o CAPS AD?",
        blocos: [
          p("CAPS AD é a sigla de Centro de Atenção Psicossocial Álcool e Drogas. O \"AD\" quer dizer álcool e outras drogas, não adulto. É um serviço público do SUS, gratuito e aberto à comunidade, que cuida de pessoas cujo uso de álcool ou de outras drogas está trazendo sofrimento ou problemas, e também das famílias delas."),
          p("Ele faz parte da Rede de Atenção Psicossocial, a rede de saúde mental do SUS, junto com as Unidades Básicas de Saúde, os hospitais gerais e outros serviços. A ideia é cuidar perto de onde a pessoa vive, sem afastá-la da rotina, da família e do trabalho."),
        ],
      },
      {
        titulo: "O que o CAPS AD oferece?",
        blocos: [
          p("A equipe é formada por profissionais de várias áreas, como psicólogo, psiquiatra, médico clínico, enfermeiro, assistente social e terapeuta ocupacional. O que cada unidade oferece varia, mas costuma incluir:"),
          {
            tipo: "lista",
            itens: [
              "Acolhimento e escuta, sem precisar marcar hora na primeira vez",
              "Atendimentos individuais e em grupo",
              "Consultas médicas e, quando necessário, remédios",
              "Oficinas e atividades, como arte, música, esporte e geração de renda",
              "Atendimento e grupos para familiares",
              "Ajuda com questões sociais, como documentos, trabalho e moradia",
              "Visitas em casa, em algumas situações",
            ],
          },
          p("O remédio é uma ferramenta entre outras, usado em situações específicas, como fissura, ansiedade, insônia ou sintomas de abstinência. Boa parte do cuidado acontece nas conversas e nas atividades."),
        ],
      },
      {
        titulo: "Quais são os tipos de CAPS AD?",
        blocos: [
          {
            tipo: "tabela",
            legenda: "Tipos de CAPS AD e o que muda pra quem vai",
            colunas: ["Tipo", "Onde existe", "Funcionamento"],
            linhas: [
              ["CAPS AD (ou AD II)", "Cidades ou regiões a partir de 70 mil habitantes", "Durante o dia, em geral de segunda a sexta"],
              ["CAPS AD III", "Cidades ou regiões a partir de 150 mil habitantes", "24 horas, inclusive fins de semana e feriados, com acolhimento noturno"],
              ["CAPS AD IV", "Cidades com mais de 500 mil habitantes", "24 horas"],
            ],
          },
          p("Existem também outros tipos de CAPS: o CAPS I, II e III, que atendem saúde mental em geral, e o CAPS i, pra crianças e adolescentes. Em cidades menores, que não têm CAPS AD, são eles que atendem quem tem questões com álcool e outras drogas."),
        ],
      },
      {
        titulo: "Como dar entrada no CAPS AD?",
        blocos: [
          p("O CAPS AD funciona em regime de porta aberta: dá pra ir direto à unidade, sem encaminhamento e sem marcar consulta pra primeira conversa. Também é possível chegar encaminhado pela Unidade Básica de Saúde, por uma UPA, por um hospital ou por serviços de assistência social."),
          {
            tipo: "lista-numerada",
            itens: [
              "Descubra qual é o CAPS AD de referência do seu bairro, na Unidade Básica de Saúde ou na Secretaria de Saúde da sua cidade",
              "Se der, ligue antes pra confirmar o horário de acolhimento",
              "Leve um documento com foto e o cartão do SUS, se tiver",
              "Na chegada, um profissional conversa com você sobre o que está acontecendo, sua história e o que você precisa",
              "Se o CAPS AD for o lugar certo, vocês montam juntos um plano de cuidado, o Projeto Terapêutico Singular",
            ],
          },
          p("Se a equipe avaliar que outro serviço combina mais com o seu momento, ela deve ajudar a encaminhar, e não só dispensar."),
        ],
      },
      {
        titulo: "Preciso parar de usar pra ir ao CAPS AD?",
        blocos: [
          p("Não. Não é preciso ter parado, nem ter decidido parar. O plano de cuidado é construído com você, e a meta pode ser parar ou diminuir o uso e os riscos, o que se chama [redução de danos](/blog/reducao-de-danos). Muita gente chega sem saber o que quer, e isso também cabe na conversa."),
        ],
      },
      {
        titulo: "O CAPS AD interna?",
        blocos: [
          p("Não no sentido que muita gente teme. O CAPS AD foi criado justamente pra cuidar sem internação, perto da vida da pessoa. Nos CAPS AD III e IV existe o acolhimento noturno: a pessoa pode passar alguns dias e noites na unidade num momento mais difícil, como uma abstinência ou uma crise, e depois segue o cuidado normalmente."),
          p("Quando a equipe avalia que é preciso uma internação, por exemplo por risco à vida, ela encaminha pra um leito em hospital geral. É exceção, não o caminho comum. [Entender quando a internação é indicada](/blog/como-parar-de-usar-drogas)"),
        ],
      },
      {
        titulo: "O que eu contar no CAPS AD fica em sigilo?",
        blocos: [
          p("Sim. Os profissionais de saúde têm o dever de sigilo, e o que você conta no atendimento não vai pra sua família, pro seu trabalho ou pra polícia. Ir ao CAPS AD não é se denunciar. A quebra do sigilo é exceção, prevista em situações de risco sério à vida."),
          p("Se você está com medo de alguém descobrir, vale dizer isso logo no acolhimento. A equipe pode explicar como o cuidado vai ser organizado."),
        ],
      },
      {
        titulo: "A família pode procurar o CAPS AD sozinha?",
        blocos: [
          p("Pode. Muitos CAPS AD atendem familiares mesmo quando a pessoa que usa não quer ir, com conversas individuais e grupos de família. É um lugar pra entender o que está acontecendo, pensar em como se aproximar e cuidar de você também."),
          p("Ninguém é obrigado a se tratar no CAPS AD: o cuidado depende da vontade da pessoa. Brigas, ameaças e humilhação costumam afastar. O Nar-Anon e o Al-Anon reúnem familiares e amigos, sem custo. [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
        ],
      },
      {
        titulo: "Adolescente pode ser atendido no CAPS AD?",
        blocos: [
          p("Depende da cidade. O Ministério da Saúde diz que o CAPS AD atende todas as idades, mas algumas unidades atendem a partir de 18 anos e encaminham adolescentes pro CAPS i ou pra Unidade Básica de Saúde. Vale perguntar na unidade da sua cidade. Pra quem é menor de 18, conversar com um responsável pode ajudar, mas o adolescente pode procurar o serviço e ser escutado."),
        ],
      },
      {
        titulo: "Quanto tempo a pessoa fica no CAPS AD?",
        blocos: [
          p("Não existe um prazo fixo. O tempo e a frequência são combinados no plano de cuidado e mudam com o tempo: tem quem vá quase todos os dias no começo e depois espaçe, e tem quem vá uma vez por semana. Quando a pessoa está melhor, o acompanhamento pode continuar na Unidade Básica de Saúde. Se o uso voltar, dá pra procurar o CAPS AD de novo."),
        ],
      },
      {
        titulo: "Quem faz tratamento no CAPS AD tem direito a benefícios?",
        blocos: [
          p("O tratamento, por si só, não dá direito automático a benefício. O que existe:"),
          {
            tipo: "lista",
            itens: [
              "O CAPS AD pode fornecer declaração de comparecimento e relatório de acompanhamento, que ajudam em pedidos de afastamento",
              "Quem contribui com o INSS e fica sem condições de trabalhar pode pedir o benefício por incapacidade temporária, que depende de perícia médica do INSS",
              "Pra quem está em situação de vulnerabilidade, o CRAS da sua região orienta sobre os benefícios da assistência social",
              "Algumas cidades têm passe livre no transporte pra quem faz tratamento contínuo, mas a regra é local",
            ],
          },
          p("A assistente social do CAPS AD costuma ser quem ajuda a entender o que vale no seu caso."),
        ],
      },
      {
        titulo: "E se a minha cidade não tem CAPS AD?",
        blocos: [
          p("Em cidades menores, o cuidado com álcool e outras drogas costuma ficar com o CAPS I ou II ou com a Unidade Básica de Saúde. Algumas regiões têm um CAPS AD que atende várias cidades. A Secretaria de Saúde do seu município sabe dizer qual é a referência."),
          p("Também dá pra combinar com caminhos online, como terapia e grupos de apoio, que não dependem de onde você mora."),
        ],
      },
      {
        titulo: "Onde encontrar o CAPS AD e outros apoios?",
        blocos: [
          p("Pra achar o CAPS AD mais perto, pergunte na Unidade Básica de Saúde do seu bairro ou na Secretaria de Saúde da sua cidade. Na Margem, reunimos serviços públicos e grupos de apoio, presenciais e online. [Ver serviços públicos presenciais e online](/redes-de-apoio) [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
          p("A Margem não faz parte do SUS. Se a fila estiver longa ou você preferir um atendimento online, a sessão com psicólogo na Margem custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Você escolhe o valor dentro da faixa, e dá pra combinar com o CAPS AD. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188. Numa emergência de saúde, o SAMU atende no 192."),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "O que é o CAPS AD?",
        resposta:
          "É o Centro de Atenção Psicossocial Álcool e Drogas, um serviço gratuito do SUS que cuida de pessoas com sofrimento ou problemas ligados ao uso de álcool e outras drogas, e das famílias delas.",
      },
      {
        pergunta: "Precisa de encaminhamento pra ir ao CAPS AD?",
        resposta:
          "Não. O CAPS AD funciona em regime de porta aberta: dá pra ir direto à unidade, sem marcar consulta pra primeira conversa. Levar documento com foto e cartão do SUS ajuda.",
      },
      {
        pergunta: "Preciso parar de usar pra ser atendido no CAPS AD?",
        resposta:
          "Não. O plano de cuidado é feito com você, e a meta pode ser parar ou diminuir o uso e os riscos.",
      },
      {
        pergunta: "O CAPS AD interna?",
        resposta:
          "O CAPS AD cuida sem internação. Os CAPS AD III e IV têm acolhimento noturno por alguns dias em momentos difíceis. Internação em hospital é exceção, pra casos de risco à vida.",
      },
      {
        pergunta: "Quais são os tipos de CAPS?",
        resposta:
          "CAPS I, II e III atendem saúde mental em geral, o CAPS i atende crianças e adolescentes, e os CAPS AD, AD III e AD IV são especializados em álcool e outras drogas. Os tipos III e IV funcionam 24 horas.",
      },
      {
        pergunta: "Quem faz tratamento no CAPS AD tem direito a benefícios?",
        resposta:
          "Não de forma automática. O CAPS AD pode dar declaração e relatório de acompanhamento, e o benefício por incapacidade do INSS depende de perícia. O CRAS orienta sobre os benefícios da assistência social.",
      },
    ],
    imagem: true,
    imagemAlt: "Roda de conversa num centro de saúde claro, com pessoas sentadas em cadeiras de madeira em círculo ao redor de uma mesa baixa com jarra de água e copos.",
    imagemCard: true,
  },
  // Guia de clonazepam (08/11/2026, tarefa diária), escrito depois da pesquisa dos 10 primeiros do Google
  // (docs/pesquisas-blog/clonazepam.md). Formato dos títulos: afirmativo (o anterior, caps-ad, usou perguntas).
  // Abstinência e mistura com álcool batem com os guias de abstinência, opioides e como parar de usar drogas.
  // Sem dose de propósito: quem define é o médico. Mesma exceção de copy dos outros guias.
  {
    slug: "clonazepam",
    publicadoEm: "2026-11-08",
    atualizadoEm: "2026-11-08",
    title: "Clonazepam: para que serve, efeitos, riscos e como parar | Margem",
    descricao:
      "Entenda o que é o clonazepam, para que serve, os efeitos, o risco de misturar com álcool, por que não parar de repente e onde buscar apoio sem julgamento.",
    h1: "Clonazepam: para que serve, efeitos, riscos e como parar com segurança",
    abertura:
      "Talvez um médico tenha receitado clonazepam e você queira entender o que está tomando. Talvez você tome há anos, já não consiga dormir sem ele e pense em parar. Talvez use sem receita, ou mais do que foi receitado. Ou talvez seja alguém próximo de você. O clonazepam é um remédio importante e, ao mesmo tempo, pede cuidado. Ficar preso a ele não é falta de força de vontade: tem a ver com o jeito como ele age no corpo, e existem caminhos pra cada uma dessas situações.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    secoes: [
      {
        titulo: "O que é o clonazepam",
        blocos: [
          p("O clonazepam é um calmante da família dos benzodiazepínicos, a mesma do diazepam, do alprazolam e do lorazepam. Ele diminui a atividade do cérebro e, por isso, acalma, dá sono, relaxa os músculos e ajuda a controlar convulsões."),
          p("Rivotril é o nome comercial mais conhecido. Clonazepam é o nome da substância, e o genérico tem a mesma substância do Rivotril. Ele vem em comprimido, comprimido que dissolve embaixo da língua e gotas. A dose de cada forma é diferente, então trocar uma pela outra por conta própria pode confundir a quantidade."),
          p("No Brasil, o clonazepam é tarja preta: só é vendido com receita azul, que fica retida na farmácia e vale por 30 dias."),
        ],
      },
      {
        titulo: "Para que serve o clonazepam",
        blocos: [
          p("Os usos mais comuns são:"),
          {
            tipo: "lista",
            itens: [
              "Epilepsia e alguns tipos de convulsão, em crianças e adultos",
              "Crises de pânico",
              "Ansiedade forte, em geral por um período curto, enquanto outro tratamento começa a fazer efeito",
              "Em alguns casos, junto com outros remédios, em quadros como transtorno bipolar e síndrome das pernas inquietas",
            ],
          },
          p("Quem decide se ele faz sentido, a dose e por quanto tempo é o médico, olhando pra sua história. Usado com acompanhamento, ele pode ajudar muito, principalmente nos momentos mais difíceis."),
        ],
      },
      {
        titulo: "Clonazepam pra dormir",
        blocos: [
          p("Muita gente começa a tomar clonazepam pra conseguir dormir. Ele dá sono e, por algumas noites, pode ajudar. O problema é o uso por muito tempo: o corpo se acostuma, o mesmo comprimido passa a fazer menos efeito e, quando a pessoa tenta ficar sem, a insônia costuma voltar mais forte do que antes."),
          p("O efeito costuma começar em até uma hora e dura bastante. Por isso a sonolência, a lentidão e a dificuldade de concentração podem continuar na manhã seguinte. Se a insônia já dura semanas, vale conversar com o médico sobre o que está por trás dela. A terapia tem caminhos pra insônia que não dependem de remédio."),
        ],
      },
      {
        titulo: "Os efeitos e os efeitos colaterais do clonazepam",
        blocos: [
          p("Os efeitos colaterais mais comuns são:"),
          {
            tipo: "lista",
            itens: [
              "Sono e moleza",
              "Tontura e falta de equilíbrio",
              "Reflexo mais lento e dificuldade de concentração",
              "Esquecimento, principalmente do que aconteceu logo depois de tomar",
              "Fala mais lenta ou enrolada em doses altas",
            ],
          },
          p("Em pessoas mais velhas, o risco de queda e de confusão é maior. Em algumas pessoas, o efeito vem ao contrário, com agitação, irritação ou comportamento diferente do habitual. Se aparecer tristeza muito pesada ou pensamentos de se machucar, vale falar com o médico o quanto antes. Como o reflexo fica mais lento, dirigir depois de tomar aumenta o risco de acidente."),
        ],
      },
      {
        titulo: "O perigo de misturar clonazepam com álcool",
        blocos: [
          p("Álcool e clonazepam diminuem a atividade do cérebro, e um aumenta o efeito do outro. Juntos, mesmo em quantidades que separadas pareceriam pequenas, podem causar:"),
          {
            tipo: "lista",
            itens: [
              "Apagão: a pessoa faz coisas e não lembra depois",
              "Quedas e acidentes",
              "Sono tão profundo que a pessoa não acorda",
              "Respiração lenta demais",
              "Vômito sem acordar, com risco de engasgar",
            ],
          },
          p("O mesmo vale pra mistura com opioides, outros calmantes, remédios pra dormir, GHB e ketamina. Sozinho, o clonazepam raramente leva a uma overdose fatal. Misturado, o risco cresce muito. [Ler sobre opioides](/blog/opioides)"),
        ],
      },
      {
        titulo: "Tolerância e dependência de clonazepam",
        blocos: [
          p("Tomando clonazepam todo dia por várias semanas, o corpo se acostuma. O mesmo efeito passa a pedir uma dose maior, e o corpo estranha quando fica sem. Isso pode acontecer com qualquer pessoa, mesmo tomando do jeito que foi receitado, e não quer dizer, sozinho, que o uso virou um problema."),
          p("Alguns sinais de que vale conversar com alguém:"),
          {
            tipo: "lista",
            itens: [
              "Tomar mais do que foi receitado, ou com mais frequência",
              "Sentir que não consegue dormir ou sair de casa sem ele",
              "Ficar mal, ansioso ou com tremor quando atrasa uma dose",
              "Buscar receita com mais de um médico ou usar remédio de outra pessoa",
              "Esconder quanto está tomando",
              "Querer diminuir e não conseguir",
            ],
          },
        ],
      },
      {
        titulo: "Como parar de tomar clonazepam com segurança",
        blocos: [
          p("Se você toma clonazepam todo dia há mais de algumas semanas, não pare de uma vez. Parar de repente pode causar abstinência, e no caso dos calmantes ela pode ser perigosa: em algumas pessoas, causa convulsão."),
          p("Os sintomas mais comuns da abstinência são:"),
          {
            tipo: "lista",
            itens: [
              "Ansiedade e insônia que voltam mais fortes",
              "Irritação e inquietação",
              "Tremor e suor",
              "Dificuldade de concentração",
              "Sensibilidade maior a luz e barulho",
              "Em casos mais graves, confusão e convulsão",
            ],
          },
          p("O caminho mais seguro é diminuir aos poucos, com o médico, ao longo de semanas ou meses. O ritmo é combinado com você e pode ser ajustado se ficar difícil. Ao mesmo tempo, a terapia ajuda a cuidar do que o remédio estava segurando, como a ansiedade, o pânico ou a insônia. Se você está grávida, converse com um profissional antes de mudar qualquer coisa. [Ler sobre sintomas de abstinência](/blog/sintomas-de-abstinencia)"),
          p("Se aparecer uma tristeza muito pesada ou pensamentos de morte, vale buscar um profissional o quanto antes. Se precisa conversar agora, o CVV atende 24 horas pelo 188."),
        ],
      },
      {
        titulo: "Os sinais de overdose e o que fazer",
        blocos: [
          {
            tipo: "lista",
            itens: [
              "A pessoa não acorda ou não responde, mesmo chamando alto",
              "Respiração muito lenta, fraca ou com um ronco estranho",
              "Lábios ou unhas arroxeados",
              "Fala muito enrolada, confusão e falta de equilíbrio forte",
            ],
          },
          p("Nesses casos, ligue para o SAMU no 192 na hora e, se puder, diga o que foi tomado e se teve álcool ou outra substância junto. Enquanto espera, chame a pessoa pelo nome e não deixe ela sozinha. Se ela estiver desacordada e respirando, deixar de lado ajuda a evitar que engasgue com vômito."),
        ],
      },
      {
        titulo: "Como usar clonazepam com menos risco",
        blocos: [
          p("Nem toda pessoa que usa quer ou consegue parar agora, e dá pra buscar cuidado do jeito que você está. Usar com menos risco também é um caminho, e se chama [redução de danos](/blog/reducao-de-danos). Risco menor não é risco zero, mas alguns cuidados fazem diferença:"),
          {
            tipo: "lista",
            itens: [
              "Não misturar com álcool, opioides, outros calmantes ou remédios pra dormir",
              "Não tomar uma dose a mais quando a anterior parece não ter feito efeito: o efeito pode demorar",
              "Desconfiar de comprimido comprado sem receita: a dose e a composição podem não ser as que dizem",
              "Não usar sozinho se for misturar com outra coisa, e estar com alguém de confiança que saiba o que fazer numa emergência",
              "Não dirigir nem operar máquina depois de tomar",
              "Guardar o remédio longe de crianças e de outras pessoas da casa",
              "Contar ao médico tudo o que você usa, inclusive álcool e outras drogas, pra ele ajustar o cuidado",
            ],
          },
        ],
      },
      {
        titulo: "Como ajudar alguém que toma clonazepam",
        blocos: [
          p("Você não controla a decisão da outra pessoa, mas pode fazer diferença. Ajuda falar do que você está vendo, sem acusação, escutar mais do que aconselhar e mostrar os caminhos de apoio quando ela estiver aberta. Esconder ou jogar fora o remédio de alguém que toma todo dia pode provocar abstinência, que pode ser perigosa."),
          p("Vale também conhecer os sinais de overdose e o que fazer, principalmente se a pessoa mistura o remédio com álcool. Cuidar de você também conta: uma terapia pra você é cuidado, mesmo que a outra pessoa não queira buscar ajuda agora."),
        ],
      },
      {
        titulo: "Onde encontrar apoio",
        blocos: [
          p("Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Tudo online, e você escolhe o valor dentro da faixa. Conversar com psiquiatra sobre diminuir o clonazepam não leva a internação, e o que você conta fica em sigilo. [Ver como funciona a consulta com psiquiatra a valor social](/blog/psiquiatra-barato)"),
          p("Fora da Margem, a Unidade Básica de Saúde pode acompanhar o uso e a retirada do remédio, e o [CAPS AD](/blog/caps-ad) atende pelo SUS sem encaminhamento quando o uso já está pesando. [Ver serviços públicos presenciais e online](/redes-de-apoio)"),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188. Numa emergência de saúde, o SAMU atende no 192."),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Qual a diferença entre Rivotril e clonazepam?",
        resposta:
          "Nenhuma na substância. Clonazepam é o nome do remédio, e Rivotril é o nome comercial mais conhecido. O genérico tem a mesma substância e o mesmo efeito.",
      },
      {
        pergunta: "Para que é indicado o clonazepam?",
        resposta:
          "Principalmente pra epilepsia, crises de pânico e ansiedade forte, em geral por um período curto. Quem define o uso, a dose e o tempo é o médico.",
      },
      {
        pergunta: "Quantas horas o clonazepam faz dormir?",
        resposta:
          "Não existe um número certo: depende da dose, do corpo e de há quanto tempo a pessoa toma. O efeito começa em até uma hora e dura bastante, por isso a sonolência pode continuar na manhã seguinte.",
      },
      {
        pergunta: "O que pode acontecer com a pessoa que toma clonazepam?",
        resposta:
          "Os efeitos mais comuns são sono, tontura, reflexo mais lento e esquecimento. Usado todo dia por semanas, o corpo se acostuma e parar de repente pode causar abstinência. Misturado com álcool, pode deixar a respiração lenta demais.",
      },
      {
        pergunta: "Pode beber tomando clonazepam?",
        resposta:
          "Não é recomendado. Álcool e clonazepam somam o efeito, e juntos podem causar apagão, quedas e respiração lenta demais. Se a pessoa não acorda ou respira muito devagar, ligue para o SAMU no 192.",
      },
    ],
    imagem: true,
    imagemAlt: "Mesa de cabeceira de madeira clara ao lado de uma cama com roupa verde e branca, com um copo de água, uma caixinha branca fechada e a mão de uma pessoa apoiada no tampo, com plantas na janela ao fundo.",
    imagemCard: true,
  },
  // Guia de LSD (11/11/2026, tarefa diária), escrito depois da pesquisa dos 10 primeiros do Google
  // (docs/pesquisas-blog/lsd.md). Formato dos títulos: perguntas (o anterior, clonazepam, usou afirmativos).
  // Efeitos, tolerância, flashback e cuidado na bad trip conferidos com o Manual MSD. Lei igual à dos guias de
  // ketamina e lei de drogas. Sem dose de propósito. Mesma exceção de copy dos outros guias.
  {
    slug: "lsd",
    publicadoEm: "2026-11-11",
    atualizadoEm: "2026-11-11",
    title: "LSD: o que é, efeitos, riscos e o que fazer numa bad trip | Margem",
    descricao:
      "Entenda o que é o LSD, o ácido ou doce, quanto tempo dura, os efeitos, se vicia, os riscos do papel falso e das misturas, como ajudar numa bad trip e onde buscar apoio.",
    h1: "LSD: o que é, efeitos, riscos e o que fazer numa bad trip",
    abertura:
      "Talvez você vá usar LSD e queira entender o que esperar. Talvez já tenha usado e alguma coisa tenha ficado estranha depois. Talvez esteja usando mais vezes do que gostaria. Ou talvez seja alguém próximo de você. Aqui a gente explica o que é o LSD, o que ele faz, quando ele fica perigoso e como diminuir os riscos, sem julgamento e sem exagero, e mostra onde encontrar apoio.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    secoes: [
      {
        titulo: "O que é LSD?",
        blocos: [
          p("LSD é a sigla de dietilamida do ácido lisérgico. É uma substância psicodélica, também chamada de alucinógena, que muda a forma como a pessoa percebe o mundo, o tempo e a si mesma. Foi criada em 1938 pelo químico suíço Albert Hofmann, a partir de uma substância de um fungo que dá no centeio, e os efeitos dela foram descobertos por ele em 1943."),
          p("Na rua, o LSD é conhecido como ácido, doce, papel ou selo. Ele é muito potente: uma quantidade pequena demais pra ser vista já faz efeito. Por isso costuma vir pingado em quadradinhos de papel, que a pessoa coloca na língua, mas também aparece em gotas, em gelatina ou em micropontos. Ele é usado pela boca, não é injetado."),
        ],
      },
      {
        titulo: "Quais são os efeitos do LSD?",
        blocos: [
          p("O LSD age nos receptores de serotonina do cérebro, principalmente nas áreas ligadas à percepção e ao humor. Os efeitos mudam muito de pessoa pra pessoa e de uma vez pra outra. Os mais comuns são:"),
          {
            tipo: "lista",
            itens: [
              "Cores mais fortes, formas que parecem se mexer e padrões quando a pessoa fecha os olhos",
              "Sons e imagens que se misturam, como sentir que a música tem cor",
              "Noção diferente do tempo, que pode parecer parado ou muito longo",
              "Emoções mais intensas, que podem ir da alegria e da conexão com os outros ao medo",
              "Pensamentos que parecem muito profundos, ou que se embaralham",
              "Sensação de que os limites entre a pessoa e o ambiente se desfazem",
            ],
          },
          p("No corpo, é comum pupila dilatada, coração mais acelerado, pressão mais alta, suor, arrepio, tremor, falta de apetite e dificuldade pra dormir."),
          p("O que acontece depende muito de três coisas: a quantidade, o estado emocional da pessoa antes de usar e o lugar e as pessoas em volta. Usar triste, com medo ou num lugar agitado aumenta a chance de a experiência ficar difícil."),
        ],
      },
      {
        titulo: "Quanto tempo dura o efeito do LSD?",
        blocos: [
          p("O efeito costuma começar entre 20 e 60 minutos depois de usar e dura em geral de 8 a 12 horas, às vezes mais. O pico fica nas primeiras horas, e depois os efeitos vão diminuindo aos poucos. Nas horas seguintes, muita gente fica cansada, sensível ou com dificuldade pra dormir."),
          p("Como demora pra começar, uma das situações mais comuns é a pessoa achar que não fez efeito e usar de novo. Quando os dois efeitos chegam juntos, a experiência pode ficar bem mais intensa do que ela esperava."),
        ],
      },
      {
        titulo: "O que é bad trip e como ajudar alguém?",
        blocos: [
          p("Bad trip é quando a experiência fica assustadora. A pessoa pode sentir medo muito forte, pânico, desconfiança de todo mundo, sensação de estar enlouquecendo ou morrendo, ou não conseguir sair de um pensamento ruim. Mesmo sendo muito difícil, na maioria das vezes ela passa quando o efeito diminui."),
          p("Se for com alguém perto de você:"),
          {
            tipo: "lista",
            itens: [
              "Leve a pessoa pra um lugar calmo, com pouca luz e pouco barulho",
              "Fique junto e fale com calma, lembrando que é efeito da substância e que vai passar",
              "Não discuta com o que ela está vendo ou pensando, e não ria dela",
              "Ofereça água aos poucos e algo confortável, como uma coberta",
              "Não dê outra substância pra tentar cortar o efeito, nem álcool",
              "Não deixe a pessoa sozinha, perto de janela, de rua ou de água",
            ],
          },
          p("Ligue para o SAMU no 192 se a pessoa tiver convulsão, dor no peito, temperatura muito alta, desmaiar, tentar se machucar ou machucar alguém, ou se a agitação não melhorar. Se puder, diga à equipe o que foi usado e se teve mistura. Contar não é se denunciar: a equipe precisa saber pra cuidar."),
        ],
      },
      {
        titulo: "O LSD vicia?",
        blocos: [
          p("O LSD não costuma causar dependência física, e parar de usar não causa abstinência no corpo. Um dos motivos é a tolerância rápida: usando dias seguidos, o mesmo efeito quase desaparece, e o corpo leva alguns dias pra voltar ao normal. Por isso o uso todo dia é raro."),
          p("Isso não quer dizer que o uso nunca pesa. Algumas pessoas passam a usar com frequência pra fugir do que estão sentindo, ou continuam usando mesmo com o sofrimento que vem depois. Alguns sinais de que vale conversar com alguém:"),
          {
            tipo: "lista",
            itens: [
              "Usar mais vezes ou em mais quantidade do que planejava",
              "Usar pra aguentar tristeza, ansiedade ou solidão",
              "Sentir medo, confusão ou percepção alterada que demoram a passar",
              "Deixar de lado trabalho, estudo ou pessoas por causa do uso",
              "Misturar cada vez mais com outras substâncias",
            ],
          },
        ],
      },
      {
        titulo: "O LSD pode matar?",
        blocos: [
          p("Overdose fatal só de LSD é muito rara. Doses muito altas podem causar temperatura muito alta e problemas no coração, mas os riscos mais comuns são outros:"),
          {
            tipo: "lista",
            itens: [
              "Acidentes: com a percepção e o julgamento alterados, a pessoa pode cair, se perder, atravessar a rua sem ver ou entrar na água",
              "Papel falso: o selo vendido como LSD pode ter outra substância, como o NBOMe, que é bem mais perigoso e já causou mortes",
              "Misturas, principalmente com lítio, tramadol, estimulantes como cocaína e anfetamina, e muito álcool",
              "Crises de saúde mental em quem tem mais risco",
            ],
          },
        ],
      },
      {
        titulo: "Quem tem mais risco com o LSD?",
        blocos: [
          p("Algumas pessoas podem ter uma crise de psicose, com delírios e alucinações que não passam quando o efeito acaba. O risco é maior pra quem já teve psicose, esquizofrenia ou transtorno bipolar, ou tem esses diagnósticos na família. Ainda não se sabe se o LSD causa esses quadros ou se faz aparecer algo que já existia."),
          p("Também pedem mais cuidado quem está passando por um momento muito difícil, quem tem problema no coração ou pressão alta e quem toma remédio psiquiátrico. Lítio junto com LSD pode causar convulsão. Alguns antidepressivos diminuem o efeito, e isso pode levar a pessoa a usar mais. Se você toma algum remédio, vale contar ao médico que pensa em usar ou que usa: o que você conta fica em sigilo."),
        ],
      },
      {
        titulo: "O que é flashback do LSD?",
        blocos: [
          p("Algumas pessoas voltam a sentir partes do efeito dias, semanas ou meses depois de usar, sem ter usado de novo. O mais comum são alterações visuais, como rastros atrás das coisas em movimento, halos em volta das luzes ou formas que parecem se mexer. Estresse, cansaço, maconha e álcool podem fazer esses episódios aparecer."),
          p("Na maioria das vezes eles diminuem com o tempo. Quando duram muito ou trazem ansiedade, o nome é transtorno de percepção persistente, e existe tratamento. Se isso está acontecendo com você, vale procurar um psiquiatra e contar que usou LSD."),
        ],
      },
      {
        titulo: "Como usar LSD com menos risco?",
        blocos: [
          p("Nem toda pessoa que usa quer ou consegue parar agora, e dá pra buscar cuidado do jeito que você está. Usar com menos risco também é um caminho, e se chama [redução de danos](/blog/reducao-de-danos). Risco menor não é risco zero, mas alguns cuidados fazem diferença:"),
          {
            tipo: "lista",
            itens: [
              "Escolher um dia em que você está bem, num lugar seguro e conhecido",
              "Estar com alguém de confiança, de preferência alguém que não vai usar",
              "Começar com pouco e esperar pelo menos duas horas antes de pensar em usar mais",
              "Desconfiar do papel: gosto amargo ou língua dormente são sinais de que pode ser outra substância. Não ter gosto não garante que é LSD",
              "Não misturar com álcool, estimulantes como cocaína e anfetamina, lítio ou tramadol",
              "Deixar a agenda livre no dia seguinte",
              "Não dirigir, nem ficar perto de água, de altura ou de rua movimentada durante o efeito",
              "Combinar antes o que fazer se ficar difícil",
            ],
          },
          p("Se você vai a uma festa, vale ler também sobre [MDMA e bala](/blog/mdma), que costumam circular no mesmo lugar e às vezes são misturados com o LSD."),
        ],
      },
      {
        titulo: "Qual a diferença entre LSD e MD?",
        blocos: [
          p("São substâncias diferentes. O LSD é um psicodélico: muda principalmente a percepção, os pensamentos e a noção do tempo, e o efeito dura muitas horas. O MD é o MDMA em cristal ou pó, um estimulante que dá energia, vontade de se aproximar das pessoas e calor no corpo, com efeito mais curto. O MDMA esquenta mais o corpo e pesa mais no coração, e a mistura dos dois deixa a experiência mais intensa e mais imprevisível. [Ler sobre MDMA](/blog/mdma)"),
        ],
      },
      {
        titulo: "LSD serve pra tratar alguma coisa?",
        blocos: [
          p("O LSD foi usado em pesquisas de saúde mental nos anos 1950 e 1960, que pararam quando ele foi proibido. Hoje, pesquisas voltaram a estudar o LSD, em doses controladas e com acompanhamento, pra ansiedade e depressão. Os resultados ainda estão sendo avaliados e, no Brasil, ele não é um remédio aprovado."),
          p("A microdose, que é usar quantidades pequenas pra melhorar o humor ou a concentração, ainda não tem resultado claro nas pesquisas. Se você está pensando em usar LSD pra se tratar, um psiquiatra pode conversar sobre os caminhos que já existem pra ansiedade e depressão. [Ver como funciona a consulta com psiquiatra a valor social](/blog/psiquiatra-barato)"),
        ],
      },
      {
        titulo: "Por que o LSD é proibido?",
        blocos: [
          p("O LSD foi proibido em vários países no fim dos anos 1960, por causa do uso fora dos laboratórios e de casos de acidentes e crises. No Brasil, ele está na lista de substâncias proibidas do Ministério da Saúde, a mesma que define o que conta como droga pra Lei de Drogas."),
          p("Pra uso pessoal, a lei não prevê prisão: as medidas são advertência, serviços à comunidade ou curso educativo. Vender ou passar pra outra pessoa pode ser tratado como tráfico. A decisão do STF sobre uso pessoal vale só pra maconha. Se você passou por uma abordagem, vale buscar a Defensoria Pública ou um advogado. [Entender o que diz a Lei de Drogas](/blog/lei-de-drogas)"),
        ],
      },
      {
        titulo: "Como ajudar alguém que usa LSD?",
        blocos: [
          p("Você não controla a decisão da outra pessoa, mas pode fazer diferença. Ajuda falar do que você está vendo, sem acusação, escutar mais do que aconselhar e mostrar os caminhos de apoio quando ela estiver aberta. Brigas, ameaças e humilhação costumam afastar, não aproximar."),
          p("Se vocês saem juntos, vale conhecer o que fazer numa bad trip e combinar de não deixar ninguém sozinho. Cuidar de você também conta. O Nar-Anon reúne familiares e amigos de pessoas que usam drogas, sem custo, e uma terapia pra você também é cuidado, mesmo que a outra pessoa não queira buscar ajuda agora."),
        ],
      },
      {
        titulo: "Onde encontrar apoio?",
        blocos: [
          p("Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Tudo online, e você escolhe o valor dentro da faixa. Conversar sobre o seu uso não leva a internação, e o que você conta fica em sigilo. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
          p("Fora da Margem, o [CAPS AD](/blog/caps-ad) atende pelo SUS sem encaminhamento, a Unidade Básica de Saúde pode fazer o primeiro acolhimento, e os Narcóticos Anônimos têm reuniões presenciais e online, sem custo. [Ver serviços públicos presenciais e online](/redes-de-apoio) [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188. Numa emergência de saúde, o SAMU atende no 192."),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "LSD é a mesma coisa que ácido e doce?",
        resposta:
          "Sim. Ácido, doce, papel e selo são nomes de rua do LSD. Mas nem todo papel vendido como LSD é LSD: pode ter outra substância, como o NBOMe, que é mais perigoso.",
      },
      {
        pergunta: "Quanto tempo dura o efeito do LSD?",
        resposta:
          "O efeito começa entre 20 e 60 minutos depois de usar e dura em geral de 8 a 12 horas, às vezes mais. Cansaço e dificuldade pra dormir podem continuar depois.",
      },
      {
        pergunta: "Por que o LSD não vicia?",
        resposta:
          "Ele não causa dependência física nem abstinência no corpo, e a tolerância vem rápido: usando dias seguidos, o efeito quase some. Mesmo assim, o uso pode pesar na vida e na saúde mental de algumas pessoas.",
      },
      {
        pergunta: "O LSD pode matar?",
        resposta:
          "Overdose fatal só de LSD é muito rara. Os riscos maiores vêm de acidentes, de papel falso com outra substância, de misturas e de crises de saúde mental. Numa emergência, ligue para o SAMU no 192.",
      },
      {
        pergunta: "LSD é injetável?",
        resposta:
          "Não é usado assim. O LSD costuma ser colocado na língua, em papel, gotas, gelatina ou micropontos.",
      },
    ],
    imagem: true,
    imagemAlt: "Folha pequena de papel branco picotado em quadradinhos sobre uma mesa de madeira clara, ao lado de um copo de água, com luz da tarde e plantas perto da janela ao fundo.",
    imagemCard: true,
  },
  // Guia de cannabis medicinal (13/11/2026, tarefa diária), escrito depois da pesquisa dos 10 primeiros do Google
  // (docs/pesquisas-blog/cannabis-medicinal.md). Formato dos títulos: afirmativo (o anterior, lsd, usou perguntas).
  // Regras conferidas com a Anvisa (RDC 660/2022 e RDC 1.015/2026, em vigor desde 4/5/2026) e indicações com o
  // Sírio-Libanês e o HCX FMUSP. Sem dose e sem marca de propósito. CBD pra parar de usar igual ao guia de maconha.
  // Mesma exceção de copy dos outros guias.
  {
    slug: "cannabis-medicinal",
    publicadoEm: "2026-11-13",
    atualizadoEm: "2026-11-13",
    title: "Cannabis medicinal: usos, riscos, lei e acesso | Margem",
    descricao:
      "Entenda o que é a cannabis medicinal, a diferença entre CBD e THC, para que serve, os riscos, o que diz a Anvisa em 2026 e como ter acesso, inclusive sem pagar.",
    h1: "Cannabis medicinal: para que serve, riscos e como ter acesso no Brasil",
    abertura:
      "Talvez um médico tenha falado em canabidiol e você queira entender o que é. Talvez você esteja pensando em tentar pra dor, ansiedade ou insônia. Talvez você já use maconha e se pergunte se isso conta como tratamento. Ou talvez seja alguém próximo de você. A cannabis medicinal é um tratamento legal no Brasil, ajuda em algumas situações e não serve pra tudo. Aqui a gente explica o que já se sabe, os riscos, o que mudou nas regras e os caminhos pra ter acesso, inclusive pra quem não pode pagar.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    secoes: [
      {
        titulo: "O que é a cannabis medicinal",
        blocos: [
          p("Cannabis medicinal é o uso, como tratamento, de substâncias tiradas da planta Cannabis sativa, a mesma da maconha. Em vez da planta fumada, o tratamento usa produtos com quantidade conhecida de cada substância, receitados por um profissional e acompanhados ao longo do tempo."),
          p("A forma mais comum é o óleo em gotas, colocado na boca. Também existem cápsulas, sprays, produtos pra usar embaixo da língua e cremes pra passar na pele. Com as regras novas da Anvisa, de 2026, os produtos podem ser de uso oral, inalatório, bucal, sublingual ou na pele."),
        ],
      },
      {
        titulo: "A diferença entre CBD e THC",
        blocos: [
          p("A planta tem mais de cem substâncias parecidas, chamadas canabinoides. Duas concentram a maior parte das pesquisas e dos produtos:"),
          {
            tipo: "tabela",
            legenda: "Diferença entre CBD e THC",
            colunas: ["Substância", "Dá barato?", "O que mais se estuda"],
            linhas: [
              ["Canabidiol (CBD)", "Não causa euforia", "Convulsões, ansiedade, inflamação"],
              ["Tetra-hidrocanabinol (THC)", "Sim, é o que dá o efeito da maconha", "Dor, náusea, apetite, rigidez dos músculos"],
            ],
          },
          p("Existem produtos só com CBD, produtos com os dois em proporções diferentes e produtos com quase nada de THC. Qual faz sentido depende do que está sendo tratado, da idade e da resposta de cada pessoa, e quem decide é quem receita."),
        ],
      },
      {
        titulo: "Para que serve a cannabis medicinal",
        blocos: [
          p("Vale separar o que já tem pesquisa forte do que ainda está sendo estudado. As situações em que a evidência é mais sólida são:"),
          {
            tipo: "lista",
            itens: [
              "Alguns tipos de epilepsia que não melhoram com outros remédios, como as síndromes de Dravet e de Lennox-Gastaut",
              "Rigidez e espasmos dos músculos na esclerose múltipla",
              "Náusea e vômito causados pela quimioterapia",
              "Dor crônica, com efeito em geral modesto",
            ],
          },
          p("Ainda em estudo, com resultados que variam: sintomas do autismo como irritação e sono, agitação em quem tem Alzheimer, sintomas do Parkinson, ansiedade, insônia e cuidados paliativos."),
          p("Na maioria dos casos, a cannabis medicinal não é a primeira escolha. Ela costuma entrar quando outros tratamentos não deram certo, e o resultado muda de pessoa pra pessoa. Desconfie de quem promete cura ou melhora garantida."),
        ],
      },
      {
        titulo: "Tratamento com cannabis não é o mesmo que usar maconha por conta própria",
        blocos: [
          p("Muita gente usa maconha pra dormir, pra relaxar ou pra aguentar a ansiedade. Às vezes ajuda por um tempo, e não tem nada de errado em querer alívio. Mas tem diferenças importantes em relação ao tratamento:"),
          {
            tipo: "lista",
            itens: [
              "A maconha da rua costuma ter muito THC e pouco CBD, e não dá pra saber quanto tem de cada um",
              "O THC em quantidade alta pode piorar a ansiedade e, em algumas pessoas, provocar crises de pânico",
              "Usando todo dia pra dormir, o corpo se acostuma e, quando a pessoa para, a insônia costuma voltar mais forte por um tempo",
              "Fumar faz mal pros pulmões, seja qual for a planta",
            ],
          },
          p("Se a maconha virou o jeito de dar conta da ansiedade ou do sono, vale conversar com um profissional sobre o que está por trás disso. Ele pode avaliar se um tratamento com cannabis faz sentido no seu caso, ou outro caminho. [Ler como parar de fumar maconha](/blog/como-parar-de-fumar-maconha)"),
          p("O canabidiol também vem sendo estudado pra ajudar quem quer parar de usar maconha, crack ou outras drogas, mas ainda não é um tratamento estabelecido pra isso."),
        ],
      },
      {
        titulo: "Os efeitos colaterais e os riscos",
        blocos: [
          p("Como qualquer tratamento, a cannabis medicinal pode ter efeitos colaterais. Os mais comuns são:"),
          {
            tipo: "lista",
            itens: [
              "Sono e moleza",
              "Tontura",
              "Boca seca",
              "Mudança no apetite",
              "Diarreia ou desconforto na barriga",
            ],
          },
          p("Produtos com THC também podem causar dificuldade de atenção e de memória, ansiedade, coração acelerado e reflexo mais lento. Com uso frequente, o THC pode levar à dependência. Por isso não é seguro dirigir depois de tomar um produto com THC."),
          p("O canabidiol passa pelo fígado e pode mudar o efeito de outros remédios, como alguns anticonvulsivantes, anticoagulantes e calmantes. Em doses altas, pode alterar exames do fígado. Por isso quem receita precisa saber tudo o que você toma, inclusive álcool e outras drogas. O que você conta fica em sigilo."),
        ],
      },
      {
        titulo: "Quem precisa de mais cuidado",
        blocos: [
          {
            tipo: "lista",
            itens: [
              "Quem já teve psicose, esquizofrenia ou transtorno bipolar, ou tem esses diagnósticos na família: o THC pode desencadear crises",
              "Gestantes e quem amamenta",
              "Crianças e adolescentes, que só usam em situações específicas, com especialista",
              "Pessoas mais velhas, pelo risco maior de tontura e queda",
              "Quem tem problema no fígado ou no coração",
              "Quem toma muitos remédios ao mesmo tempo",
            ],
          },
          p("Pelas regras da Anvisa, produtos com mais de 0,2% de THC não são indicados pra menores de 18 anos, gestantes e quem amamenta."),
        ],
      },
      {
        titulo: "O que diz a lei no Brasil",
        blocos: [
          p("A cannabis medicinal é legal no Brasil, com receita e dentro das regras da Anvisa. O caminho foi construído aos poucos:"),
          {
            tipo: "lista",
            itens: [
              "Desde 2015, a Anvisa autoriza pessoas a importar produtos de cannabis pra tratamento próprio. Hoje a regra da importação é a RDC 660, de 2022",
              "Desde 2019, produtos de cannabis autorizados podem ser vendidos em farmácias, com receita",
              "Em maio de 2026 entrou em vigor a RDC 1.015, que substituiu a regra de 2019. Ela ampliou as formas de uso, abriu caminho pra manipulação em farmácia, que ainda depende de regulamentação, e permitiu produtos com mais THC também pra pessoas com doenças debilitantes graves, além de quem está em cuidados paliativos ou tem condições irreversíveis ou terminais",
              "Também em 2026, a Anvisa criou regras pra empresas, universidades e associações de pacientes cultivarem a planta pra fins medicinais",
            ],
          },
          p("Nada disso vale pro uso recreativo, que continua proibido. A decisão do STF sobre maconha pra consumo pessoal é outro assunto e não autoriza tratamento por conta própria. [Entender o que diz a Lei de Drogas](/blog/lei-de-drogas)"),
        ],
      },
      {
        titulo: "Como conseguir o tratamento",
        blocos: [
          {
            tipo: "lista-numerada",
            itens: [
              "Consulta: um médico, ou um dentista em casos da área dele, avalia sua história, os tratamentos que você já tentou e se a cannabis faz sentido pra você. Pode ser o médico que já te acompanha",
              "Receita: se houver indicação, sai uma receita de controle especial. O tipo depende da quantidade de THC do produto",
              "Onde conseguir o produto: na farmácia, com a receita, ou por importação, pedindo a autorização da Anvisa pelo gov.br. A autorização vale por dois anos, e a Anvisa não fornece o produto, só autoriza a compra. Algumas associações de pacientes também produzem pra quem é associado",
              "Acompanhamento: o tratamento costuma começar com dose baixa, ajustada aos poucos conforme a resposta e os efeitos colaterais",
            ],
          },
          p("O valor pesa: um frasco na farmácia pode custar centenas de reais, e o tratamento costuma ser contínuo. Antes de começar, vale perguntar a quem receita quanto vai durar, quanto deve custar por mês e se existe uma opção mais barata pro seu caso."),
          p("Desconfie de óleo ou goma vendidos sem receita, em site ou rede social. Sem registro, o produto pode ter mais ou menos CBD do que diz o rótulo, ter THC sem avisar ou ter contaminantes."),
        ],
      },
      {
        titulo: "Como ter acesso sem pagar",
        blocos: [
          p("Ainda é difícil, mas existem caminhos:"),
          {
            tipo: "lista",
            itens: [
              "SUS em alguns estados: São Paulo tem lei desde 2023 e distribui canabidiol desde 2024 pra algumas condições, como as síndromes de Dravet e de Lennox-Gastaut e o complexo da esclerose tuberosa. Outros estados também têm leis próprias, e a Secretaria de Saúde do seu estado pode informar o que vale aí",
              "Justiça: quem tem receita e não consegue pagar pode pedir o tratamento ao SUS pela Justiça. A Defensoria Pública atende sem custo quem não pode pagar advogado",
              "Associações de pacientes: algumas cobram valores menores e ajudam com a documentação",
            ],
          },
        ],
      },
      {
        titulo: "Plantar em casa: o que vale hoje",
        blocos: [
          p("As regras de cultivo da Anvisa valem só pra empresas, universidades e associações de pacientes. Pra pessoa física, o cultivo não foi liberado. Algumas pessoas conseguiram na Justiça autorização pra plantar pro próprio tratamento, mas isso depende de cada caso, de receita e de acompanhamento de um advogado ou da Defensoria Pública. Sem essa autorização, plantar continua sendo proibido."),
        ],
      },
      {
        titulo: "Como usar com menos risco",
        blocos: [
          p("Se você usa ou vai usar cannabis, com ou sem receita, alguns cuidados fazem diferença. Risco menor não é risco zero, e cuidar dele também é um caminho, que se chama [redução de danos](/blog/reducao-de-danos):"),
          {
            tipo: "lista",
            itens: [
              "Preferir produto com registro, que diz quanto tem de CBD e de THC",
              "Seguir a dose combinada e não aumentar por conta própria quando parecer que não fez efeito: pode demorar",
              "Não misturar com álcool, calmantes ou remédios pra dormir, que somam o sono e a lentidão",
              "Não dirigir depois de usar produto com THC",
              "Guardar longe de crianças e de animais, principalmente gomas e chocolates, que parecem doce",
              "Contar a quem receita todos os remédios e substâncias que você usa",
            ],
          },
        ],
      },
      {
        titulo: "Onde encontrar apoio",
        blocos: [
          p("Se você está pensando em tratamento com cannabis, o primeiro passo é uma consulta. Na página inicial da Margem, dá pra falar pelo WhatsApp sobre consulta e acesso ao tratamento com cannabis medicinal. [Ver a página inicial da Margem](/inicio)"),
          p("Se o uso de maconha está pesando na sua vida, ou se a ansiedade e a insônia não dão trégua, conversar com alguém pode ajudar. Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Tudo online, e você escolhe o valor dentro da faixa. Conversar sobre o seu uso não leva a internação, e o que você conta fica em sigilo. [Ver como funciona a consulta com psiquiatra a valor social](/blog/psiquiatra-barato)"),
          p("Fora da Margem, a Unidade Básica de Saúde pode fazer o primeiro acolhimento, e o [CAPS AD](/blog/caps-ad) atende pelo SUS sem encaminhamento quando o uso de álcool ou outras drogas está pesando. [Ver serviços públicos presenciais e online](/redes-de-apoio)"),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188. Numa emergência de saúde, o SAMU atende no 192."),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "O que é cannabis medicinal e para que serve?",
        resposta:
          "É o tratamento com substâncias da planta Cannabis sativa, como o CBD e o THC, em produtos com quantidade conhecida, receitados e acompanhados por um profissional. A evidência é mais forte em algumas epilepsias, na rigidez da esclerose múltipla, na náusea da quimioterapia e na dor crônica.",
      },
      {
        pergunta: "Quem pode comprar cannabis medicinal?",
        resposta:
          "Quem tem receita. Com ela, dá pra comprar produtos autorizados na farmácia ou pedir à Anvisa, pelo gov.br, autorização pra importar. Produtos com mais de 0,2% de THC não são indicados pra menores de 18 anos, gestantes e quem amamenta.",
      },
      {
        pergunta: "O canabidiol é vendido em farmácias?",
        resposta:
          "Sim, os produtos autorizados pela Anvisa, sempre com receita de controle especial. Óleo ou goma vendidos sem receita, em site ou rede social, não têm garantia do que contêm.",
      },
      {
        pergunta: "Qual o risco de tomar canabidiol?",
        resposta:
          "Os efeitos mais comuns são sono, tontura, boca seca, mudança no apetite e diarreia. Ele pode mudar o efeito de outros remédios e, em doses altas, alterar exames do fígado. Por isso quem receita precisa saber tudo o que você toma.",
      },
      {
        pergunta: "Cannabis medicinal dá barato?",
        resposta:
          "Depende do produto. Os que têm só CBD não causam euforia. Os que têm THC podem causar algum efeito, e por isso a dose é ajustada com cuidado e não é seguro dirigir depois de tomar.",
      },
    ],
    imagem: true,
    imagemAlt: "Mão de uma pessoa de camisa de linho segurando um conta-gotas sobre um frasco pequeno de vidro âmbar, numa mesa de madeira clara com um copo de água e uma folha de papel branca dobrada, com plantas perto da janela ao fundo.",
    imagemCard: true,
  },
  // Guia de comunidade terapêutica (14/11/2026, tarefa diária), escrito depois da pesquisa dos 10 primeiros do
  // Google (docs/pesquisas-blog/comunidade-terapeutica.md). Formato dos títulos: perguntas (o anterior,
  // cannabis-medicinal, usou afirmativos). Permanência voluntária, avaliação médica prévia, remédio e
  // fiscalização conferidos nas perguntas frequentes da Anvisa (RDC 29/2011); vagas gratuitas pela página do
  // governo do Paraná. Internação involuntária igual ao guia do psicólogo pra álcool e drogas. Sem citar
  // comunidade nenhuma pelo nome. O carrossel fica só no fim, como no do CAPS AD. Mesma exceção de copy dos
  // outros guias. Revisto no mesmo dia, a pedido do Vitor, pra não soar como endosso: a abertura e a segunda
  // seção dizem que a Margem prefere o cuidado em liberdade e põem o CAPS AD antes; as denúncias citam a
  // Inspeção Nacional de 2017 (CFP, MNPCT e MPF, relatório no site do CFP); a vaga gratuita ficou curta.
  {
    slug: "comunidade-terapeutica",
    publicadoEm: "2026-11-14",
    atualizadoEm: "2026-11-14",
    title: "Comunidade terapêutica: o que é e o que conferir | Margem",
    descricao:
      "Entenda o que é uma comunidade terapêutica, a diferença pra clínica, se ela pode internar contra a vontade, como conseguir vaga gratuita e o que conferir antes de escolher.",
    h1: "Comunidade terapêutica: o que é, como funciona e o que conferir antes de escolher",
    abertura:
      "Talvez alguém tenha sugerido uma comunidade terapêutica pra você ou pra alguém que você ama, e você não saiba direito o que acontece lá dentro. Talvez a família esteja cansada e procurando um lugar com urgência. A Margem acredita no cuidado em liberdade, perto da casa, da família e do trabalho, e por isso começa pelo CAPS AD. Mas, se você está considerando uma comunidade terapêutica, aqui a gente explica o que ela é, o que pode e não pode fazer e o que conferir antes, pra que a decisão seja tomada com mais informação e menos pressa.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: false,
    secoes: [
      {
        titulo: "O que é uma comunidade terapêutica?",
        blocos: [
          p("É um lugar onde a pessoa mora por um tempo pra se afastar do uso de álcool ou de outras drogas, convivendo com outras pessoas que estão passando por algo parecido. A convivência entre elas, com rotina e regras combinadas, é a principal ferramenta de cuidado. A proposta costuma ser parar de usar."),
          p("Pela regra da Anvisa, a comunidade terapêutica não é um serviço de saúde, e sim um serviço de interesse à saúde. Ela não precisa ter médico nem enfermagem o tempo todo. Por isso não deve receber quem precisa de cuidado médico que ela não oferece, como uma abstinência grave ou uma crise de saúde mental."),
          p("Muitas são ligadas a igrejas ou a grupos religiosos, e outras não. A duração costuma ficar entre 6 e 12 meses, mas cada lugar define a sua."),
        ],
      },
      {
        titulo: "Comunidade terapêutica é o melhor caminho?",
        blocos: [
          p("Na maior parte das vezes, não é o primeiro. A reforma psiquiátrica brasileira e a rede de saúde mental do SUS apostam no cuidado em liberdade: a pessoa segue morando onde mora, com consultas, terapia, grupos de apoio e o [CAPS AD](/blog/caps-ad), que atende sem encaminhamento e tem acolhimento noturno nos momentos mais difíceis. É nisso que a Margem acredita."),
          p("Ficar meses longe de casa afasta da rotina, mas também do trabalho, dos vínculos e da rede que vai estar lá na volta. E o que espera a pessoa na saída pesa tanto quanto o tempo lá dentro. Conselhos profissionais e pesquisadores da área fazem críticas sérias ao modelo, e já houve denúncias graves, como você vê mais abaixo."),
          p("Também não existe um único objetivo possível. Pra algumas pessoas a meta é parar; pra outras, diminuir o uso e os riscos, o que se chama [redução de danos](/blog/reducao-de-danos). [Ver os caminhos pra parar de usar drogas](/blog/como-parar-de-usar-drogas)"),
        ],
      },
      {
        titulo: "Como funciona o dia a dia numa comunidade terapêutica?",
        blocos: [
          p("Cada comunidade tem o seu programa, mas a rotina costuma ter horários fixos e incluir:"),
          {
            tipo: "lista",
            itens: [
              "Grupos de conversa e atendimentos individuais",
              "Tarefas da casa, como limpeza, cozinha e horta",
              "Atividade física e momentos de lazer",
              "Atividades de espiritualidade ou reflexão, em muitas delas",
              "Estudo e preparo pra voltar ao trabalho, em algumas",
              "Atendimento à família durante o período",
            ],
          },
          p("Antes de entrar, a comunidade deve explicar com clareza as regras de admissão, de permanência e de saída, as normas da casa e como funcionam as visitas e o contato com a família. A pessoa precisa concordar por escrito. Por lei, cada residente tem um plano individual de atendimento, que deve ser feito com a participação da família."),
        ],
      },
      {
        titulo: "Qual a diferença entre comunidade terapêutica e clínica de reabilitação?",
        blocos: [
          p("As duas palavras costumam ser usadas como se fossem a mesma coisa, mas não são:"),
          {
            tipo: "tabela",
            legenda: "Comunidade terapêutica e clínica de reabilitação, lado a lado",
            colunas: ["O que muda", "Comunidade terapêutica", "Clínica de reabilitação"],
            linhas: [
              ["O que é", "Serviço de acolhimento, de interesse à saúde", "Serviço de saúde"],
              ["Equipe", "Não precisa ter médico o tempo todo", "Tem equipe de saúde, com médico responsável"],
              ["Entrada", "Só voluntária, por escrito", "Voluntária ou, em situações previstas na lei, involuntária"],
              ["Remédio controlado", "Só se houver médico responsável", "Receitado e acompanhado pela equipe médica"],
              ["Quem pode receber", "Quem não precisa de cuidado médico intensivo", "Também quem está em situação clínica mais grave"],
            ],
          },
          p("Os dois são diferentes do [CAPS AD](/blog/caps-ad), que é um serviço do SUS onde a pessoa é cuidada sem sair de casa, e da internação em hospital geral, indicada em situações de risco à vida."),
        ],
      },
      {
        titulo: "Comunidade terapêutica pode internar contra a vontade?",
        blocos: [
          p("Não. A Anvisa é clara: na comunidade terapêutica, a permanência é voluntária, a pessoa pode sair quando quiser e castigos físicos ou psicológicos são proibidos. A única exceção prevista é um risco imediato à vida ou uma intoxicação, avaliados e registrados por um médico."),
          p("A internação involuntária só pode acontecer em serviço de saúde, com autorização de um médico registrado no CRM e comunicação ao Ministério Público em até 72 horas. Comunidade que busca a pessoa à força, tranca ou impede a saída está fora da lei, e pode responder por isso."),
          p("Se você está pensando em internação porque a situação parece sem saída, o [CAPS AD](/blog/caps-ad) pode ajudar a família a entender o momento e os caminhos possíveis, antes de qualquer decisão."),
        ],
      },
      {
        titulo: "Como conseguir vaga gratuita em comunidade terapêutica?",
        blocos: [
          p("Muitas comunidades terapêuticas cobram uma mensalidade. Algumas têm vagas pagas pelo governo, e nelas nada pode ser cobrado da pessoa nem da família, nem em dinheiro, nem em troca de serviço. As vagas pagas pelo governo federal vão até 12 meses dentro de um período de 24."),
          p("O melhor lugar pra perguntar é o CAPS AD: além de saber onde há vagas na região, a equipe ajuda a pensar se esse é mesmo o caminho ou se dá pra começar pelo cuidado sem sair de casa. Qualquer entrada em comunidade terapêutica exige uma avaliação médica antes."),
        ],
      },
      {
        titulo: "O que conferir antes de escolher uma comunidade terapêutica?",
        blocos: [
          p("Mais do que a estrutura ou a localização, o que protege a pessoa é a comunidade cumprir as regras. Vale perguntar e pedir pra ver:"),
          {
            tipo: "lista",
            itens: [
              "Se ela tem alvará sanitário, a licença da Vigilância Sanitária pra funcionar",
              "Se pede a avaliação médica antes da entrada",
              "Se as regras de visita, telefone e saída são entregues por escrito antes",
              "Quem é o responsável técnico e como funciona o encaminhamento pra rede de saúde numa emergência",
              "Quem cuida dos remédios que a pessoa já toma, e se há médico responsável",
              "Se as atividades religiosas são obrigatórias, caso a pessoa não tenha a mesma fé",
              "Quanto custa, o que está incluído e o que acontece se a pessoa decidir sair antes",
            ],
          },
          p("Se der, visite antes e converse com quem está lá. Uma comunidade séria não se incomoda com perguntas."),
        ],
      },
      {
        titulo: "Quando desconfiar de uma comunidade terapêutica?",
        blocos: [
          p("Em outubro de 2017, o Conselho Federal de Psicologia, o Mecanismo Nacional de Prevenção e Combate à Tortura e o Ministério Público Federal visitaram 28 comunidades terapêuticas em 11 estados e no Distrito Federal. O relatório descreve internações forçadas, castigos, isolamento, trabalho imposto como regra, remédio controlado sem acompanhamento e culto obrigatório. Nem toda comunidade é assim, mas esses sinais pedem atenção:"),
          {
            tipo: "lista",
            itens: [
              "Oferece buscar a pessoa em casa contra a vontade dela",
              "Não deixa a pessoa sair quando ela pede",
              "Usa castigo, humilhação, isolamento ou contenção",
              "Corta todo o contato com a família sem regra combinada antes",
              "Dá remédio controlado sem médico",
              "Usa o trabalho como castigo, ou o trabalho parece servir mais à instituição do que à pessoa",
              "Cobra da família numa vaga que é paga pelo governo",
              "Promete cura ou resultado garantido",
            ],
          },
          p("Se isso estiver acontecendo, dá pra denunciar à Vigilância Sanitária da cidade, ao Ministério Público ou ao Disque 100, que recebe denúncias de violação de direitos humanos e funciona 24 horas."),
        ],
      },
      {
        titulo: "Quem fiscaliza as comunidades terapêuticas?",
        blocos: [
          p("A fiscalização sanitária é da Vigilância Sanitária do município ou do estado, que confere estrutura, documentos, equipe e rotina, e pode advertir, multar ou interditar. O Ministério Público e os conselhos profissionais também podem fiscalizar, cada um na sua área."),
        ],
      },
      {
        titulo: "E se a pessoa não quer ir?",
        blocos: [
          p("A comunidade terapêutica depende da vontade da pessoa. Pressionar, ameaçar ou enganar pra levar alguém costuma afastar e quebrar a confiança, e a pessoa pode sair no dia seguinte."),
          p("A família pode procurar ajuda mesmo assim. Muitos CAPS AD atendem familiares sozinhos, e o Nar-Anon e o Al-Anon reúnem familiares e amigos, sem custo. É um lugar pra entender o que está acontecendo, pensar em como se aproximar e cuidar de você também. [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
        ],
      },
      {
        titulo: "O que acontece depois da saída?",
        blocos: [
          p("A saída é um momento delicado. Voltar pra mesma casa, os mesmos lugares e as mesmas pressões pode trazer a vontade de usar de volta, e recaída não apaga o que foi construído. Vale combinar antes com quem vai continuar o cuidado: CAPS AD, Unidade Básica de Saúde, terapia ou grupo de apoio."),
          p("Um cuidado importante: depois de meses sem usar, o corpo perde a tolerância. Se a pessoa voltar a usar, a quantidade de antes pode ser demais e levar a overdose, principalmente com álcool, calmantes e opioides. Começar com menos, não misturar e não usar sozinho reduz esse risco."),
        ],
      },
      {
        titulo: "Onde encontrar apoio?",
        blocos: [
          p("Pra achar o CAPS AD mais perto ou perguntar sobre vagas, procure a Unidade Básica de Saúde do seu bairro ou a Secretaria de Saúde da sua cidade. Na Margem, reunimos serviços públicos e grupos de apoio, presenciais e online. [Ver serviços públicos presenciais e online](/redes-de-apoio) [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
          p("Antes, durante ou depois de uma comunidade terapêutica, conversar com alguém pode ajudar, pra quem usa e pra família. Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Tudo online, e você escolhe o valor dentro da faixa. Conversar sobre o seu uso não leva a internação, e o que você conta fica em sigilo. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188. Numa emergência de saúde, o SAMU atende no 192."),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "O que é uma comunidade terapêutica?",
        resposta:
          "É um lugar onde a pessoa mora por um tempo, de forma voluntária, pra se afastar do uso de álcool ou de outras drogas, convivendo com outras pessoas em situação parecida, com rotina e regras combinadas.",
      },
      {
        pergunta: "Qual a diferença entre clínica e comunidade terapêutica?",
        resposta:
          "A clínica de reabilitação é um serviço de saúde, com médico responsável, e pode receber internação involuntária nos casos previstos em lei. A comunidade terapêutica não é serviço de saúde, não precisa ter médico o tempo todo e só recebe quem entra por vontade própria.",
      },
      {
        pergunta: "Comunidade terapêutica pode internar contra a vontade?",
        resposta:
          "Não. A permanência é voluntária e a pessoa pode sair quando quiser. Internação involuntária só pode acontecer em serviço de saúde, autorizada por médico e comunicada ao Ministério Público.",
      },
      {
        pergunta: "Quem fiscaliza as comunidades terapêuticas?",
        resposta:
          "A Vigilância Sanitária do município ou do estado, que exige alvará sanitário. O Ministério Público e os conselhos profissionais também podem fiscalizar.",
      },
      {
        pergunta: "Existe comunidade terapêutica gratuita?",
        resposta:
          "Sim. Algumas têm vagas pagas pelo governo, e nelas nada pode ser cobrado da pessoa nem da família. O CAPS AD, o CRAS ou a Secretaria de Saúde da cidade sabem dizer onde há vagas.",
      },
      {
        pergunta: "Quanto tempo a pessoa fica numa comunidade terapêutica?",
        resposta:
          "Costuma ficar entre 6 e 12 meses, mas cada lugar define o seu programa. Nas vagas pagas pelo governo federal, o limite é de 12 meses dentro de um período de 24.",
      },
    ],
    imagem: true,
    imagemAlt: "Duas pessoas de costas, de chapéu, cuidando de uma horta num sítio: uma rega os canteiros com mangueira e a outra carrega um regador, com uma casa de madeira com varanda e árvores ao fundo.",
    imagemCard: true,
  },
  // Guia dos Alcoólicos Anônimos (16/11/2026, tarefa diária), escrito depois da pesquisa dos 10 primeiros do
  // Google (docs/pesquisas-blog/alcoolicos-anonimos.md). Formato dos títulos: afirmativo (o anterior,
  // comunidade-terapeutica, usou perguntas). Sem taxa, ninguém expulso e reunião aberta e fechada conferidos na
  // página "O grupo" do aa.org.br; pesquisa pela revisão Cochrane de 2020, com cautela. Os 12 passos ficam
  // resumidos com palavras nossas, sem copiar o texto do AA. Abstinência igual ao guia de como parar de beber.
  // Sem telefone do AA (muda e fica no site oficial). Carrossel só no fim, como nos guias de serviços.
  // Mesma exceção de copy dos outros guias.
  {
    slug: "alcoolicos-anonimos",
    publicadoEm: "2026-11-16",
    atualizadoEm: "2026-11-16",
    title: "Alcoólicos Anônimos (AA): como funciona e como achar reunião | Margem",
    descricao:
      "Entenda como funciona o AA, o que acontece numa reunião, a diferença entre reunião aberta e fechada, os 12 passos, o que o AA não faz e onde achar reunião presencial ou online.",
    h1: "Alcoólicos Anônimos: como funciona o AA e como encontrar uma reunião",
    abertura:
      "Talvez a bebida esteja pesando e alguém tenha falado do AA. Talvez você tenha vontade de ir, mas não sabe o que acontece lá dentro, se vai precisar falar ou se tem a ver com religião. Talvez seja alguém da sua família. O AA é um dos caminhos mais conhecidos pra quem quer parar de beber, e é sem custo. Não é o único, e não precisa ser o caminho de todo mundo. Aqui a gente explica como ele funciona, o que esperar da primeira reunião e um cuidado importante antes de parar.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: false,
    secoes: [
      {
        titulo: "O que é o AA",
        blocos: [
          p("Alcoólicos Anônimos, o AA, é um grupo de ajuda mútua: pessoas que tiveram problemas com a bebida se encontram pra conversar sobre o que viveram e se apoiar pra ficar sem beber. Ninguém ali é profissional de saúde. A força do grupo está em ouvir e ser ouvido por quem passou por algo parecido."),
          p("O AA começou em 1935, nos Estados Unidos, e hoje tem grupos no mundo todo, inclusive em muitas cidades do Brasil. Para participar, a única exigência é o desejo de parar de beber. Não é preciso se inscrever, apresentar documento nem provar nada."),
          p("Não tem taxa nem mensalidade. Os grupos se mantêm com contribuições voluntárias dos próprios membros, que ninguém é obrigado a dar. O AA não é ligado a religião, partido nem empresa, e ninguém é expulso."),
        ],
      },
      {
        titulo: "Como funciona uma reunião do AA",
        blocos: [
          p("Cada grupo tem o seu jeito, mas a reunião costuma seguir um roteiro parecido:"),
          {
            tipo: "lista-numerada",
            itens: [
              "Um membro do grupo coordena a reunião e lê alguns textos de abertura",
              "Quem quiser conta um pouco da própria história com a bebida e de como está agora. No AA isso se chama depoimento ou partilha",
              "Os outros escutam, sem interromper, sem dar conselho e sem julgar",
              "No fim, costuma passar uma sacola pra contribuição voluntária. Dá pra não colocar nada",
            ],
          },
          p("A reunião costuma durar entre uma hora e uma hora e meia. Muitos grupos se encontram toda semana no mesmo dia e horário, alguns todos os dias, e o lugar costuma ser uma sala cedida por uma igreja, uma escola ou uma associação de bairro."),
          p("Com o tempo, muita gente escolhe um padrinho ou uma madrinha: alguém com mais tempo no grupo, que acompanha de perto e com quem dá pra conversar fora da reunião."),
        ],
      },
      {
        titulo: "O que esperar da primeira reunião",
        blocos: [
          p("É comum chegar com medo de ser reconhecido, de ter que falar ou de não se encaixar. Algumas coisas que ajudam a ir mais tranquilo:"),
          {
            tipo: "lista",
            itens: [
              "Você não precisa falar. Dá pra só ouvir, quantas vezes quiser",
              "Você não precisa dizer o nome completo, nem se apresentar como alcoólico se não se sentir assim",
              "O que se fala na reunião fica na reunião, e quem você encontra lá não é exposto. É por isso que o grupo se chama anônimo",
              "Dá pra visitar grupos diferentes até achar um em que você se sinta bem",
              "Se for difícil ir pessoalmente, existem reuniões online, por vídeo ou só por áudio",
            ],
          },
        ],
      },
      {
        titulo: "A diferença entre reunião aberta e reunião fechada",
        blocos: [
          {
            tipo: "tabela",
            legenda: "Reunião aberta e reunião fechada no AA",
            colunas: ["Tipo", "Quem pode ir"],
            linhas: [
              ["Reunião fechada", "Só quem tem problema com a bebida e deseja parar de beber"],
              ["Reunião aberta", "Qualquer pessoa interessada, inclusive familiares, amigos, estudantes e profissionais"],
            ],
          },
          p("Se você quer acompanhar alguém ou só entender como funciona, procure uma reunião aberta. A lista de reuniões costuma dizer qual é qual."),
        ],
      },
      {
        titulo: "Os 12 passos, em poucas palavras",
        blocos: [
          p("O programa do AA se organiza em 12 passos, um caminho que cada membro percorre no próprio ritmo, com o apoio do grupo e do padrinho ou da madrinha. Resumindo com as nossas palavras, eles passam por:"),
          {
            tipo: "lista",
            itens: [
              "Reconhecer que a bebida saiu do controle e que sozinho está difícil",
              "Confiar em algo maior do que você, do jeito que fizer sentido pra você",
              "Olhar com honestidade pra própria vida e conversar sobre isso com alguém de confiança",
              "Reparar, quando possível, o mal causado a outras pessoas",
              "Seguir cuidando disso no dia a dia e ajudar quem está chegando",
            ],
          },
          p("Além dos passos, o AA tem 12 tradições, que são as regras de convivência dos grupos, como o anonimato e o autossustento. Uma ideia que aparece muito nas reuniões é a de evitar o primeiro gole só por hoje, em vez de pensar no resto da vida de uma vez."),
        ],
      },
      {
        titulo: "A espiritualidade no AA",
        blocos: [
          p("O AA se define como espiritual, mas não religioso. Os passos falam em um Poder Superior e em Deus, cada um como o entende, e muitas reuniões terminam com uma oração. Pessoas de qualquer religião, e também sem religião, participam."),
          p("Pra algumas pessoas, essa parte faz muito sentido. Pra outras, incomoda. Muita gente sem religião entende o Poder Superior como o próprio grupo. Se mesmo assim não for confortável pra você, tudo bem: existem outros caminhos de cuidado, que você vê mais abaixo."),
        ],
      },
      {
        titulo: "O que o AA não faz",
        blocos: [
          p("O AA não é tratamento de saúde, e não tenta ser. Ele não faz diagnóstico, não receita remédio, não interna, não cuida da abstinência e não oferece casa, comida ou ajuda em dinheiro. Ele também não cobra pra participar e não acompanha a vida dos membros fora do que cada um quiser contar."),
          p("Por isso, um cuidado importante: se você bebe muito há bastante tempo, todos os dias ou quase todos, e costuma sentir tremor, suor, enjoo ou ansiedade quando fica sem beber, parar de uma vez pode ser perigoso. Nesse caso, fale com um médico antes de parar, ou logo no começo. Pode ser a Unidade Básica de Saúde, o [CAPS AD](/blog/caps-ad) ou um psiquiatra. O AA pode caminhar junto com esse cuidado. [Ler como parar de beber com mais segurança](/blog/como-parar-de-beber)"),
        ],
      },
      {
        titulo: "O que as pesquisas dizem sobre o AA",
        blocos: [
          p("Em 2020, a Cochrane, uma organização que reúne e compara estudos de saúde, revisou dezenas de pesquisas sobre o AA e os programas baseados nos 12 passos. A conclusão foi que eles ajudam mais pessoas a ficar sem beber por mais tempo, em comparação com outros tratamentos estudados."),
          p("Isso não quer dizer que funciona pra todo mundo, nem que quem não se adaptou fez algo errado. Muita gente vai a algumas reuniões e não volta, e muita gente combina o grupo com terapia, consulta médica ou o CAPS AD. Voltar a beber depois de um tempo sem beber acontece com frequência e não apaga o que foi construído."),
        ],
      },
      {
        titulo: "O AA não é o único caminho",
        blocos: [
          p("O AA trabalha com uma meta só: parar de beber de vez, um dia de cada vez. Ele não fala de redução de danos, e a Margem considera essa abordagem importante. Nem todo mundo está no momento de parar, e isso não impede de se cuidar. Pra muita gente, o caminho é diminuir a bebida e os riscos, e isso também é cuidado. [Ler sobre redução de danos](/blog/reducao-de-danos) Outros caminhos possíveis:"),
          {
            tipo: "lista",
            itens: [
              "CAPS AD: serviço do SUS especializado em álcool e outras drogas, que atende sem encaminhamento",
              "Terapia com psicólogo, sozinha ou junto com o grupo",
              "Consulta com psiquiatra, quando a abstinência preocupa ou quando há ansiedade, depressão ou insônia junto",
              "Narcóticos Anônimos, que funcionam do mesmo jeito pra quem usa outras drogas, além ou no lugar do álcool",
            ],
          },
          p("Muita gente combina mais de um desses caminhos. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
        ],
      },
      {
        titulo: "Como encontrar uma reunião do AA",
        blocos: [
          p("O site oficial do AA no Brasil, aa.org.br, tem a lista de reuniões presenciais, com endereço, dia e horário, e de reuniões à distância, por vídeo ou telefone. No mesmo site dá pra falar por WhatsApp ou telefone com um membro do AA, pra tirar dúvidas antes de ir."),
          p("Também dá pra perguntar na Unidade Básica de Saúde ou no CAPS AD do bairro, que costumam saber onde há grupos por perto. Na Margem, reunimos grupos de apoio presenciais e online. [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
        ],
      },
      {
        titulo: "Apoio para a família: Al-Anon e Alateen",
        blocos: [
          p("Conviver com alguém que bebe pode ser muito desgastante. O Al-Anon reúne familiares e amigos de pessoas que bebem, sem custo e no mesmo formato de grupo. O Alateen faz parte do Al-Anon e é pra adolescentes e jovens que convivem com o álcool na família."),
          p("Esses grupos são pra quem convive, mesmo que a outra pessoa não queira ir ao AA. Pressionar ou levar alguém à força pra uma reunião costuma afastar. Ajuda mais dizer o que você está vendo, sem acusar, e mostrar que o caminho existe quando ela quiser. Uma terapia pra você também é cuidado."),
        ],
      },
      {
        titulo: "Onde encontrar apoio",
        blocos: [
          p("Com ou sem AA, conversar com alguém pode ajudar, pra quem bebe e pra família. Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Tudo online, e você escolhe o valor dentro da faixa. Conversar sobre a bebida não leva a internação, e o que você conta fica em sigilo. [Ver como funciona a consulta com psiquiatra a valor social](/blog/psiquiatra-barato)"),
          p("Fora da Margem, o [CAPS AD](/blog/caps-ad) atende pelo SUS sem encaminhamento, e a Unidade Básica de Saúde pode fazer o primeiro acolhimento. [Ver serviços públicos presenciais e online](/redes-de-apoio) [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188. Numa emergência de saúde, o SAMU atende no 192."),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Como funciona o Alcoólicos Anônimos?",
        resposta:
          "São grupos de ajuda mútua em que pessoas que tiveram problemas com a bebida se reúnem pra contar o que viveram e se apoiar pra ficar sem beber, seguindo um programa de 12 passos. A única exigência pra participar é o desejo de parar de beber.",
      },
      {
        pergunta: "O AA é gratuito?",
        resposta:
          "Sim. Não tem taxa nem mensalidade. Os grupos se mantêm com contribuições voluntárias dos próprios membros, e ninguém é obrigado a contribuir.",
      },
      {
        pergunta: "Existe reunião do AA online?",
        resposta:
          "Sim. O site oficial, aa.org.br, lista reuniões à distância, por vídeo ou telefone, em vários horários, além das presenciais.",
      },
      {
        pergunta: "Preciso falar na primeira reunião?",
        resposta:
          "Não. Dá pra só ouvir, quantas vezes quiser, e não é preciso dizer o nome completo.",
      },
      {
        pergunta: "Precisa ser religioso pra ir ao AA?",
        resposta:
          "Não. O AA não é ligado a nenhuma religião. Os passos falam em um Poder Superior, que cada pessoa entende do seu jeito, e participam pessoas de todas as crenças e sem crença.",
      },
      {
        pergunta: "Familiar pode ir na reunião do AA?",
        resposta:
          "Pode, nas reuniões abertas. As fechadas são só pra quem tem problema com a bebida. Pra familiares e amigos, existem também o Al-Anon e, pra adolescentes, o Alateen.",
      },
      {
        pergunta: "O AA trabalha com redução de danos?",
        resposta:
          "Não. A meta do AA é parar de beber de vez. A Margem considera a redução de danos importante: diminuir a bebida e os riscos também é cuidado, e dá pra combinar com terapia, o CAPS AD ou outros caminhos.",
      },
      {
        pergunta: "O que o AA não faz?",
        resposta:
          "O AA não é tratamento de saúde: não faz diagnóstico, não receita remédio, não interna e não cuida da abstinência. Quem bebe todo dia há muito tempo e sente tremor, suor ou ansiedade sem beber deve falar com um médico antes de parar.",
      },
    ],
    imagem: true,
    imagemAlt: "Pessoas brasileiras de idades e cores variadas sentadas em cadeiras de plástico em círculo, num salão de bairro à noite, com uma mesa em primeiro plano com garrafa térmica vermelha, copinhos plásticos e um pote de biscoitos.",
    imagemCard: true,
  },
  // Guia pra mães e pais de filho que usa drogas (17/11/2026, tarefa diária), escrito depois da pesquisa dos 10
  // primeiros do Google (docs/pesquisas-blog/filho-usando-drogas.md). Formato dos títulos: perguntas (o anterior,
  // alcoolicos-anonimos, usou afirmativos). Internação involuntária igual ao guia do psicólogo pra álcool e drogas;
  // sinais de emergência iguais aos guias de cocaína e de como parar de usar drogas; CAPS infantojuvenil como no
  // guia da maconha. Sem citar clínica, comunidade ou grupo de "amor exigente" pelo nome. Mesma exceção de copy
  // dos outros guias.
  {
    slug: "filho-usando-drogas",
    publicadoEm: "2026-11-17",
    atualizadoEm: "2026-11-17",
    title: "Filho usando drogas: o que fazer e como conversar | Margem",
    descricao:
      "Descobriu ou desconfia que seu filho está usando drogas? Veja que sinais observar, como conversar sem brigar, como pôr limites, o que muda se ele for adulto e onde buscar apoio.",
    h1: "Filho usando drogas: o que fazer, como conversar e onde buscar apoio",
    abertura:
      "Talvez você tenha achado alguma coisa no quarto, sentido um cheiro diferente ou notado que seu filho anda distante. Talvez ele mesmo tenha contado. Medo, raiva, culpa e vontade de resolver tudo hoje costumam vir juntos. Respire: a primeira reação não precisa ser a definitiva, e a maior parte das situações tem caminho sem internação. Aqui a gente fala do que observar, de como puxar a conversa, de como pôr limites sem romper o vínculo e de onde buscar apoio, pra ele e pra você.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    secoes: [
      {
        titulo: "Como saber se meu filho está usando drogas?",
        blocos: [
          p("Não existe um sinal que confirme sozinho. Muitas das mudanças que preocupam os pais também aparecem na adolescência, numa fase de tristeza, ansiedade ou conflito, ou por outros problemas de saúde. Mais do que um detalhe isolado, o que pede atenção é uma mudança que dura e que vem junto com outras:"),
          {
            tipo: "lista",
            itens: [
              "Mudança grande no sono, no apetite ou no humor, que não passa",
              "Queda nas notas, faltas na escola ou no trabalho",
              "Afastamento dos amigos de sempre e das coisas de que gostava",
              "Pedidos de dinheiro sem explicação, ou dinheiro e objetos sumindo de casa",
              "Olhos vermelhos, cheiro diferente na roupa, isqueiros, sedas ou embalagens pequenas",
              "Segredos e mentiras sobre onde estava e com quem",
            ],
          },
          p("Vasculhar o celular, seguir ou fazer teste escondido costuma quebrar a confiança e afastar justo quando você mais precisa dela. Se algo está preocupando, o caminho mais seguro é conversar."),
        ],
      },
      {
        titulo: "Experimentar é o mesmo que ter problema com drogas?",
        blocos: [
          p("Não. Muita gente experimenta álcool ou outra droga na adolescência e não segue usando, e nem todo uso vira um problema. Isso não quer dizer que não haja risco: quanto mais cedo começa e quanto mais frequente fica, maior a chance de o uso atrapalhar a saúde, os estudos e as relações."),
          p("O que costuma indicar que o uso está pesando é ele começar a ocupar espaço: acontecer cada vez mais vezes, vir antes de coisas importantes, continuar mesmo trazendo prejuízo, ou a pessoa tentar diminuir e não conseguir. Um psicólogo, o CAPS infantojuvenil ou o CAPS AD podem ajudar a entender em que momento seu filho está."),
        ],
      },
      {
        titulo: "O que fazer quando descubro que meu filho usa drogas?",
        blocos: [
          p("O primeiro passo costuma ser não agir no calor da descoberta. Algumas coisas que ajudam:"),
          {
            tipo: "lista-numerada",
            itens: [
              "Espere a raiva baixar antes de conversar. Briga, grito e castigo no impulso costumam fechar a porta",
              "Se houver outro responsável, conversem antes entre vocês, pra falar a mesma coisa ao filho",
              "Escolha um momento calmo, sem pressa, e nunca enquanto ele estiver sob efeito",
              "Procure entender o que está acontecendo antes de decidir o que fazer",
              "Busque orientação pra você, mesmo que ele ainda não queira ajuda",
            ],
          },
          p("Se houver risco imediato, como seu filho desacordado, com dificuldade pra respirar, com convulsão ou muito confuso, a conversa fica pra depois: veja mais abaixo o que fazer numa emergência."),
        ],
      },
      {
        titulo: "Como conversar com um filho que usa drogas?",
        blocos: [
          p("Uma conversa sozinha raramente resolve, e tudo bem. O objetivo da primeira é abrir um canal que continue aberto. Costuma ajudar:"),
          {
            tipo: "lista",
            itens: [
              "Falar do que você viu e sentiu, sem acusar. Em vez de \"você está se drogando\", algo como \"eu achei isso no seu quarto e fiquei com medo por você\"",
              "Perguntar mais do que afirmar: o que ele usa, desde quando, em que situações, o que sente",
              "Perguntar o que a droga está resolvendo pra ele. Às vezes ela alivia ansiedade, tristeza, timidez ou um problema que você não conhecia",
              "Ouvir até o fim, mesmo quando a resposta incomoda",
              "Dizer com clareza que você está do lado dele, mesmo não concordando com o uso",
              "Evitar rótulos e comparações, como \"drogado\", \"viciado\" ou \"você vai acabar como fulano\"",
            ],
          },
          p("Se a conversa virar briga, dá pra parar e combinar de voltar ao assunto outro dia. Se ele não quiser falar, mostre que a porta continua aberta."),
        ],
      },
      {
        titulo: "Como pôr limites sem abandonar meu filho?",
        blocos: [
          p("Limite não é castigo nem ameaça. É deixar claro o que você aceita dentro de casa e o que vai fazer se isso não for respeitado, e cumprir com calma. Alguns exemplos de limite:"),
          {
            tipo: "lista",
            itens: [
              "Não aceitar uso de drogas dentro de casa",
              "Não dar dinheiro em espécie quando ele pode ir pra droga. Dá pra pagar direto a conta, a passagem ou o curso",
              "Não pagar dívidas ligadas ao uso nem esconder dos outros as consequências dele",
              "Combinar horários e avisos, e o que acontece se não forem cumpridos",
            ],
          },
          p("Ao mesmo tempo, vale reforçar os momentos bons: elogiar quando ele cumpre o combinado, fazer junto algo de que ele gosta, estar presente quando ele está bem. O vínculo é o que mais ajuda a pessoa a aceitar apoio mais pra frente."),
          p("Se houver violência ou ameaça em casa, a sua segurança e a de quem mora com você vêm primeiro. Numa situação de perigo, ligue para a Polícia no 190."),
        ],
      },
      {
        titulo: "E se meu filho for usar mesmo assim?",
        blocos: [
          p("Nem sempre o filho vai parar só porque os pais pediram. Enquanto isso, dá pra conversar sobre como reduzir os riscos, sem que isso signifique aprovar o uso. É o que se chama [redução de danos](/blog/reducao-de-danos):"),
          {
            tipo: "lista",
            itens: [
              "Não misturar drogas entre si nem com álcool ou remédios",
              "Não dirigir e não pegar carona com quem usou",
              "Não usar sozinho, e ter alguém de confiança por perto",
              "Beber água e comer, e não usar quando estiver mal",
              "Saber que pode ligar pra casa a qualquer hora, sem sermão naquele momento, se precisar de ajuda pra voltar ou se alguém passar mal",
            ],
          },
          p("Esse último combinado pode fazer muita diferença: o filho que tem medo da reação dos pais demora mais pra pedir ajuda numa emergência."),
        ],
      },
      {
        titulo: "O que muda se meu filho for menor de idade?",
        blocos: [
          p("Enquanto ele tem menos de 18 anos, os pais ou responsáveis respondem por ele e participam das decisões sobre a saúde dele. Também é a fase em que o uso traz mais riscos, porque o cérebro ainda está em formação. Vale buscar orientação cedo, sem esperar o uso piorar."),
          p("Pelo SUS, o CAPS infantojuvenil atende crianças e adolescentes em sofrimento psíquico, inclusive pelo uso de álcool e outras drogas, nas cidades que têm. Onde não tem, o [CAPS AD](/blog/caps-ad) ou a Unidade Básica de Saúde do bairro fazem o primeiro acolhimento. O pediatra ou o médico da família também podem orientar e encaminhar."),
          p("Na terapia, o psicólogo conversa com os responsáveis sobre o que for necessário pro cuidado, mas não repete tudo o que o adolescente conta. Esse espaço de sigilo costuma ser o que faz ele se abrir."),
        ],
      },
      {
        titulo: "E se meu filho já for adulto?",
        blocos: [
          p("Um filho maior de idade decide sobre a própria vida e o próprio tratamento. Na maior parte das situações, ele não pode ser levado a se tratar contra a vontade. Isso costuma ser a parte mais difícil de aceitar."),
          p("O que não muda é a influência. Os pais continuam sendo, muitas vezes, quem ele procura quando as coisas apertam. Conversar sem acusar, pôr limites sobre a casa e o dinheiro e mostrar que o apoio existe quando ele quiser continua valendo. Se ele mora com você, os combinados da casa podem ser revistos, sempre com clareza e sem ameaça."),
        ],
      },
      {
        titulo: "Dá pra internar um filho contra a vontade?",
        blocos: [
          p("A lei brasileira permite a internação involuntária só em situações específicas: um médico precisa avaliar e autorizar, ela só acontece quando outros tratamentos não deram conta e dura o tempo necessário pra desintoxicação. A internação precisa ser comunicada ao Ministério Público."),
          p("Na maior parte das vezes, o cuidado funciona melhor quando a pessoa participa da decisão, e a maioria dos jovens pode ser cuidada sem sair de casa. Lugar que oferece buscar seu filho à força ou impede a saída dele está fora da lei. Antes de pensar em internação, o CAPS pode ajudar a família a entender o momento e os caminhos possíveis. [Entender o que é uma comunidade terapêutica e o que conferir](/blog/comunidade-terapeutica)"),
        ],
      },
      {
        titulo: "A culpa é minha?",
        blocos: [
          p("Quase todo pai e toda mãe se pergunta onde errou. O uso de drogas tem muitas causas, que passam pela própria pessoa, pelos amigos, pela escola, pelo bairro, pelo que ela está sentindo e pelo acesso às substâncias. Ninguém escolhe sozinho o caminho de outra pessoa, nem um filho."),
          p("Culpa paralisa. O que ajuda é olhar pro que está ao seu alcance agora: a forma de conversar, os combinados da casa, o cuidado com você. Isso vale também quando a família está passando por um momento difícil."),
        ],
      },
      {
        titulo: "Quando é uma emergência?",
        blocos: [
          p("Se seu filho estiver desacordado, com dificuldade pra respirar, tiver uma convulsão, dor forte no peito ou ficar muito confuso, ligue para o SAMU no 192 e, se puder, diga o que foi usado: isso ajuda no atendimento. Enquanto espera, não deixe ele sozinho. Se ele estiver desacordado e respirando, deixar de lado ajuda a evitar que engasgue com vômito."),
          p("Se ele falar em se machucar ou em não querer mais viver, leve a sério: não deixe ele sozinho e procure ajuda na hora. O CVV atende 24 horas pelo 188, e o SAMU, no 192."),
        ],
      },
      {
        titulo: "Quem cuida de quem cuida?",
        blocos: [
          p("Acompanhar um filho que usa drogas cansa, assusta e às vezes isola. Você também merece cuidado, e não precisa esperar ele aceitar ajuda pra buscar o seu. Pais que se cuidam costumam ter mais calma pra conversar e mais força pra manter os combinados."),
          p("O Nar-Anon reúne familiares e amigos de pessoas que usam drogas, e o Al-Anon, de pessoas que bebem, sem custo, com reuniões presenciais e online. Muitos CAPS AD atendem familiares mesmo quando a pessoa que usa não quer ir. E uma terapia pra você também é cuidado. [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
        ],
      },
      {
        titulo: "Onde encontrar apoio?",
        blocos: [
          p("Conversar com alguém pode ajudar, pro seu filho e pra você. Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Tudo online, e você escolhe o valor dentro da faixa. Conversar sobre o uso não leva a internação, e o que se conta fica em sigilo. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
          p("Fora da Margem, o CAPS infantojuvenil e o [CAPS AD](/blog/caps-ad) atendem pelo SUS sem encaminhamento, e a Unidade Básica de Saúde pode fazer o primeiro acolhimento. [Ver serviços públicos presenciais e online](/redes-de-apoio) [Ler sobre os caminhos pra parar de usar drogas](/blog/como-parar-de-usar-drogas)"),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188. Numa emergência de saúde, o SAMU atende no 192."),
          p("Se quiser entender melhor o momento de vocês antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "O que fazer quando o filho está usando drogas?",
        resposta:
          "Esperar a raiva baixar, escolher um momento calmo pra conversar, ouvir mais do que falar e buscar orientação. O CAPS infantojuvenil, o CAPS AD, a Unidade Básica de Saúde e um psicólogo podem ajudar a entender o momento e os caminhos possíveis.",
      },
      {
        pergunta: "Como saber se meu filho está usando drogas?",
        resposta:
          "Nenhum sinal confirma sozinho. Pedem atenção mudanças que duram e vêm juntas: no sono, no humor, na escola, nos amigos, no dinheiro. O caminho mais seguro é conversar, sem vasculhar nem acusar.",
      },
      {
        pergunta: "Como conversar com um filho que usa drogas?",
        resposta:
          "Num momento calmo, sem ele estar sob efeito, falando do que você viu e sentiu, sem acusar, perguntando o que está acontecendo e ouvindo até o fim. Uma conversa só raramente resolve; o importante é o canal continuar aberto.",
      },
      {
        pergunta: "Devo dar dinheiro pro meu filho que usa drogas?",
        resposta:
          "Dinheiro em espécie pode acabar indo pra droga. Uma alternativa é pagar direto o que ele precisa, como a conta, a passagem ou o curso, e não assumir dívidas ligadas ao uso.",
      },
      {
        pergunta: "Posso internar meu filho contra a vontade dele?",
        resposta:
          "Só em situações específicas previstas em lei, com avaliação e autorização de um médico e comunicação ao Ministério Público. Na maior parte das vezes, o cuidado funciona melhor sem internação e com a participação dele.",
      },
      {
        pergunta: "Onde buscar ajuda de graça pra um filho que usa drogas?",
        resposta:
          "Pelo SUS, no CAPS infantojuvenil, pra crianças e adolescentes, no CAPS AD e na Unidade Básica de Saúde. Pra família, o Nar-Anon e o Al-Anon têm reuniões presenciais e online, sem custo.",
      },
      {
        pergunta: "A culpa de o filho usar drogas é dos pais?",
        resposta:
          "Não. O uso tem muitas causas, e ninguém escolhe sozinho o caminho de outra pessoa. O que ajuda é olhar pro que está ao seu alcance agora: a conversa, os combinados da casa e o cuidado com você.",
      },
    ],
    imagem: true,
    imagemAlt: "Uma mãe e um filho adolescente sentados frente a frente à mesa da cozinha no fim da tarde, conversando, com a mão dela sobre a dele, duas canecas na toalha florida e um filtro de barro e uma geladeira com ímãs ao fundo.",
    imagemCard: true,
  },
  // Guia de internação involuntária (18/11/2026, tarefa diária), escrito depois da pesquisa dos 10 primeiros do
  // Google (docs/pesquisas-blog/internacao-involuntaria.md). Formato dos títulos: afirmativo (o anterior,
  // filho-usando-drogas, usou perguntas). Regras da Lei 10.216/2001 e do art. 23-A da Lei 11.343/2006 (incluído
  // pela Lei 13.840/2019), iguais aos guias de comunidade terapêutica, do psicólogo pra álcool e drogas e do filho
  // usando drogas; sinais de emergência iguais ao guia do filho. A Margem se posiciona pelo cuidado em liberdade
  // sem desqualificar a família que pensa em internar. Sem citar clínica pelo nome. Mesma exceção de copy dos
  // outros guias.
  {
    slug: "internacao-involuntaria",
    publicadoEm: "2026-11-18",
    atualizadoEm: "2026-11-18",
    title: "Internação involuntária: como funciona e o que diz a lei | Margem",
    descricao:
      "Quando a lei permite internar alguém sem o consentimento, quem pode pedir, quanto tempo dura, como é pelo SUS, quais são os direitos da pessoa internada e que caminhos existem antes.",
    h1: "Internação involuntária: o que diz a lei, como funciona e que caminhos existem antes",
    abertura:
      "Quem procura por internação involuntária quase sempre está num momento muito difícil: alguém que você ama usa álcool ou outras drogas, as coisas parecem fora de controle e a ideia de internar aparece como a última saída. Esse cansaço e esse medo são reais. Aqui a gente explica o que a lei permite, como o pedido funciona, quais são os direitos da pessoa internada e que outros caminhos existem, pra que a decisão, qualquer que seja, venha com informação e não só com desespero.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    secoes: [
      {
        titulo: "Os três tipos de internação previstos na lei",
        blocos: [
          p("A Lei 10.216, de 2001, conhecida como Lei da Reforma Psiquiátrica, prevê três formas de internação em saúde mental. Elas são diferentes e não devem ser confundidas:"),
          {
            tipo: "tabela",
            legenda: "Internação voluntária, involuntária e compulsória, lado a lado",
            colunas: ["Tipo", "Quem decide", "Como começa"],
            linhas: [
              ["Voluntária", "A própria pessoa", "Ela concorda e assina uma declaração na entrada"],
              ["Involuntária", "Um médico, a pedido de um terceiro", "A família ou o responsável pede, e o médico avalia e autoriza"],
              ["Compulsória", "Um juiz", "Uma decisão da Justiça, baseada em laudo médico"],
            ],
          },
          p("A internação involuntária, então, é a que acontece sem o consentimento da pessoa, a pedido de outra pessoa e com autorização de um médico. Não precisa de ordem judicial, mas também não pode ser decidida só pela família."),
        ],
      },
      {
        titulo: "Quando a lei permite a internação involuntária",
        blocos: [
          p("A lei trata a internação como exceção. Ela só pode ser indicada quando os cuidados fora do hospital, como o CAPS e o atendimento ambulatorial, não deram conta da situação. Sempre exige um laudo médico que explique os motivos."),
          p("Na prática, ela costuma ser considerada quando há um risco sério e imediato, como:"),
          {
            tipo: "lista",
            itens: [
              "Risco de a pessoa tirar a própria vida ou se machucar gravemente",
              "Risco de ela agredir outras pessoas",
              "Intoxicação grave ou uma abstinência perigosa, que precisa de cuidado médico",
              "Perda grave da capacidade de cuidar de si, como deixar de comer, beber água ou se proteger",
            ],
          },
          p("Usar drogas, mesmo com frequência, não basta sozinho pra justificar uma internação involuntária. Quando o motivo é o uso de álcool ou outras drogas, a Lei 13.840, de 2019, pede ainda uma avaliação do tipo de substância e do padrão de uso, e que fique comprovado que outros tratamentos da rede de saúde não podiam ser usados naquele momento."),
        ],
      },
      {
        titulo: "Como funciona o pedido",
        blocos: [
          p("O pedido pode ser feito por um familiar ou pelo responsável legal. Quando a pessoa não tem família nem responsável, um servidor público da saúde ou da assistência social também pode pedir. Profissionais da segurança pública não podem. O caminho costuma ser este:"),
          {
            tipo: "lista-numerada",
            itens: [
              "A família procura um serviço de saúde: o CAPS AD, um pronto-socorro, uma emergência psiquiátrica ou, numa crise, o SAMU",
              "Um médico avalia a pessoa e decide se a internação é mesmo necessária, ou se há outro caminho",
              "Se for, o pedido é feito por escrito e o médico registra os motivos num laudo",
              "A internação acontece em unidade de saúde ou hospital geral com equipe de vários profissionais",
              "O serviço comunica a internação ao Ministério Público e à Defensoria Pública em até 72 horas, e de novo na alta",
            ],
          },
          p("Essa comunicação existe pra proteger a pessoa internada e impedir que a internação vire um jeito de prender alguém. É um cuidado da lei, não uma denúncia contra a família."),
        ],
      },
      {
        titulo: "Quanto tempo dura e como termina",
        blocos: [
          p("A internação dura o tempo necessário pra estabilizar a situação de saúde. Quando o motivo é o uso de drogas, a lei fala no tempo necessário pra desintoxicação, com prazo máximo de 90 dias. Durante a internação, a equipe precisa fazer um plano de cuidado individual, com participação da família."),
          p("Ela termina quando o médico responsável entende que não há mais indicação, ou quando a família ou o responsável legal pede por escrito, a qualquer momento. A alta não é o fim do cuidado: o mais importante costuma acontecer depois, perto de casa."),
        ],
      },
      {
        titulo: "Internação involuntária pelo SUS é gratuita",
        blocos: [
          p("Pelo SUS, a internação é gratuita, e a lei pede que ela aconteça de preferência em leito de hospital geral, onde também dá pra cuidar de outros problemas de saúde que aparecerem. Não existe uma fila em que a família se inscreve: a porta de entrada é um serviço de saúde que avalia a pessoa."),
          p("Fora de uma crise, o melhor lugar pra começar é o [CAPS AD](/blog/caps-ad). A equipe conhece a rede da sua cidade, ajuda a entender se a internação é mesmo o caminho e, se for, encaminha. Alguns CAPS AD funcionam 24 horas e têm leitos pra acolher a pessoa por alguns dias, sem que isso seja uma internação em hospital. Numa crise, o SAMU, no 192, ou o pronto-socorro mais perto."),
          p("Clínicas particulares cobram pela internação, e os valores variam muito. Antes de fechar qualquer coisa, vale conferir se o lugar é um serviço de saúde, com médico responsável registrado no CRM e alvará da Vigilância Sanitária."),
        ],
      },
      {
        titulo: "O que a lei proíbe",
        blocos: [
          p("Algumas práticas comuns são ilegais, mesmo quando são vendidas como solução:"),
          {
            tipo: "lista",
            itens: [
              "Internar contra a vontade em comunidade terapêutica. Ali, a entrada é sempre voluntária e a pessoa pode sair quando quiser",
              "Internar sem avaliação e autorização de um médico",
              "Manter a pessoa em lugar com características de asilo, isolada, sem tratamento de saúde de verdade",
              "Impedir a pessoa de se comunicar, aplicar castigos ou manter a internação depois que o médico deu alta",
            ],
          },
          p("Desconfie de quem oferece buscar alguém à força em casa antes de qualquer avaliação médica. Levar uma pessoa contra a vontade sem seguir a lei pode ser crime, e a família também pode responder. [Entender o que é uma comunidade terapêutica e o que conferir](/blog/comunidade-terapeutica)"),
        ],
      },
      {
        titulo: "Os direitos da pessoa internada",
        blocos: [
          p("Ser internada sem consentimento não tira os direitos da pessoa. A Lei 10.216 garante, entre outros:"),
          {
            tipo: "lista",
            itens: [
              "Ser tratada com respeito e humanidade, protegida de abuso e exploração",
              "Ter acesso a um médico que explique por que a internação foi feita",
              "Receber informação sobre a própria saúde e o tratamento",
              "Ter acesso a meios de comunicação",
              "Ter sigilo sobre o que conta",
              "Ser tratada pelos meios menos invasivos possíveis, de preferência em serviços perto de onde vive",
            ],
          },
          p("Se você acha que uma internação está sendo feita de forma abusiva, com a pessoa presa, sem contato ou sem tratamento, o Ministério Público e a Defensoria Pública da sua cidade podem ser procurados."),
        ],
      },
      {
        titulo: "O que a Margem acredita",
        blocos: [
          p("A Margem acredita no cuidado em liberdade. Na maior parte das vezes, o cuidado funciona melhor quando a pessoa participa das decisões sobre a própria vida, e quando acontece perto de casa, dos vínculos e da rotina. A internação pode salvar uma vida numa crise, mas ela não é o tratamento: é uma pausa curta, e o que vem depois é o que mais pesa."),
          p("Quando a pessoa sai sem ter construído nenhum cuidado fora dali, é comum voltar à situação de antes. Por isso, mesmo quando a internação acontece, vale já pensar no que vem depois: CAPS AD, terapia, grupos de apoio, [redução de danos](/blog/reducao-de-danos)."),
          p("Isso não diz que a família que pensa em internar está errada. Quem chega nesse ponto quase sempre está exausto e com medo, e tem razão em querer proteger quem ama. O que a gente quer é que a internação, quando acontecer, seja pelo motivo certo, do jeito que a lei prevê, e não a única porta que a família conhece."),
        ],
      },
      {
        titulo: "Caminhos antes da internação",
        blocos: [
          p("Mesmo quando a pessoa não quer ajuda agora, a família tem o que fazer:"),
          {
            tipo: "lista",
            itens: [
              "Procurar o CAPS AD, que atende familiares mesmo quando a pessoa que usa não quer ir",
              "Conversar num momento calmo, sem ela estar sob efeito, falando do que você vê e sente, sem acusar",
              "Combinar limites claros sobre a casa e o dinheiro, e cumprir com calma",
              "Falar de como reduzir os riscos enquanto o uso continua: não misturar substâncias, não usar sozinho, não dirigir",
              "Manter a porta aberta, pra que ela saiba que pode pedir ajuda quando quiser",
            ],
          },
          p("Muitas pessoas que hoje não aceitam ajuda aceitam mais pra frente, e o vínculo com a família costuma ser o que faz essa diferença. [Ler sobre o que fazer quando um filho usa drogas](/blog/filho-usando-drogas) [Ler sobre os caminhos pra parar de usar drogas](/blog/como-parar-de-usar-drogas)"),
        ],
      },
      {
        titulo: "Quando é uma emergência",
        blocos: [
          p("Se a pessoa estiver desacordada, com dificuldade pra respirar, tiver uma convulsão, dor forte no peito ou ficar muito confusa, ligue para o SAMU no 192 e, se puder, diga o que foi usado. Enquanto espera, não deixe ela sozinha. Se estiver desacordada e respirando, deixar de lado ajuda a evitar que engasgue com vômito."),
          p("Se ela falar em se machucar ou em não querer mais viver, leve a sério: não deixe ela sozinha e procure ajuda na hora. O CVV atende 24 horas pelo 188, e o SAMU, no 192. Se houver violência ou ameaça em casa, a sua segurança vem primeiro: numa situação de perigo, ligue para a Polícia no 190."),
        ],
      },
      {
        titulo: "Cuidado pra quem cuida",
        blocos: [
          p("Conviver com alguém que usa álcool ou outras drogas e chegar a pensar em internação costuma ser exaustivo. Você também merece cuidado, e não precisa esperar a outra pessoa aceitar ajuda pra buscar o seu."),
          p("O Nar-Anon reúne familiares e amigos de pessoas que usam drogas, e o Al-Anon, de pessoas que bebem, sem custo, com reuniões presenciais e online. Uma terapia pra você também é cuidado. [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
        ],
      },
      {
        titulo: "Onde encontrar apoio",
        blocos: [
          p("Conversar com alguém pode ajudar, pra pessoa que usa e pra você. Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Tudo online, e você escolhe o valor dentro da faixa. Conversar sobre o uso não leva a internação, e o que se conta fica em sigilo. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
          p("Fora da Margem, o [CAPS AD](/blog/caps-ad) atende pelo SUS sem encaminhamento, e a Unidade Básica de Saúde pode fazer o primeiro acolhimento. [Ver serviços públicos presenciais e online](/redes-de-apoio)"),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188. Numa emergência de saúde, o SAMU atende no 192."),
          p("Se quiser entender melhor o momento de vocês antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "O que é internação involuntária?",
        resposta:
          "É a internação feita sem o consentimento da pessoa, a pedido de um familiar ou responsável legal e com avaliação e autorização de um médico. Está prevista na Lei 10.216, de 2001, e só deve acontecer quando os cuidados fora do hospital não deram conta.",
      },
      {
        pergunta: "Qual a diferença entre internação involuntária e compulsória?",
        resposta:
          "A involuntária é pedida pela família ou pelo responsável e autorizada por um médico, sem precisar de juiz. A compulsória é determinada pela Justiça, com base em laudo médico.",
      },
      {
        pergunta: "Qual o prazo máximo da internação involuntária?",
        resposta:
          "Ela dura o tempo necessário pra estabilizar a situação. Quando o motivo é o uso de drogas, a lei fala no tempo necessário pra desintoxicação, com prazo máximo de 90 dias. A família pode pedir o fim da internação por escrito a qualquer momento.",
      },
      {
        pergunta: "Como conseguir internação involuntária gratuita?",
        resposta:
          "Pelo SUS. Fora de uma crise, o caminho é o CAPS AD, que avalia a situação e encaminha se a internação for necessária. Numa crise, o SAMU, no 192, ou o pronto-socorro.",
      },
      {
        pergunta: "Quem pode pedir a internação involuntária?",
        resposta:
          "Um familiar ou o responsável legal. Na falta deles, um servidor público da saúde ou da assistência social. Profissionais da segurança pública não podem pedir. Em todos os casos, quem autoriza é um médico.",
      },
      {
        pergunta: "Comunidade terapêutica pode fazer internação involuntária?",
        resposta:
          "Não. Na comunidade terapêutica, a entrada é sempre voluntária e a pessoa pode sair quando quiser. A internação involuntária só pode acontecer em unidade de saúde ou hospital geral.",
      },
      {
        pergunta: "A internação involuntária resolve o uso de drogas?",
        resposta:
          "Ela pode proteger a vida numa crise, mas não é o tratamento. O que costuma fazer diferença é o cuidado que vem depois, perto de casa: CAPS AD, terapia, grupos de apoio e redução de danos.",
      },
    ],
    imagem: true,
    imagemAlt: "Uma mulher de meia-idade e um rapaz sentados lado a lado diante de uma profissional de saúde de jaleco branco, numa sala de atendimento com paredes verde-claras, biombos, um vaso de planta e uma mesa com prancheta, pastas e um copo d'água.",
    imagemCard: true,
    // Os rostos ficam no alto da imagem: ancorado no centro, o card cortava as cabeças.
    posicaoDaFotoDoCard: "center top",
  },
  // Guia de álcool com remédios (19/11/2026, tarefa diária), escrito depois da pesquisa dos 10 primeiros do Google
  // (docs/pesquisas-blog/pode-beber-tomando-remedio.md). Formato dos títulos: perguntas (o anterior,
  // internacao-involuntaria, usou afirmativos). Fatos conferidos contra os guias de clonazepam (álcool soma o efeito
  // de calmantes), como parar de beber (dissulfiram), opioides (paracetamol e fígado), MDMA (antidepressivos) e
  // sintomas de abstinência; sinais de emergência iguais aos outros guias. Sem número fixo de horas pra antibiótico:
  // o texto manda pra bula e pro farmacêutico. Mesma exceção de copy dos outros guias.
  {
    slug: "pode-beber-tomando-remedio",
    publicadoEm: "2026-11-19",
    atualizadoEm: "2026-11-19",
    title: "Pode beber tomando remédio? Riscos e o que saber | Margem",
    descricao:
      "Quais remédios não combinam com álcool, se o álcool corta o efeito do antibiótico, quem toma remédio controlado pode beber, quanto tempo esperar e onde tirar a dúvida sobre o seu caso.",
    h1: "Pode beber tomando remédio? O que acontece, quais misturas pedem cuidado e onde tirar a dúvida",
    abertura:
      "Tem uma festa no fim de semana, um aniversário, uma cerveja com os amigos, e você está tomando algum remédio. A dúvida é comum e não tem uma resposta só: depende do remédio, da quantidade de álcool e da sua saúde. Algumas misturas quase não mudam nada, outras pedem cuidado e algumas podem ser perigosas. Aqui a gente explica o que acontece no corpo, quais remédios pedem mais atenção, o que é mito e onde tirar a dúvida sobre o seu caso, sem sermão.",
    carrossel: ["psiquiatra", "psicologo"],
    carrosselTopo: true,
    secoes: [
      {
        titulo: "Pode beber tomando remédio?",
        blocos: [
          p("Depende do remédio. Com muitos deles, a recomendação é evitar o álcool ou beber bem pouco. Com alguns, a mistura pode causar uma reação forte ou deixar a respiração lenta demais. E com outros, uma quantidade pequena não costuma trazer problema."),
          p("Por isso, a resposta mais segura é olhar o seu remédio específico. A bula tem uma parte sobre interações, e o farmacêutico de qualquer farmácia pode responder na hora, sem custo. Se você bebe com frequência, contar isso ao médico que receitou ajuda ele a escolher o remédio e a dose certos pra você."),
        ],
      },
      {
        titulo: "O que acontece quando se mistura álcool e remédio?",
        blocos: [
          p("O álcool e boa parte dos remédios passam pelo fígado pra serem processados. Quando os dois chegam juntos, o fígado pode dar conta de um deles mais devagar ou mais depressa do que o esperado. Na prática, a mistura pode:"),
          {
            tipo: "lista",
            itens: [
              "Somar os efeitos: álcool e remédios que dão sono, juntos, deixam a pessoa muito mais sedada do que cada um sozinho",
              "Aumentar os efeitos colaterais, como tontura, enjoo, queda de pressão e irritação no estômago",
              "Diminuir o efeito do remédio, como acontece com alguns tratamentos de uso contínuo",
              "Provocar uma reação própria, com vermelhidão, enjoo, vômito e coração acelerado, no caso de alguns remédios",
              "Sobrecarregar o fígado, principalmente em quem bebe muito ou com frequência",
            ],
          },
          p("O risco costuma ser maior pra pessoas mais velhas, pra quem tem algum problema no fígado e pra quem toma vários remédios ao mesmo tempo."),
        ],
      },
      {
        titulo: "Quais remédios não podem ser misturados com álcool?",
        blocos: [
          p("A lista abaixo não tem todos, mas reúne os grupos que mais pedem atenção. O nome do remédio pode ser diferente do que aparece aqui: na dúvida, a bula e o farmacêutico dizem a qual grupo ele pertence."),
          {
            tipo: "tabela",
            legenda: "Grupos de remédios que pedem cuidado com álcool e o que a mistura pode causar",
            colunas: ["Tipo de remédio", "Exemplos", "O que pode acontecer"],
            linhas: [
              ["Calmantes e remédios pra dormir", "Clonazepam, diazepam, alprazolam, zolpidem", "Sono profundo, apagão, quedas e respiração lenta demais"],
              ["Opioides", "Codeína, tramadol, morfina", "Sedação forte e respiração lenta demais"],
              ["Antidepressivos e antipsicóticos", "Fluoxetina, sertralina, amitriptilina, quetiapina", "Mais sono e tontura, e piora da ansiedade e do humor"],
              ["Antialérgicos que dão sono", "Dexclorfeniramina, prometazina, hidroxizina", "Muito sono, tontura e reflexo lento"],
              ["Paracetamol", "Remédios pra dor e febre, sozinhos ou em fórmulas pra gripe", "Mais risco de lesão no fígado, principalmente em quem bebe muito ou com frequência"],
              ["Anti-inflamatórios e AAS", "Ibuprofeno, diclofenaco, ácido acetilsalicílico", "Irritação e sangramento no estômago"],
              ["Alguns antibióticos e antifúngicos", "Metronidazol, tinidazol", "Enjoo, vômito, vermelhidão, coração acelerado, mesmo dias depois da última dose"],
              ["Remédios pra diabetes", "Insulina, glibenclamida, gliclazida", "Açúcar baixo no sangue, que pode ser confundido com embriaguez"],
              ["Remédios pra pressão", "Vários tipos", "Queda de pressão, tontura e desmaio"],
              ["Anticoagulantes", "Varfarina", "Mudança no efeito do remédio e mais risco de sangramento"],
            ],
          },
          p("Alguns antidepressivos mais antigos, da classe IMAO, e o antibiótico linezolida ainda pedem cuidado com cervejas artesanais, cervejas e vinhos caseiros e outras bebidas ricas em tiramina, que podem subir muito a pressão. E o dissulfiram, usado por quem quer parar de beber, provoca uma reação forte com qualquer quantidade de álcool. [Entender os remédios usados pra parar de beber](/blog/como-parar-de-beber)"),
        ],
      },
      {
        titulo: "O álcool corta o efeito do antibiótico?",
        blocos: [
          p("Na maioria dos antibióticos, uma quantidade pequena de álcool não corta o efeito. Isso não quer dizer que beber durante o tratamento seja uma boa ideia: o álcool pode aumentar o enjoo e a dor de estômago que alguns antibióticos já causam, atrapalhar o sono e deixar a recuperação mais lenta."),
          p("A exceção importante é o metronidazol, e também o tinidazol, usados em infecções intestinais, ginecológicas e dentárias. Com álcool, eles podem causar uma reação parecida com a do dissulfiram: vermelhidão no rosto, enjoo, vômito, dor de cabeça e coração acelerado. A recomendação é não beber durante o tratamento e por alguns dias depois da última dose, pelo prazo que a bula indica. Alguns xaropes, enxaguantes bucais e cervejas \"sem álcool\" têm um pouco de álcool e também contam."),
        ],
      },
      {
        titulo: "E o anticoncepcional, o álcool corta o efeito?",
        blocos: [
          p("Não. O álcool não diminui o efeito da pílula nem do anticoncepcional injetável. O que pode atrapalhar é vomitar pouco tempo depois de tomar a pílula, porque ela pode não ter sido absorvida. Se isso acontecer, a bula explica o que fazer, e o farmacêutico também pode orientar."),
          p("O álcool também pode fazer a pessoa esquecer de tomar a pílula no horário ou deixar de usar camisinha. Nos dois casos, vale lembrar que a camisinha é o que protege de infecções sexualmente transmissíveis."),
        ],
      },
      {
        titulo: "Quem toma remédio controlado pode beber?",
        blocos: [
          p("\"Remédio controlado\" é o que precisa de receita especial, como muitos calmantes, antidepressivos, antipsicóticos, estabilizadores de humor e remédios pra dor mais fortes. Boa parte deles age no cérebro, e o álcool também. Por isso, a recomendação geral é evitar a mistura, ou pelo menos conversar com quem receitou antes."),
          p("Com calmantes e remédios pra dormir, o risco é o mais sério: os dois juntos podem deixar a respiração lenta demais, mesmo em quantidades que separadas pareceriam pequenas. Com antidepressivos, a mistura costuma aumentar o sono e a tontura, e o álcool pode piorar justamente a ansiedade e a tristeza que o remédio está tratando. [Ler sobre o clonazepam e o risco de misturar com álcool](/blog/clonazepam)"),
          p("Vinho, cerveja ou destilado não faz diferença nesse ponto: o que conta é a quantidade de álcool. E cada caso é um caso. Um psiquiatra pode conversar com você sobre o que faz sentido no seu tratamento, inclusive sobre beber, sem julgamento."),
        ],
      },
      {
        titulo: "Posso pular o remédio no dia em que for beber?",
        blocos: [
          p("Parece uma saída, mas pode trazer outro risco. Alguns remédios não devem ser interrompidos de uma vez, nem por um ou dois dias:"),
          {
            tipo: "lista",
            itens: [
              "Antidepressivos podem causar tontura, enjoo, irritação e sensação de choque quando são parados de repente",
              "Calmantes usados todo dia por semanas podem causar abstinência, que pode ser perigosa",
              "Remédios pra convulsão, quando falham, podem trazer uma crise",
              "Remédios pra pressão, diabetes e coração deixam de proteger justo no dia em que o corpo está mais exigido",
            ],
          },
          p("Se a dúvida é entre o remédio e a festa, vale falar com o médico ou o farmacêutico antes. Às vezes dá pra ajustar o horário, às vezes a orientação é beber menos naquele dia. Parar ou mudar um remédio por conta própria é o caminho com mais risco. [Ler sobre sintomas de abstinência](/blog/sintomas-de-abstinencia)"),
        ],
      },
      {
        titulo: "Quanto tempo depois de tomar remédio posso beber?",
        blocos: [
          p("Não existe um prazo que sirva pra todos. Cada remédio fica um tempo diferente no corpo, e isso aparece na bula. Algumas referências que ajudam:"),
          {
            tipo: "lista",
            itens: [
              "Remédio de uso contínuo, tomado todo dia, está sempre no corpo. Esperar algumas horas depois da dose não resolve a interação",
              "Remédio tomado uma vez só, como um analgésico pra dor de cabeça, costuma sair do corpo em algumas horas, mas o tempo varia",
              "Metronidazol e tinidazol pedem alguns dias sem álcool depois da última dose",
              "O caminho inverso também vale: depois de beber, o álcool leva horas pra sair do corpo, e quanto mais se bebeu, mais tempo leva",
            ],
          },
          p("Depois de uma noite de muita bebida, o paracetamol pra ressaca merece atenção, porque o fígado ainda está trabalhando pra eliminar o álcool. Se você precisa de um remédio nessa hora, o farmacêutico pode indicar a opção mais segura."),
        ],
      },
      {
        titulo: "E se eu bebo todo dia e o médico pediu pra parar?",
        blocos: [
          p("Quem bebe muito e todo dia pode ter sintomas de abstinência ao parar de uma vez: tremor, suor, ansiedade, insônia e, em alguns casos, convulsão e confusão grave. Por isso, se o médico pediu pra parar de beber por causa de um remédio ou de um tratamento, vale contar a ele quanto você bebe hoje, pra ele planejar uma parada segura."),
          p("Essa conversa não precisa vir com vergonha. O médico precisa dessa informação pra cuidar de você, e o que você conta fica em sigilo. Se o assunto é diminuir ou parar de beber, existem caminhos com apoio, inclusive sem internação. [Ler sobre os caminhos pra parar de beber](/blog/como-parar-de-beber)"),
        ],
      },
      {
        titulo: "Se eu for beber mesmo assim, como reduzir os riscos?",
        blocos: [
          p("A decisão é sua. Se você for beber estando em tratamento, algumas coisas diminuem o risco. É o que se chama [redução de danos](/blog/reducao-de-danos):"),
          {
            tipo: "lista",
            itens: [
              "Perguntar antes ao farmacêutico ou ao médico se o seu remédio tem alguma interação séria",
              "Beber menos do que de costume e mais devagar, intercalando com água",
              "Comer antes e durante",
              "Não somar outros calmantes, remédios pra dormir ou outras drogas",
              "Não dirigir e não pegar carona com quem bebeu",
              "Estar com alguém de confiança que saiba qual remédio você toma",
              "Parar de beber se sentir muito sono, tontura forte ou o coração acelerado",
            ],
          },
        ],
      },
      {
        titulo: "E outras drogas junto com remédio?",
        blocos: [
          p("Não é só o álcool que interage com remédios. O MDMA com antidepressivos pode causar uma reação grave, com febre, tremor e confusão. Calmantes com opioides, GHB ou ketamina somam a sedação, como acontece com o álcool. E a cocaína junto com álcool sobrecarrega o coração. [Ler sobre o MDMA e as misturas perigosas](/blog/mdma) [Ler sobre opioides](/blog/opioides)"),
          p("Se você usa alguma substância e toma remédio, vale contar ao médico. Ele não precisa concordar com o uso pra ajudar você a evitar uma combinação perigosa, e o que você conta fica em sigilo."),
        ],
      },
      {
        titulo: "Quando é uma emergência?",
        blocos: [
          p("Se alguém que misturou álcool com remédio estiver desacordado, não acordar quando chamado, respirar muito devagar, ficar com os lábios roxos, tiver uma convulsão ou vomitar sem acordar, ligue para o SAMU no 192 e, se puder, diga qual remédio foi tomado e quanto se bebeu. Enquanto espera, não deixe a pessoa sozinha. Se ela estiver desacordada e respirando, deixar de lado ajuda a evitar que engasgue com vômito."),
          p("Se a pessoa falar em se machucar ou em não querer mais viver, leve a sério: não deixe ela sozinha e procure ajuda na hora. O CVV atende 24 horas pelo 188, e o SAMU, no 192."),
        ],
      },
      {
        titulo: "Onde tirar a dúvida sobre o meu remédio?",
        blocos: [
          p("O farmacêutico, em qualquer farmácia, pode dizer na hora se o seu remédio combina com álcool, sem custo. A bula também traz essa informação, na parte de interações. O médico que receitou ou a Unidade Básica de Saúde do seu bairro podem ajustar o tratamento se você bebe com frequência."),
          p("Se a dúvida vem junto com uma preocupação com o quanto você bebe, conversar com alguém pode ajudar. Na Margem, a consulta com psiquiatra custa de R$ 130 a R$ 320, e a sessão com psicólogo, de R$ 75 a R$ 250. Tudo online, e você escolhe o valor dentro da faixa. Conversar sobre o uso não leva a internação, e o que se conta fica em sigilo. [Ver como funciona a consulta com psiquiatra a valor social](/blog/psiquiatra-barato)"),
          p("Fora da Margem, o [CAPS AD](/blog/caps-ad) atende pelo SUS sem encaminhamento quem quer cuidar da relação com o álcool e outras drogas. [Ver serviços públicos presenciais e online](/redes-de-apoio)"),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188. Numa emergência de saúde, o SAMU atende no 192."),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Pode tomar remédio e beber cerveja?",
        resposta:
          "Depende do remédio. Com calmantes, remédios pra dormir, opioides, metronidazol e outros, a mistura pode ser perigosa. Com outros, pouca quantidade não costuma trazer problema. O farmacêutico pode responder na hora sobre o seu caso.",
      },
      {
        pergunta: "Qual remédio não pode misturar com álcool?",
        resposta:
          "Os que mais pedem cuidado são calmantes e remédios pra dormir, opioides, antidepressivos, antialérgicos que dão sono, paracetamol, anti-inflamatórios, metronidazol, remédios pra diabetes, pra pressão e anticoagulantes.",
      },
      {
        pergunta: "O álcool corta o efeito do remédio?",
        resposta:
          "Às vezes. O álcool pode diminuir o efeito de alguns remédios e aumentar o de outros. Na maioria dos antibióticos e no anticoncepcional, ele não corta o efeito, mas isso não quer dizer que a mistura seja recomendada.",
      },
      {
        pergunta: "Quanto tempo depois de tomar remédio posso beber?",
        resposta:
          "Não existe um prazo único. Remédio de uso contínuo está sempre no corpo. Metronidazol e tinidazol pedem alguns dias sem álcool depois da última dose. A bula e o farmacêutico dizem o prazo do seu remédio.",
      },
      {
        pergunta: "Quantas horas depois de beber posso tomar remédio?",
        resposta:
          "Depende de quanto você bebeu e de qual remédio. O álcool leva horas pra sair do corpo, e quanto mais se bebeu, mais tempo leva. Depois de muita bebida, o paracetamol merece atenção por causa do fígado.",
      },
      {
        pergunta: "Quem toma remédio controlado pode beber vinho?",
        resposta:
          "Vinho tem álcool como qualquer bebida. Com calmantes e remédios pra dormir, a mistura pode deixar a respiração lenta demais. Com antidepressivos, aumenta o sono e pode piorar o humor. Vale conversar com quem receitou.",
      },
      {
        pergunta: "Pode beber tomando antibiótico?",
        resposta:
          "Com a maioria dos antibióticos, pouca quantidade não corta o efeito, mas pode aumentar o enjoo e atrapalhar a recuperação. Com metronidazol e tinidazol, não: a mistura causa uma reação forte, inclusive dias depois da última dose.",
      },
    ],
    imagem: true,
    imagemAlt: "Uma mulher de cabelo cacheado conversa com uma farmacêutica de jaleco branco no balcão de vidro de uma farmácia de bairro, com prateleiras cheias de caixas coloridas ao fundo, uma cestinha azul e um frasco de álcool em gel sobre o balcão.",
    imagemCard: true,
    // As cabeças ficam perto do alto do recorte: ancorado no centro, o card podia cortá-las.
    posicaoDaFotoDoCard: "center top",
  },
  // Guia de ansiedade e álcool (23/11/2026, tarefa diária), escrito depois da pesquisa dos 10 primeiros do Google
  // (docs/pesquisas-blog/ansiedade-e-alcool.md). Formato dos títulos: afirmativo (o anterior,
  // pode-beber-tomando-remedio, usou perguntas). Fatos conferidos contra os guias de como parar de beber e sintomas
  // de abstinência (ansiedade, tremor e suor ao ficar sem beber; parar de uma vez pode ser perigoso), pode beber
  // tomando remédio e clonazepam (calmante e antidepressivo com álcool); sinais de emergência iguais aos outros
  // guias. Sem prazo fixo pra ansiedade melhorar depois de parar. Mesma exceção de copy dos outros guias.
  {
    slug: "ansiedade-e-alcool",
    publicadoEm: "2026-11-23",
    atualizadoEm: "2026-12-22",
    title: "Ansiedade e álcool: por que a bebida acalma e depois piora | Margem",
    descricao:
      "Por que o álcool parece aliviar a ansiedade, por que a crise vem no dia seguinte, se quem tem ansiedade pode beber, o que fazer na hora da crise e onde encontrar apoio.",
    h1: "Ansiedade e álcool: o alívio do começo, a crise do dia seguinte e o que dá pra fazer",
    abertura:
      "Muita gente bebe pra relaxar depois de um dia pesado, pra se soltar numa festa ou pra conseguir dormir. E muita gente acorda no dia seguinte com o coração acelerado, um aperto no peito e a cabeça cheia de preocupação. Não é coincidência, e não é fraqueza. Aqui a gente explica por que o álcool parece acalmar e depois piora a ansiedade, o que fazer quando a crise vem e como cuidar das duas coisas, sem sermão.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    secoes: [
      {
        titulo: "O alívio do começo",
        blocos: [
          p("O álcool age no cérebro diminuindo a atividade do sistema nervoso. Nos primeiros goles, isso pode trazer uma sensação de calma, de corpo mais solto e de preocupações mais distantes. É por isso que tanta gente usa a bebida pra aliviar a tensão, a timidez ou a insônia."),
          p("O alívio é real, mas dura pouco. E o corpo cobra depois: o que o álcool segurou durante algumas horas tende a voltar mais forte quando ele sai do organismo."),
        ],
      },
      {
        titulo: "A ansiedade do dia seguinte",
        blocos: [
          p("Enquanto você bebe, o cérebro tenta compensar o efeito do álcool e fica mais agitado por baixo. Quando o álcool vai embora, essa agitação aparece. É o que muita gente chama de ressaca com ansiedade, ou \"hangxiety\", como o termo aparece em inglês. Ela costuma vir com:"),
          {
            tipo: "lista",
            itens: [
              "Coração acelerado e sensação de aperto no peito",
              "Preocupação, culpa ou vergonha pelo que fez ou disse",
              "Irritação e sensibilidade maior que o normal",
              "Tremor leve, suor e inquietação",
              "Dificuldade de concentração",
            ],
          },
          p("O sono também pesa. O álcool pode até ajudar a pegar no sono, mas deixa o descanso mais leve e picado, e uma noite mal dormida já deixa qualquer pessoa mais ansiosa. A desidratação e a falta de comida completam o quadro."),
        ],
      },
      {
        titulo: "Um ciclo que se alimenta",
        blocos: [
          p("A ansiedade e o álcool costumam andar juntos, e a relação vai nos dois sentidos. Quem tem ansiedade pode encontrar na bebida um alívio rápido. Quem bebe com frequência pode ficar mais ansioso por causa da própria bebida. Com o tempo, o corpo se acostuma e passa a precisar de mais álcool pra sentir a mesma calma."),
          p("O ciclo costuma ser assim: a ansiedade aperta, a bebida alivia, o dia seguinte traz mais ansiedade, e a vontade de beber pra aliviar volta. Beber de novo pra passar a ressaca ou a crise funciona por algumas horas, mas empurra o problema pra frente e deixa o ciclo mais forte."),
        ],
      },
      {
        titulo: "Sinais de que o álcool está pesando na ansiedade",
        blocos: [
          p("Não existe um teste que responda sozinho, mas alguns sinais merecem atenção:"),
          {
            tipo: "lista",
            itens: [
              "Você bebe principalmente pra se acalmar, e não pelo prazer do momento",
              "Toda vez que bebe, o dia seguinte vem com crise de ansiedade",
              "Sente que não consegue encarar uma situação social sem beber antes",
              "Bebe pra dormir com frequência",
              "Fica ansioso, trêmulo ou suado quando passa um tempo sem beber",
              "Já tentou diminuir e não conseguiu",
            ],
          },
          p("Reconhecer um ou mais desses sinais não diz quem você é. Diz que talvez valha conversar com alguém sobre como você está lidando com a ansiedade. [Ler sobre os caminhos pra parar ou diminuir a bebida](/blog/como-parar-de-beber)"),
        ],
      },
      {
        titulo: "Quem tem ansiedade e quer beber",
        blocos: [
          p("Não existe uma proibição que valha pra todo mundo, e a decisão é sua. Mas o álcool tende a piorar a ansiedade, principalmente quando se bebe muito ou com frequência. Se você já percebe que fica mais ansioso depois de beber, essa é uma informação importante sobre o seu corpo."),
          p("Nenhuma bebida acalma a ansiedade de verdade. Cerveja, vinho ou destilado, o que conta é a quantidade de álcool. A cerveja sem álcool pode ser uma alternativa pra quem quer participar do momento sem beber, mas algumas têm um pouco de álcool, o que pesa pra quem toma certos remédios."),
          p("O energético merece um cuidado à parte. Ele tem cafeína, que pode aumentar a agitação e acelerar o coração. Misturado com álcool, ainda pode disfarçar a sensação de estar bêbado e fazer a pessoa beber mais do que pretendia."),
        ],
      },
      {
        titulo: "Álcool, ansiedade e remédios",
        blocos: [
          p("Quem trata a ansiedade com remédio precisa de atenção redobrada. Calmantes como clonazepam, diazepam e alprazolam, junto com álcool, somam o efeito e podem deixar a respiração lenta demais. Antidepressivos usados pra ansiedade, com álcool, costumam aumentar o sono e a tontura, e o álcool pode piorar justamente o que o remédio está tratando."),
          p("Se você toma remédio e bebe, vale contar ao médico que receitou. Ele não precisa concordar com o uso pra ajudar você a evitar uma combinação perigosa, e o que você conta fica em sigilo. Trocar o remédio pelo álcool, ou o álcool pelo calmante sem receita, só muda o problema de lugar. [Ler sobre o que pode e o que não pode misturar com álcool](/blog/pode-beber-tomando-remedio) [Ler sobre o clonazepam](/blog/clonazepam)"),
        ],
      },
      {
        titulo: "O que fazer na crise do dia seguinte",
        blocos: [
          p("Quando a ansiedade vem depois de beber, algumas coisas ajudam o corpo a atravessar:"),
          {
            tipo: "lista-numerada",
            itens: [
              "Lembrar que essa sensação tem uma causa e passa, à medida que o corpo elimina o álcool",
              "Respirar devagar: puxar o ar pelo nariz contando até quatro e soltar pela boca contando até seis, algumas vezes",
              "Beber água aos poucos e comer algo leve",
              "Descansar, se der, num lugar tranquilo",
              "Evitar café em excesso e energético, que podem acelerar ainda mais o coração",
              "Não beber de novo pra aliviar a crise",
              "Conversar com alguém de confiança, se a cabeça estiver cheia de culpa ou preocupação",
            ],
          },
          p("Se a crise vier com dor forte no peito, falta de ar que não melhora ou desmaio, procure atendimento: na dúvida, é melhor que um profissional avalie."),
        ],
      },
      {
        titulo: "Quando a ansiedade aparece ao parar de beber",
        blocos: [
          p("Quem bebe muito e todo dia pode sentir ansiedade forte, tremor, suor, enjoo e insônia quando fica sem beber. Isso já é abstinência, e não a ressaca comum. Em alguns casos, ela pode trazer convulsão e confusão grave."),
          p("Por isso, se você bebe muito há bastante tempo e quer parar, vale falar com um médico antes. Com acompanhamento, a parada fica mais segura. Pode ser um psiquiatra, a Unidade Básica de Saúde ou o CAPS AD. [Ler sobre sintomas de abstinência](/blog/sintomas-de-abstinencia)"),
          p("Pra quem para ou diminui, a ansiedade costuma melhorar com as semanas, embora possa piorar nos primeiros dias. Se ela continua forte depois de um tempo sem beber, pode ser uma ansiedade que já existia antes e que merece cuidado próprio."),
        ],
      },
      {
        titulo: "Se você vai beber, como reduzir os riscos",
        blocos: [
          p("Se você tem ansiedade e vai beber, algumas coisas diminuem o peso do dia seguinte. É o que se chama [redução de danos](/blog/reducao-de-danos):"),
          {
            tipo: "lista",
            itens: [
              "Comer antes e durante",
              "Beber mais devagar e intercalar com água",
              "Combinar consigo mesmo um limite antes de sair, e contar pra alguém de confiança",
              "Evitar misturar com energético, calmantes ou outras drogas",
              "Não beber sozinho pra lidar com uma crise",
              "Deixar o dia seguinte mais leve, se puder, sem compromissos difíceis logo cedo",
              "Não dirigir e não pegar carona com quem bebeu",
            ],
          },
        ],
      },
      {
        titulo: "Cuidar da ansiedade e do álcool juntos",
        blocos: [
          p("Tratar só a bebida e deixar a ansiedade de lado, ou o contrário, costuma não se sustentar. O cuidado funciona melhor quando olha pras duas coisas ao mesmo tempo."),
          p("Na terapia, dá pra entender o que a bebida vem resolvendo na sua vida e montar outros jeitos de lidar com a ansiedade. A terapia cognitivo-comportamental é uma das abordagens com mais estudos pra ansiedade. Um psiquiatra pode avaliar se um remédio faz sentido no seu caso, levando em conta o quanto você bebe. Conversar com psicólogo ou psiquiatra sobre o seu uso não leva a internação, e o que você conta fica em sigilo. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
        ],
      },
      {
        titulo: "Quando é uma emergência",
        blocos: [
          p("Se alguém que bebeu estiver desacordado, não acordar quando chamado, respirar muito devagar, ficar com os lábios roxos, tiver uma convulsão ou vomitar sem acordar, ligue para o SAMU no 192. Enquanto espera, não deixe a pessoa sozinha. Se ela estiver desacordada e respirando, deixar de lado ajuda a evitar que engasgue com vômito."),
          p("Se a ansiedade vier junto com pensamentos de se machucar ou de não querer mais viver, leve a sério e procure ajuda na hora. O CVV atende 24 horas pelo 188, e o SAMU, no 192."),
        ],
      },
      {
        titulo: "Onde encontrar apoio",
        blocos: [
          p("Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Tudo online, e você escolhe o valor dentro da faixa. [Ver como funciona a terapia a valor social](/blog/terapia-barata)"),
          p("Fora da Margem, a Unidade Básica de Saúde pode fazer o primeiro acolhimento da ansiedade, e o [CAPS AD](/blog/caps-ad) atende pelo SUS sem encaminhamento quem quer cuidar da relação com o álcool. [Ver serviços públicos presenciais e online](/redes-de-apoio)"),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188. Numa emergência de saúde, o SAMU atende no 192."),
          ...(PRUMO_ALCOOL),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Quem tem ansiedade pode beber?",
        resposta:
          "Não existe uma proibição que valha pra todo mundo, mas o álcool tende a piorar a ansiedade, principalmente em quantidade ou com frequência. Quem toma calmante ou antidepressivo precisa de cuidado redobrado e vale conversar com quem receitou.",
      },
      {
        pergunta: "Por que o álcool alivia a ansiedade?",
        resposta:
          "Porque diminui a atividade do sistema nervoso e traz uma sensação de calma nas primeiras horas. Quando o álcool sai do corpo, o cérebro fica mais agitado, e a ansiedade costuma voltar mais forte.",
      },
      {
        pergunta: "Qual bebida acalma a ansiedade?",
        resposta:
          "Nenhuma acalma de verdade. Cerveja, vinho ou destilado, o que conta é a quantidade de álcool, e o alívio do começo costuma ser seguido de mais ansiedade depois.",
      },
      {
        pergunta: "Por que toda vez que bebo tenho crise de ansiedade?",
        resposta:
          "Quando o álcool vai embora, o cérebro, que estava compensando o efeito dele, fica agitado. Sono pior, desidratação e falta de comida somam. Se acontece sempre, vale conversar com um profissional sobre isso.",
      },
      {
        pergunta: "Quem tem ansiedade pode beber cerveja sem álcool?",
        resposta:
          "Pode ser uma alternativa pra participar do momento sem beber. Algumas têm um pouco de álcool, o que importa pra quem toma certos remédios: a bula do remédio e o farmacêutico tiram a dúvida.",
      },
      {
        pergunta: "Quem tem ansiedade pode beber energético?",
        resposta:
          "O energético tem cafeína, que pode aumentar a agitação e acelerar o coração. Misturado com álcool, ainda pode disfarçar a sensação de estar bêbado e fazer a pessoa beber mais.",
      },
      {
        pergunta: "A ansiedade passa quando paro de beber?",
        resposta:
          "Costuma melhorar com as semanas, mas pode piorar nos primeiros dias. Quem bebe muito e todo dia deve falar com um médico antes de parar. Se a ansiedade continua forte depois de um tempo, ela merece cuidado próprio.",
      },
    ],
    imagem: true,
    imagemAlt: "Uma jovem de cabelo escuro preso, de camiseta clara, sentada perto de uma janela aberta numa manhã clara, de olhos fechados e com a mão no peito, respirando fundo. Ao lado, uma mesinha de madeira com um pão francês num prato e um copo d'água, e vasos de plantas numa prateleira.",
    imagemCard: true,
    // A cabeça fica perto do alto do recorte: ancorado no centro, o card podia cortá-la.
    posicaoDaFotoDoCard: "center top",
  },
  // Guia de cocaína e álcool (24/11/2026, tarefa diária), escrito depois da pesquisa dos 10 primeiros do Google
  // (docs/pesquisas-blog/cocaina-e-alcool.md). Formato dos títulos: perguntas (o anterior, ansiedade-e-alcool, usou
  // afirmativos). Fatos conferidos contra os guias de como parar de usar cocaína (cocaetileno mais tóxico pro coração
  // e pro fígado e mais tempo no corpo, redução de danos, sinais de emergência, exame de urina), ansiedade e álcool,
  // pode beber tomando remédio (calmante com álcool) e sintomas de abstinência. Sem número de risco: só "pode" e
  // "aumenta". Mesma exceção de copy dos outros guias.
  {
    slug: "cocaina-e-alcool",
    publicadoEm: "2026-11-24",
    atualizadoEm: "2026-11-24",
    title: "Cocaína e álcool: por que a mistura é perigosa | Margem",
    descricao:
      "O que acontece no corpo quando cocaína e álcool se misturam, por que a mistura engana, o que fazer numa emergência, como reduzir riscos e onde encontrar apoio sem julgamento.",
    h1: "Cocaína e álcool: o que a mistura faz no corpo e como se cuidar",
    abertura:
      "No Brasil, cocaína e bebida costumam andar juntas: na festa, no bar, no fim de semana que começa com uma cerveja e vira a noite. Muita gente acha que uma coisa equilibra a outra. Não equilibra. Aqui a gente explica o que acontece no corpo quando as duas se encontram, por que a mistura engana, o que fazer se alguém passar mal e como cuidar de si, queira você parar, diminuir ou só entender melhor.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    secoes: [
      {
        titulo: "O que acontece quando cocaína e álcool se misturam?",
        blocos: [
          p("Quando as duas estão no corpo ao mesmo tempo, o fígado junta uma com a outra e forma uma terceira substância, o cocaetileno. Ele também age como estimulante, fica mais tempo no corpo do que a cocaína e é mais tóxico pro coração e pro fígado."),
          p("Na prática, isso quer dizer que o efeito dura mais, o coração trabalha no limite por mais tempo e o corpo leva mais tempo pra se livrar do que foi usado. Não é preciso usar muito pra isso acontecer: basta as duas estarem no corpo juntas."),
        ],
      },
      {
        titulo: "Por que a mistura engana?",
        blocos: [
          p("A cocaína disfarça a sensação de estar bêbado. A pessoa se sente acordada, falante e no controle, mesmo com muito álcool no corpo. Por isso costuma beber bem mais do que beberia sem a cocaína."),
          p("O problema aparece quando o efeito da cocaína passa, o que acontece bem antes de o álcool sair do corpo. Aí todo o álcool que estava escondido aparece de uma vez: tontura, vômito, apagão, e em alguns casos intoxicação alcoólica grave."),
          p("A ideia de que o álcool \"corta\" a cocaína, ou de que a cocaína \"corta\" a bebedeira, é parte do engano. Uma não anula a outra. As duas continuam agindo, e o corpo paga pelas duas."),
        ],
      },
      {
        titulo: "Quais são os riscos pro coração?",
        blocos: [
          p("A cocaína acelera o coração, aumenta a pressão e aperta os vasos sanguíneos. O álcool também pesa no coração e na pressão. Juntos, com o cocaetileno no meio, aumentam o risco de infarto, de batimento descompassado e de AVC."),
          p("Isso pode acontecer com gente jovem e que nunca teve problema no coração. Quem já tem pressão alta ou algum problema cardíaco corre um risco ainda maior. Energético, que tem cafeína, aumenta a carga sobre o coração quando entra na mistura."),
        ],
      },
      {
        titulo: "Por que uma puxa a outra?",
        blocos: [
          p("Muita gente percebe que só tem vontade de usar cocaína quando bebe. O álcool diminui o freio e aumenta a vontade. A cocaína, por sua vez, deixa a pessoa beber mais. Uma alimenta a outra, e a noite se estica."),
          p("Isso não é falta de força de vontade. É o efeito das duas substâncias somado ao contexto: o lugar, as pessoas, o dia da semana. Reparar nesse padrão já ajuda. Se a bebida é o que costuma puxar o uso, cuidar da bebida pode ser um bom começo. [Ler sobre como parar ou diminuir a bebida](/blog/como-parar-de-beber)"),
        ],
      },
      {
        titulo: "Como fica o dia seguinte?",
        blocos: [
          p("O dia seguinte da mistura costuma ser mais pesado do que a ressaca comum. É comum aparecer:"),
          {
            tipo: "lista",
            itens: [
              "Cansaço forte e corpo dolorido",
              "Tristeza, desânimo e irritação",
              "Ansiedade, coração acelerado e aperto no peito",
              "Culpa ou vergonha pelo que fez, gastou ou disse",
              "Sono picado, mesmo com muito cansaço",
              "Vontade de usar de novo pra sair desse estado",
            ],
          },
          p("Usar de novo pra aliviar o dia seguinte funciona por pouco tempo e deixa o ciclo mais forte. Água, comida leve, descanso e alguém de confiança por perto ajudam o corpo a atravessar. [Ler sobre a ansiedade que vem depois de beber](/blog/ansiedade-e-alcool)"),
          p("A queda de humor merece atenção. Se vierem pensamentos de se machucar ou de não querer mais viver, leve a sério e procure ajuda na hora: o CVV atende 24 horas pelo 188, e o SAMU, no 192."),
        ],
      },
      {
        titulo: "Existe algo que corta o efeito?",
        blocos: [
          p("Não existe nada que corte o efeito da cocaína ou do álcool com segurança. O corpo precisa de tempo pra eliminar as duas. Algumas tentativas comuns podem piorar a situação:"),
          {
            tipo: "lista",
            itens: [
              "Beber mais pra \"baixar\" a cocaína aumenta o cocaetileno e o risco de intoxicação",
              "Tomar calmante, como clonazepam ou diazepam, junto com álcool pode deixar a respiração lenta demais",
              "Café e energético aceleram ainda mais o coração",
            ],
          },
          p("Beber água ajuda o corpo a se hidratar, mas não faz a cocaína sair mais rápido. No exame de urina, ela costuma aparecer por 2 a 4 dias depois do último uso. [Ler sobre o que pode e o que não pode misturar com álcool](/blog/pode-beber-tomando-remedio)"),
        ],
      },
      {
        titulo: "Quais são os sinais de emergência?",
        blocos: [
          p("Ligue para o SAMU no 192 se a pessoa tiver:"),
          {
            tipo: "lista",
            itens: [
              "Dor ou aperto no peito",
              "Coração muito acelerado ou batendo descompassado",
              "Corpo muito quente",
              "Falta de ar ou respiração muito lenta",
              "Convulsão",
              "Fala enrolada ou fraqueza de um lado do corpo",
              "Desmaio, ou não acordar quando chamada",
              "Lábios roxos",
              "Vômito sem acordar",
              "Pânico ou paranoia muito fortes",
            ],
          },
          p("Diga ao atendente o que foi usado: isso ajuda no atendimento, e o objetivo do SAMU é cuidar da saúde. Enquanto espera, não deixe a pessoa sozinha, não dê mais bebida nem remédio e deixe o ambiente arejado. Se ela estiver desacordada e respirando, deixar de lado ajuda a evitar que engasgue com vômito."),
        ],
      },
      {
        titulo: "Se você vai misturar, como reduzir os riscos?",
        blocos: [
          p("O mais seguro é não misturar. Se você vai usar as duas mesmo assim, alguns cuidados diminuem o risco. É o que se chama [redução de danos](/blog/reducao-de-danos). Risco menor não é risco zero:"),
          {
            tipo: "lista",
            itens: [
              "Combinar consigo mesmo um limite de bebida antes de sair, e lembrar que a cocaína vai esconder o quanto você bebeu",
              "Comer antes e intercalar a bebida com água",
              "Beber menos do que beberia numa noite sem cocaína",
              "Começar com pouca cocaína e esperar, porque a força e a mistura variam muito",
              "Fazer pausas longas e não emendar a noite no dia seguinte",
              "Não juntar com calmantes, energético ou outras drogas",
              "Não compartilhar canudo ou nota, que podem transmitir hepatite B, hepatite C e HIV",
              "Estar com alguém de confiança que saiba o que você usou",
              "Não dirigir e não pegar carona com quem usou",
              "Ter ainda mais cuidado se você tem pressão alta ou algum problema no coração",
            ],
          },
        ],
      },
      {
        titulo: "Como ajudar alguém que mistura cocaína e álcool?",
        blocos: [
          p("Ver alguém próximo misturando dá medo, e a vontade é dar bronca ou cortar relações. Costuma funcionar melhor escolher um momento em que a pessoa não esteja sob efeito, falar do que você viu e do que sentiu, sem rótulo e sem ameaça, e perguntar como ela está."),
          p("Você não precisa resolver sozinho, e nem consegue decidir pela pessoa. Mas pode deixar a porta aberta, conhecer os sinais de emergência e cuidar de você também. O Nar-Anon e o Al-Anon reúnem familiares, e uma terapia pra você pode ajudar a atravessar esse momento. [Ler sobre como lidar quando um filho usa drogas](/blog/filho-usando-drogas)"),
        ],
      },
      {
        titulo: "Quem quer parar, precisa parar as duas ao mesmo tempo?",
        blocos: [
          p("Não existe um único jeito. Tem gente que começa pela bebida, porque é ela que puxa a cocaína. Tem gente que prefere parar as duas juntas. Um profissional pode ajudar a montar um plano que faça sentido pra você."),
          p("Se você bebe muito e todo dia, fale com um médico antes de parar o álcool de repente: a abstinência de álcool pode ser perigosa. [Ler sobre sintomas de abstinência](/blog/sintomas-de-abstinencia) [Ler sobre como parar de usar cocaína](/blog/como-parar-de-usar-cocaina)"),
          p("Conversar com psicólogo ou psiquiatra sobre o seu uso não leva a internação, e o que você conta fica em sigilo. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
        ],
      },
      {
        titulo: "Onde encontrar apoio?",
        blocos: [
          p("Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Tudo online, e você escolhe o valor dentro da faixa. [Ver como funciona a terapia a valor social](/blog/terapia-barata)"),
          p("Fora da Margem, o [CAPS AD](/blog/caps-ad) atende pelo SUS sem encaminhamento quem quer cuidar da relação com o álcool e a cocaína, e os Narcóticos Anônimos e os Alcoólicos Anônimos têm reuniões presenciais e online, sem custo. [Ver serviços públicos presenciais e online](/redes-de-apoio) [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188. Numa emergência de saúde, o SAMU atende no 192."),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Por que é perigoso misturar cocaína e álcool?",
        resposta:
          "Juntos, eles formam o cocaetileno, uma substância mais tóxica pro coração e pro fígado, que fica mais tempo no corpo. A cocaína também disfarça a bebedeira, e a pessoa acaba bebendo mais do que percebe.",
      },
      {
        pergunta: "O álcool corta o efeito da cocaína?",
        resposta:
          "Não. Uma não anula a outra: as duas continuam agindo, e juntas pesam mais no coração. Beber mais pra \"baixar\" a cocaína aumenta o risco de intoxicação.",
      },
      {
        pergunta: "O que corta o efeito do pó?",
        resposta:
          "Nada corta com segurança: o corpo precisa de tempo. Bebida, calmante, café ou energético pra tentar cortar o efeito podem piorar. Se aparecer dor no peito, falta de ar, convulsão ou desmaio, ligue para o SAMU no 192.",
      },
      {
        pergunta: "É possível ter overdose com álcool?",
        resposta:
          "Sim. A intoxicação alcoólica pode deixar a pessoa desacordada, com respiração lenta, lábios roxos ou vomitando sem acordar. Misturado com cocaína, o risco aumenta porque a pessoa não percebe o quanto bebeu. Nesses casos, ligue para o SAMU no 192.",
      },
      {
        pergunta: "Qual o primeiro sinal de overdose?",
        resposta:
          "Não existe um sinal único. Dor no peito, coração muito acelerado, corpo muito quente, falta de ar, confusão, convulsão ou dificuldade de acordar já pedem atendimento. Na dúvida, ligue para o SAMU no 192.",
      },
      {
        pergunta: "Água ajuda a eliminar a cocaína do corpo?",
        resposta:
          "A água ajuda o corpo a se hidratar, mas não faz a cocaína sair mais rápido. No exame de urina, ela costuma aparecer por 2 a 4 dias depois do último uso, e por mais tempo em quem usa muito e com frequência.",
      },
      {
        pergunta: "Por que a ressaca de álcool e cocaína é tão forte?",
        resposta:
          "Porque o corpo passou horas acelerado, sem comer e sem dormir direito, e o efeito do álcool fica mais longo com a mistura. Tristeza, ansiedade e culpa no dia seguinte são comuns. Se vierem pensamentos de se machucar, o CVV atende 24 horas pelo 188.",
      },
    ],
    imagem: true,
    imagemAlt: "Uma jovem de cabelo cacheado e um rapaz de camisa jeans sentados lado a lado no degrau de uma calçada de bairro, de manhã cedo. Ela estende uma garrafa de água a ele, que está cansado, com os braços apoiados nos joelhos. Ao fundo, uma rua tranquila com casas, portões e um poste.",
    imagemCard: true,
  },
  // Guia de overdose (26/11/2026, tarefa diária), escrito depois da pesquisa dos 10 primeiros do Google
  // (docs/pesquisas-blog/overdose.md). Formato dos títulos: afirmativo (o anterior, cocaina-e-alcool, usou
  // perguntas). Fatos conferidos contra os guias de opioides (sinais, naloxona com as equipes de emergência, avaliar
  // mesmo que melhore), clonazepam (calmante sozinho raramente é fatal, misturado o risco cresce), cocaína e álcool
  // (sinais de estimulante, SAMU cuida da saúde), comunidade terapêutica (tolerância cai depois de meses sem usar) e
  // contra Rede D'Or, Tua Saúde e Einstein (não provocar vômito, não dar comida ou bebida, sem banho gelado, de lado
  // se desacordada e respirando, massagem cardíaca com orientação do 192). O carrossel vem depois dos primeiros
  // socorros: quem chega aqui pode estar no meio de uma emergência. Mesma exceção de copy dos outros guias.
  {
    slug: "overdose",
    publicadoEm: "2026-11-26",
    atualizadoEm: "2026-11-26",
    title: "Overdose: o que fazer, os sinais e como ajudar | Margem",
    descricao:
      "O que fazer numa overdose enquanto o socorro não chega, os sinais de alerta, o que não fazer, como reduzir o risco e onde encontrar apoio depois, sem julgamento.",
    h1: "Overdose: o que fazer na hora, os sinais e como cuidar depois",
    abertura:
      "Se alguém está desacordado, respirando muito devagar, com os lábios roxos, com dor no peito ou tendo uma convulsão depois de usar álcool, remédio ou outra droga, ligue agora para o SAMU no 192. Os passos de primeiros socorros estão logo abaixo.\n\nSe você chegou aqui pra entender melhor, seja por você ou por alguém próximo, a gente explica o que é uma overdose, como reconhecer os sinais, o que fazer e o que evitar enquanto a ajuda não chega, e como cuidar de quem passou por isso, sem julgamento.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    carrosselAposSecoes: 4,
    secoes: [
      {
        titulo: "O que fazer na hora",
        blocos: [
          p("Numa overdose, cada minuto conta. Enquanto espera o socorro:"),
          {
            tipo: "lista-numerada",
            itens: [
              "Ligue para o SAMU no 192. Se não conseguir, ligue para os Bombeiros no 193",
              "Diga o endereço, o que a pessoa usou, se souber, e como ela está. O atendente vai orientar você",
              "Chame a pessoa pelo nome e toque no ombro dela com firmeza pra ver se reage",
              "Veja se ela está respirando: olhe o peito subir e descer",
              "Se estiver desacordada e respirando, deite a pessoa de lado, com a cabeça um pouco pra trás. Isso ajuda a evitar que ela engasgue com vômito",
              "Se não estiver respirando, ou só puxar o ar de vez em quando, avise o atendente: ele vai orientar a massagem no peito até a ambulância chegar",
              "Fique com a pessoa o tempo todo e observe se a respiração muda",
              "Se puder, separe embalagens, cartelas de remédio ou o que sobrou, pra mostrar à equipe",
            ],
          },
          p("Se a pessoa estiver acordada, mas agitada, com o corpo muito quente, leve pra um lugar fresco e arejado, afrouxe a roupa e fale com calma. Não segure com força durante uma convulsão: tire de perto o que pode machucar e espere passar, protegendo a cabeça."),
        ],
      },
      {
        titulo: "O que não fazer",
        blocos: [
          p("Algumas ideias muito comuns não ajudam e podem piorar:"),
          {
            tipo: "lista",
            itens: [
              "Provocar vômito: a pessoa pode engasgar e o líquido pode ir pro pulmão",
              "Dar leite, café, sal, água ou comida pra \"cortar\" o efeito: não corta, e quem está sonolento pode engasgar",
              "Dar outro remédio, bebida ou droga pra \"equilibrar\": costuma somar o efeito",
              "Dar banho gelado ou jogar gelo: não reverte a overdose e aumenta o risco de queda e de o corpo esfriar demais",
              "Deixar a pessoa dormindo sozinha \"pra passar\": a respiração pode piorar durante o sono",
              "Esperar pra ver se melhora antes de ligar",
            ],
          },
          p("Não existe receita caseira que corte uma overdose. O que funciona é o atendimento de emergência. [Ler sobre o que pode e o que não pode misturar com álcool](/blog/pode-beber-tomando-remedio)"),
        ],
      },
      {
        titulo: "Os sinais de overdose",
        blocos: [
          p("Overdose é quando o corpo recebe mais de uma substância do que consegue suportar. Pode acontecer com álcool, remédio ou outras drogas, na primeira vez ou com quem usa há anos. Os sinais mudam conforme o que foi usado."),
          p("Com álcool, calmantes como clonazepam e diazepam, remédios pra dormir e opioides, que deixam o corpo mais lento:"),
          {
            tipo: "lista",
            itens: [
              "Sono muito profundo, ou não acordar quando chamada",
              "Respiração muito lenta, fraca, ou com ronco alto e barulho de engasgo",
              "Lábios e pontas dos dedos roxos ou azulados",
              "Pele fria, pálida ou suada",
              "Corpo mole",
              "Vômito sem acordar",
              "Pupilas muito pequenas, principalmente com opioides",
            ],
          },
          p("Com cocaína, crack, anfetaminas e ecstasy, que aceleram o corpo:"),
          {
            tipo: "lista",
            itens: [
              "Dor ou aperto no peito",
              "Coração muito acelerado ou batendo descompassado",
              "Corpo muito quente e suor intenso",
              "Agitação, confusão, pânico ou paranoia fortes",
              "Convulsão",
              "Falta de ar",
              "Fala enrolada ou fraqueza de um lado do corpo",
            ],
          },
          p("Na mistura, os sinais podem vir juntos ou se alternar. Você não precisa ter certeza de que é overdose pra ligar: na dúvida, ligue para o 192."),
        ],
      },
      {
        titulo: "Mesmo que a pessoa melhore, ela precisa ser avaliada",
        blocos: [
          p("Às vezes a pessoa acorda, diz que está bem e não quer ir pro hospital. Mesmo assim, vale a avaliação. Algumas substâncias continuam agindo por horas, e o efeito de alguns opioides dura mais do que o do remédio que a equipe usa pra reverter a overdose. Uma overdose de paracetamol, por exemplo, pode não dar sinal nenhum no começo e machucar o fígado depois."),
          p("No caso dos opioides, as equipes de emergência têm a naloxona, um remédio que pode reverter a overdose. Por isso ligar rápido faz tanta diferença. [Ler sobre opioides](/blog/opioides)"),
        ],
      },
      {
        titulo: "O medo de chamar ajuda",
        blocos: [
          p("Muita gente demora a ligar por medo: da polícia, de se complicar, de expor a pessoa ou de levar bronca. Esse medo é compreensível, e é comum. Mas numa overdose, o atraso é o que mais pesa."),
          p("O objetivo do SAMU é cuidar da saúde. Contar o que foi usado não é dedurar ninguém: ajuda a equipe a saber o que fazer. Médicos e outros profissionais de saúde têm o dever de guardar sigilo sobre o atendimento."),
        ],
      },
      {
        titulo: "O que aumenta o risco de overdose",
        blocos: [
          p("Algumas situações deixam a overdose mais provável:"),
          {
            tipo: "lista",
            itens: [
              "Misturar substâncias, principalmente álcool com calmantes, remédios pra dormir ou opioides. Sozinho, o clonazepam raramente leva a uma overdose fatal. Misturado, o risco cresce muito",
              "Misturar cocaína e álcool, que juntos pesam mais no coração",
              "Voltar a usar depois de um tempo sem usar: o corpo perde a tolerância, e a quantidade de antes pode ser demais",
              "Usar algo de origem desconhecida, que pode ser mais forte ou vir misturado com outra coisa",
              "Usar sozinho, sem ninguém por perto pra pedir ajuda",
              "Usar seguido, sem dar tempo de o efeito passar",
              "Ter algum problema de saúde, como no coração, no fígado ou nos pulmões",
            ],
          },
          p("[Ler sobre os riscos de misturar cocaína e álcool](/blog/cocaina-e-alcool) [Ler sobre o clonazepam](/blog/clonazepam)"),
        ],
      },
      {
        titulo: "Como reduzir o risco",
        blocos: [
          p("O mais seguro é não usar. Se você vai usar mesmo assim, alguns cuidados diminuem o risco de overdose. É o que se chama [redução de danos](/blog/reducao-de-danos). Risco menor não é risco zero:"),
          {
            tipo: "lista",
            itens: [
              "Não usar sozinho, e estar com alguém de confiança que saiba o que você usou e saiba ligar para o 192",
              "Começar com pouco e esperar o efeito antes de usar mais",
              "Não misturar, principalmente álcool com calmantes ou opioides",
              "Ter ainda mais cuidado depois de um tempo sem usar, começando com bem menos do que antes",
              "Comer, beber água e fazer pausas",
              "Combinar com quem está junto o que fazer se alguém passar mal",
              "Guardar remédios longe de crianças e fora do alcance de quem está numa fase difícil",
            ],
          },
        ],
      },
      {
        titulo: "Depois de uma overdose",
        blocos: [
          p("Passar por uma overdose, ou ver alguém passar, costuma deixar marcas: susto, vergonha, culpa, medo de acontecer de novo. Tudo isso é esperado, e falar sobre o que aconteceu ajuda. Pode ser um bom momento pra olhar com cuidado pra relação com o uso, sem pressa de decidir tudo de uma vez."),
          p("Se a overdose não foi um acidente, ou se vierem pensamentos de se machucar ou de não querer mais viver, leve a sério e procure ajuda. O CVV atende 24 horas pelo 188, e numa emergência o SAMU atende no 192."),
          p("Se foi com alguém próximo, a vontade pode ser dar bronca ou cortar relações. Costuma funcionar melhor esperar a pessoa estar bem, dizer o que você sentiu, sem rótulo e sem ameaça, e perguntar como ela está. Cuidar de você também conta. [Ler sobre como lidar quando um filho usa drogas](/blog/filho-usando-drogas)"),
          p("Conversar com psicólogo ou psiquiatra sobre o uso não leva a internação, e o que você conta fica em sigilo. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
        ],
      },
      {
        titulo: "Onde encontrar apoio",
        blocos: [
          p("Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Tudo online, e você escolhe o valor dentro da faixa. [Ver como funciona a terapia a valor social](/blog/terapia-barata)"),
          p("Fora da Margem, o [CAPS AD](/blog/caps-ad) atende pelo SUS sem encaminhamento quem quer cuidar da relação com o álcool e outras drogas, e os Narcóticos Anônimos e os Alcoólicos Anônimos têm reuniões presenciais e online, sem custo. Familiares encontram apoio no Nar-Anon e no Al-Anon. [Ver serviços públicos presenciais e online](/redes-de-apoio) [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188. Numa emergência de saúde, o SAMU atende no 192."),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Qual o primeiro sinal de overdose?",
        resposta:
          "Não existe um sinal único. Sono profundo do qual a pessoa não acorda, respiração muito lenta, lábios roxos, dor no peito, coração muito acelerado, corpo muito quente ou convulsão já pedem atendimento. Na dúvida, ligue para o SAMU no 192.",
      },
      {
        pergunta: "É possível sobreviver a uma overdose?",
        resposta:
          "Sim, e o socorro rápido faz muita diferença. Por isso é importante ligar para o 192 logo, ficar com a pessoa e seguir as orientações do atendente até a ambulância chegar.",
      },
      {
        pergunta: "Quanto tempo dura uma overdose?",
        resposta:
          "Depende do que foi usado, da quantidade e da mistura. Algumas substâncias continuam agindo por horas, e a pessoa pode piorar depois de parecer melhor. Por isso ela precisa ser avaliada mesmo que acorde.",
      },
      {
        pergunta: "Quem tem overdose sente dor?",
        resposta:
          "Depende. Com cocaína e outros estimulantes, pode haver dor ou aperto no peito. Com álcool, calmantes e opioides, a pessoa costuma ficar sonolenta ou desacordada e pode não sentir nem reclamar de nada, o que torna os sinais ainda mais importantes.",
      },
      {
        pergunta: "O que corta uma overdose?",
        resposta:
          "Nenhuma receita caseira. Leite, café, sal, banho gelado ou provocar vômito não cortam e podem piorar. O que funciona é o atendimento de emergência: ligue para o SAMU no 192.",
      },
      {
        pergunta: "Overdose deixa sequelas?",
        resposta:
          "Pode deixar, principalmente quando a respiração ficou fraca ou parada por um tempo e faltou oxigênio no cérebro, ou quando órgãos como coração, fígado e rins foram atingidos. Muita gente se recupera sem sequelas, e o socorro rápido ajuda.",
      },
      {
        pergunta: "Dá pra ter overdose de álcool?",
        resposta:
          "Sim. A intoxicação alcoólica pode deixar a pessoa desacordada, com respiração lenta, lábios roxos ou vomitando sem acordar. Misturado com calmantes ou opioides, o risco aumenta. Nesses casos, ligue para o SAMU no 192.",
      },
    ],
    imagem: true,
    imagemAlt: "Uma jovem enrolada numa manta colorida de crochê, sentada num sofá de uma sala com plantas, recebe um copo d'água de um rapaz de moletom escuro sentado ao lado dela. Os dois se olham com calma, e a luz da manhã entra pela janela.",
    imagemCard: true,
    // As cabeças ficam perto do alto do recorte: ancorado no centro, o card podia cortá-las.
    posicaoDaFotoDoCard: "center top",
  },
  // Guia "como saber se sou alcoólatra" (28/11/2026, tarefa diária), escrito depois da pesquisa dos 10 primeiros do
  // Google (docs/pesquisas-blog/como-saber-se-sou-alcoolatra.md). Formato dos títulos: perguntas (o anterior, overdose,
  // usou afirmativos). Fatos conferidos contra o guia de como parar de beber (sinais, abstinência, OMS sem quantidade
  // segura, remédios com receita, nunca dar remédio escondido) e contra Einstein, BVS Atenção Primária e Medprev: os
  // critérios de dependência (perda de controle, fissura, tolerância, abstinência, abandono de outros interesses,
  // continuar apesar dos danos), o CAGE e o AUDIT como triagem feita por profissional. A gradação leve, moderado e
  // grave (2 a 3, 4 a 5, 6 ou mais sinais em 12 meses) é a do DSM-5. Mesma exceção de copy dos outros guias.
  {
    slug: "como-saber-se-sou-alcoolatra",
    publicadoEm: "2026-11-28",
    atualizadoEm: "2026-12-22",
    title: "Como saber se sou alcoólatra: sinais, teste e o que fazer | Margem",
    descricao:
      "Os sinais de que a bebida virou um problema, um teste simples, o que pensar de quem bebe todo fim de semana ou todo dia e onde encontrar apoio sem julgamento.",
    h1: "Como saber se sou alcoólatra: os sinais e o que fazer se você se reconhecer",
    abertura:
      "Se você está se perguntando se é alcoólatra, alguma coisa na sua relação com a bebida chamou a sua atenção. Pode ter sido uma ressaca que levou o dia inteiro, um comentário de alguém de casa, um pedaço da noite de que você não lembra ou só a sensação de que a bebida está ocupando mais espaço do que você gostaria. Fazer essa pergunta já é olhar pra si com cuidado.\n\nNeste guia, a gente explica o que essa palavra quer dizer, quais sinais merecem atenção, como funcionam os testes, o que pensar de quem bebe todo fim de semana ou todo dia e quais caminhos existem se você se reconhecer. Sem julgamento e sem pressa.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    carrosselAposSecoes: 3,
    secoes: [
      {
        titulo: "O que quer dizer ser alcoólatra?",
        blocos: [
          p("Alcoólatra é a palavra que muita gente usa pra quem tem uma relação difícil com a bebida. Os profissionais de saúde falam em transtorno por uso de álcool, que pode ser leve, moderado ou grave. Alcoolismo é o nome mais conhecido pra isso."),
          p("A palavra alcoólatra carrega muito peso, e por isso muitos profissionais evitam usar. A gente usa aqui porque é como as pessoas procuram. Mas, mais útil do que decidir se você é ou não é alguma coisa, é olhar pro que a bebida tem feito na sua vida e se você consegue escolher quando e quanto beber."),
          p("Nenhum desses nomes define quem você é. E não precisa esperar as coisas ficarem graves pra procurar cuidado."),
        ],
      },
      {
        titulo: "Quais são os sinais de que a bebida virou um problema?",
        blocos: [
          p("Os profissionais olham pra uma lista de sinais parecida com esta, sempre pensando nos últimos 12 meses:"),
          {
            tipo: "lista",
            itens: [
              "Você bebe mais ou por mais tempo do que tinha planejado",
              "Já quis diminuir ou parar e não conseguiu",
              "Passa muito tempo bebendo, atrás de bebida ou se recuperando da ressaca",
              "Sente uma vontade forte de beber, difícil de tirar da cabeça",
              "Deixou de cumprir compromissos no trabalho, nos estudos ou em casa por causa da bebida",
              "Continua bebendo mesmo com brigas e problemas nas relações",
              "Deixou de lado coisas de que gostava pra beber",
              "Bebe em situações de risco, como antes de dirigir",
              "Continua bebendo mesmo percebendo que piora a saúde, o sono ou a ansiedade",
              "Precisa de mais bebida pra sentir o mesmo efeito",
              "Sente mal-estar quando fica sem beber, como tremor, suor, enjoo, ansiedade ou insônia, ou bebe pra aliviar isso",
            ],
          },
          p("Pela forma como os profissionais avaliam, dois ou três desses sinais indicam um quadro leve, quatro ou cinco um quadro moderado, e seis ou mais um quadro grave. Quem fecha essa avaliação é um profissional, numa conversa. A lista serve pra você olhar com mais clareza pro seu momento."),
          p("Outros sinais costumam aparecer junto: esconder garrafas ou o quanto bebeu, se irritar quando alguém toca no assunto, beber sozinho pra aguentar o dia ou esquecer o que aconteceu enquanto bebia."),
        ],
      },
      {
        titulo: "Existe teste para saber se sou alcoólatra?",
        blocos: [
          p("Existem questionários curtos que os profissionais usam pra uma primeira triagem. Um dos mais simples tem quatro perguntas:"),
          {
            tipo: "lista-numerada",
            itens: [
              "Você já sentiu que deveria diminuir a bebida?",
              "Já se incomodou com críticas de outras pessoas sobre o seu jeito de beber?",
              "Já sentiu culpa ou vergonha pela forma como bebe?",
              "Já bebeu logo de manhã pra acalmar os nervos ou melhorar a ressaca?",
            ],
          },
          p("Duas ou mais respostas sim são um sinal de alerta. Esse teste se chama CAGE. Ele não dá diagnóstico, só mostra que vale conversar com alguém sobre isso. Outro questionário muito usado é o AUDIT, da Organização Mundial da Saúde, com dez perguntas sobre quantidade, frequência e consequências da bebida. Ele é aplicado em Unidades Básicas de Saúde e no [CAPS AD](/blog/caps-ad)."),
          p("Os Alcoólicos Anônimos também têm uma lista de perguntas no site deles. O AA ajuda muita gente, mas trabalha só com a ideia de parar de beber por completo. A Margem considera que diminuir também pode ser um caminho, e que essa escolha é sua. [Ler sobre como funcionam os Alcoólicos Anônimos](/blog/alcoolicos-anonimos)"),
        ],
      },
      {
        titulo: "Quem bebe todo final de semana é alcoólatra?",
        blocos: [
          p("Não necessariamente. A frequência sozinha não define. O que pesa é quanto você bebe, o que acontece quando bebe e se consegue parar quando quer."),
          p("Mesmo assim, beber muito numa mesma ocasião, como quatro ou cinco doses ou mais, aumenta o risco de acidente, briga, apagão e intoxicação, mesmo pra quem não bebe durante a semana. Uma dose é mais ou menos uma lata de cerveja, uma taça de vinho ou uma dose de destilado. Se o fim de semana sempre termina em ressaca forte, esquecimento ou arrependimento, vale prestar atenção, com ou sem o rótulo."),
        ],
      },
      {
        titulo: "Quem bebe todo dia é alcoólatra?",
        blocos: [
          p("Também não automaticamente. Mas beber todo dia faz o corpo se acostumar com o álcool. Com o tempo, pode ser preciso beber mais pra sentir o mesmo efeito, e ficar sem beber pode trazer mal-estar. A Organização Mundial da Saúde considera que não existe quantidade de álcool sem risco, e cada dose a menos já diminui esse risco."),
          p("Se você bebe todo dia e sente tremor, suor, enjoo ou ansiedade quando fica sem beber, não pare de uma vez por conta própria: a abstinência de álcool pode ser perigosa. Fale com um médico antes. [Ler sobre os sintomas de abstinência](/blog/sintomas-de-abstinencia)"),
        ],
      },
      {
        titulo: "O que é alcoolismo funcional?",
        blocos: [
          p("É como muita gente chama a situação de quem bebe de um jeito que já traz prejuízo, mas segue trabalhando, cuidando da casa e cumprindo os compromissos. De fora, ninguém percebe. Às vezes nem a própria pessoa."),
          p("Estar dando conta da rotina não quer dizer que está tudo bem. Se você se reconheceu nos sinais acima, isso vale mesmo que a vida pareça em ordem."),
        ],
      },
      {
        titulo: "Quais são as fases do alcoolismo?",
        blocos: [
          p("Não existe uma divisão oficial em fases. O que os profissionais usam é a gradação de leve, moderado e grave, pela quantidade de sinais. E não é uma escada que todo mundo sobe até o fim: a relação com a bebida pode mudar, pra melhor, com cuidado e apoio."),
        ],
      },
      {
        titulo: "Eu me reconheci. E agora?",
        blocos: [
          p("Não precisa decidir tudo hoje. Alguns passos possíveis:"),
          {
            tipo: "lista",
            itens: [
              "Anotar por duas semanas quando, quanto e por que você bebeu, no caderno ou no celular",
              "Reparar no que vem antes da vontade: cansaço, ansiedade, solidão, uma briga, um lugar",
              "Contar pra alguém de confiança o que você está percebendo",
              "Conversar com um psicólogo ou psiquiatra, que pode ajudar a entender o seu momento",
              "Pensar se o seu objetivo é diminuir ou parar. As duas escolhas são válidas, e um profissional pode ajudar a decidir",
            ],
          },
          p("Se a bebida virou um jeito de lidar com a ansiedade ou com a tristeza, vale cuidar disso também. [Ler sobre ansiedade e álcool](/blog/ansiedade-e-alcool)"),
          p("Quando decidir mudar, o guia de [como parar de beber](/blog/como-parar-de-beber) mostra o que ajuda a beber menos ou parar, e quando parar de uma vez pode ser perigoso."),
        ],
      },
      {
        titulo: "E se eu não quero parar de beber agora?",
        blocos: [
          p("Tudo bem. Você ainda pode diminuir os riscos. É o que se chama de [redução de danos](/blog/reducao-de-danos). Alguns cuidados:"),
          {
            tipo: "lista",
            itens: [
              "Comer antes e enquanto bebe",
              "Intercalar com água",
              "Definir antes quantas doses vai beber e quanto vai gastar",
              "Não misturar com remédios, principalmente calmantes e remédios pra dormir",
              "Não dirigir e combinar a volta antes de sair",
              "Ter alguns dias da semana sem bebida",
            ],
          },
          p("[Ler sobre o que pode e o que não pode misturar com álcool](/blog/pode-beber-tomando-remedio)"),
        ],
      },
      {
        titulo: "E se a preocupação é com alguém próximo?",
        blocos: [
          p("Você não precisa dar um diagnóstico pra outra pessoa, e chamar alguém de alcoólatra costuma fechar a conversa. Funciona melhor dizer o que você tem visto e como isso afeta você, num momento em que a pessoa não bebeu, sem acusação e sem ameaça, e mostrar que existem caminhos de apoio."),
          p("O Al-Anon reúne familiares e amigos de pessoas que bebem, sem custo, e uma terapia pra você também é cuidado, mesmo que a outra pessoa não queira buscar ajuda agora. Nunca coloque remédio escondido na comida ou na bebida de alguém: além de desrespeitar a pessoa, pode ser perigoso. [Ler sobre como lidar quando um filho usa drogas](/blog/filho-usando-drogas)"),
        ],
      },
      {
        titulo: "Onde encontrar apoio?",
        blocos: [
          p("Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Tudo online, e você escolhe o valor dentro da faixa. Conversar sobre a bebida não leva a internação, e o que você conta fica em sigilo. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
          p("Fora da Margem, o [CAPS AD](/blog/caps-ad) atende pelo SUS sem encaminhamento, a Unidade Básica de Saúde pode fazer uma primeira avaliação, e os Alcoólicos Anônimos têm reuniões presenciais e online, sem custo. Familiares encontram apoio no Al-Anon. [Ver serviços públicos presenciais e online](/redes-de-apoio) [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188. Numa emergência de saúde, o SAMU atende no 192."),
          ...(PRUMO_ALCOOL),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Como saber se sou alcoólatra?",
        resposta:
          "Olhando pra alguns sinais dos últimos 12 meses: beber mais do que planejou, não conseguir diminuir, sentir vontade forte de beber, precisar de mais pra sentir o efeito, ter mal-estar sem beber e continuar bebendo mesmo com prejuízos. Quanto mais sinais, mais vale conversar com um profissional.",
      },
      {
        pergunta: "Quem bebe todo final de semana é alcoólatra?",
        resposta:
          "Não necessariamente. O que pesa é quanto você bebe, o que acontece quando bebe e se consegue parar quando quer. Beber quatro ou cinco doses ou mais numa mesma ocasião já aumenta o risco de acidente, briga e intoxicação.",
      },
      {
        pergunta: "Beber todos os dias é considerado alcoolismo?",
        resposta:
          "Não automaticamente, mas o corpo se acostuma com o álcool e o risco aumenta. Se você sente tremor, suor, enjoo ou ansiedade quando fica sem beber, fale com um médico antes de parar.",
      },
      {
        pergunta: "Existe teste para saber se sou alcoólatra?",
        resposta:
          "Existem questionários de triagem, como o CAGE, com quatro perguntas, e o AUDIT, da Organização Mundial da Saúde, com dez. Eles não dão diagnóstico, só mostram se vale conversar com um profissional.",
      },
      {
        pergunta: "Quais são os 5 sinais de alcoolismo?",
        resposta:
          "Não existe uma lista oficial de cinco. Entre os sinais mais lembrados estão perder o controle de quanto bebe, sentir vontade forte de beber, precisar de mais pra sentir o efeito, ter mal-estar sem beber e continuar bebendo mesmo com prejuízos.",
      },
      {
        pergunta: "Quais são as 3 fases do alcoolismo?",
        resposta:
          "Não existe uma divisão oficial em fases. Os profissionais falam em transtorno por uso de álcool leve, moderado ou grave, conforme a quantidade de sinais, e a relação com a bebida pode mudar com cuidado e apoio.",
      },
      {
        pergunta: "O que corta a vontade de beber?",
        resposta:
          "Não existe receita caseira. Alguns remédios, como naltrexona e acamprosato, ajudam a reduzir a vontade, mas pedem receita e acompanhamento médico. Terapia, apoio de pessoas de confiança e mudanças na rotina também ajudam.",
      },
      {
        pergunta: "Alcoolismo tem cura?",
        resposta:
          "Muita gente deixa de ter problemas com a bebida, parando ou diminuindo, e existe tratamento. A vontade pode voltar em alguns momentos, e voltar a beber não apaga o caminho feito. Com apoio, dá pra retomar.",
      },
    ],
    imagem: true,
    imagemAlt: "Um homem de uns 40 anos, de blusa cinza, sentado à mesa da cozinha de manhã, segura uma caneca e olha pela janela com expressão pensativa. Sobre a mesa há um caderno aberto com uma caneta, e ao fundo, na bancada, algumas garrafas de cerveja vazias.",
    imagemCard: true,
  },
  // Guia "recaída drogas" (29/11/2026, tarefa diária), escrito depois da pesquisa dos 10 primeiros do Google
  // (docs/pesquisas-blog/recaida.md). Formato dos títulos: afirmativo (o anterior, como-saber-se-sou-alcoolatra, usou
  // perguntas). Fatos conferidos contra os guias de overdose (perda de tolerância depois de um tempo sem usar, não usar
  // sozinho, SAMU 192), sintomas de abstinência (álcool e calmantes não se param de uma vez sem orientação), como parar
  // de usar drogas (remédios que ajudam a evitar recaída em álcool, cigarro e opioides) e comunidade terapêutica
  // (cuidado em liberdade). Lapso e recaída e o "HALT" (fome, raiva, solidão, cansaço) vêm da prevenção de recaída
  // de Marlatt, usada na terapia cognitivo-comportamental. Mesma exceção de copy dos outros guias.
  {
    slug: "recaida",
    publicadoEm: "2026-11-29",
    atualizadoEm: "2026-12-22",
    title: "Recaída nas drogas e no álcool: sinais, o que fazer e como seguir | Margem",
    descricao:
      "O que é recaída, a diferença entre lapso e recaída, os sinais que costumam vir antes, o cuidado mais urgente depois de voltar a usar e como retomar sem culpa.",
    h1: "Recaída nas drogas e no álcool: o que fazer depois e como seguir em frente",
    abertura:
      "Se você voltou a usar depois de um tempo sem usar, ou usando menos, pode estar sentindo vergonha, raiva de si ou a sensação de que tudo foi perdido. Não foi. Recaída é comum no caminho de quem muda a relação com álcool e outras drogas, e o que você aprendeu até aqui continua com você.\n\nNeste guia, a gente explica o que é uma recaída, por que ela acontece, quais sinais costumam vir antes, o cuidado mais urgente depois de voltar a usar e o que ajuda a retomar. Tem também uma parte pra quem está preocupado com alguém próximo.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    carrosselAposSecoes: 3,
    secoes: [
      {
        titulo: "O que é uma recaída",
        blocos: [
          p("Recaída é voltar a usar álcool ou outra droga depois de um período sem usar, ou voltar a um jeito de usar que você tinha decidido deixar. Ela pode acontecer depois de dias, meses ou anos."),
          p("Muita gente vê a recaída como prova de que o tratamento não funcionou ou de que faltou força de vontade. Não é assim. Mudar a relação com uma substância costuma levar tempo e mais de uma tentativa, como acontece com outras condições de saúde que pedem cuidado contínuo. A recaída mostra que algo precisa ser ajustado no plano, não que você é incapaz."),
          p("Ela também não depende de a meta ser parar por completo. Se você decidiu diminuir, voltar a usar mais do que queria é um sinal parecido, e vale o mesmo cuidado. [Ler sobre redução de danos](/blog/reducao-de-danos)"),
        ],
      },
      {
        titulo: "A diferença entre lapso e recaída",
        blocos: [
          p("Os profissionais costumam separar duas coisas. Lapso é um uso pontual: uma noite, uma vez, depois de um tempo sem usar. Recaída é quando esse uso se repete e você volta ao padrão de antes."),
          p("Essa diferença importa porque um lapso não precisa virar recaída. O pensamento de que já que usou uma vez, tudo foi perdido, é um dos que mais empurram pra continuar. Se você usou uma vez, dá pra parar ali, entender o que aconteceu e seguir."),
        ],
      },
      {
        titulo: "Por que a recaída acontece",
        blocos: [
          p("Não existe um motivo só. Quase sempre é uma soma de coisas, e algumas aparecem com frequência:"),
          {
            tipo: "lista",
            itens: [
              "Estresse, ansiedade, tristeza ou solidão",
              "Fissura, aquela vontade forte de usar que vem em ondas",
              "Lugares, pessoas, horários ou objetos ligados ao uso",
              "Brigas, perdas e mudanças grandes na vida",
              "Momentos de comemoração e euforia, não só os difíceis",
              "Tempo livre sem rotina ou dinheiro na mão",
              "Achar que agora dá pra controlar e testar só um pouco",
              "Ansiedade, depressão ou insônia sem tratamento",
            ],
          },
          p("Um jeito simples de lembrar dos momentos de risco é perguntar: estou com fome, com raiva, sozinho ou cansado? Quando duas ou mais dessas coisas aparecem juntas, a vontade de usar costuma ficar mais forte."),
        ],
      },
      {
        titulo: "Os sinais que costumam vir antes",
        blocos: [
          p("A recaída raramente começa no momento do uso. Muitas vezes ela vai se formando antes, em mudanças pequenas no dia a dia:"),
          {
            tipo: "lista",
            itens: [
              "Se afastar das pessoas e dos lugares que ajudam",
              "Faltar à terapia, às consultas ou ao grupo",
              "Ficar mais irritado, ansioso ou sem paciência",
              "Dormir mal e largar a rotina de comer e se cuidar",
              "Pensar no uso com saudade, lembrando só das partes boas",
              "Voltar a lugares ou pessoas ligadas ao uso, mesmo sem intenção de usar",
              "Esconder o que está sentindo ou o que está fazendo",
            ],
          },
          p("Perceber um ou mais desses sinais não quer dizer que a recaída vai acontecer. Quer dizer que é um bom momento pra pedir apoio e voltar pro que estava funcionando."),
        ],
      },
      {
        titulo: "O cuidado mais urgente depois de voltar a usar",
        blocos: [
          p("Depois de um tempo sem usar, o corpo perde a tolerância. A dose que você usava antes pode ser forte demais agora e causar uma overdose. Isso vale principalmente pra opioides, álcool e calmantes, e fica mais perigoso quando essas substâncias são misturadas."),
          p("Se você voltou a usar ou acha que vai usar:"),
          {
            tipo: "lista",
            itens: [
              "Comece com bem menos do que usava antes",
              "Não use sozinho e avise alguém de confiança",
              "Evite misturar substâncias, principalmente álcool com calmantes ou opioides",
              "Se alguém não acordar, respirar com dificuldade ou ficar com os lábios roxos, ligue para o SAMU no 192",
            ],
          },
          p("[Ler sobre o que fazer numa overdose](/blog/overdose)"),
          p("Se você voltou a beber todo dia ou a usar calmantes com frequência, não pare de uma vez por conta própria: a abstinência de álcool e de calmantes pode ser perigosa. Fale com um médico antes. [Ler sobre os sintomas de abstinência](/blog/sintomas-de-abstinencia)"),
        ],
      },
      {
        titulo: "O que fazer depois de uma recaída",
        blocos: [
          p("Não existe um jeito certo de se sentir. Alguns passos ajudam a retomar:"),
          {
            tipo: "lista-numerada",
            itens: [
              "Cuide da sua segurança primeiro, com os cuidados da seção acima",
              "Tente olhar pro que aconteceu sem se atacar. Culpa e vergonha costumam aumentar a vontade de usar, não diminuir",
              "Converse com alguém de confiança ou com quem já acompanha você",
              "Pense no que veio antes: onde você estava, com quem, o que estava sentindo",
              "Ajuste o plano com base nisso, com a ajuda de um profissional se puder",
              "Retome o que estava funcionando, mesmo que seja só uma parte",
            ],
          },
          p("Contar pra quem acompanha você pode dar medo, mas profissionais que trabalham com álcool e outras drogas conhecem a recaída de perto. Falar disso faz parte do cuidado, e o que você conta numa consulta fica em sigilo."),
        ],
      },
      {
        titulo: "Como diminuir o risco de uma nova recaída",
        blocos: [
          p("O que costuma ajudar é ter um plano pensado antes dos momentos difíceis, não na hora. Ele pode ter:"),
          {
            tipo: "lista",
            itens: [
              "Os gatilhos que você já conhece e o que fazer quando cada um aparecer",
              "Duas ou três pessoas pra quem dá pra mandar mensagem quando a vontade vier",
              "Coisas pra fazer enquanto a fissura passa, como sair de casa, tomar um banho, comer, caminhar ou ligar pra alguém",
              "Uma rotina com horário pra dormir, comer e fazer algo de que você gosta",
              "Acompanhamento com psicólogo, psiquiatra ou grupo de apoio",
              "Tratamento pra ansiedade, depressão ou insônia, se for o caso",
            ],
          },
          p("A fissura costuma vir em ondas: sobe, chega num pico e passa, mesmo sem usar. Saber disso ajuda a atravessar o momento."),
          p("Na terapia, existe uma abordagem específica pra isso, chamada prevenção de recaída. E, pra álcool, cigarro e opioides, existem remédios que ajudam a reduzir a vontade ou a evitar recaídas. Todos pedem receita e acompanhamento médico. [Ler sobre como parar de usar drogas](/blog/como-parar-de-usar-drogas) [Ler sobre como funciona a terapia](/blog/o-que-e-terapia)"),
        ],
      },
      {
        titulo: "Quando a recaída é de alguém próximo",
        blocos: [
          p("Ver alguém que você ama voltar a usar costuma trazer medo, raiva e cansaço. É compreensível. Algumas coisas ajudam mais do que outras:"),
          {
            tipo: "lista",
            itens: [
              "Conversar num momento em que a pessoa não está sob efeito",
              "Falar do que você viu e de como se sente, sem acusação e sem ameaça",
              "Evitar frases como você jogou tudo fora, que reforçam a vergonha",
              "Perguntar como pode ajudar, em vez de decidir sozinho por ela",
              "Lembrar que vigiar e controlar o tempo todo cansa os dois e costuma piorar a relação",
              "Cuidar de você também, com terapia ou grupos de familiares",
            ],
          },
          p("A recaída não é motivo, por si só, pra internação. A Margem acredita no cuidado em liberdade, perto da família e da comunidade, sempre que possível. Se houver risco imediato à vida, o caminho é o SAMU no 192 ou um pronto-socorro. [Ler sobre como lidar quando um filho usa drogas](/blog/filho-usando-drogas) [Ler sobre internação involuntária](/blog/internacao-involuntaria)"),
        ],
      },
      {
        titulo: "Onde encontrar apoio",
        blocos: [
          p("Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Tudo online, e você escolhe o valor dentro da faixa. Falar de uma recaída não leva a internação, e o que você conta fica em sigilo. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
          p("Fora da Margem, o [CAPS AD](/blog/caps-ad) atende pelo SUS sem encaminhamento, inclusive quem voltou a usar, e grupos como Narcóticos Anônimos e Alcoólicos Anônimos têm reuniões presenciais e online, sem custo. Familiares encontram apoio no Nar-Anon e no Al-Anon. [Ver serviços públicos presenciais e online](/redes-de-apoio) [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188. Numa emergência de saúde, o SAMU atende no 192."),
          ...(PRUMO_GERAL),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "O que é recaída nas drogas?",
        resposta:
          "É voltar a usar álcool ou outra droga depois de um período sem usar, ou voltar a um jeito de usar que você tinha decidido deixar. É comum no caminho de quem muda a relação com uma substância e não apaga o que foi construído.",
      },
      {
        pergunta: "Quais são os sintomas de recaída em drogas?",
        resposta:
          "Antes do uso, costumam aparecer sinais como se afastar das pessoas, faltar à terapia ou ao grupo, ficar mais irritado, dormir mal, pensar no uso com saudade e voltar a lugares ligados a ele. Perceber esses sinais é um bom momento pra pedir apoio.",
      },
      {
        pergunta: "O que fazer quando tem uma recaída?",
        resposta:
          "Primeiro, cuidar da segurança: depois de um tempo sem usar, a tolerância cai e a dose de antes pode causar overdose. Depois, conversar com alguém de confiança ou com quem acompanha você, entender o que veio antes e ajustar o plano, sem se atacar.",
      },
      {
        pergunta: "Quanto tempo dura uma recaída?",
        resposta:
          "Não existe um tempo fixo. Um uso pontual, chamado lapso, pode parar ali mesmo. Quanto antes a pessoa busca apoio, mais fácil costuma ser retomar.",
      },
      {
        pergunta: "Quais são os 12 sintomas que antecedem a recaída?",
        resposta:
          "Não existe uma lista oficial de doze. Os sinais mais lembrados são isolamento, irritação, ansiedade, insônia, abandono da rotina e do tratamento, saudade do uso, excesso de confiança e reaproximação de lugares e pessoas ligadas ao uso.",
      },
      {
        pergunta: "Recaída significa que o tratamento falhou?",
        resposta:
          "Não. Mudar a relação com álcool e outras drogas costuma levar tempo e mais de uma tentativa. A recaída mostra que algo no plano precisa ser ajustado, e falar dela com quem acompanha você faz parte do cuidado.",
      },
      {
        pergunta: "Qual a diferença entre lapso e recaída?",
        resposta:
          "Lapso é um uso pontual depois de um tempo sem usar. Recaída é quando o uso se repete e a pessoa volta ao padrão de antes. Um lapso não precisa virar recaída.",
      },
      {
        pergunta: "Como ajudar alguém que teve uma recaída?",
        resposta:
          "Conversando num momento em que a pessoa não está sob efeito, falando do que você viu sem acusação e perguntando como pode ajudar. Cuidar de você também importa, com terapia ou grupos de familiares como Nar-Anon e Al-Anon.",
      },
    ],
    imagem: true,
    imagemAlt:
      "Dois homens sentados lado a lado num banco de praça arborizada no começo da manhã. Um deles, de blusa preta, olha pra frente pensativo, e o outro, de jaqueta verde, apoia a mão no ombro dele e o olha com calma. Ao lado, uma calçada segue entre as árvores.",
    imagemCard: true,
  },
  // Guia "marido alcoólatra" (30/11/2026, tarefa diária), escrito depois da pesquisa dos 10 primeiros do Google
  // (docs/pesquisas-blog/marido-alcoolatra.md). Formato dos títulos: perguntas (o anterior, recaida, usou afirmativos).
  // Fatos conferidos contra os guias de como parar de beber (nunca dar remédio escondido, dissulfiram só com a pessoa
  // sabendo), sintomas de abstinência (quem bebe muito todo dia não para de repente sem orientação médica), como saber
  // se sou alcoólatra (leve, moderado e grave, em vez de "fases"), filho usando drogas (conversar sem acusar, Al-Anon)
  // e internação involuntária. Ligue 180 é a Central de Atendimento à Mulher, gratuita e 24 horas. Mesma exceção de
  // copy dos outros guias.
  {
    slug: "marido-alcoolatra",
    publicadoEm: "2026-11-30",
    atualizadoEm: "2026-11-30",
    title: "Marido alcoólatra: como conversar, o que fazer e onde ter apoio | Margem",
    descricao:
      "O que fazer quando o seu marido bebe demais: como conversar sem briga, o que está e o que não está nas suas mãos, sua segurança, a dúvida entre ficar ou sair e onde encontrar apoio.",
    h1: "Marido alcoólatra: o que fazer quando quem você ama bebe demais",
    abertura:
      "Se você chegou aqui, a bebida do seu marido já está pesando na sua vida. Pode ser o dinheiro que some, as promessas de parar que não se cumprem, as brigas do fim de semana ou o cansaço de ficar sempre atenta. Sentir raiva, medo, pena e amor ao mesmo tempo é comum, e nada disso faz de você uma pessoa ruim.\n\nNeste guia, a gente fala do que está ao seu alcance e do que não está, de como conversar sem transformar tudo em briga, da sua segurança e da dos seus filhos, da dúvida entre ficar ou sair e de onde encontrar apoio pra ele e pra você. Vale também pra quem vive isso com uma esposa, um namorado ou uma companheira.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    carrosselAposSecoes: 3,
    secoes: [
      {
        titulo: "Como saber se a bebida do meu marido virou um problema?",
        blocos: [
          p("Não existe uma quantidade exata que separa o beber social do problemático. O que costuma pesar é o efeito da bebida na vida dele e na de vocês. Alguns sinais merecem atenção:"),
          {
            tipo: "lista",
            itens: [
              "Ele bebe mais ou por mais tempo do que diz que vai beber",
              "Já prometeu diminuir ou parar e não conseguiu",
              "Falta ao trabalho, a compromissos ou a momentos da família por causa da bebida",
              "O dinheiro da casa vai pra bebida ou some sem explicação",
              "Ele esconde garrafas, mente sobre o quanto bebeu ou se irrita quando alguém toca no assunto",
              "Fica agressivo, com palavras ou atitudes, quando bebe",
              "Dirige depois de beber ou se coloca em risco",
              "Sente tremor, suor ou mal-estar quando fica sem beber, e bebe pra aliviar",
            ],
          },
          p("Os profissionais chamam isso de transtorno por uso de álcool, que pode ser leve, moderado ou grave. Quem fecha essa avaliação é um profissional. A palavra alcoólatra carrega muito peso, e a gente usa aqui porque é como as pessoas procuram. Ela não define quem ele é. [Ler sobre os sinais de que a bebida virou um problema](/blog/como-saber-se-sou-alcoolatra)"),
        ],
      },
      {
        titulo: "Dá pra fazer meu marido parar de beber?",
        blocos: [
          p("Essa costuma ser a primeira pergunta, e a resposta é difícil: a decisão de mudar é dele. Você não consegue fazer alguém parar de beber, por mais que ame e por mais que se esforce. Saber disso não é desistir. É tirar dos seus ombros um peso que nunca foi só seu."),
          p("O que está ao seu alcance é outra coisa: a forma como você conversa, os limites que coloca, a sua segurança e o seu próprio cuidado. Pesquisas com familiares mostram que esse caminho, com conversa calma e sem confronto, costuma aproximar a pessoa do tratamento mais do que brigas, ameaças e cobranças."),
          p("Nunca coloque remédio escondido na comida ou na bebida dele. O pó que muita gente procura costuma ser o dissulfiram, que faz a pessoa passar muito mal se beber. Dado sem ela saber, pode colocar a vida dela em risco. [Ler sobre remédios e outros caminhos pra parar de beber](/blog/como-parar-de-beber)"),
        ],
      },
      {
        titulo: "Como conversar com meu marido sobre a bebida?",
        blocos: [
          p("Uma conversa não resolve tudo, mas o jeito dela faz diferença. Algumas coisas costumam ajudar:"),
          {
            tipo: "lista",
            itens: [
              "Escolher um momento em que ele não bebeu e vocês dois estão mais calmos",
              "Falar do que você viu, com exemplos concretos, em vez de rótulos como bêbado ou alcoólatra",
              "Falar de como você se sente: eu fico com medo quando você dirige depois de beber",
              "Perguntar como ele enxerga a própria bebida e ouvir a resposta, mesmo que seja negação",
              "Mostrar os caminhos de cuidado sem exigir que ele escolha na hora",
              "Reconhecer quando ele bebe menos ou passa um dia sem beber",
            ],
          },
          p("Discutir com ele bêbado, ameaçar sem estar disposta a cumprir, humilhar na frente dos outros ou comparar com outras pessoas costuma aumentar a defesa e afastar."),
          p("É comum ele negar, minimizar ou ficar bravo nas primeiras vezes. Isso não quer dizer que a conversa foi inútil. Muitas vezes a ideia fica e volta depois. A meta também não precisa ser parar de uma vez: beber menos e com menos risco já é um passo. [Ler sobre redução de danos](/blog/reducao-de-danos)"),
        ],
      },
      {
        titulo: "O que fazer no dia a dia?",
        blocos: [
          p("Sem perceber, muita gente da família acaba organizando a vida em volta da bebida do outro. Alguns cuidados ajudam a sair desse lugar:"),
          {
            tipo: "lista",
            itens: [
              "Deixar que ele lide com as consequências da bebida, sem inventar desculpas pro chefe ou pra família",
              "Não pagar dívidas feitas por causa da bebida e proteger o dinheiro da casa, como uma conta só sua pras contas essenciais",
              "Combinar limites claros e cumprir, como não entrar no carro com ele depois de beber",
              "Evitar ficar vigiando, contando copos ou procurando garrafas: isso esgota você e não muda o que ele faz",
              "Manter a sua rotina, os seus amigos e o que é importante pra você",
              "Conversar com os filhos de um jeito que eles entendam: a bebida do pai não é culpa deles",
            ],
          },
          p("Se ele bebe muito todo dia e decidir parar, vale procurar um médico antes. A abstinência de álcool pode ser perigosa, com tremores, confusão e até convulsões, e parar de repente sem orientação pode trazer risco. [Ler sobre os sintomas de abstinência](/blog/sintomas-de-abstinencia)"),
        ],
      },
      {
        titulo: "E se ele fica agressivo quando bebe?",
        blocos: [
          p("O álcool não é desculpa pra violência. Xingar, humilhar, ameaçar, controlar o seu dinheiro, quebrar coisas ou machucar é violência, com ou sem bebida, e você não precisa aceitar."),
          p("Se você está em perigo agora, ligue para a Polícia no 190. Pra conversar sobre o que está acontecendo, entender seus direitos e saber onde buscar ajuda, a Central de Atendimento à Mulher atende no Ligue 180, de graça e 24 horas. A Lei Maria da Penha prevê medidas protetivas, como o afastamento do agressor da casa."),
          p("Se ele se machucar, tiver uma convulsão ou não conseguir acordar depois de beber, ligue para o SAMU no 192."),
        ],
      },
      {
        titulo: "Devo ficar ou me separar?",
        blocos: [
          p("Essa é uma das dúvidas mais pesadas, e só você pode responder. Ficar e apoiar é uma escolha legítima. Se afastar ou se separar também é, e não quer dizer que você abandonou ninguém ou que deixou de amar. Muita gente se sente culpada pelas duas escolhas."),
          p("Algumas perguntas podem ajudar a pensar: você e seus filhos estão seguros? Você ainda tem espaço pra sua vida? Ele reconhece o problema, mesmo que ainda não consiga mudar? O que você precisa pra se sentir bem, ficando ou saindo?"),
          p("Não precisa decidir sozinha nem com pressa. Uma terapia pra você ajuda a olhar pra isso com mais calma, sem ninguém dizendo o que é certo."),
        ],
      },
      {
        titulo: "Quem cuida de quem convive com o alcoolismo?",
        blocos: [
          p("Conviver com alguém que bebe demais costuma trazer ansiedade, insônia, vergonha, raiva e a sensação de estar sempre em alerta. Muita gente para de cuidar da própria vida pra tentar controlar a do outro. Você também merece cuidado, mesmo que ele não queira buscar ajuda agora."),
          p("O Al-Anon reúne familiares e amigos de pessoas que bebem, com reuniões presenciais e online, sem custo. O Alateen é a versão pra adolescentes. Uma terapia individual também é um espaço pra você falar sem precisar proteger ninguém. [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
          p("Se está pesado demais, o CVV atende 24 horas pelo 188, por telefone ou chat."),
        ],
      },
      {
        titulo: "Internar meu marido resolve?",
        blocos: [
          p("Muitas clínicas apresentam a internação como a saída pra quem bebe demais. A Margem acredita no cuidado em liberdade, perto da família e da comunidade, sempre que possível. Internar alguém contra a vontade é uma medida extrema, pra quando há risco grave à vida, e não costuma resolver sozinha a relação com a bebida."),
          p("Pra quem decide se cuidar, existem caminhos sem sair de casa: terapia, acompanhamento com psiquiatra, que pode indicar remédios que ajudam a reduzir a vontade de beber, grupos como os Alcoólicos Anônimos e o [CAPS AD](/blog/caps-ad), do SUS. [Ler sobre internação involuntária](/blog/internacao-involuntaria) [Ler sobre os Alcoólicos Anônimos](/blog/alcoolicos-anonimos)"),
        ],
      },
      {
        titulo: "Onde encontrar apoio pra ele e pra você?",
        blocos: [
          p("Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Tudo online, e você escolhe o valor dentro da faixa. Dá pra marcar pra você, pra ele, ou pros dois em atendimentos separados, e o que cada um conta fica em sigilo. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
          p("Fora da Margem, o CAPS AD atende pelo SUS sem encaminhamento e costuma acolher também familiares. Alcoólicos Anônimos, Al-Anon e Alateen têm reuniões presenciais e online, sem custo. [Ver serviços públicos presenciais e online](/redes-de-apoio) [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "O que fazer quando se tem um marido alcoólatra?",
        resposta:
          "Conversar quando ele não bebeu, falando do que você vê sem rótulos, colocar limites que você consiga cumprir, proteger o dinheiro da casa e a sua segurança e buscar apoio pra você também, com terapia ou grupos como o Al-Anon. A decisão de mudar é dele, mas o seu cuidado está ao seu alcance.",
      },
      {
        pergunta: "Como fazer meu marido parar de beber?",
        resposta:
          "Não dá pra fazer alguém parar de beber. O que costuma ajudar é conversar com calma, sem ameaça, mostrar os caminhos de cuidado e reconhecer cada passo. Nunca coloque remédio escondido na comida ou na bebida dele: pode colocar a vida dele em risco.",
      },
      {
        pergunta: "Quando o álcool atrapalha o relacionamento?",
        resposta:
          "Quando a bebida passa a ocupar o centro da relação: brigas frequentes, promessas quebradas, dinheiro que some, medo de como ele vai chegar em casa ou a sensação de estar sempre vigiando. Se houver agressão, com palavras ou atitudes, é violência, e o Ligue 180 pode orientar você.",
      },
      {
        pergunta: "Quais são as 3 fases do alcoolismo?",
        resposta:
          "Não existe uma divisão oficial em três fases. Os profissionais falam em transtorno por uso de álcool leve, moderado ou grave, de acordo com quantos sinais aparecem, como perder o controle, sentir fissura e ter mal-estar quando fica sem beber.",
      },
      {
        pergunta: "Qual a média de vida de um alcoólatra?",
        resposta:
          "Não existe um número que valha pra todo mundo. Beber muito por muito tempo aumenta o risco de doenças do fígado, do coração, alguns tipos de câncer e acidentes. Diminuir ou parar reduz esses riscos, em qualquer idade.",
      },
      {
        pergunta: "Devo me separar de um marido alcoólatra?",
        resposta:
          "Só você pode decidir. Ficar e apoiar é uma escolha legítima, e se separar também. O que vem primeiro é a sua segurança e a dos seus filhos. Uma terapia ajuda a pensar nisso com calma, sem ninguém dizendo o que é certo.",
      },
      {
        pergunta: "Meu marido bebe todo fim de semana. Isso é alcoolismo?",
        resposta:
          "Não necessariamente. O que importa é o efeito da bebida: se ele bebe mais do que planeja, se o fim de semana sempre termina em briga, gasto ou risco, e se ele não consegue diminuir quando tenta. Uma conversa com um profissional ajuda a entender.",
      },
      {
        pergunta: "Existe apoio para esposa de alcoólatra?",
        resposta:
          "Sim. O Al-Anon reúne familiares e amigos de pessoas que bebem, sem custo, e o CAPS AD costuma acolher também familiares, pelo SUS. Uma terapia individual é um espaço só seu. Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250.",
      },
    ],
    imagem: true,
    imagemCard: true,
    imagemAlt:
      "Um homem e uma mulher sentados frente a frente numa mesa de madeira da cozinha, com canecas de café, conversando com calma diante de uma janela clara cheia de plantas.",
  },
  // Guia "clínica alcoolismo" (01/12/2026, tarefa diária), escrito depois da pesquisa dos 10 primeiros do Google
  // (docs/pesquisas-blog/clinica-alcoolismo.md). Formato dos títulos: afirmativo (o anterior, marido-alcoolatra,
  // usou perguntas). Fatos conferidos contra os guias de internação involuntária (Lei 10.216, Lei 13.840, prazo de
  // 90 dias, comunicação ao Ministério Público em 72 horas, leito de hospital geral pelo SUS), comunidade terapêutica
  // (diferença pra clínica, vagas pagas pelo governo, sinais de alerta), CAPS AD (o III e o IV com acolhimento
  // noturno), como parar de beber (naltrexona, acamprosato e dissulfiram, sempre com receita e com a pessoa sabendo)
  // e sintomas de abstinência (álcool todo dia não se para de repente sem orientação médica). Plano de saúde escrito
  // com cautela: só manda perguntar à operadora. Mesma exceção de copy dos outros guias.
  {
    slug: "clinica-alcoolismo",
    publicadoEm: "2026-12-01",
    atualizadoEm: "2026-12-01",
    title: "Clínica para alcoolismo: quando internar, opções gratuitas e o que conferir | Margem",
    descricao:
      "Como funciona uma clínica para alcoolismo, quando a internação faz sentido, como tratar sem internar, onde há opções gratuitas pelo SUS e o que conferir antes de escolher.",
    h1: "Clínica para alcoolismo: quando faz sentido, opções gratuitas e o que conferir antes",
    abertura:
      "Se você está procurando uma clínica para alcoolismo, pra você ou pra alguém que você ama, é provável que a situação esteja pesada e que a vontade seja resolver logo. Quem busca por isso no Google encontra quase só anúncios de internação, cada um dizendo que é a melhor saída.\n\nA Margem acredita no cuidado em liberdade, perto da casa, da família e do trabalho, sempre que possível. Neste guia, a gente explica o que uma clínica faz, quando a internação pode ser indicada, como dá pra se tratar sem sair de casa, onde há opções gratuitas pelo SUS e o que conferir antes de assinar qualquer contrato.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    carrosselAposSecoes: 3,
    secoes: [
      {
        titulo: "O que é uma clínica para alcoolismo",
        blocos: [
          p("Clínica de reabilitação, clínica de recuperação e clínica para alcoólatras são nomes diferentes pra lugares parecidos: serviços onde a pessoa fica internada por um tempo pra parar de beber, com acompanhamento de uma equipe. Por serem serviços de saúde, precisam ter médico responsável e licença da Vigilância Sanitária pra funcionar."),
          p("Ela é diferente de outros lugares que aparecem na mesma busca:"),
          {
            tipo: "tabela",
            legenda: "Os lugares que costumam aparecer quando se busca clínica para alcoolismo",
            colunas: ["Lugar", "O que é", "Como a pessoa fica"],
            linhas: [
              ["Clínica de reabilitação", "Serviço de saúde particular, com médico responsável", "Internada, por semanas ou meses"],
              ["Comunidade terapêutica", "Serviço de acolhimento, não é serviço de saúde", "Mora lá por meses, só por vontade própria"],
              ["Hospital geral ou psiquiátrico", "Serviço de saúde, público ou particular", "Internada por dias, numa situação de risco"],
              ["CAPS AD", "Serviço do SUS especializado em álcool e outras drogas", "Segue morando em casa, com atendimento perto"],
            ],
          },
          p("[Entender o que é uma comunidade terapêutica](/blog/comunidade-terapeutica) [Entender como funciona o CAPS AD](/blog/caps-ad)"),
        ],
      },
      {
        titulo: "Quando a internação pode ser indicada",
        blocos: [
          p("A maior parte das pessoas que bebem demais não precisa ser internada pra se cuidar. A internação costuma ser considerada em situações mais específicas:"),
          {
            tipo: "lista",
            itens: [
              "Quando parar de beber traz risco, como em quem bebe muito todo dia há bastante tempo ou já teve convulsão ou confusão mental na abstinência",
              "Quando há outra doença séria junto, do fígado, do coração ou de saúde mental, que precisa de cuidado médico próximo",
              "Quando existe risco imediato à vida, da própria pessoa ou de outras",
              "Quando o cuidado fora do hospital já foi tentado com seriedade e não deu conta naquele momento",
            ],
          },
          p("Mesmo nesses casos, o mais comum é uma internação curta, pra atravessar a abstinência com segurança e estabilizar a saúde. O que vem depois, perto de casa, é o que mais pesa na mudança. Quem ajuda a avaliar isso é um médico, de preferência junto com a pessoa."),
          p("Se você bebe muito todo dia e decidiu parar, não pare de uma vez por conta própria: a abstinência de álcool pode causar tremores, confusão e convulsões. Converse com um médico antes. [Ler sobre os sintomas de abstinência](/blog/sintomas-de-abstinencia)"),
        ],
      },
      {
        titulo: "Tratar o alcoolismo sem internação",
        blocos: [
          p("Pra muita gente, o cuidado acontece sem sair de casa, mantendo o trabalho, a família e a rotina. Ele pode combinar:"),
          {
            tipo: "lista",
            itens: [
              "Consultas com psiquiatra ou clínico, que acompanham a saúde e podem receitar remédios que ajudam",
              "Terapia, pra entender o que a bebida faz na sua vida e o que fazer nos momentos difíceis",
              "O CAPS AD, do SUS, que atende sem encaminhamento e acompanha de perto",
              "Grupos de apoio, como os Alcoólicos Anônimos, presenciais e online",
              "Família e amigos por perto, quando isso for seguro pra você",
            ],
          },
          p("Naltrexona, acamprosato e dissulfiram são alguns dos remédios usados pra reduzir a vontade de beber ou ajudar a evitar recaídas. Todos pedem receita e acompanhamento, e o dissulfiram só pode ser usado com a pessoa sabendo. Com um médico acompanhando, muita gente também atravessa a abstinência em casa, quando ela não traz risco."),
          p("A meta também não precisa ser parar de uma vez. Beber menos e com menos risco já é cuidado, e pode ser o primeiro passo. [Ler sobre como parar de beber](/blog/como-parar-de-beber) [Ler sobre redução de danos](/blog/reducao-de-danos)"),
        ],
      },
      {
        titulo: "Como funciona o tratamento numa clínica",
        blocos: [
          p("Cada clínica tem o seu programa, mas o caminho costuma passar por estas etapas:"),
          {
            tipo: "lista-numerada",
            itens: [
              "Avaliação na chegada, com médico, pra entender a saúde, o padrão de uso e os riscos",
              "Desintoxicação, os primeiros dias sem álcool, com remédios e acompanhamento pra deixar a abstinência mais segura",
              "Rotina com atendimentos individuais, grupos de conversa e atividades",
              "Encontros com a família, quando a pessoa concorda",
              "Preparo da saída, combinando quem vai continuar o cuidado depois",
            ],
          },
          p("O tempo varia muito: algumas internações duram poucos dias, só pra desintoxicação; outras, meses. Mais tempo internado não quer dizer resultado melhor. Vale desconfiar de quem fecha um pacote longo antes de avaliar a pessoa."),
        ],
      },
      {
        titulo: "Clínica gratuita para alcoolismo pelo SUS",
        blocos: [
          p("O SUS não tem clínicas de reabilitação como as particulares, mas tem cuidado gratuito pra quem bebe demais, inclusive quando é preciso ficar uns dias longe de casa:"),
          {
            tipo: "lista",
            itens: [
              "O CAPS AD atende sem encaminhamento e sem custo. Os CAPS AD III e IV funcionam 24 horas e têm acolhimento noturno, onde a pessoa pode passar alguns dias nos momentos mais difíceis",
              "Quando é preciso internar, a lei pede que seja de preferência em leito de hospital geral, onde dá pra cuidar também de outros problemas de saúde",
              "Algumas comunidades terapêuticas têm vagas pagas pelo governo, e nelas nada pode ser cobrado da pessoa nem da família",
            ],
          },
          p("Não existe uma fila em que a família se inscreve. A porta de entrada é o CAPS AD ou a Unidade Básica de Saúde do bairro, que avaliam a pessoa e encaminham se for preciso. Numa crise, o SAMU no 192 ou o pronto-socorro mais perto. [Ver serviços públicos presenciais e online](/redes-de-apoio)"),
        ],
      },
      {
        titulo: "Quanto custa uma clínica particular",
        blocos: [
          p("Os valores variam muito de uma cidade pra outra e de um lugar pro outro, e costumam ser cobrados por mês. Antes de fechar, vale perguntar por escrito o que está incluído (médico, remédios, terapia, exames), o que é cobrado à parte e o que acontece com o dinheiro se a pessoa decidir sair antes."),
          p("Se você tem plano de saúde, ligue pra operadora e pergunte o que o seu plano cobre de tratamento pra uso de álcool, em quais lugares e com quais regras. Pagar adiantado vários meses de uma vez, sem avaliação médica, é um sinal pra ir com calma."),
        ],
      },
      {
        titulo: "O que conferir antes de escolher uma clínica",
        blocos: [
          p("Mais do que a estrutura ou a vista, o que protege a pessoa é a clínica cumprir as regras. Vale perguntar e pedir pra ver:"),
          {
            tipo: "lista",
            itens: [
              "O alvará sanitário, a licença da Vigilância Sanitária pra funcionar",
              "O nome do médico responsável e o registro dele no CRM",
              "O cadastro no CNES, o Cadastro Nacional de Estabelecimentos de Saúde, que dá pra consultar na internet",
              "Quem faz parte da equipe e se há médico e enfermagem nos dias da desintoxicação",
              "As regras de visita, telefone e saída, entregues por escrito antes da entrada",
              "Se as atividades religiosas são obrigatórias, caso a pessoa não tenha a mesma fé",
              "Como funciona o encaminhamento pra um hospital numa emergência",
              "O que a clínica propõe pra depois da alta",
            ],
          },
          p("Se der, visite antes e converse com quem está lá. Uma clínica séria não se incomoda com perguntas."),
        ],
      },
      {
        titulo: "Os sinais de alerta numa clínica",
        blocos: [
          p("Algumas práticas comuns são ilegais ou desrespeitam a pessoa, mesmo quando são vendidas como solução:"),
          {
            tipo: "lista",
            itens: [
              "Oferecer buscar a pessoa em casa à força, o chamado resgate, antes de qualquer avaliação médica",
              "Não deixar a pessoa falar com a família ou com um advogado",
              "Usar castigo, humilhação, isolamento ou contenção como regra",
              "Dar remédio controlado sem médico",
              "Prometer cura ou resultado garantido",
              "Pressionar pra fechar contrato na hora, por telefone ou WhatsApp",
            ],
          },
          p("Se isso estiver acontecendo, dá pra denunciar à Vigilância Sanitária da cidade, ao Ministério Público ou ao Disque 100, que recebe denúncias de violação de direitos humanos e funciona 24 horas."),
        ],
      },
      {
        titulo: "Internação contra a vontade tem regras",
        blocos: [
          p("A Lei 10.216, de 2001, permite a internação involuntária só em situações específicas: um médico registrado no CRM precisa avaliar e autorizar, e a internação tem que ser comunicada ao Ministério Público em até 72 horas. Quando o motivo é o uso de álcool ou outras drogas, a Lei 13.840, de 2019, pede que fique comprovado que outros tratamentos não podiam ser usados naquele momento, e o prazo máximo é de 90 dias."),
          p("Beber muito, mesmo todo dia, não basta sozinho pra justificar uma internação contra a vontade. E ela é uma medida de crise, não o tratamento em si. [Ler sobre internação involuntária](/blog/internacao-involuntaria)"),
        ],
      },
      {
        titulo: "O cuidado depois da alta",
        blocos: [
          p("A saída é um momento delicado. Voltar pra mesma casa, os mesmos lugares e as mesmas pressões pode trazer a vontade de beber de volta. Por isso vale combinar antes da alta quem vai continuar o cuidado: CAPS AD, terapia, psiquiatra ou grupo de apoio."),
          p("Depois de um tempo sem beber, o corpo perde a tolerância, e a quantidade de antes pode fazer muito mais mal agora. Voltar a beber não apaga o que foi construído: recaída é comum e pede ajuste no plano, não culpa. [Ler sobre recaída](/blog/recaida)"),
        ],
      },
      {
        titulo: "Quando a pessoa não quer ir",
        blocos: [
          p("É muito comum a família procurar uma clínica e a pessoa não querer. Pressionar, ameaçar ou enganar pra levar alguém costuma afastar e quebrar a confiança. Conversar num momento em que ela não bebeu, falar do que você vê sem rótulos e mostrar caminhos de cuidado sem exigir resposta na hora costuma aproximar mais."),
          p("A família pode buscar ajuda mesmo assim. Muitos CAPS AD acolhem familiares, e o Al-Anon reúne familiares e amigos de pessoas que bebem, sem custo. [Ler sobre o que fazer quando o marido bebe demais](/blog/marido-alcoolatra) [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
        ],
      },
      {
        titulo: "Onde encontrar apoio",
        blocos: [
          p("Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Tudo online, e você escolhe o valor dentro da faixa. O psiquiatra pode avaliar se os remédios que ajudam a reduzir a vontade de beber fazem sentido no seu caso. Conversar sobre a bebida não leva a internação, e o que você conta fica em sigilo. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
          p("Fora da Margem, o CAPS AD atende pelo SUS sem encaminhamento, e os Alcoólicos Anônimos e o Al-Anon têm reuniões presenciais e online, sem custo. [Ler sobre os Alcoólicos Anônimos](/blog/alcoolicos-anonimos) [Ver serviços públicos presenciais e online](/redes-de-apoio)"),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188. Numa emergência de saúde, o SAMU atende no 192."),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Como funciona uma clínica para alcoólatra?",
        resposta:
          "A pessoa fica internada por um tempo, com avaliação médica na chegada, desintoxicação acompanhada nos primeiros dias, atendimentos individuais e em grupo e, quando ela concorda, encontros com a família. Uma boa clínica prepara a saída e combina quem vai continuar o cuidado depois.",
      },
      {
        pergunta: "Quanto custa para internar uma pessoa alcoólatra?",
        resposta:
          "Em clínicas particulares, os valores variam muito de lugar pra lugar e costumam ser cobrados por mês. Pelo SUS, o cuidado é gratuito: o CAPS AD atende sem encaminhamento, e quando é preciso internar, a lei pede que seja de preferência em hospital geral.",
      },
      {
        pergunta: "O que é preciso para internar uma pessoa alcoólatra?",
        resposta:
          "Uma avaliação médica. Se a pessoa concorda, ela assina a internação voluntária. Sem o consentimento dela, a internação involuntária só pode acontecer em serviço de saúde, autorizada por médico registrado no CRM e comunicada ao Ministério Público em até 72 horas.",
      },
      {
        pergunta: "Onde pedir ajuda para parar de beber?",
        resposta:
          "No CAPS AD ou na Unidade Básica de Saúde do seu bairro, pelo SUS, com psicólogo ou psiquiatra, e em grupos como os Alcoólicos Anônimos. Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250 e a consulta com psiquiatra, de R$ 130 a R$ 320, online.",
      },
      {
        pergunta: "Existe clínica gratuita para alcoolismo?",
        resposta:
          "O SUS não tem clínicas de reabilitação como as particulares, mas tem cuidado gratuito: o CAPS AD, os CAPS AD III e IV com acolhimento noturno, leitos em hospital geral quando é preciso internar e vagas pagas pelo governo em algumas comunidades terapêuticas.",
      },
      {
        pergunta: "Precisa internar pra parar de beber?",
        resposta:
          "Na maior parte das vezes, não. Muita gente se cuida sem sair de casa, com médico, terapia, CAPS AD e grupos de apoio. A internação costuma ser indicada quando parar traz risco, há outra doença séria junto ou existe risco imediato à vida.",
      },
      {
        pergunta: "Quanto tempo dura o tratamento numa clínica?",
        resposta:
          "Varia muito. A desintoxicação costuma levar alguns dias, e algumas clínicas propõem meses de internação. Mais tempo internado não quer dizer resultado melhor: o cuidado depois da alta, perto de casa, é o que mais pesa.",
      },
      {
        pergunta: "Clínica pode internar contra a vontade?",
        resposta:
          "Só em situações previstas na lei, com autorização de um médico e comunicação ao Ministério Público. Buscar a pessoa à força em casa sem avaliação médica, trancar ou impedir contato com a família não é permitido e pode ser denunciado.",
      },
    ],
    imagem: true,
    imagemCard: true,
    imagemAlt:
      "Uma mulher e um homem sentados lado a lado numa sala clara de um serviço de saúde, com plantas e uma janela ao fundo, conversando com uma profissional de jaleco verde que os escuta e anota numa prancheta.",
  },
  // Guia "como ajudar uma pessoa alcoólatra" (03/12/2026, tarefa diária), escrito depois da pesquisa dos 10 primeiros
  // do Google (docs/pesquisas-blog/como-ajudar-alcoolatra.md). Formato dos títulos: perguntas (o anterior,
  // clinica-alcoolismo, usou afirmativos). Fica geral (amigo, pai, mãe, irmão, filho adulto, colega) e linka pro guia
  // de marido alcoólatra, que cobre o casal. Fatos conferidos contra os guias de marido alcoólatra (decisão é da
  // pessoa, conversa sem confronto aproxima do tratamento, nunca remédio escondido, Ligue 180), sintomas de
  // abstinência (álcool todo dia não se para de repente sem orientação médica), como saber se sou alcoólatra (leve,
  // moderado e grave em vez de "fases"), internação involuntária e clínica alcoolismo. Disque 100 recebe denúncias de
  // violência contra crianças, adolescentes e pessoas idosas. Mesma exceção de copy dos outros guias.
  {
    slug: "como-ajudar-alcoolatra",
    publicadoEm: "2026-12-03",
    atualizadoEm: "2026-12-03",
    title: "Como ajudar uma pessoa alcoólatra, mesmo quando ela não quer ajuda | Margem",
    descricao:
      "Como ajudar alguém que bebe demais: como conversar sem briga, o que fazer quando a pessoa não quer ajuda, o que evitar, quando parar de beber é perigoso e onde encontrar apoio pra ela e pra você.",
    h1: "Como ajudar uma pessoa alcoólatra: o que dizer, o que evitar e onde ter apoio",
    abertura:
      "Ver alguém que você ama bebendo demais costuma doer de um jeito difícil de explicar. Pode ser seu pai, sua mãe, um irmão, um filho adulto, um amigo ou alguém do trabalho. Você quer ajudar, já tentou conversar, e talvez tenha ouvido que está exagerando. Sentir raiva, medo, culpa e carinho ao mesmo tempo é comum.\n\nNeste guia, a gente fala do que está ao seu alcance e do que não está, de como conversar sem transformar tudo em briga, do que fazer quando a pessoa não quer ajuda, de quando parar de beber pode ser perigoso e de onde encontrar apoio pra ela e pra você. Se quem bebe é o seu marido ou a sua esposa, temos um guia só sobre isso: [ler sobre o que fazer quando o marido bebe demais](/blog/marido-alcoolatra).",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    carrosselAposSecoes: 3,
    secoes: [
      {
        titulo: "Por que é tão difícil ajudar alguém que bebe demais?",
        blocos: [
          p("Porque a decisão de mudar é da pessoa, e não sua. Você não consegue fazer alguém parar de beber, por mais que ame e por mais que se esforce. Saber disso não é desistir. É tirar dos seus ombros um peso que nunca foi só seu."),
          p("Também ajuda entender que a bebida costuma ter uma função na vida de quem bebe: aliviar ansiedade, tristeza, solidão, dor, cansaço ou pressão. Ninguém bebe demais por falta de caráter ou de força de vontade. Muitas vezes, a pessoa quer e não quer parar ao mesmo tempo, e essa dúvida faz parte do caminho."),
          p("O que está ao seu alcance é outra coisa: o jeito de conversar, os limites que você coloca, a sua segurança e o seu próprio cuidado. Pesquisas com familiares mostram que esse caminho, com conversa calma e sem confronto, costuma aproximar a pessoa do tratamento mais do que brigas, ameaças e cobranças."),
        ],
      },
      {
        titulo: "Como saber se a pessoa precisa de ajuda?",
        blocos: [
          p("Não existe uma quantidade exata que separa o beber social do problemático. O que costuma pesar é o efeito da bebida na vida da pessoa e de quem está perto. Alguns sinais merecem atenção:"),
          {
            tipo: "lista",
            itens: [
              "Ela bebe mais ou por mais tempo do que pretendia",
              "Já tentou diminuir ou parar e não conseguiu",
              "Deixa de lado trabalho, estudo, família ou coisas de que gostava por causa da bebida",
              "Continua bebendo mesmo quando a bebida traz problemas de saúde, de dinheiro ou nas relações",
              "Esconde garrafas, mente sobre o quanto bebeu ou se irrita quando alguém toca no assunto",
              "Sente tremor, suor, enjoo ou ansiedade quando fica sem beber, e bebe pra aliviar",
            ],
          },
          p("Os profissionais chamam isso de transtorno por uso de álcool, que pode ser leve, moderado ou grave. Quem fecha essa avaliação é um profissional. A palavra alcoólatra carrega muito peso, e a gente usa aqui porque é como as pessoas procuram. Ela não define quem a pessoa é. [Ler sobre os sinais de que a bebida virou um problema](/blog/como-saber-se-sou-alcoolatra)"),
        ],
      },
      {
        titulo: "Como conversar com uma pessoa alcoólatra?",
        blocos: [
          p("Uma conversa sozinha não resolve tudo, mas o jeito dela faz diferença. Algumas coisas costumam ajudar:"),
          {
            tipo: "lista",
            itens: [
              "Escolher um momento em que ela não bebeu, num lugar reservado, sem plateia",
              "Começar pelo carinho: eu me preocupo com você, e por isso quero falar disso",
              "Falar do que você viu, com exemplos concretos, em vez de rótulos como bêbado ou alcoólatra",
              "Falar de como você se sente: eu fico com medo quando você dirige depois de beber",
              "Perguntar como ela enxerga a própria bebida e ouvir a resposta até o fim",
              "Mostrar que existem caminhos de cuidado, sem exigir que ela escolha na hora",
            ],
          },
          p("Discutir com a pessoa bêbada, humilhar na frente dos outros, comparar com outras pessoas ou fazer um sermão longo costuma aumentar a defesa e afastar."),
          p("Se quem bebe é o seu filho ou a sua filha, o guia sobre isso tem mais detalhes de como abrir a conversa. [Ler sobre o que fazer quando o filho usa drogas](/blog/filho-usando-drogas)"),
        ],
      },
      {
        titulo: "Como ajudar um alcoólatra que não quer ajuda?",
        blocos: [
          p("Essa é a situação mais comum, e também a mais cansativa. Negar, minimizar ou ficar bravo nas primeiras conversas não quer dizer que foi inútil. Muitas vezes a ideia fica e volta depois. Algumas coisas costumam ajudar enquanto a pessoa ainda não está pronta:"),
          {
            tipo: "lista",
            itens: [
              "Manter o vínculo: continuar presente, convidar pra programas sem bebida, falar de outros assuntos também",
              "Deixar que ela lide com as consequências da bebida, sem inventar desculpas pro chefe ou pra família",
              "Reconhecer quando ela bebe menos ou passa um dia sem beber",
              "Voltar ao assunto de tempos em tempos, com calma, sem transformar cada encontro numa cobrança",
              "Aceitar passos pequenos: beber menos, não beber antes de dirigir, comer antes de beber, alternar com água",
              "Deixar à mão informação sobre onde buscar cuidado, pra quando ela quiser",
            ],
          },
          p("A meta não precisa ser parar de uma vez. Beber menos e com menos risco já é um passo, e muitas vezes é o que abre espaço pra uma mudança maior depois. [Ler sobre redução de danos](/blog/reducao-de-danos)"),
          p("Você pode buscar orientação mesmo que a pessoa não aceite. Muitos CAPS AD acolhem familiares, e conversar com um psicólogo ajuda a pensar no que dizer e nos limites que fazem sentido pra você."),
        ],
      },
      {
        titulo: "O que não fazer?",
        blocos: [
          p("Algumas atitudes saem do desespero e são muito comuns, mas costumam piorar a situação:"),
          {
            tipo: "lista",
            itens: [
              "Colocar remédio escondido na comida ou na bebida. O pó que muita gente procura costuma ser o dissulfiram, que faz a pessoa passar muito mal se beber. Dado sem ela saber, pode colocar a vida dela em risco",
              "Ameaçar com algo que você não vai cumprir",
              "Pagar dívidas feitas por causa da bebida ou cobrir faltas no trabalho",
              "Ficar vigiando, contando copos ou procurando garrafas: isso esgota você e não muda o que ela faz",
              "Jogar fora toda a bebida de uma pessoa que bebe muito todo dia, sem um plano com orientação médica",
              "Levar a pessoa à força pra uma clínica, sem avaliação médica",
            ],
          },
          p("[Ler sobre remédios e outros caminhos pra parar de beber](/blog/como-parar-de-beber)"),
        ],
      },
      {
        titulo: "Como lidar com um alcoólatra dentro de casa?",
        blocos: [
          p("Quando a pessoa mora com você, é fácil a casa inteira passar a girar em volta da bebida. Alguns cuidados ajudam a sair desse lugar:"),
          {
            tipo: "lista",
            itens: [
              "Combinar limites claros e cumprir, como não entrar no carro com ela depois de beber ou não aceitar bebida em certos horários e lugares da casa",
              "Proteger o dinheiro das contas essenciais, por exemplo numa conta só sua",
              "Manter a sua rotina, os seus amigos e o que é importante pra você",
              "Dividir o peso com outras pessoas de confiança da família, sem expor a pessoa pra todo mundo",
              "Conversar com as crianças da casa de um jeito que elas entendam: a bebida de um adulto não é culpa delas",
            ],
          },
          p("Limite não é castigo. É o que você precisa pra continuar perto sem adoecer junto."),
        ],
      },
      {
        titulo: "Quando parar de beber pode ser perigoso?",
        blocos: [
          p("Quem bebe muito todo dia não deve parar de repente sem orientação médica. A abstinência de álcool pode começar algumas horas depois do último copo, com tremor, suor, ansiedade e insônia, e em alguns casos evolui pra alucinações, confusão e convulsões. Por isso, se a pessoa decidir parar, vale procurar um médico, a Unidade Básica de Saúde ou o CAPS AD antes. [Ler sobre os sintomas de abstinência](/blog/sintomas-de-abstinencia)"),
          p("Se ela tiver uma convulsão, ficar muito confusa, não conseguir acordar depois de beber ou vomitar desacordada, ligue para o SAMU no 192. Enquanto espera, deixe a pessoa deitada de lado e não dê café, banho frio nem mais bebida."),
        ],
      },
      {
        titulo: "E se a pessoa fica agressiva ou fala em se machucar?",
        blocos: [
          p("O álcool não é desculpa pra violência. Xingar, humilhar, ameaçar, quebrar coisas ou machucar é violência, com ou sem bebida, e você não precisa aceitar. Evite discutir quando ela estiver alterada e, se puder, saia do lugar."),
          p("Se você ou alguém da casa está em perigo agora, ligue para a Polícia no 190. Mulheres podem pedir orientação na Central de Atendimento à Mulher, no Ligue 180. Violência contra crianças, adolescentes e pessoas idosas pode ser denunciada no Disque 100. Os três atendem de graça, 24 horas."),
          p("Bebida e tristeza muitas vezes andam juntas. Se a pessoa fala em morrer ou em se machucar, leve a sério e não deixe ela sozinha. O CVV atende 24 horas pelo 188, por telefone ou chat, e numa emergência o SAMU atende no 192."),
        ],
      },
      {
        titulo: "Quem cuida de quem está ajudando?",
        blocos: [
          p("Conviver com alguém que bebe demais costuma trazer ansiedade, insônia, vergonha, raiva e a sensação de estar sempre em alerta. Você também merece cuidado, mesmo que a pessoa não queira buscar ajuda agora."),
          p("O Al-Anon reúne familiares e amigos de pessoas que bebem, com reuniões presenciais e online, sem custo. O Alateen é a versão pra adolescentes. Uma terapia individual também é um espaço pra você falar sem precisar proteger ninguém. [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
        ],
      },
      {
        titulo: "Internar resolve?",
        blocos: [
          p("Muitas clínicas apresentam a internação como a saída pra quem bebe demais. A Margem acredita no cuidado em liberdade, perto da família e da comunidade, sempre que possível. Internar alguém contra a vontade é uma medida extrema, pra quando há risco grave à vida, e não costuma resolver sozinha a relação com a bebida."),
          p("Pra quem decide se cuidar, existem caminhos sem sair de casa: terapia, acompanhamento com psiquiatra, que pode indicar remédios que ajudam a reduzir a vontade de beber, grupos como os Alcoólicos Anônimos e o [CAPS AD](/blog/caps-ad), do SUS. [Ler sobre internação involuntária](/blog/internacao-involuntaria) [Ler sobre clínicas para alcoolismo](/blog/clinica-alcoolismo)"),
        ],
      },
      {
        titulo: "Onde encontrar apoio pra ela e pra você?",
        blocos: [
          p("Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Tudo online, e você escolhe o valor dentro da faixa. Dá pra marcar pra você, pra pessoa que bebe, ou pros dois em atendimentos separados, e o que cada um conta fica em sigilo. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
          p("Fora da Margem, o CAPS AD atende pelo SUS sem encaminhamento e costuma acolher também familiares. Alcoólicos Anônimos, Al-Anon e Alateen têm reuniões presenciais e online, sem custo. [Ler sobre os Alcoólicos Anônimos](/blog/alcoolicos-anonimos) [Ver serviços públicos presenciais e online](/redes-de-apoio)"),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Como ajudar uma pessoa alcoólatra?",
        resposta:
          "Conversar quando ela não bebeu, com carinho e exemplos concretos, sem rótulos, ouvir o que ela pensa, colocar limites que você consiga cumprir e mostrar os caminhos de cuidado sem exigir decisão na hora. A decisão de mudar é dela, mas o vínculo e o seu cuidado estão ao seu alcance.",
      },
      {
        pergunta: "Como ajudar um alcoólatra que não quer ajuda?",
        resposta:
          "Manter o vínculo, deixar que ela lide com as consequências da bebida, reconhecer cada passo e voltar ao assunto com calma de tempos em tempos. Beber menos e com menos risco já conta. Enquanto isso, você pode buscar orientação pra você no CAPS AD, com um psicólogo ou no Al-Anon.",
      },
      {
        pergunta: "Como lidar com alcoólatra dentro de casa?",
        resposta:
          "Combinar limites claros e cumprir, proteger o dinheiro das contas essenciais, manter a sua rotina e não ficar vigiando a bebida. Se houver agressão, com palavras ou atitudes, é violência: em perigo, ligue 190.",
      },
      {
        pergunta: "Como posso ajudar alguém a parar de beber?",
        resposta:
          "Não dá pra fazer alguém parar, mas dá pra apoiar quando a pessoa quiser: ajudar a marcar consulta, ir junto ao CAPS AD, evitar programas com bebida. Quem bebe muito todo dia precisa de orientação médica antes de parar, porque a abstinência pode ser perigosa. Nunca dê remédio escondido.",
      },
      {
        pergunta: "O que está por trás do alcoolismo?",
        resposta:
          "Uma mistura de fatores: o efeito do álcool no cérebro, histórico na família, ansiedade, depressão, traumas, solidão, pressão no trabalho e o quanto a bebida está presente no dia a dia. Não é falta de caráter nem de força de vontade.",
      },
      {
        pergunta: "Quais são as 3 fases do alcoolismo?",
        resposta:
          "Não existe uma divisão oficial em três fases. Os profissionais falam em transtorno por uso de álcool leve, moderado ou grave, de acordo com quantos sinais aparecem, como perder o controle, sentir fissura e ter mal-estar quando fica sem beber.",
      },
      {
        pergunta: "Como ajudar um alcoólatra depressivo?",
        resposta:
          "Bebida e depressão costumam andar juntas, e uma piora a outra. Vale buscar um psiquiatra ou o CAPS AD, que podem cuidar das duas ao mesmo tempo. Se a pessoa fala em morrer ou em se machucar, não deixe ela sozinha e ligue para o CVV no 188 ou para o SAMU no 192.",
      },
      {
        pergunta: "Dá pra internar um alcoólatra que não quer ajuda?",
        resposta:
          "Só em situações de risco grave à vida, com avaliação e autorização de um médico, em serviço de saúde, e com comunicação ao Ministério Público. Na maior parte das vezes, o cuidado acontece sem internação, com terapia, psiquiatra, CAPS AD e grupos de apoio.",
      },
    ],
    imagem: true,
    imagemCard: true,
    imagemAlt:
      "Uma jovem e o pai dela, de cabelos grisalhos, caminhando lado a lado numa calçada arborizada de bairro no fim da tarde, ela com a mão no ombro dele, os dois se olhando enquanto conversam.",
  },
  // Guia "alcoólatra funcional" (07/12/2026, tarefa diária), escrito depois da pesquisa dos 10 primeiros do Google
  // (docs/pesquisas-blog/alcoolatra-funcional.md). Formato dos títulos: afirmativo (o anterior, como-ajudar-alcoolatra,
  // usou perguntas). Fala com quem se reconhece e com quem convive, e linka pros guias de como saber se sou alcoólatra
  // e de como ajudar, que cobrem os sinais e a conversa com mais detalhe. Fatos conferidos contra os guias de como
  // saber se sou alcoólatra (alcoolismo funcional não é diagnóstico; transtorno leve, moderado ou grave em vez de
  // "fases"), sintomas de abstinência (álcool todo dia não se para de repente sem orientação médica), como parar de
  // beber (remédios só com receita) e como ajudar alcoólatra (decisão é da pessoa, Al-Anon). Mesma exceção de copy
  // dos outros guias.
  {
    slug: "alcoolatra-funcional",
    publicadoEm: "2026-12-07",
    atualizadoEm: "2026-12-22",
    title: "Alcoólatra funcional: o que é, sinais e como buscar cuidado | Margem",
    descricao:
      "O que é o chamado alcoólatra funcional, quem bebe demais e segue trabalhando: sinais que passam despercebidos, riscos, quando parar de beber é perigoso e como buscar cuidado sem largar a rotina.",
    h1: "Alcoólatra funcional: quando a bebida pesa, mas a vida segue de pé",
    abertura:
      "Você trabalha, paga as contas, cuida da casa e cumpre os compromissos. Ninguém diria que a bebida é um problema. Mesmo assim, alguma coisa incomoda: o copo que virou garrafa, a vontade que aparece todo fim de tarde, a ressaca que você já não sente. Ou talvez seja alguém perto de você, que parece bem pra todo mundo, mas que você vê beber de um jeito que preocupa.\n\nNeste guia, a gente explica o que as pessoas chamam de alcoólatra funcional, os sinais que costumam passar despercebidos, os riscos que existem mesmo quando a rotina segue em ordem, quando parar de beber pode ser perigoso e como buscar cuidado sem precisar largar o trabalho nem contar pra todo mundo.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    carrosselAposSecoes: 3,
    secoes: [
      {
        titulo: "O que é um alcoólatra funcional",
        blocos: [
          p("É como muita gente chama quem bebe de um jeito que já traz prejuízo, mas continua trabalhando, estudando, cuidando da família e cumprindo os compromissos. De fora, tudo parece em ordem. Às vezes, nem a própria pessoa percebe que a bebida passou a ocupar outro lugar."),
          p("Não é um diagnóstico. Os profissionais falam em transtorno por uso de álcool, que pode ser leve, moderado ou grave, e a pessoa pode estar em qualquer um desses pontos mesmo sem perder o emprego. O que muda é que, enquanto a rotina se sustenta, fica mais fácil adiar a conversa."),
          p("A palavra alcoólatra carrega muito peso, e a gente usa aqui porque é como as pessoas procuram. Ela não define quem alguém é. Antes do rótulo, existe uma pessoa e uma história com a bebida."),
        ],
      },
      {
        titulo: "Sinais que costumam passar despercebidos",
        blocos: [
          p("Quem segue funcionando raramente bebe na frente de todo mundo de um jeito que chame atenção. Os sinais costumam ser mais discretos:"),
          {
            tipo: "lista",
            itens: [
              "Precisar de mais bebida pra sentir o mesmo efeito e quase não parecer bêbado",
              "Ter sempre um motivo pra beber: o estresse do trabalho, a comemoração, o dia difícil, o fim de semana",
              "Combinar consigo mesmo de beber pouco e quase nunca conseguir",
              "Ver o fim de semana começar cada vez mais cedo, na quinta ou na sexta à tarde",
              "Beber sozinho, antes de sair ou escondido, e disfarçar o quanto bebeu",
              "Esquecer pedaços da noite anterior",
              "Ficar irritado, ansioso ou sem sono quando passa um tempo sem beber",
              "Mudar de assunto ou se irritar quando alguém comenta sobre a bebida",
            ],
          },
          p("Nenhum sinal sozinho fecha um diagnóstico, e quem faz essa avaliação é um profissional. Mas, se você se reconheceu em vários deles, vale olhar com mais atenção. [Ler sobre os sinais de que a bebida virou um problema](/blog/como-saber-se-sou-alcoolatra)"),
        ],
      },
      {
        titulo: "Dar conta da rotina não quer dizer que está tudo bem",
        blocos: [
          p("Manter o emprego e as contas em dia costuma ser usado como prova de que não há problema: eu bebo, mas trabalho. Só que o desgaste da bebida não aparece primeiro no salário. Ele costuma aparecer no sono, na paciência, no humor, na saúde e nas relações, devagar, por baixo da rotina."),
          p("Também é comum que a pessoa gaste muita energia pra manter tudo de pé: controlar o horário, esconder a ressaca, compensar no trabalho. Esse esforço cansa, e esse cansaço muitas vezes vira mais um motivo pra beber."),
          p("Não existe uma quantidade exata que separa o beber social do problemático, nem uma regra do tipo quem bebe todo dia ou todo fim de semana é alcoólatra. O que costuma pesar é o efeito da bebida na sua vida e o quanto você consegue escolher quando e quanto beber."),
        ],
      },
      {
        titulo: "Os riscos de beber muito, mesmo sem perder nada",
        blocos: [
          p("Beber muito por anos pesa no corpo, mesmo em quem se sente bem. Com o tempo, o álcool sobrecarrega o fígado, o coração e a pressão, atrapalha o sono, aumenta o risco de alguns tipos de câncer e costuma piorar a ansiedade e a tristeza, ainda que pareça aliviar na hora. [Ler sobre ansiedade e álcool](/blog/ansiedade-e-alcool)"),
          p("A tolerância alta engana: quem não parece bêbado pode estar com muito álcool no sangue. Dirigir depois de beber, misturar bebida com remédios, principalmente os calmantes e os pra dormir, e misturar com outras drogas aumentam o risco de acidentes e de intoxicação. [Ler sobre bebida e remédio](/blog/pode-beber-tomando-remedio)"),
          p("Isso não é pra assustar. É pra lembrar que cuidar da relação com a bebida antes de perder alguma coisa é um bom momento, e não cedo demais."),
        ],
      },
      {
        titulo: "Parar de repente pode ser perigoso",
        blocos: [
          p("Quem bebe muito todo dia não deve parar de uma vez sem orientação médica. A abstinência de álcool pode começar algumas horas depois do último copo, com tremor, suor, ansiedade e insônia, e em alguns casos evolui pra alucinações, confusão e convulsões. Por isso, se você decidir parar, fale antes com um médico, procure a Unidade Básica de Saúde ou o CAPS AD. [Ler sobre os sintomas de abstinência](/blog/sintomas-de-abstinencia)"),
          p("Se houver convulsão, confusão forte ou alguém que não acorda depois de beber, ligue para o SAMU no 192."),
        ],
      },
      {
        titulo: "Cuidar da bebida sem largar a rotina",
        blocos: [
          p("Muita gente adia o cuidado porque imagina que vai precisar se afastar do trabalho ou ser internada. Na maior parte das vezes, não é assim. Dá pra cuidar da relação com a bebida mantendo a vida que você tem:"),
          {
            tipo: "lista",
            itens: [
              "Terapia, presencial ou online, num horário que caiba na sua semana",
              "Acompanhamento com psiquiatra, que pode indicar remédios que ajudam a reduzir a vontade de beber, sempre com receita",
              "O CAPS AD, do SUS, que atende sem encaminhamento",
              "Grupos de apoio, como os Alcoólicos Anônimos, com reuniões presenciais e online, inclusive à noite",
            ],
          },
          p("A meta não precisa ser parar de uma vez. Beber menos, combinar dias sem beber, não beber antes de dirigir ou sozinho, comer antes e alternar com água já são passos de cuidado, e podem abrir espaço pra uma mudança maior depois. [Ler sobre redução de danos](/blog/reducao-de-danos) [Ler sobre como parar de beber](/blog/como-parar-de-beber)"),
          p("O que você conta pra um psicólogo ou psiquiatra fica em sigilo. Ninguém do seu trabalho precisa saber que você está se cuidando."),
        ],
      },
      {
        titulo: "Quando quem bebe é alguém perto de você",
        blocos: [
          p("Conviver com alguém que bebe demais e parece bem pra todo mundo tem um peso próprio. Você pode se sentir exagerando, ouvir que está implicando à toa e ainda ver a pessoa ser elogiada no trabalho. Esse lugar costuma ser solitário."),
          p("Uma conversa num momento em que a pessoa não bebeu, com carinho e exemplos concretos do que você viu, costuma ajudar mais do que rótulos e cobranças. A decisão de mudar é dela, e não sua. O que está ao seu alcance é o jeito de conversar, os seus limites e o seu próprio cuidado. [Ler sobre como ajudar uma pessoa que bebe demais](/blog/como-ajudar-alcoolatra) [Ler sobre o que fazer quando o marido bebe demais](/blog/marido-alcoolatra)"),
          p("O Al-Anon reúne familiares e amigos de pessoas que bebem, com reuniões presenciais e online, sem custo. [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
        ],
      },
      {
        titulo: "Onde encontrar apoio",
        blocos: [
          p("Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Tudo online, e você escolhe o valor dentro da faixa. Dá pra marcar no horário que cabe na sua rotina, e o que você conta fica em sigilo. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
          p("Fora da Margem, o [CAPS AD](/blog/caps-ad) atende pelo SUS sem encaminhamento. Alcoólicos Anônimos e Al-Anon têm reuniões presenciais e online, sem custo. [Ler sobre os Alcoólicos Anônimos](/blog/alcoolicos-anonimos) [Ver serviços públicos presenciais e online](/redes-de-apoio)"),
          ...(PRUMO_ALCOOL),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "O que é um alcoólatra funcional?",
        resposta:
          "É como muita gente chama quem bebe de um jeito que já traz prejuízo, mas continua trabalhando e cumprindo os compromissos. Não é um diagnóstico: os profissionais falam em transtorno por uso de álcool, que pode ser leve, moderado ou grave, mesmo em quem não perdeu nada.",
      },
      {
        pergunta: "Alcoolismo funcional é alcoolismo?",
        resposta:
          "Pode ser. Seguir dando conta da rotina não quer dizer que a bebida não seja um problema. O que pesa é o efeito dela na sua vida e o quanto você consegue escolher quando e quanto beber. Quem fecha essa avaliação é um profissional.",
      },
      {
        pergunta: "Quem bebe todo fim de semana é alcoólatra?",
        resposta:
          "Não existe uma regra assim. Beber no fim de semana não quer dizer, por si só, que há um problema. Vale prestar atenção se você não consegue beber pouco quando bebe, se o fim de semana começa cada vez mais cedo ou se a bebida traz prejuízo pra saúde, pro sono ou pras relações.",
      },
      {
        pergunta: "Quais são as fases do alcoolismo?",
        resposta:
          "Não existe uma divisão oficial em fases. Os profissionais falam em transtorno por uso de álcool leve, moderado ou grave, de acordo com quantos sinais aparecem, como perder o controle, sentir fissura e ter mal-estar quando fica sem beber.",
      },
      {
        pergunta: "Alcoólatra funcional consegue parar sozinho?",
        resposta:
          "Algumas pessoas conseguem diminuir ou parar sem ajuda, mas costuma ser mais fácil e mais seguro com apoio. Quem bebe muito todo dia não deve parar de repente sem orientação médica, porque a abstinência pode ser perigosa.",
      },
      {
        pergunta: "O que corta a vontade de beber?",
        resposta:
          "Não existe um alimento ou chá que corte a vontade. Existem remédios que ajudam, mas só com receita e acompanhamento de um médico. Terapia, grupos de apoio e mudanças na rotina, como evitar os horários e lugares em que você costuma beber, também ajudam.",
      },
      {
        pergunta: "O que acontece com 30 dias sem beber?",
        resposta:
          "Muita gente percebe o sono melhorando, mais disposição e o humor mais estável, mas isso varia de pessoa pra pessoa. Quem bebia muito todo dia precisa de orientação médica antes de parar, porque os primeiros dias podem trazer abstinência.",
      },
      {
        pergunta: "Preciso me afastar do trabalho pra me tratar?",
        resposta:
          "Na maior parte das vezes, não. Terapia e psiquiatra online, o CAPS AD e grupos de apoio cabem na rotina, e o que você conta fica em sigilo. A internação é pra situações de risco grave, com avaliação médica.",
      },
    ],
    imagem: true,
    imagemAlt: "Um homem de camisa clara, pensativo, com a mão no rosto, sentado à mesa da cozinha de manhã diante de um notebook, com uma caneca de café e um crachá sobre a mesa e muitas plantas na janela.",
    imagemCard: true,
  },
  // Guia "alcoólico ou alcoólatra" (escrito em 05/12/2026 pela tarefa diária, publicado em 07/12/2026), escrito
  // depois da pesquisa dos 10 primeiros do Google (docs/pesquisas-blog/alcoolico-ou-alcoolatra.md). Formato dos títulos: afirmativo (o anterior,
  // como-ajudar-alcoolatra, usou perguntas). Fica na dúvida de palavra e linka pros guias de sinais
  // (como-saber-se-sou-alcoolatra) e de como ajudar (como-ajudar-alcoolatra). Fatos de língua conferidos em
  // dicionários (alcoólico é adjetivo e também substantivo, sinônimo de alcoólatra; alcoolista é sinônimo; -latra vem
  // do grego e quer dizer culto, adoração, como em idólatra; as duas palavras são proparoxítonas com acento agudo no
  // primeiro "o" depois do "c"). Etilismo e etilista são os termos de prontuário; transtorno por uso de álcool leve,
  // moderado e grave é o nome do DSM-5, como no guia de como saber se sou alcoólatra. Mesma exceção de copy dos
  // outros guias.
  {
    slug: "alcoolico-ou-alcoolatra",
    publicadoEm: "2026-12-07",
    atualizadoEm: "2026-12-07",
    title: "Alcoólico ou alcoólatra: qual usar pra falar de alguém | Margem",
    descricao:
      "Pra bebida, é alcoólico. Pra pessoa, as duas existem, mas uma pesa mais. Veja qual usar, como escrever sem erro e o que é alcoolista.",
    h1: "Alcoólico ou alcoólatra: o que cada palavra quer dizer e qual usar",
    abertura:
      "Alcoólico ou alcoólatra? A dúvida parece só de português, mas muitas vezes aparece num momento delicado: na hora de escrever uma mensagem pra alguém da família, de preencher um formulário, de entender o que um médico anotou ou de pensar sobre a própria relação com a bebida.\n\nNeste guia, a gente explica a diferença entre as duas palavras, o que querem dizer alcoolista e etilista, como escrever sem erro e por que muitos profissionais de saúde preferem outros termos. No fim, se a sua pergunta for menos sobre a palavra e mais sobre o que está acontecendo, mostramos por onde seguir.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    carrosselAposSecoes: 3,
    secoes: [
      {
        titulo: "A diferença entre alcoólico e alcoólatra",
        blocos: [
          p("Alcoólico é, antes de tudo, o que tem álcool ou o que diz respeito ao álcool. É a palavra de bebida alcoólica, teor alcoólico, gel alcoólico e coma alcoólico."),
          p("Alcoólatra é a palavra que muita gente usa pra falar de uma pessoa que tem uma relação difícil com a bebida, com perda de controle sobre quanto e quando bebe. Ela só se refere a pessoas, nunca a coisas: não existe bebida alcoólatra."),
          p("Então, quando o assunto é a bebida, a palavra certa é sempre alcoólico. Quando o assunto é uma pessoa, as duas existem, e a próxima seção explica por quê."),
        ],
      },
      {
        titulo: "Alcoólico também pode falar de uma pessoa",
        blocos: [
          p("Os dicionários registram alcoólico também como substantivo, com o mesmo sentido de alcoólatra: a pessoa que tem problemas com o álcool. É por isso que o grupo de apoio se chama Alcoólicos Anônimos, e não alcoólatras anônimos."),
          p("No dia a dia, muita gente sente alcoólico como uma palavra um pouco mais leve do que alcoólatra. Mesmo assim, as duas continuam sendo rótulos, e falar de alguém só por esse nome reduz a pessoa a uma parte da vida dela. [Ler sobre como funcionam os Alcoólicos Anônimos](/blog/alcoolicos-anonimos)"),
        ],
      },
      {
        titulo: "Alcoolista, etilista e transtorno por uso de álcool",
        blocos: [
          p("Além de alcoólico e alcoólatra, outras palavras aparecem em consultório, exame e notícia. Cada uma tem um uso:"),
          {
            tipo: "tabela",
            legenda: "Palavras ligadas ao álcool e o que cada uma quer dizer",
            colunas: ["Palavra", "O que quer dizer", "Exemplo"],
            linhas: [
              ["Alcoólico (adjetivo)", "Que tem álcool ou diz respeito ao álcool", "Bebida alcoólica, teor alcoólico"],
              ["Alcoólico (substantivo)", "Pessoa com problemas com a bebida; mesmo sentido de alcoólatra", "Alcoólicos Anônimos"],
              ["Alcoólatra", "Pessoa com problemas com a bebida; a forma mais conhecida e a mais carregada de peso", "Usada no dia a dia e nas buscas"],
              ["Alcoolista", "Mesmo sentido, com um tom mais técnico", "Usada por serviços de saúde e pela imprensa"],
              ["Etilista e etilismo", "Termos de prontuário pra quem bebe e pro uso de álcool", "Etilista social, ex-etilista"],
              ["Alcoolizado", "Quem está sob efeito do álcool naquele momento", "Ele chegou alcoolizado"],
              ["Transtorno por uso de álcool", "O nome usado pelos profissionais de saúde, que pode ser leve, moderado ou grave", "Usado no diagnóstico"],
            ],
          },
          p("Alcoolizado descreve um estado passageiro, não a relação de alguém com a bebida: qualquer pessoa que bebeu demais numa noite pode estar alcoolizada. E etilista, numa ficha médica, nem sempre quer dizer um problema grave. Muitas vezes é só o registro de que a pessoa bebe, e o médico costuma detalhar quanto e com que frequência."),
        ],
      },
      {
        titulo: "Por que muitos profissionais evitam a palavra alcoólatra",
        blocos: [
          p("O final -latra vem do grego e quer dizer culto, adoração, o mesmo de idólatra. Ao pé da letra, alcoólatra seria quem adora o álcool. Não é isso que acontece com quem perde o controle da bebida: muitas vezes a pessoa sofre com o próprio jeito de beber e queria que fosse diferente."),
          p("A palavra também ficou carregada de julgamento ao longo do tempo. Ela costuma vir junto da ideia de fraqueza, falta de caráter ou caso perdido, e nada disso é verdade. Por isso, muitos serviços de saúde preferem alcoolista ou falam em pessoa com transtorno por uso de álcool."),
          p("Isso importa porque rótulo pesa. Quem tem medo de ser chamado de alcoólatra pode demorar mais pra contar o que está vivendo, pra si mesmo e pros outros, e adiar o cuidado. Nenhuma palavra define uma pessoa inteira."),
        ],
      },
      {
        titulo: "Como escrever sem erro",
        blocos: [
          p("As duas palavras levam acento agudo no mesmo lugar, no primeiro o depois do c, porque a sílaba mais forte é a antepenúltima:"),
          {
            tipo: "lista",
            itens: [
              "Alcoólico: al-co-ó-li-co",
              "Alcoólatra: al-co-ó-la-tra",
              "Alcoolista não tem acento: al-co-o-lis-ta",
            ],
          },
          p("Os erros mais comuns são alcolatra, sem um dos dois o, alcóolatra, com o acento no lugar errado, e alcoolatra, sem acento nenhum. No plural, fica alcoólicos e alcoólatras, com o acento mantido."),
        ],
      },
      {
        titulo: "A palavra que a Margem usa",
        blocos: [
          p("Aqui no blog, a gente escreve alcoólatra em alguns títulos porque é assim que as pessoas procuram no Google, e queremos que quem precisa encontre o texto. Dentro do texto, preferimos falar de pessoas que bebem, de quem tem uma relação difícil com a bebida ou de transtorno por uso de álcool."),
          p("A ideia é simples: a pessoa vem antes da situação. Uma pessoa que bebe demais continua sendo mãe, filho, colega, amigo, alguém com uma história. Quando a conversa começa por aí, fica mais fácil falar do que está acontecendo sem vergonha."),
        ],
      },
      {
        titulo: "Como falar com alguém sem rotular",
        blocos: [
          p("Se a dúvida surgiu porque você quer conversar com alguém próximo, a palavra escolhida faz diferença. Chamar a pessoa de alcoólatra, mesmo com boa intenção, costuma fechar a conversa antes de ela começar. Funciona melhor:"),
          {
            tipo: "lista",
            itens: [
              "Falar num momento em que ela não bebeu",
              "Dizer o que você viu, com fatos, sem diagnóstico: \"ontem você não lembrou da conversa que a gente teve\"",
              "Contar como aquilo afeta você: \"eu fico preocupado quando você dirige depois de beber\"",
              "Perguntar como ela está, e ouvir",
              "Mostrar que existem caminhos de apoio, sem ameaça e sem ultimato",
            ],
          },
          p("[Ler como ajudar uma pessoa que bebe demais](/blog/como-ajudar-alcoolatra) [Ler o que fazer quando o marido bebe demais](/blog/marido-alcoolatra)"),
        ],
      },
      {
        titulo: "Quando a dúvida é sobre a própria bebida",
        blocos: [
          p("Às vezes a pergunta sobre a palavra esconde outra: será que isso que eu vivo tem nome? Mais útil do que decidir se você é ou não é alcoólatra é olhar pro que a bebida tem feito na sua vida e se você consegue escolher quando e quanto beber. [Ler os sinais de que a bebida virou um problema](/blog/como-saber-se-sou-alcoolatra)"),
          p("E não precisa esperar se reconhecer num rótulo pra procurar cuidado. Diminuir já é um passo, e parar é outro caminho possível. Se você bebe todo dia e sente tremor, suor ou ansiedade quando fica sem beber, fale com um médico antes de parar: a abstinência de álcool pode ser perigosa. [Ler sobre como parar de beber](/blog/como-parar-de-beber) [Ler sobre redução de danos](/blog/reducao-de-danos)"),
        ],
      },
      {
        titulo: "Onde encontrar apoio",
        blocos: [
          p("Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Tudo online, e você escolhe o valor dentro da faixa. Conversar sobre a bebida não leva a internação, e o que você conta fica em sigilo. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
          p("Fora da Margem, o [CAPS AD](/blog/caps-ad) atende pelo SUS sem encaminhamento, a Unidade Básica de Saúde pode fazer uma primeira avaliação, e os Alcoólicos Anônimos têm reuniões presenciais e online, sem custo. Familiares e amigos encontram apoio no Al-Anon. [Ver serviços públicos presenciais e online](/redes-de-apoio) [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188. Numa emergência de saúde, o SAMU atende no 192."),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Qual é o certo, alcoólico ou alcoólatra?",
        resposta:
          "Depende do que você quer dizer. Pra bebida e pra tudo que tem álcool, o certo é alcoólico, como em bebida alcoólica. Pra falar de uma pessoa com problemas com a bebida, as duas palavras existem e estão nos dicionários, mas muitos profissionais preferem alcoolista ou pessoa com transtorno por uso de álcool.",
      },
      {
        pergunta: "Qual é a diferença entre alcoólatra e alcoolista?",
        resposta:
          "As duas querem dizer a mesma coisa. Alcoolista tem um tom mais técnico e menos carregado de julgamento, e por isso é a preferida de muitos serviços de saúde e da imprensa.",
      },
      {
        pergunta: "Alcoólatra tem acento?",
        resposta:
          "Tem. Alcoólatra leva acento agudo no primeiro o depois do c (al-co-ó-la-tra), assim como alcoólico (al-co-ó-li-co). Alcoolista não tem acento.",
      },
      {
        pergunta: "É alcoólicos anônimos ou alcoólatras anônimos?",
        resposta:
          "O nome do grupo é Alcoólicos Anônimos. Ali, alcoólico é usado como substantivo, com o sentido de pessoa que tem problemas com a bebida.",
      },
      {
        pergunta: "O que significa etilista?",
        resposta:
          "É um termo usado em prontuários e exames pra registrar que a pessoa bebe. Etilismo é o uso de álcool. Numa ficha médica, etilista nem sempre quer dizer um problema grave: o médico costuma anotar também quanto e com que frequência a pessoa bebe.",
      },
      {
        pergunta: "Chamar alguém de alcoólatra é ofensivo?",
        resposta:
          "Muitas pessoas sentem a palavra como ofensa, porque ela costuma vir carregada de julgamento. Numa conversa com alguém próximo, funciona melhor falar do que você viu e de como isso afeta você do que dar um nome pra pessoa.",
      },
      {
        pergunta: "Como é considerado um alcoólatra?",
        resposta:
          "Os profissionais olham pra sinais dos últimos 12 meses, como beber mais do que planejou, não conseguir diminuir, sentir vontade forte de beber, precisar de mais pra sentir o efeito, ter mal-estar sem beber e continuar bebendo mesmo com prejuízos. Quanto mais sinais, mais vale conversar com um profissional.",
      },
      {
        pergunta: "Quais são as 3 fases do alcoolismo?",
        resposta:
          "Não existe uma divisão oficial em três fases. Os profissionais falam em transtorno por uso de álcool leve, moderado ou grave, de acordo com quantos sinais aparecem, e a relação com a bebida pode mudar com cuidado e apoio.",
      },
    ],
    imagem: true,
    imagemAlt: "Duas mulheres sentadas num banco de praça arborizada, viradas uma pra outra: uma, de blusa verde, fala gesticulando, e a outra, de camiseta branca, escuta com atenção.",
    imagemCard: true,
  },
  // Guia "remédio para alcoólatra" (escrito e publicado em 08/12/2026 pela tarefa diária), escrito depois da
  // pesquisa dos 10 primeiros do Google (docs/pesquisas-blog/remedio-para-alcoolatra.md). Formato dos títulos:
  // perguntas (o anterior, alcoolico-ou-alcoolatra, usou afirmativos). Fatos conferidos contra o guia de como parar
  // de beber (dissulfiram só com a pessoa sabendo, nunca escondido, produtos sem receita sem evidência) e contra o
  // CISA (dissulfiram descontinuado no Brasil em 2019 pela fabricante, acamprosato fora do mercado nacional,
  // naltrexona com receita e de graça em alguns municípios, como São Paulo; efeito modesto e melhor com apoio
  // psicossocial). Nalmefeno, topiramato, baclofeno, gabapentina e semaglutida escritos com cautela. Sem doses, de
  // propósito. Mesma exceção de copy dos outros guias.
  {
    slug: "remedio-para-alcoolatra",
    publicadoEm: "2026-12-08",
    atualizadoEm: "2026-12-08",
    title: "Remédio para alcoólatra: o que existe no Brasil e como conseguir | Margem",
    descricao:
      "Quais remédios ajudam a reduzir a vontade de beber, o que de fato está à venda no Brasil, por que nunca dar escondido, o que dizer de gotas e homeopatia e onde conseguir receita.",
    h1: "Remédio para alcoólatra: o que funciona, o que não funciona e onde conseguir",
    abertura:
      "Quem procura remédio para alcoólatra costuma estar cansado. Às vezes é a própria pessoa, que já tentou parar ou diminuir e não conseguiu. Às vezes é alguém da família, procurando qualquer coisa que faça a bebida perder espaço em casa.\n\nExistem, sim, remédios que ajudam. Mas nem todos que aparecem na internet estão à venda no Brasil, nenhum funciona sozinho e alguns podem ser perigosos se usados do jeito errado. Neste guia, a gente explica quais são, como agem, o que não tem evidência e onde conseguir uma receita, inclusive pelo SUS.",
    carrossel: ["psiquiatra", "psicologo"],
    carrosselTopo: true,
    carrosselAposSecoes: 3,
    secoes: [
      {
        titulo: "Existe remédio para alcoolismo?",
        blocos: [
          p("Existe. Alguns remédios ajudam a reduzir a vontade de beber, a diminuir a quantidade e a evitar uma recaída depois que a pessoa parou. Eles não apagam a vontade de uma vez nem resolvem tudo, mas podem deixar o caminho mais leve."),
          p("Todos pedem receita e acompanhamento médico. Quem receita costuma ser um psiquiatra ou um clínico geral, depois de conversar sobre o quanto a pessoa bebe, há quanto tempo, a saúde do fígado e os outros remédios que ela toma."),
        ],
      },
      {
        titulo: "Quais são os remédios usados?",
        blocos: [
          p("Os remédios mais estudados pra quem tem uma relação difícil com a bebida são estes. A última coluna importa: parte do que aparece em sites e vídeos não é vendida no Brasil."),
          {
            tipo: "tabela",
            legenda: "Remédios usados no cuidado com o álcool e a situação de cada um no Brasil",
            colunas: ["Remédio", "Como age", "No Brasil"],
            linhas: [
              ["Naltrexona", "Diminui o prazer que o álcool dá e a vontade de beber", "À venda com receita, e de graça em algumas cidades"],
              ["Dissulfiram", "Faz a pessoa passar muito mal se beber", "O fabricante parou de produzir em 2019, e ficou difícil de encontrar"],
              ["Acamprosato", "Ajuda a manter quem já parou, aliviando o desconforto dos primeiros meses", "Não é vendido no Brasil"],
              ["Nalmefeno", "Parecido com a naltrexona, pensado pra quem quer beber menos", "Usado em alguns países da Europa, não é vendido aqui"],
              ["Topiramato, baclofeno e gabapentina", "Remédios de outras doenças que alguns médicos usam em casos específicos", "À venda com receita, a critério do médico"],
            ],
          },
          p("Na prática, a naltrexona é a opção que um médico no Brasil mais consegue receitar hoje. Os outros remédios da última linha podem entrar quando ela não serve, sempre com avaliação."),
        ],
      },
      {
        titulo: "Qual remédio tira a vontade de beber?",
        blocos: [
          p("Nenhum tira a vontade por completo, mas a naltrexona é o que mais ajuda nisso. Ela diminui a sensação boa que a bebida dá, e com o tempo muita gente percebe que a vontade fica mais fraca e que fica mais fácil parar depois do primeiro copo."),
          p("Diferente do dissulfiram, ela não provoca reação se a pessoa beber. Por isso também pode ser usada por quem ainda não quer parar e prefere começar diminuindo."),
          p("Alguns cuidados importantes:"),
          {
            tipo: "lista",
            itens: [
              "Não pode ser usada por quem toma remédios opioides, como morfina, codeína e tramadol, nem por quem usa outros opioides",
              "Pede cuidado com quem tem doença no fígado, e o médico pode pedir exames antes",
              "Os efeitos mais comuns no começo são enjoo, dor de cabeça, tontura e cansaço, que costumam passar",
              "A farmácia retém a receita",
            ],
          },
          p("O efeito costuma ser moderado e varia de pessoa pra pessoa. Funciona melhor junto com terapia, grupo de apoio ou outro acompanhamento."),
        ],
      },
      {
        titulo: "Qual é o nome do pozinho para parar de beber?",
        blocos: [
          p("O pó que muita gente procura costuma ser o dissulfiram, que foi vendido no Brasil com o nome de Antietanol. Ele não tira a vontade de beber: faz a pessoa passar muito mal se beber depois de tomar. Os sintomas incluem vermelhidão no rosto, enjoo, vômito, coração acelerado, queda de pressão e falta de ar, e a reação pode ser grave."),
          p("Ele só faz sentido com a pessoa sabendo, querendo usar e com um médico acompanhando. Hoje ele é difícil de encontrar no Brasil, porque o fabricante parou de produzir em 2019. Desconfie de quem vende o pozinho pela internet ou em manipulação sem receita."),
        ],
      },
      {
        titulo: "Dá pra dar remédio pra alguém sem a pessoa saber?",
        blocos: [
          p("Não. Colocar remédio escondido na comida ou na bebida de alguém é perigoso e pode colocar a vida da pessoa em risco, principalmente com o dissulfiram: se ela beber sem saber que tomou, a reação pode ser forte e ela nem vai entender o que está acontecendo."),
          p("Também não funciona como a família espera. Remédio pra álcool depende de a pessoa saber o que está tomando e por quê, e de alguém acompanhando de perto. Feito escondido, ainda quebra a confiança justo quando ela mais importa."),
          p("Se a pessoa que você ama ainda não quer se tratar, dá pra começar pela conversa e por cuidar de você também. [Ler como ajudar uma pessoa que bebe demais](/blog/como-ajudar-alcoolatra) [Ler o que fazer quando o marido bebe demais](/blog/marido-alcoolatra)"),
        ],
      },
      {
        titulo: "Gotas, homeopatia e remédio caseiro funcionam?",
        blocos: [
          p("Não há evidência de que gotas \"anti-álcool\", florais, homeopatia, glóbulos, chás ou receitas caseiras ajudem a parar ou diminuir a bebida. Muitos desses produtos aparecem em anúncio, com promessa de resultado em poucos dias e preço alto."),
          p("O maior risco não é o produto em si: é a pessoa e a família gastarem tempo, dinheiro e esperança numa promessa e adiarem um cuidado que poderia ajudar. Desconfie de qualquer coisa vendida sem receita que promete acabar com a vontade de beber, e mais ainda se ela diz que pode ser dada sem a pessoa saber."),
          p("Também há pesquisas sobre remédios novos, como a semaglutida, usada pra diabetes e emagrecimento. Os resultados chamam atenção, mas ela ainda não tem indicação aprovada pra álcool e não deve ser usada com esse fim por conta própria."),
        ],
      },
      {
        titulo: "E os remédios para a abstinência?",
        blocos: [
          p("São outra coisa. Quem bebe muito todo dia pode ter abstinência ao parar: tremor, suor, ansiedade, insônia e, nos casos graves, convulsão e confusão. Nesses primeiros dias, o médico pode receitar calmantes por pouco tempo e vitamina B1, que protege o cérebro de quem bebeu muito por anos."),
          p("Isso precisa ser feito com acompanhamento, e nunca com calmante tomado por conta própria junto com bebida, porque a mistura pode deixar a respiração lenta demais. Se você bebe todo dia e sente tremor ou suor quando fica sem beber, fale com um médico antes de parar. [Ler sobre os sintomas de abstinência](/blog/sintomas-de-abstinencia)"),
          p("Tremor muito forte, convulsão, confusão ou alucinação são emergência: ligue para o SAMU no 192."),
        ],
      },
      {
        titulo: "Remédio sozinho resolve?",
        blocos: [
          p("Raramente. Os estudos mostram que esses remédios ajudam, mas o efeito é moderado e fica maior quando vem junto com outros cuidados:"),
          {
            tipo: "lista",
            itens: [
              "Terapia, pra entender o que a bebida faz por você e o que pode ocupar esse lugar",
              "Grupo de apoio, como os Alcoólicos Anônimos, pra quem se identifica",
              "Pessoas de confiança que saibam o que você está vivendo",
              "Mudanças na rotina, nos lugares e nos horários em que a bebida costuma aparecer",
            ],
          },
          p("Cada pessoa tem seu tempo, e voltar a beber depois de um período sem beber não apaga o que já foi feito. [Ler sobre recaída](/blog/recaida) [Ler sobre como parar de beber](/blog/como-parar-de-beber)"),
        ],
      },
      {
        titulo: "Dá pra usar remédio pra beber menos, sem parar?",
        blocos: [
          p("Dá. Nem todo mundo quer ou consegue parar de uma vez, e diminuir já reduz riscos pro corpo, pras relações e pro trabalho. A naltrexona pode ajudar nesse caminho, e alguns médicos receitam justamente pra isso."),
          p("Na Margem, a gente acredita que o cuidado começa de onde a pessoa está. Isso tem nome: [redução de danos](/blog/reducao-de-danos). Parar continua sendo um caminho possível, e muita gente chega lá depois de começar diminuindo."),
        ],
      },
      {
        titulo: "Onde conseguir receita e quanto custa?",
        blocos: [
          p("Pelo SUS, o [CAPS AD](/blog/caps-ad) atende quem tem uma relação difícil com álcool e outras drogas, sem precisar de encaminhamento. A Unidade Básica de Saúde também pode fazer uma primeira avaliação. Em algumas cidades, como São Paulo, a naltrexona sai de graça na rede pública: vale perguntar no próprio serviço."),
          p("Na Margem, a consulta com psiquiatra custa de R$ 130 a R$ 320, e a sessão com psicólogo, de R$ 75 a R$ 250. Tudo online, e você escolhe o valor dentro da faixa. O psiquiatra pode avaliar se um remédio faz sentido e acompanhar o tratamento. Conversar sobre a bebida não leva a internação, e o que você conta fica em sigilo. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
          p("Os Alcoólicos Anônimos têm reuniões presenciais e online, sem custo, e familiares e amigos encontram apoio no Al-Anon. [Ver serviços públicos presenciais e online](/redes-de-apoio) [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188. Numa emergência de saúde, o SAMU atende no 192."),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Qual o melhor remédio para tirar o vício do álcool?",
        resposta:
          "Não existe um melhor pra todo mundo. No Brasil, a naltrexona é o remédio mais usado pra reduzir a vontade de beber, sempre com receita. O médico escolhe depois de avaliar a sua saúde, e o remédio funciona melhor junto com terapia ou outro apoio.",
      },
      {
        pergunta: "Qual o nome do pozinho para parar de beber?",
        resposta:
          "Costuma ser o dissulfiram, vendido antes como Antietanol. Ele faz a pessoa passar muito mal se beber e só pode ser usado com ela sabendo e com acompanhamento médico. O fabricante parou de produzir no Brasil em 2019. Dar escondido coloca a vida da pessoa em risco.",
      },
      {
        pergunta: "Qual medicação tira a vontade de beber?",
        resposta:
          "A naltrexona diminui o prazer que a bebida dá e, com o tempo, a vontade de beber. Ela não apaga a vontade por completo e pede receita. Não pode ser usada por quem toma remédios opioides e pede cuidado com quem tem doença no fígado.",
      },
      {
        pergunta: "Remédio para parar de beber pode ser comprado na farmácia sem receita?",
        resposta:
          "Os remédios que têm evidência, como a naltrexona, só saem com receita, e a farmácia retém uma via. O que é vendido sem receita com promessa de acabar com a vontade de beber, como gotas, florais e homeopatia, não tem evidência de que funcione.",
      },
      {
        pergunta: "Existe remédio para alcoólatra pelo SUS?",
        resposta:
          "O CAPS AD e a Unidade Básica de Saúde atendem sem custo e podem receitar remédio quando faz sentido. Em algumas cidades, como São Paulo, a naltrexona é distribuída de graça na rede pública. Vale perguntar no serviço mais perto de você.",
      },
      {
        pergunta: "Pode tomar naltrexona e beber?",
        resposta:
          "A naltrexona não provoca reação forte com álcool, como o dissulfiram, e alguns médicos receitam pra quem quer beber menos. Mesmo assim, como usar e se dá pra beber durante o tratamento é algo pra combinar com quem receitou.",
      },
      {
        pergunta: "O que corta a vontade de beber?",
        resposta:
          "Além do remédio, ajudam terapia, ter com quem conversar quando a vontade aperta, comer bem, dormir melhor e mudar a rotina nos horários e lugares em que a bebida costuma aparecer. A vontade vem em ondas e costuma passar em alguns minutos.",
      },
    ],
    imagem: true,
    imagemAlt: "Uma médica de jaleco branco explica uma receita a um homem de cabelos grisalhos e a uma mulher mais jovem, que apoia a mão no braço dele, num consultório claro.",
    imagemCard: true,
  },
  // Guia "naltrexona" (escrito e publicado em 09/12/2026 pela tarefa diária), escrito depois da pesquisa dos 10
  // primeiros do Google (docs/pesquisas-blog/naltrexona.md). Formato dos títulos: afirmativo (o anterior,
  // remedio-para-alcoolatra, usou perguntas). Fatos conferidos contra o guia de remédio para alcoólatra (receita com
  // retenção, de graça em algumas cidades, como São Paulo, efeito moderado e melhor com apoio, não pode com opioides,
  // cuidado com o fígado) e contra a bula (7 a 10 dias sem opioides antes de começar, contraindicada em hepatite
  // aguda e insuficiência do fígado, estudos no álcool com até 12 semanas). O risco de overdose ao tentar vencer o
  // bloqueio e depois de parar o remédio (perda de tolerância) é aviso da bula e da FDA. Preço pela vitrine das
  // farmácias do dia da pesquisa. Dose baixa e compulsões escritas com cautela. Sem doses, de propósito. Mesma
  // exceção de copy dos outros guias.
  {
    slug: "naltrexona",
    publicadoEm: "2026-12-09",
    atualizadoEm: "2026-12-09",
    title: "Naltrexona: para que serve, efeitos e cuidados | Margem",
    descricao:
      "O que a naltrexona faz no álcool e nos opioides, quanto tempo leva pra agir, efeitos colaterais, se emagrece, o cuidado com overdose, receita, preço e como conseguir pelo SUS.",
    h1: "Naltrexona: para que serve, como age e os cuidados que importam",
    abertura:
      "A naltrexona é um dos remédios mais usados no Brasil por quem quer beber menos ou parar. Muita gente chega até ela por indicação de um médico, por uma conversa com alguém que já tomou ou depois de ler sobre ela em algum lugar, e fica com dúvidas: se funciona, se vicia, se dá pra beber, quanto custa.\n\nNeste guia, a gente explica o que ela faz, pra quem ela é usada, quanto tempo leva pra agir, os efeitos colaterais e um cuidado que quase ninguém conta, sobre opioides e overdose. No fim, mostramos onde conseguir receita, inclusive pelo SUS.",
    carrossel: ["psiquiatra", "psicologo"],
    carrosselTopo: true,
    carrosselAposSecoes: 3,
    secoes: [
      {
        titulo: "O que é a naltrexona",
        blocos: [
          p("A naltrexona é um remédio que bloqueia, no cérebro, os pontos onde agem os opioides, como a morfina e a heroína. Esses mesmos pontos participam da sensação boa que o álcool dá. Com eles bloqueados, beber e usar opioides perde parte da graça."),
          p("No Brasil, ela é vendida em comprimido, com nomes como Uninaltrex e Revia, e só sai com receita. Quem receita costuma ser um psiquiatra ou um clínico geral, depois de uma conversa sobre a sua saúde e os outros remédios que você toma."),
        ],
      },
      {
        titulo: "Para que serve a naltrexona",
        blocos: [
          p("A bula traz dois usos:"),
          {
            tipo: "lista",
            itens: [
              "Álcool: ajuda a reduzir a vontade de beber, a quantidade e o risco de voltar a beber muito depois de um tempo sem beber",
              "Opioides: ajuda quem já parou de usar opioides a não voltar, porque bloqueia o efeito deles",
            ],
          },
          p("Ela também aparece em outros usos, como emagrecimento junto com outro remédio e algumas compulsões. Esses casos têm seção própria mais abaixo."),
        ],
      },
      {
        titulo: "Como ela ajuda quem quer beber menos ou parar",
        blocos: [
          p("A naltrexona não faz a pessoa passar mal se beber. Ela diminui o prazer que a bebida dá, e com o tempo muita gente percebe que a vontade fica mais fraca e que fica mais fácil parar depois do primeiro copo."),
          p("Por isso ela serve tanto pra quem quer parar quanto pra quem prefere começar diminuindo. Na Margem, a gente acredita que o cuidado começa de onde a pessoa está, e diminuir já reduz riscos pro corpo, pras relações e pro trabalho. Isso tem nome: [redução de danos](/blog/reducao-de-danos)."),
          p("O efeito é moderado e varia de pessoa pra pessoa. Ela não apaga a vontade de uma vez, e funciona melhor junto com terapia, grupo de apoio ou outro acompanhamento. Pra ver os outros remédios usados com o álcool e o que de fato existe no Brasil, [ler o guia de remédio para alcoólatra](/blog/remedio-para-alcoolatra)."),
        ],
      },
      {
        titulo: "O cuidado mais importante: naltrexona e opioides",
        blocos: [
          p("Opioides são remédios como morfina, codeína, tramadol e oxicodona, e também drogas como heroína e fentanil. Com eles, a naltrexona pede três cuidados sérios:"),
          {
            tipo: "lista",
            itens: [
              "Começar a naltrexona tendo usado opioide nos últimos dias pode trazer uma crise forte de abstinência. A bula pede de 7 a 10 dias sem nenhum opioide antes da primeira dose, e isso inclui xaropes e analgésicos com codeína ou tramadol",
              "Durante o tratamento, usar uma quantidade maior de opioide pra tentar vencer o bloqueio pode levar a uma overdose",
              "Depois de parar a naltrexona, ou se esquecer doses, o corpo fica mais sensível aos opioides. A quantidade que a pessoa usava antes pode ser demais e causar overdose",
            ],
          },
          p("Se você usa ou já usou opioides, conte isso pro médico antes de começar. E se voltar a usar depois de um tempo, use bem menos do que antes, nunca sozinho, e tenha alguém por perto que saiba o que fazer. [Ler sobre opioides](/blog/opioides) [Ler o que fazer numa overdose](/blog/overdose)"),
          p("Respiração muito lenta, lábios arroxeados ou a pessoa que não acorda são emergência: ligue para o SAMU no 192."),
        ],
      },
      {
        titulo: "Quanto tempo a naltrexona leva pra fazer efeito",
        blocos: [
          p("O comprimido começa a agir no corpo em cerca de uma hora. Mas a mudança que importa, a vontade de beber ficando mais fraca, costuma aparecer aos poucos, ao longo de dias ou semanas, e muita gente só percebe olhando pra trás."),
          p("Nos estudos com álcool, ela foi usada por cerca de 12 semanas, e muitos médicos mantêm por mais tempo. Quanto tempo tomar e quando parar é algo pra combinar com quem receitou. Se parecer que não está fazendo nada, vale conversar com o médico antes de desistir."),
        ],
      },
      {
        titulo: "Efeitos colaterais e quem não pode tomar",
        blocos: [
          p("Os efeitos mais comuns aparecem no começo e costumam ser leves e passar com o tempo:"),
          {
            tipo: "lista",
            itens: [
              "Enjoo, vômito e dor na barriga",
              "Dor de cabeça e tontura",
              "Cansaço, insônia, ansiedade ou irritação",
              "Dor nos músculos e nas juntas",
            ],
          },
          p("Ela não é indicada pra quem:"),
          {
            tipo: "lista",
            itens: [
              "Está usando opioides, como remédio ou como droga, ou parou há poucos dias",
              "Tem hepatite aguda ou doença grave no fígado. O médico pode pedir exames antes e durante o tratamento",
              "Tem alergia à naltrexona",
            ],
          },
          p("Na gravidez e na amamentação, só com avaliação do médico. Se aparecer dor forte na barriga, urina muito escura ou olhos e pele amarelados, procure atendimento."),
        ],
      },
      {
        titulo: "Naltrexona e emagrecimento",
        blocos: [
          p("Sozinha, a naltrexona não é remédio pra emagrecer. O que aparece nas buscas é a combinação dela com a bupropiona, um antidepressivo. Juntos, os dois agem em áreas do cérebro ligadas à fome e à vontade de comer, e em estudos ajudaram parte das pessoas a perder peso."),
          p("Essa combinação também pede receita e avaliação, e tem cuidados próprios, inclusive os mesmos com opioides. Não é algo pra montar por conta própria juntando dois remédios."),
        ],
      },
      {
        titulo: "A naltrexona não vicia e não é antidepressivo",
        blocos: [
          p("A naltrexona não dá sensação de prazer, não dá barato e não causa dependência. Parar de tomar não traz abstinência. Isso ajuda muita gente que tem medo de trocar uma substância por outra."),
          p("Ela também não é antidepressivo nem calmante. Se você sente tristeza, ansiedade ou não consegue dormir, isso merece cuidado próprio, e o médico pode tratar junto. Muita gente bebe justamente pra aliviar o que sente. [Ler sobre ansiedade e álcool](/blog/ansiedade-e-alcool)"),
        ],
      },
      {
        titulo: "Dose baixa e compulsões ainda estão em estudo",
        blocos: [
          p("Na internet, aparecem a naltrexona em dose baixa, manipulada, pra dor crônica e outras condições, e a naltrexona pra compulsões, como jogo e comida. São usos fora da bula, com estudos ainda pequenos. Alguns médicos usam, mas a evidência ainda não é forte."),
          p("Desconfie de quem promete resultado certo e não tome por conta própria, mesmo em dose baixa, porque o cuidado com opioides vale do mesmo jeito."),
        ],
      },
      {
        titulo: "Receita, preço e onde conseguir",
        blocos: [
          p("A naltrexona é remédio controlado: a receita é especial, em duas vias, e a farmácia fica com uma. No dia em que escrevemos este guia, a caixa com 30 comprimidos custava de cerca de R$ 110 a R$ 150 nas grandes farmácias. Os preços mudam, e vale comparar."),
          p("Pelo SUS, o [CAPS AD](/blog/caps-ad) atende quem tem uma relação difícil com álcool e outras drogas, sem precisar de encaminhamento. A Unidade Básica de Saúde também pode fazer uma primeira avaliação. Em algumas cidades, como São Paulo, a naltrexona sai de graça na rede pública: vale perguntar no próprio serviço."),
          p("Na Margem, a consulta com psiquiatra custa de R$ 130 a R$ 320, e a sessão com psicólogo, de R$ 75 a R$ 250. Tudo online, e você escolhe o valor dentro da faixa. O psiquiatra pode avaliar se a naltrexona faz sentido no seu caso e acompanhar o tratamento. Conversar sobre a bebida ou outras drogas não leva a internação, e o que você conta fica em sigilo. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
          p("Os Alcoólicos Anônimos e os Narcóticos Anônimos têm reuniões presenciais e online, sem custo. [Ver serviços públicos presenciais e online](/redes-de-apoio) [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188. Numa emergência de saúde, o SAMU atende no 192."),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Para que é indicada a naltrexona?",
        resposta:
          "Pela bula, pra ajudar quem tem uma relação difícil com o álcool a beber menos ou parar, e pra ajudar quem já parou de usar opioides a não voltar. Ela pede receita e funciona melhor junto com terapia ou outro apoio.",
      },
      {
        pergunta: "A naltrexona emagrece?",
        resposta:
          "Sozinha, não. A perda de peso aparece nos estudos com a combinação de naltrexona e bupropiona, que também pede receita e avaliação médica. Não é algo pra montar por conta própria.",
      },
      {
        pergunta: "Quanto tempo leva para a naltrexona fazer efeito?",
        resposta:
          "Ela começa a agir no corpo em cerca de uma hora, mas a vontade de beber costuma diminuir aos poucos, ao longo de dias ou semanas. Quanto tempo tomar é algo pra combinar com quem receitou.",
      },
      {
        pergunta: "A naltrexona é um antidepressivo?",
        resposta:
          "Não. Ela bloqueia o efeito dos opioides e parte do prazer que o álcool dá. Não é antidepressivo, não é calmante e não causa dependência.",
      },
      {
        pergunta: "Naltrexona precisa de receita?",
        resposta:
          "Precisa. É remédio controlado, com receita especial em duas vias, e a farmácia fica com uma. Pelo SUS, o CAPS AD e a Unidade Básica de Saúde podem avaliar e receitar quando faz sentido.",
      },
      {
        pergunta: "Pode beber tomando naltrexona?",
        resposta:
          "A naltrexona não provoca reação forte com álcool, e alguns médicos receitam justamente pra quem quer beber menos. Mesmo assim, como usar e se dá pra beber durante o tratamento é algo pra combinar com quem receitou.",
      },
      {
        pergunta: "Quanto custa a naltrexona?",
        resposta:
          "No dia em que escrevemos este guia, a caixa com 30 comprimidos custava de cerca de R$ 110 a R$ 150 nas grandes farmácias. Em algumas cidades, como São Paulo, ela sai de graça na rede pública.",
      },
    ],
    imagem: true,
    imagemAlt: "Mão segurando um comprimido branco ao lado de um copo de água, sobre uma mesa de madeira clara, com plantas e a janela da cozinha desfocadas ao fundo.",
    imagemCard: true,
  },
  // Guia da buprenorfina (10/12/2026, tarefa diária), escrito depois da pesquisa dos 10 primeiros do Google
  // (docs/pesquisas-blog/buprenorfina.md). Formato dos títulos: perguntas (o anterior, naltrexona, usou
  // afirmativos). A busca no Brasil é sobretudo pelo adesivo pra dor, então ele vem primeiro. Fatos conferidos
  // contra a bula do adesivo (dor moderada a forte, contraindicações, não cortar, cuidado com febre e calor,
  // 24 horas antes de outro opioide, dependência física e abstinência incomum mas possível, interação com
  // calmantes, benzodiazepínicos e álcool), contra a Anvisa (RDC 169/2017: receita de controle especial em duas
  // vias) e contra o guia de opioides (metadona e buprenorfina no tratamento, que ainda não existe em todo lugar
  // no Brasil). Efeito teto, abstinência ao começar com opioide no corpo e naloxona menos eficaz vêm da
  // literatura (Wikipédia, com fontes). Preço pela vitrine da Drogasil no dia da pesquisa; nas farmácias só
  // apareceu adesivo. Sem doses, de propósito. Mesma exceção de copy dos outros guias.
  {
    slug: "buprenorfina",
    publicadoEm: "2026-12-10",
    atualizadoEm: "2026-12-10",
    title: "Buprenorfina: para que serve, adesivo, efeitos e cuidados | Margem",
    descricao:
      "O que é a buprenorfina, como funciona o adesivo pra dor, a diferença pra morfina, efeitos colaterais, o risco com álcool e calmantes, se vicia, o uso no cuidado com opioides, preço e receita.",
    h1: "Buprenorfina: para que serve, como usar o adesivo e os cuidados que importam",
    abertura:
      "Talvez um médico tenha receitado o adesivo de buprenorfina pra uma dor que não passa, e você queira entender o que está colando na pele. Talvez você use há algum tempo e tenha medo de não conseguir parar. Ou talvez tenha ouvido falar dela como um remédio que ajuda quem quer deixar outros opioides.\n\nNeste guia, a gente explica o que ela é, como funciona o adesivo, a diferença pra morfina, os efeitos colaterais e o cuidado mais sério de todos, que é misturar com álcool ou calmantes. No fim, mostramos quanto custa, como funciona a receita e onde buscar apoio, inclusive pelo SUS.",
    carrossel: ["psiquiatra", "psicologo"],
    carrosselTopo: true,
    carrosselAposSecoes: 3,
    secoes: [
      {
        titulo: "O que é a buprenorfina?",
        blocos: [
          p("A buprenorfina é um remédio da família dos opioides, a mesma da morfina, da codeína e do tramadol. Ela age no cérebro e na medula diminuindo a sensação de dor."),
          p("No Brasil, ela é vendida principalmente em adesivo que se cola na pele, com nomes como Restiva, Transtec e Lusanda, e só sai com receita especial. Fora daqui, também existe em comprimido que se dissolve embaixo da língua e em injeção. [Ler sobre opioides](/blog/opioides)"),
        ],
      },
      {
        titulo: "Para que serve a buprenorfina?",
        blocos: [
          p("Ela tem dois usos principais:"),
          {
            tipo: "lista",
            itens: [
              "Dor: o adesivo é indicado pra dor moderada a forte que dura muito tempo e pede um opioide de forma contínua, como algumas dores na coluna, nas articulações ou causadas por câncer",
              "Cuidado com opioides: em vários países, ela é um dos remédios usados por quem quer parar ou diminuir outros opioides, como heroína, fentanil ou analgésicos fortes",
            ],
          },
          p("Ela não serve pra dor que passa em poucos dias, como a de um machucado ou de uma cirurgia pequena. Pra essas, existem outros remédios."),
        ],
      },
      {
        titulo: "Como funciona o adesivo de buprenorfina?",
        blocos: [
          p("O adesivo solta o remédio aos poucos, pela pele, durante dias. Dependendo da marca e do que o médico orientou, ele é trocado a cada 3 ou 4 dias ou a cada 7 dias. O efeito completo pode levar alguns dias pra aparecer depois do primeiro adesivo."),
          p("Alguns cuidados que ajudam:"),
          {
            tipo: "lista",
            itens: [
              "Colar na pele limpa, seca, sem feridas e com pouco pelo, como a parte de cima do braço, do peito ou das costas. Se precisar, cortar os pelos com tesoura, sem raspar",
              "Trocar o lugar a cada adesivo novo, pra não irritar a pele",
              "Nunca cortar o adesivo nem usar mais de um sem orientação",
              "Evitar calor direto em cima dele, como bolsa térmica, sauna e banho muito quente no local. O calor faz o corpo absorver mais remédio de uma vez. Febre também aumenta a absorção: se tiver febre, avise o médico",
              "Dobrar o adesivo usado com a parte colante pra dentro e guardar longe de crianças e animais antes de jogar fora, porque ainda sobra remédio nele",
            ],
          },
          p("Ele pode deixar a pessoa sonolenta, principalmente no começo e quando a dose muda. Até saber como o seu corpo reage, evite dirigir."),
        ],
      },
      {
        titulo: "A buprenorfina é morfina?",
        blocos: [
          p("Não. As duas são opioides, mas agem de jeitos diferentes. A morfina ativa por completo os pontos do cérebro onde os opioides agem. A buprenorfina ativa só em parte, e a partir de certa dose o efeito para de crescer. Os médicos chamam isso de efeito teto."),
          p("Por causa disso, ela costuma dar menos euforia e um risco menor de parar a respiração do que a morfina. Menor não quer dizer nenhum: ela continua sendo um opioide forte, que pede receita e cuidado."),
        ],
      },
      {
        titulo: "Quais são os efeitos colaterais da buprenorfina?",
        blocos: [
          p("Os mais comuns costumam aparecer no começo e muitas vezes ficam mais leves com o tempo:"),
          {
            tipo: "lista",
            itens: [
              "Enjoo, vômito, boca seca e prisão de ventre",
              "Sono, tontura, cansaço e dor de cabeça",
              "Coceira, vermelhidão ou irritação onde o adesivo ficou",
              "Suor e falta de apetite",
            ],
          },
          p("Ela não é indicada pra quem:"),
          {
            tipo: "lista",
            itens: [
              "Tem a respiração muito comprometida, por doença no pulmão, por exemplo",
              "Toma ou tomou nas últimas duas semanas um tipo de antidepressivo chamado IMAO",
              "Tem miastenia gravis, uma doença que enfraquece os músculos",
              "Está passando por abstinência grave de álcool, com tremores e confusão",
              "Tem alergia à buprenorfina",
            ],
          },
          p("Na gravidez e na amamentação, só com avaliação do médico. Conte sempre quais outros remédios você toma, inclusive antidepressivos e remédios pra dormir."),
        ],
      },
      {
        titulo: "Por que não misturar buprenorfina com álcool ou calmantes?",
        blocos: [
          p("Esse é o cuidado mais importante. Álcool, calmantes como clonazepam e diazepam, remédios pra dormir e outros opioides também deixam a respiração mais lenta. Juntos com a buprenorfina, esse efeito se soma e pode virar uma overdose, mesmo com o adesivo na dose certa."),
          p("Se você bebe ou toma calmante, conte isso pro médico antes de começar, sem medo de julgamento: é informação que protege você. Se for beber mesmo assim, beba bem menos do que de costume e não fique sozinho. [Ler sobre clonazepam](/blog/clonazepam) [Ler se pode beber tomando remédio](/blog/pode-beber-tomando-remedio)"),
          p("Respiração muito lenta ou com ronco estranho, lábios arroxeados, sono tão profundo que a pessoa não acorda: tire o adesivo, se for o caso, e ligue para o SAMU no 192. A naloxona, remédio que reverte overdose de opioides, pode funcionar menos com a buprenorfina, então o atendimento rápido importa ainda mais. [Ler o que fazer numa overdose](/blog/overdose)"),
        ],
      },
      {
        titulo: "A buprenorfina vicia?",
        blocos: [
          p("Usada por muito tempo, ela pode causar dependência física: o corpo se acostuma e sente falta se o remédio sai de repente. Isso pode acontecer com qualquer pessoa que usa um opioide por meses, mesmo seguindo a receita certinho, e não é falta de caráter nem de força de vontade."),
          p("Como o remédio sai do corpo devagar, a abstinência depois de tirar o adesivo é menos comum do que com outros opioides, mas pode acontecer depois de um uso longo, com ansiedade, suor, diarreia, dor no corpo e insônia. Por isso, parar se faz aos poucos, combinando com o médico. Depois de tirar o último adesivo, outro opioide só deve entrar com orientação, porque ainda sobra remédio no corpo por cerca de um dia. [Ler sobre sintomas de abstinência](/blog/sintomas-de-abstinencia)"),
          p("Se você percebe que está usando mais do que foi receitado, trocando o adesivo antes do tempo ou procurando o remédio por fora, isso merece uma conversa, não vergonha. Contar pro médico ou pra um psiquiatra é o primeiro passo pra ajustar o cuidado."),
        ],
      },
      {
        titulo: "Como a buprenorfina ajuda quem quer parar outros opioides?",
        blocos: [
          p("Em vários países, a buprenorfina, assim como a metadona, é usada por quem tem uma relação difícil com outros opioides. Ela ocupa o lugar deles no cérebro de forma controlada, tira a abstinência e diminui a fissura, e por causa do efeito teto traz um risco menor de overdose. Depois, o médico pode diminuir aos poucos ou manter por um tempo, conforme o que faz sentido pra cada pessoa."),
          p("Na Margem, a gente acredita que esse tipo de tratamento é uma forma de [redução de danos](/blog/reducao-de-danos): ele não exige parar tudo de uma vez e protege a vida enquanto a pessoa encontra o próprio caminho. Ele também não é trocar uma droga por outra. É um remédio usado com acompanhamento."),
          p("Um cuidado: começar a buprenorfina com outro opioide ainda agindo no corpo pode trazer uma crise forte de abstinência. Por isso, o começo é sempre orientado por um médico."),
          p("No Brasil, as farmácias vendem a buprenorfina em adesivo pra dor, e o tratamento com ela pra quem usa outros opioides ainda não está disponível em todo lugar. Quem avalia o melhor caminho no seu caso é o médico. Outro remédio usado depois de parar opioides é a [naltrexona](/blog/naltrexona), que bloqueia o efeito deles."),
        ],
      },
      {
        titulo: "Quanto custa a buprenorfina e como conseguir a receita?",
        blocos: [
          p("O adesivo de buprenorfina é remédio controlado: a receita é de controle especial, em duas vias, e a farmácia fica com uma. No dia em que escrevemos este guia, a caixa com 2 adesivos de dose mais baixa custava a partir de cerca de R$ 110 nas grandes farmácias. Doses maiores e caixas com 4 adesivos passavam de R$ 200 e, em algumas marcas, de R$ 1.000. Os preços mudam, e vale comparar."),
          p("Pelo SUS, a Unidade Básica de Saúde pode avaliar a dor e encaminhar quando for preciso. Se o uso de opioides, receitados ou não, saiu do controle, o [CAPS AD](/blog/caps-ad) atende quem tem uma relação difícil com álcool e outras drogas, sem precisar de encaminhamento."),
          p("Na Margem, a consulta com psiquiatra custa de R$ 130 a R$ 320, e a sessão com psicólogo, de R$ 75 a R$ 250. Tudo online, e você escolhe o valor dentro da faixa. O psiquiatra pode conversar sobre o seu uso de opioides, avaliar os caminhos e acompanhar o tratamento. O que você conta fica em sigilo. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
          p("Os Narcóticos Anônimos têm reuniões presenciais e online, sem custo. [Ver serviços públicos presenciais e online](/redes-de-apoio) [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188. Numa emergência de saúde, o SAMU atende no 192."),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Para que é indicada a buprenorfina?",
        resposta:
          "No Brasil, o adesivo é indicado pra dor moderada a forte que dura muito tempo e pede um opioide contínuo. Em vários países, ela também é usada no tratamento de quem quer parar ou diminuir outros opioides. Nos dois casos, pede receita e acompanhamento médico.",
      },
      {
        pergunta: "Qual a diferença entre morfina e buprenorfina?",
        resposta:
          "As duas são opioides, mas a buprenorfina ativa só em parte os pontos onde os opioides agem, e a partir de certa dose o efeito para de crescer. Por isso, costuma dar menos euforia e um risco menor de parar a respiração. Ela continua sendo um remédio forte, que pede cuidado.",
      },
      {
        pergunta: "O adesivo de buprenorfina é morfina?",
        resposta:
          "Não. É outro remédio da mesma família, a dos opioides. O adesivo solta a buprenorfina aos poucos pela pele e é trocado a cada 3 ou 4 dias ou a cada 7 dias, conforme a marca.",
      },
      {
        pergunta: "Qual o valor da buprenorfina?",
        resposta:
          "No dia em que escrevemos este guia, a caixa com 2 adesivos de dose mais baixa custava a partir de cerca de R$ 110 nas grandes farmácias. Doses maiores e caixas com 4 adesivos passavam de R$ 200 e, em algumas marcas, de R$ 1.000.",
      },
      {
        pergunta: "Buprenorfina precisa de receita?",
        resposta:
          "Precisa. O adesivo exige receita de controle especial, em duas vias, e a farmácia fica com uma.",
      },
      {
        pergunta: "Pode beber usando o adesivo de buprenorfina?",
        resposta:
          "Não é recomendado. Álcool e buprenorfina deixam a respiração mais lenta, e juntos podem levar a uma overdose. Se for beber mesmo assim, converse antes com o médico, beba bem menos do que de costume e não fique sozinho.",
      },
      {
        pergunta: "Posso dar buprenorfina para o meu gato ou cachorro?",
        resposta:
          "Só com receita do veterinário. A buprenorfina também é usada contra dor em animais, mas em apresentação e dose próprias. O adesivo de gente pode intoxicar o animal, e por isso o adesivo usado deve ser dobrado e guardado longe dele antes de ir pro lixo.",
      },
    ],
    imagem: true,
    imagemAlt: "Um farmacêutico de jaleco branco entrega uma caixinha branca a uma senhora de cabelos grisalhos no balcão de uma farmácia, com prateleiras de remédios e outras pessoas ao fundo.",
    imagemCard: true,
  },
  // Guia do fentanil (11/12/2026, tarefa diária), escrito depois da pesquisa dos 10 primeiros do Google
  // (docs/pesquisas-blog/fentanil.md). Formato dos títulos: afirmativo (o anterior, buprenorfina, usou
  // perguntas). Fatos conferidos contra o guia de opioides (potência, usos, naloxona com as equipes de
  // emergência), o de overdose (sinais, de lado, avaliar mesmo que melhore), a Wikipédia e o Tua Saúde (uso em
  // anestesia, intubação e adesivo de 72 horas, efeitos colaterais), a Portaria 344/1998 (lista A1, receita
  // amarela), a DEA (cerca de 2 mg podem ser fatais sem tolerância) e o Jornal da USP (fentanil em 32% de 65
  // pessoas que usaram K2 ou K9 em São Paulo, sem saber). O contato com a pele vai com cautela, pela posição do
  // American College of Medical Toxicology. Sem doses, de propósito. Mesma exceção de copy dos outros guias.
  {
    slug: "fentanil",
    publicadoEm: "2026-12-11",
    atualizadoEm: "2026-12-11",
    title: "Fentanil: o que é, para que serve, riscos e overdose | Margem",
    descricao:
      "O que é o fentanil, como ele é usado no hospital, por que é tão perigoso fora dele, a presença no K9 em São Paulo, os sinais de overdose, como reduzir riscos e onde buscar apoio.",
    h1: "Fentanil: o que é, por que preocupa e como se proteger",
    abertura:
      "Se alguém está desacordado, respirando muito devagar ou com os lábios roxos depois de usar alguma droga, ligue agora para o SAMU no 192. O que fazer até o socorro chegar está mais abaixo.\n\nTalvez você tenha ouvido falar do fentanil nas notícias sobre os Estados Unidos e queira entender por que ele assusta tanto. Talvez tenha tomado no hospital, numa cirurgia, e ficou com dúvida. Ou talvez você use K9, outras drogas ou cuide de alguém que usa, e quer saber se corre risco.\n\nNeste guia, a gente explica o que é o fentanil, como ele é usado na medicina, por que é tão perigoso fora do hospital, o que se sabe sobre ele no Brasil, os sinais de overdose e como diminuir os riscos. No fim, mostramos onde buscar apoio, inclusive pelo SUS.",
    carrossel: ["psiquiatra", "psicologo"],
    carrosselTopo: true,
    carrosselAposSecoes: 3,
    secoes: [
      {
        titulo: "O que é o fentanil",
        blocos: [
          p("O fentanil é um remédio da família dos opioides, a mesma da morfina, da codeína e do tramadol. Ele é feito inteiramente em laboratório e age no cérebro e na medula diminuindo a dor. [Ler sobre opioides](/blog/opioides)"),
          p("A diferença está na força: ele é cerca de 100 vezes mais forte que a morfina e 50 vezes mais forte que a heroína. Por isso, a dose usada na medicina é contada em microgramas, uma fração mínima de um grama."),
          p("O nome que aparece nas bulas e nas ampolas costuma ser citrato de fentanila ou citrato de fentanil. É o mesmo remédio: citrato é só a forma química em que ele vem pra poder ser dissolvido e injetado."),
        ],
      },
      {
        titulo: "Para que o fentanil é usado na medicina",
        blocos: [
          p("No Brasil, o fentanil é usado principalmente em hospitais, com equipe treinada por perto:"),
          {
            tipo: "lista",
            itens: [
              "Anestesia: na veia, durante cirurgias e exames, quase sempre junto com outros remédios",
              "Intubação: alivia a dor e o desconforto de quem precisa respirar com a ajuda de aparelhos na UTI, muitas vezes junto com um sedativo como o midazolam ou o propofol",
              "Pós-operatório: pra dor forte logo depois da cirurgia",
              "Dor que não passa: em adesivo que se cola na pele e solta o remédio aos poucos por cerca de 3 dias, pra quem tem dor crônica forte, como a causada por câncer, e já usa outros opioides",
            ],
          },
          p("Ele não é exatamente um sedativo: é um analgésico, que tira a dor. Mas dá sono e deixa a respiração mais lenta, e por isso é usado junto com sedativos, com monitoramento o tempo todo."),
          p("O fentanil é um dos remédios mais controlados do país. O adesivo só sai da farmácia com a receita amarela, a mesma da morfina. Usado assim, com orientação e acompanhamento, ele é seguro e alivia muito sofrimento."),
        ],
      },
      {
        titulo: "Por que o fentanil é tão perigoso fora do hospital",
        blocos: [
          p("Como ele é muito forte, a distância entre a quantidade que dá efeito e a que para a respiração é pequena. Segundo a agência antidrogas dos Estados Unidos, cerca de 2 miligramas, uma quantidade parecida com a de alguns grãos de sal, podem ser fatais pra quem não tem costume com opioides."),
          p("O fentanil produzido fora da indústria farmacêutica não tem controle de dose. Ele é misturado em outras drogas, prensado em comprimidos que imitam remédios ou vendido como se fosse outra coisa. Muitas vezes, a pessoa nem sabe que está usando fentanil."),
          p("Foi assim que ele virou a principal causa das mortes por overdose nos Estados Unidos e no Canadá nos últimos anos. Os riscos crescem quando:"),
          {
            tipo: "lista",
            itens: [
              "A pessoa não sabe o que está usando",
              "Mistura com álcool, calmantes como clonazepam e diazepam, remédios pra dormir ou outros opioides, que também deixam a respiração mais lenta",
              "Usa sozinha, sem ninguém por perto pra chamar ajuda",
              "Ficou um tempo sem usar opioides, porque o corpo perde a tolerância",
            ],
          },
          p("Existe também o medo de ter overdose só de encostar no fentanil. Segundo especialistas em toxicologia, o contato rápido com a pele dificilmente causa intoxicação. O risco está em engolir, cheirar, fumar ou injetar. Se encostar, lave as mãos com água e sabão, sem álcool em gel."),
        ],
      },
      {
        titulo: "O fentanil no Brasil",
        blocos: [
          p("O Brasil sempre teve pouco uso de opioides fora da medicina, comparado aos Estados Unidos e à Europa. Mas esse cenário pode estar mudando."),
          p("Em 2026, pesquisadores da Faculdade de Medicina da USP analisaram a saliva de 65 pessoas atendidas em serviços de saúde de São Paulo que tinham usado canabinoides sintéticos, as drogas conhecidas como K2 ou K9. Encontraram fentanil em cerca de um terço delas, e nenhuma tinha dito que usou fentanil. Quem testou positivo teve sintomas mais fortes, como enjoo, vômito e dor muscular intensa, e isso foi mais comum entre pessoas em situação de rua."),
          p("O estudo não consegue dizer de onde veio o fentanil. Mas ele mostra o que mais preocupa: a pessoa pode estar exposta sem saber. Se você usa K9 ou outras drogas compradas fora da farmácia, vale ter isso em mente e conhecer os cuidados abaixo."),
        ],
      },
      {
        titulo: "Os sinais de overdose de fentanil",
        blocos: [
          p("A overdose de fentanil pode acontecer em poucos minutos. Os sinais mais comuns são:"),
          {
            tipo: "lista",
            itens: [
              "Sono muito profundo, ou não acordar quando chamada",
              "Respiração muito lenta, fraca ou parada, às vezes com ronco alto ou barulho de engasgo",
              "Lábios e pontas dos dedos roxos ou azulados",
              "Pupilas muito pequenas, como a ponta de um alfinete",
              "Pele fria, pálida ou suada, e corpo mole",
            ],
          },
          p("Você não precisa ter certeza de que é overdose pra pedir ajuda. Na dúvida, ligue."),
        ],
      },
      {
        titulo: "O que fazer numa overdose de fentanil",
        blocos: [
          {
            tipo: "lista-numerada",
            itens: [
              "Ligue para o SAMU no 192 e diga, se souber, o que a pessoa usou",
              "Chame a pessoa pelo nome e toque no ombro com firmeza, pra ver se ela reage",
              "Se ela estiver desacordada e respirando, deite de lado, pra não engasgar se vomitar",
              "Se ela não estiver respirando, siga a orientação da atendente do 192, que pode guiar a massagem no peito",
              "Se for um adesivo, tire da pele",
              "Fique com a pessoa até o socorro chegar",
            ],
          },
          p("As equipes de emergência têm a naloxona, um remédio que reverte a overdose de opioides. Com o fentanil, às vezes é preciso mais de uma dose, e por isso ligar rápido faz tanta diferença."),
          p("Mesmo que a pessoa acorde e diga que está bem, ela precisa ser avaliada: a naloxona age por pouco tempo, e o efeito do opioide pode voltar depois que o dela passa. O objetivo do SAMU é cuidar da saúde, e contar o que foi usado ajuda a equipe a agir. [Ler o que fazer numa overdose](/blog/overdose)"),
        ],
      },
      {
        titulo: "Como diminuir os riscos",
        blocos: [
          p("Não usar é o jeito de não correr risco nenhum. Mas se você vai usar, ou cuida de alguém que usa, alguns cuidados protegem a vida:"),
          {
            tipo: "lista",
            itens: [
              "Não usar sozinho. Se for usar, avise alguém de confiança, que saiba os sinais de overdose e possa ligar para o 192",
              "Começar com pouco e esperar antes de usar mais, principalmente com droga de origem nova ou que parece diferente",
              "Não misturar com álcool, calmantes, remédios pra dormir ou outros opioides",
              "Ter mais cuidado depois de um tempo sem usar, como depois de uma internação, de uma prisão ou de uma pausa, porque o corpo perde a tolerância",
              "Quando existir perto de você, usar serviços que testam a substância antes do uso. No Brasil, eles ainda são raros",
            ],
          },
          p("Na Margem, a gente acredita na [redução de danos](/blog/reducao-de-danos): cuidar de quem usa do jeito que a pessoa está, sem exigir que ela pare tudo pra merecer proteção. Isso não é incentivar o uso. É garantir que a pessoa esteja viva e bem pra escolher o próximo passo."),
        ],
      },
      {
        titulo: "Dependência e abstinência de fentanil",
        blocos: [
          p("Usado por muito tempo, o fentanil pode causar dependência física: o corpo se acostuma e sente falta quando o remédio sai. Isso pode acontecer com quem usa o adesivo seguindo a receita certinho, e não é falta de caráter nem de força de vontade."),
          p("A abstinência de opioides costuma trazer ansiedade, suor, arrepios, nariz escorrendo, diarreia, dor no corpo e insônia. Ela é muito desconfortável e raramente coloca a vida em risco sozinha, mas o maior perigo vem depois: quem volta a usar com a tolerância baixa corre mais risco de overdose. Por isso, parar o adesivo se faz aos poucos, com o médico, e parar outros opioides é melhor com acompanhamento. [Ler sobre sintomas de abstinência](/blog/sintomas-de-abstinencia)"),
          p("Existem tratamentos com remédio pra quem tem uma relação difícil com opioides, como a metadona e a [buprenorfina](/blog/buprenorfina), que diminuem a fissura e protegem contra a overdose. No Brasil, eles ainda não estão disponíveis em todo lugar. Quem avalia o melhor caminho no seu caso é o médico."),
        ],
      },
      {
        titulo: "Onde buscar apoio",
        blocos: [
          p("Se você usa fentanil ou outros opioides, receitados ou não, e sente que o uso saiu do controle, o [CAPS AD](/blog/caps-ad) atende quem tem uma relação difícil com álcool e outras drogas, pelo SUS, sem precisar de encaminhamento. Se o fentanil foi receitado pra dor, a Unidade Básica de Saúde ou o médico que receitou podem rever o tratamento com você."),
          p("Na Margem, a consulta com psiquiatra custa de R$ 130 a R$ 320, e a sessão com psicólogo, de R$ 75 a R$ 250. Tudo online, e você escolhe o valor dentro da faixa. O psiquiatra pode conversar sobre o seu uso de opioides, avaliar os caminhos e acompanhar o tratamento. O que você conta fica em sigilo. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
          p("Os Narcóticos Anônimos têm reuniões presenciais e online, sem custo. [Ver serviços públicos presenciais e online](/redes-de-apoio) [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188. Numa emergência de saúde, o SAMU atende no 192."),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Para que o fentanil é indicado?",
        resposta:
          "Na medicina, o fentanil é usado pra dor forte e na anestesia: na veia durante cirurgias, na intubação e no pós-operatório, e em adesivo pra dor crônica forte, como a causada por câncer. Sempre com receita e acompanhamento.",
      },
      {
        pergunta: "Fentanil é sedativo?",
        resposta:
          "Não exatamente. Ele é um analgésico, que tira a dor, mas dá sono e deixa a respiração mais lenta. Na intubação e nas cirurgias, costuma ser usado junto com sedativos como o midazolam ou o propofol, com a equipe monitorando a respiração o tempo todo.",
      },
      {
        pergunta: "Fentanil mata?",
        resposta:
          "Usado no hospital, com dose certa e equipe por perto, ele é seguro. Fora dele, sem controle de dose e muitas vezes misturado em outras drogas sem a pessoa saber, ele pode causar overdose fatal, porque uma quantidade muito pequena já pode parar a respiração.",
      },
      {
        pergunta: "Qual o primeiro sinal de overdose de fentanil?",
        resposta:
          "Os primeiros sinais costumam ser sono muito profundo e respiração lenta ou com ronco. Depois vêm lábios roxos, pupilas muito pequenas e a pessoa não acordar quando chamada. Na dúvida, ligue para o SAMU no 192.",
      },
      {
        pergunta: "O que é citrato de fentanil?",
        resposta:
          "É o próprio fentanil, na forma química em que ele vem nas ampolas pra ser dissolvido e injetado. Na bula, aparece também como citrato de fentanila.",
      },
      {
        pergunta: "Encostar no fentanil causa overdose?",
        resposta:
          "Segundo especialistas em toxicologia, o contato rápido com a pele dificilmente causa intoxicação. O risco está em engolir, cheirar, fumar ou injetar. Se encostar, lave as mãos com água e sabão.",
      },
      {
        pergunta: "Tem fentanil no K9?",
        resposta:
          "Uma pesquisa da USP de 2026 encontrou fentanil em cerca de um terço das pessoas atendidas em serviços de São Paulo que tinham usado K2 ou K9, sem que elas soubessem. Não dá pra dizer que todo K9 tem fentanil, mas o risco existe.",
      },
    ],
    imagem: true,
    imagemAlt: "Duas socorristas de uniforme azul-marinho e luvas conferem uma maleta de emergência aberta na porta traseira de uma ambulância, estacionada numa rua arborizada.",
    imagemCard: true,
  },
  // Guia "quem bebe todo final de semana é alcoólatra" (12/12/2026, tarefa diária), escrito depois da pesquisa dos 10
  // primeiros do Google (docs/pesquisas-blog/beber-todo-final-de-semana.md). Formato dos títulos: perguntas (o
  // anterior, fentanil, usou afirmativos). Fatos conferidos contra o guia de como saber se sou alcoólatra (a
  // frequência sozinha não define, sinais dos últimos 12 meses, o que é uma dose, CAGE e AUDIT), o de overdose e o de
  // pode beber tomando remédio (sinais de intoxicação, de lado, nada de café ou banho gelado, SAMU 192), o de
  // sintomas de abstinência e contra a UFES/CEPAD e o CEJAM (beber pesado episódico: cinco doses ou mais pra homens
  // e quatro ou mais pra mulheres numa mesma ocasião; tolerância; não conseguir passar um fim de semana sem beber
  // como sinal). OMS sem quantidade segura, como nos outros guias. Mesma exceção de copy dos outros guias.
  {
    slug: "beber-todo-final-de-semana",
    publicadoEm: "2026-12-12",
    atualizadoEm: "2026-12-22",
    title: "Quem bebe todo final de semana é alcoólatra? Sinais e riscos | Margem",
    descricao:
      "Beber todo fim de semana faz de alguém alcoólatra? O que pesa de verdade, o risco de beber muito numa noite só, os sinais de alerta, como beber com menos risco e onde buscar apoio.",
    h1: "Quem bebe todo final de semana é alcoólatra? O que pesa de verdade",
    abertura:
      "Durante a semana, nada. Chega sexta, e a cerveja, o vinho ou a caipirinha viram parte do descanso. Se você está se perguntando se isso faz de você alcoólatra, ou se a dúvida é sobre alguém próximo, a pergunta já mostra cuidado.\n\nA resposta curta é: não necessariamente. Beber todo fim de semana não define sozinho uma relação difícil com a bebida. Mas também não quer dizer que está tudo bem. Neste guia, a gente explica o que os profissionais olham de verdade, por que beber muito numa noite só tem riscos próprios, quais sinais merecem atenção e como beber com menos risco se você decidir continuar. No fim, mostramos onde buscar apoio, inclusive pelo SUS.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    carrosselAposSecoes: 3,
    secoes: [
      {
        titulo: "Quem bebe todo final de semana é alcoólatra?",
        blocos: [
          p("Não necessariamente. A frequência sozinha não diz se a bebida virou um problema. Tem gente que bebe toda sexta e sábado, uma ou duas cervejas, escolhe quando parar e passa um fim de semana sem beber sem sentir falta. E tem gente que só bebe no sábado, mas não consegue parar depois que começa."),
          p("O que os profissionais olham é a relação com a bebida: quanto você bebe numa mesma ocasião, o que acontece quando bebe e se consegue escolher. Quem bebe por gosto, quando quer, e para sem esforço, tem uma relação diferente de quem bebe pelo efeito, pra conseguir relaxar, se soltar ou esquecer a semana."),
          p("Alcoólatra é a palavra que muita gente usa, mas os profissionais falam em transtorno por uso de álcool, que pode ser leve, moderado ou grave. Mais útil do que decidir se você é ou não é alguma coisa é olhar com honestidade pro que a bebida tem feito no seu fim de semana e na sua semana. [Ler sobre como saber se sou alcoólatra](/blog/como-saber-se-sou-alcoolatra)"),
        ],
      },
      {
        titulo: "O que acontece com quem bebe todo final de semana?",
        blocos: [
          p("Depende de quanto. Beber pouco, com comida e com calma, tem um risco. Beber muito numa noite só tem outro, bem maior."),
          p("Os profissionais chamam de beber pesado episódico quando a pessoa toma cinco doses ou mais numa mesma ocasião, no caso dos homens, ou quatro ou mais, no caso das mulheres. Uma dose é mais ou menos uma lata de cerveja, uma taça de vinho ou uma dose de destilado. Uma noite de bar que começa às oito e vai até a madrugada passa disso fácil."),
          p("Nesse padrão, mesmo sem beber durante a semana, o risco aumenta:"),
          {
            tipo: "lista",
            itens: [
              "Acidentes de trânsito, quedas e outros machucados",
              "Brigas, sexo sem proteção e decisões de que a pessoa se arrepende",
              "Apagão, quando a pessoa não lembra de partes da noite",
              "Intoxicação alcoólica, que pode levar a desmaio e, em casos graves, ao coma",
              "Ressaca que leva o domingo inteiro e às vezes a segunda-feira",
              "Ansiedade e tristeza nos dias seguintes",
            ],
          },
          p("Com o tempo, beber muito todo fim de semana também pesa no fígado, no coração, na pressão e no sono, e aumenta o risco de alguns tipos de câncer. A Organização Mundial da Saúde considera que não existe quantidade de álcool sem risco, e cada dose a menos já diminui esse risco. Por isso, a média da semana engana: sete doses no sábado não são o mesmo que uma por dia."),
        ],
      },
      {
        titulo: "Quais são os sinais de que o fim de semana virou um problema?",
        blocos: [
          p("Vale prestar atenção se você se reconhece em algumas destas situações:"),
          {
            tipo: "lista",
            itens: [
              "Promete que vai pegar leve e, quando vê, bebeu muito mais do que planejou",
              "Não consegue imaginar uma festa, um churrasco ou um fim de semana sem beber",
              "Precisa de mais bebida do que antes pra sentir o mesmo efeito",
              "Passa a semana esperando o fim de semana pra beber",
              "Esquece partes da noite com frequência",
              "Tem brigas, arrependimentos ou gastos que pesam por causa da bebida",
              "A ressaca atrapalha o domingo, a família ou o trabalho na segunda",
              "Se irrita quando alguém comenta o quanto você bebe",
            ],
          },
          p("Um jeito simples de olhar pra isso é tentar passar um ou dois fins de semana sem beber. Se for tranquilo, ótimo. Se for muito difícil, ou se você sentir tremor, suor, enjoo, ansiedade forte ou insônia quando fica sem beber, é um sinal de que vale conversar com um profissional. Nesse caso, não pare de uma vez por conta própria: a abstinência de álcool pode ser perigosa. [Ler sobre os sintomas de abstinência](/blog/sintomas-de-abstinencia)"),
        ],
      },
      {
        titulo: "Beber só no fim de semana pode virar dependência?",
        blocos: [
          p("Pode, mas não é um caminho obrigatório. Beber muito com frequência faz o corpo se acostumar com o álcool, e com o tempo é preciso beber mais pra sentir o mesmo efeito. Isso se chama tolerância, e é um dos sinais que os profissionais olham."),
          p("Muita gente bebe todo fim de semana a vida inteira sem desenvolver um problema sério, e muita gente muda a forma de beber quando percebe que passou do ponto. A relação com a bebida não é uma escada que todo mundo sobe até o fim. Ela pode mudar, pra melhor, com cuidado e apoio."),
        ],
      },
      {
        titulo: "Por que o fim de semana pede tanta bebida?",
        blocos: [
          p("Porque, pra muita gente, a bebida virou o jeito de desligar. A semana é puxada, o trabalho cansa, a cabeça não para, e o copo na sexta marca o começo do descanso. Também é o momento de encontrar os amigos, e em muitos grupos beber é o que todo mundo faz junto."),
          p("Nada disso é defeito seu. Mas vale perguntar o que a bebida está fazendo por você: relaxar, se soltar com as pessoas, dormir, aguentar a solidão, esquecer um problema. Se a resposta for alívio de ansiedade ou de tristeza, cuidar disso também ajuda a beber menos. [Ler sobre ansiedade e álcool](/blog/ansiedade-e-alcool)"),
        ],
      },
      {
        titulo: "Como beber com menos risco no fim de semana?",
        blocos: [
          p("Se você decidiu continuar bebendo, dá pra diminuir os riscos. É o que se chama de [redução de danos](/blog/reducao-de-danos). Alguns cuidados que ajudam:"),
          {
            tipo: "lista",
            itens: [
              "Definir antes de sair quantas doses vai beber e quanto vai gastar",
              "Comer antes e enquanto bebe",
              "Intercalar cada dose com um copo de água",
              "Beber devagar, sem virar de uma vez nem entrar em jogos de quem bebe mais",
              "Evitar misturar com energético, que disfarça a sensação de embriaguez e faz beber mais",
              "Não misturar com remédios, principalmente calmantes e remédios pra dormir, nem com outras drogas",
              "Não dirigir e combinar a volta antes de sair",
              "Ter alguns fins de semana sem bebida, pra ver como você se sente",
            ],
          },
          p("Diminuir é um objetivo válido, e parar também. As duas escolhas são suas, e um profissional pode ajudar a decidir. [Ler sobre o que pode e o que não pode misturar com álcool](/blog/pode-beber-tomando-remedio)"),
        ],
      },
      {
        titulo: "O que fazer se alguém passou do ponto?",
        blocos: [
          p("Se alguém bebeu muito e não acorda quando chamado, vomita sem parar ou sem acordar, respira muito devagar ou de forma irregular, está com a pele fria, pálida ou com os lábios roxos, ou tem uma convulsão, ligue para o SAMU no 192."),
          p("Enquanto espera, não deixe a pessoa sozinha nem deixe ela dormir pra passar sem ninguém olhando. Se ela estiver desacordada e respirando, deixe de lado pra evitar que engasgue com vômito. Café, banho gelado e provocar vômito não cortam o efeito do álcool e podem piorar. [Ler sobre o que fazer numa overdose](/blog/overdose)"),
        ],
      },
      {
        titulo: "E se a preocupação é com alguém próximo?",
        blocos: [
          p("Se é o seu marido, a sua esposa, um filho ou um amigo que bebe todo fim de semana, chamar a pessoa de alcoólatra costuma fechar a conversa. Funciona melhor falar num momento em que ela não bebeu, contar o que você tem visto e como isso afeta você, sem acusação e sem ameaça, e mostrar que existem caminhos de apoio."),
          p("Você não precisa resolver isso sem apoio. O Al-Anon reúne familiares e amigos de pessoas que bebem, sem custo, e uma terapia pra você também é cuidado, mesmo que a outra pessoa não queira buscar ajuda agora. [Ler sobre como lidar com um marido que bebe](/blog/marido-alcoolatra) [Ler sobre como ajudar uma pessoa que bebe](/blog/como-ajudar-alcoolatra)"),
        ],
      },
      {
        titulo: "Onde encontrar apoio?",
        blocos: [
          p("Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Tudo online, e você escolhe o valor dentro da faixa. Conversar sobre a bebida não leva a internação, e o que você conta fica em sigilo. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
          p("Fora da Margem, o [CAPS AD](/blog/caps-ad) atende pelo SUS sem encaminhamento, a Unidade Básica de Saúde pode fazer uma primeira avaliação, e os Alcoólicos Anônimos têm reuniões presenciais e online, sem custo. Familiares e amigos encontram apoio no Al-Anon. [Ver serviços públicos presenciais e online](/redes-de-apoio) [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188. Numa emergência de saúde, o SAMU atende no 192."),
          ...(PRUMO_ALCOOL),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Quem bebe todo final de semana é alcoólatra?",
        resposta:
          "Não necessariamente. A frequência sozinha não define. O que pesa é quanto você bebe numa mesma ocasião, o que acontece quando bebe e se consegue parar quando quer.",
      },
      {
        pergunta: "Beber todo final de semana faz mal?",
        resposta:
          "Depende de quanto. Beber cinco doses ou mais numa mesma ocasião, no caso dos homens, ou quatro ou mais, no caso das mulheres, aumenta o risco de acidente, briga, apagão e intoxicação, mesmo sem beber durante a semana. Com o tempo, pesa também no fígado, no coração e no sono.",
      },
      {
        pergunta: "Quando a pessoa é considerada alcoólatra?",
        resposta:
          "Os profissionais olham pra sinais dos últimos 12 meses, como beber mais do que planejou, não conseguir diminuir, sentir vontade forte de beber, precisar de mais pra sentir o efeito e continuar bebendo mesmo com prejuízos. Quem fecha essa avaliação é um profissional, numa conversa.",
      },
      {
        pergunta: "Quais são os primeiros sinais de um problema com a bebida?",
        resposta:
          "Prometer pegar leve e não conseguir, esquecer partes da noite, precisar de mais bebida pra sentir o mesmo efeito, não conseguir imaginar um fim de semana sem beber e ter brigas ou arrependimentos por causa da bebida.",
      },
      {
        pergunta: "Quem bebe cerveja todo dia é alcoólatra?",
        resposta:
          "Não automaticamente, mas beber todo dia faz o corpo se acostumar com o álcool e aumenta o risco. Se você sente tremor, suor, enjoo ou ansiedade quando fica sem beber, fale com um médico antes de parar.",
      },
      {
        pergunta: "Quais são as 4 fases do alcoolismo?",
        resposta:
          "Não existe uma divisão oficial em fases. Os profissionais falam em transtorno por uso de álcool leve, moderado ou grave, conforme a quantidade de sinais, e a relação com a bebida pode mudar com cuidado e apoio.",
      },
      {
        pergunta: "Beber todo final de semana engorda?",
        resposta:
          "Pode contribuir. A bebida tem bastante caloria, abre o apetite e costuma vir junto com petisco. Beber menos doses e intercalar com água já ajuda.",
      },
    ],
    imagem: true,
    imagemCard: true,
    imagemAlt:
      "Cinco amigos conversam e sorriem em volta de uma mesa de madeira num quintal com plantas, com copos de cerveja, uma jarra e um copo de água com limão, petiscos e luzinhas penduradas.",
  },
  // Guia "síndrome alcoólica fetal" (14/12/2026, tarefa diária), escrito depois da pesquisa dos 10 primeiros do Google
  // (docs/pesquisas-blog/sindrome-alcoolica-fetal.md). Formato dos títulos: afirmativo (o anterior,
  // beber-todo-final-de-semana, usou perguntas). Fatos conferidos contra o MSD Manuals (traços do rosto, aborto, baixo
  // peso, diagnóstico clínico, sem tratamento específico, nenhuma quantidade comprovadamente segura), o CISA (álcool
  // atravessa a placenta e fica mais tempo no feto, espectro TEAF, quatro critérios do diagnóstico, traços que se
  // suavizam com a idade, diagnóstico precoce antes dos 6 anos, remédio só pra sintomas, 1 em cada 67 pela estimativa
  // de Popova 2017, não se culpar quem bebeu antes de saber), a Rede D'Or (prematuridade, terapias) e contra o guia de
  // sintomas de abstinência (não parar de uma vez quem bebe muito; gravidez como situação de atenção). Amamentação pela
  // orientação do CDC (o álcool passa pro leite, esperar ao menos 2 horas por dose, tirar e descartar o leite não
  // acelera). Mesma exceção de copy dos outros guias.
  {
    slug: "sindrome-alcoolica-fetal",
    publicadoEm: "2026-12-14",
    atualizadoEm: "2026-12-14",
    title: "Síndrome alcoólica fetal: o que é, sinais, diagnóstico e apoio | Margem",
    descricao:
      "O que é a síndrome alcoólica fetal, como o álcool chega ao bebê, os sinais, como é feito o diagnóstico, o tratamento, o que fazer se você bebeu na gravidez e onde buscar apoio.",
    h1: "Síndrome alcoólica fetal: o que é e como cuidar",
    abertura:
      "Talvez você esteja grávida, tenha bebido antes de saber e agora esteja com medo. Talvez esteja grávida e sinta que não consegue parar de beber. Ou talvez cuide de uma criança que ainda não tem diagnóstico e ouviu falar da síndrome alcoólica fetal. Em qualquer um desses lugares, buscar informação já é cuidado.\n\nNeste guia, a gente explica o que é a síndrome, como o álcool chega ao bebê, os sinais, como é feito o diagnóstico e o que ajuda depois dele. Também falamos de quem bebeu sem saber da gravidez, de quem não está conseguindo parar e da amamentação. No fim, mostramos onde buscar apoio, inclusive pelo SUS.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    carrosselAposSecoes: 3,
    secoes: [
      {
        titulo: "O que é a síndrome alcoólica fetal",
        blocos: [
          p("A síndrome alcoólica fetal, também chamada de SAF, é um conjunto de alterações que o bebê pode ter quando é exposto ao álcool durante a gestação. Ela afeta o crescimento, o rosto e, principalmente, o desenvolvimento do cérebro, e acompanha a pessoa pela vida toda."),
          p("Ela é a forma mais grave de um grupo maior, os transtornos do espectro alcoólico fetal. Nem toda criança exposta ao álcool tem a síndrome completa: algumas têm só parte dos sinais, como dificuldades de aprendizagem ou de atenção, sem as mudanças no rosto. Por isso os profissionais falam em espectro."),
          p("Além da síndrome, o álcool na gravidez aumenta o risco de aborto espontâneo, de parto prematuro e de o bebê nascer com baixo peso."),
        ],
      },
      {
        titulo: "Como o álcool chega ao bebê",
        blocos: [
          p("O álcool que a gestante bebe passa pela placenta e chega ao sangue do bebê em pouco tempo, numa concentração parecida com a dela. Só que o corpo do bebê ainda não consegue eliminar o álcool como o de um adulto, e ele fica circulando por mais tempo."),
          p("Nesse período, o álcool atrapalha a formação das células e dos órgãos, e o cérebro, que se desenvolve durante toda a gestação, é o mais sensível. O que pesa na intensidade dos efeitos é a quantidade, a frequência e a fase da gravidez em que o bebê foi exposto, além de fatores como a saúde da gestante, a alimentação e outras substâncias."),
        ],
      },
      {
        titulo: "Não existe quantidade segura de álcool na gravidez",
        blocos: [
          p("Não se sabe qual quantidade de álcool é segura na gestação, nem se existe um período sem risco. Por isso, a orientação dos órgãos de saúde é não beber durante a gravidez, nem quando a pessoa está tentando engravidar. Isso vale pra qualquer bebida: cerveja, vinho, destilado ou drinque."),
          p("Isso não quer dizer que toda gestante que bebeu vai ter um bebê com a síndrome. Um estudo internacional de 2017 estimou que, a cada 67 mulheres que bebem durante a gestação, uma tem um bebê com síndrome alcoólica fetal. Quanto mais e com mais frequência se bebe, maior o risco, e cada dose a menos já é cuidado."),
        ],
      },
      {
        titulo: "Os sinais da síndrome alcoólica fetal",
        blocos: [
          p("Os sinais mudam muito de uma pessoa pra outra. Os mais comuns são:"),
          {
            tipo: "lista",
            itens: [
              "No rosto: olhos que parecem pequenos, porque a abertura das pálpebras é curta, lábio superior fino e o sulco entre o nariz e a boca liso ou pouco marcado",
              "No crescimento: baixo peso ao nascer, altura menor que a esperada e, em alguns casos, cabeça menor que o normal",
              "No desenvolvimento: atraso na fala ou nos movimentos, dificuldade de coordenação e de equilíbrio",
              "Na aprendizagem e no comportamento: dificuldade de memória, de atenção e de entender consequências, impulsividade e dificuldade na escola e com regras",
              "Em outros órgãos: alterações no coração, nos rins, nos ossos e nas articulações, na visão ou na audição",
            ],
          },
          p("Alguns sinais aparecem já no nascimento, como os do rosto e do peso. Outros só ficam claros quando a criança cresce e começa a falar, a brincar e a ir pra escola."),
        ],
      },
      {
        titulo: "Como é feito o diagnóstico",
        blocos: [
          p("Não existe um exame de sangue ou de imagem que confirme a síndrome. O diagnóstico é clínico: um médico, geralmente o pediatra, o neuropediatra ou o geneticista, junta o que observa no rosto, no crescimento e no desenvolvimento com a informação sobre o álcool na gestação."),
          p("Ele costuma ser feito por uma equipe, com avaliações de psicólogo, fonoaudiólogo e outros profissionais, e não é simples. Os traços do rosto ficam mais suaves com a idade, outras condições podem parecer com a síndrome, e muitas vezes ninguém pergunta sobre a bebida na gravidez. Por isso, muitos casos nunca são diagnosticados."),
          p("Contar à equipe que houve álcool na gestação não é confessar uma culpa. É uma informação de saúde que ajuda a entender o que a criança precisa."),
        ],
      },
      {
        titulo: "O tratamento e o acompanhamento",
        blocos: [
          p("A síndrome alcoólica fetal não tem cura, e as alterações no cérebro não desaparecem. Mas o acompanhamento faz muita diferença na vida da criança, e quanto antes ele começa, melhor, de preferência antes dos 6 anos."),
          p("O cuidado é montado de acordo com o que cada criança precisa, e pode incluir:"),
          {
            tipo: "lista",
            itens: [
              "Fonoaudiologia, pra fala e linguagem",
              "Terapia ocupacional e fisioterapia, pra coordenação e autonomia no dia a dia",
              "Psicólogo, pra comportamento, emoções e apoio à família",
              "Acompanhamento do pediatra, com atenção ao crescimento, à alimentação e aos outros órgãos",
              "Apoio na escola, com adaptações e atendimento educacional especializado quando for o caso",
              "Remédios, em alguns casos, pra sintomas como desatenção e agitação, sempre com avaliação médica",
            ],
          },
          p("Uma rotina previsível, regras simples e explicadas com calma e um ambiente estável costumam ajudar bastante. Quem cuida também precisa de apoio: cuidar de uma criança com a síndrome cansa, e pedir ajuda faz parte do cuidado."),
        ],
      },
      {
        titulo: "Se você bebeu antes de saber da gravidez",
        blocos: [
          p("Isso acontece com muita gente, porque muitas gestações não são planejadas e a gravidez pode levar semanas pra ser percebida. Ter bebido nesse período não significa que o bebê vai ter a síndrome."),
          p("O que ajuda agora é parar de beber assim que souber, ou buscar apoio pra isso, e contar à equipe do pré-natal quanto e por quanto tempo você bebeu. Com essa informação, eles acompanham a gestação com mais atenção. Culpa não protege o bebê. Cuidado, sim."),
        ],
      },
      {
        titulo: "Se você está grávida e não consegue parar de beber",
        blocos: [
          p("Você não está sozinha, e isso não faz de você uma mãe ruim. A relação com a bebida pode ser difícil de mudar, mesmo quando a gente quer muito, e a gravidez pode trazer ainda mais ansiedade."),
          p("Se você bebe todos os dias ou em grande quantidade, não pare de uma vez por conta própria. A abstinência de álcool pode causar tremor, suor, ansiedade forte e, em alguns casos, convulsão, o que é perigoso pra você e pro bebê. O mais seguro é parar com acompanhamento médico. [Ler sobre sintomas de abstinência](/blog/sintomas-de-abstinencia)"),
          p("Conte à equipe do pré-natal, procure o [CAPS AD](/blog/caps-ad), que atende pelo SUS sem encaminhamento, ou um psiquiatra. Enquanto isso, cada dose a menos já diminui o risco pro bebê. Diminuir também é cuidado, e você merece apoio durante todo o caminho. [Ler sobre como parar de beber](/blog/como-parar-de-beber)"),
          p("Se você tem um parceiro ou parceira, ele ou ela pode ajudar não bebendo perto de você e evitando levar bebida pra casa nesse período."),
        ],
      },
      {
        titulo: "A síndrome alcoólica fetal em adultos",
        blocos: [
          p("Muita gente com a síndrome chega à vida adulta sem diagnóstico. Na idade adulta, ela pode aparecer como dificuldade de memória, de organização e de planejamento, problemas pra manter estudo ou trabalho, impulsividade e mais risco de ansiedade, depressão e uso de álcool e outras drogas."),
          p("O diagnóstico em adultos é mais difícil, mas é possível, e entender a própria história costuma trazer alívio. Terapia, apoio pra organizar a rotina e cuidado com a saúde mental ajudam em qualquer idade."),
        ],
      },
      {
        titulo: "O álcool na amamentação",
        blocos: [
          p("O álcool também passa pro leite materno. O mais seguro é não beber enquanto amamenta. Se beber, a orientação de órgãos de saúde é esperar pelo menos 2 horas depois de cada dose antes de amamentar. Tirar o leite e jogar fora não faz o álcool sair mais rápido do corpo."),
          p("E a cerveja preta não aumenta a produção de leite. Esse é um mito antigo."),
        ],
      },
      {
        titulo: "Onde buscar apoio",
        blocos: [
          p("Se você está grávida e preocupada com a bebida, a equipe do pré-natal, na Unidade Básica de Saúde ou no seu médico, é o primeiro lugar pra conversar. O [CAPS AD](/blog/caps-ad) atende quem tem uma relação difícil com o álcool, pelo SUS, sem encaminhamento."),
          p("Se você cuida de uma criança com suspeita da síndrome, o pediatra da Unidade Básica de Saúde pode avaliar e encaminhar para especialistas e para os serviços de reabilitação do SUS."),
          p("Na Margem, a consulta com psiquiatra custa de R$ 130 a R$ 320, e a sessão com psicólogo, de R$ 75 a R$ 250. Tudo online, e você escolhe o valor dentro da faixa. O psiquiatra pode ajudar a parar ou diminuir a bebida com segurança, e o psicólogo pode cuidar da ansiedade, da culpa e do cansaço de quem cuida. O que você conta fica em sigilo. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
          p("Os Alcoólicos Anônimos têm reuniões presenciais e online, sem custo, e familiares encontram apoio no Al-Anon. [Ver serviços públicos presenciais e online](/redes-de-apoio) [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188. Numa emergência de saúde, o SAMU atende no 192."),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Quais os sintomas da síndrome alcoólica fetal?",
        resposta:
          "Os mais comuns são olhos que parecem pequenos, lábio superior fino e sulco entre o nariz e a boca liso, crescimento menor que o esperado, atraso na fala e nos movimentos e dificuldades de memória, atenção e aprendizagem. Os sinais variam muito de uma criança pra outra.",
      },
      {
        pergunta: "Como saber se o bebê tem síndrome alcoólica fetal?",
        resposta:
          "Só uma avaliação médica pode dizer. Alguns sinais aparecem no nascimento, como os do rosto e o baixo peso, e outros só ficam claros com o crescimento. Se houve álcool na gestação, conte ao pediatra, pra que ele acompanhe o desenvolvimento com atenção.",
      },
      {
        pergunta: "Como é feito o diagnóstico da síndrome alcoólica fetal?",
        resposta:
          "Não existe exame de sangue ou de imagem que confirme. O médico junta o que observa no rosto, no crescimento e no desenvolvimento com a informação sobre o álcool na gestação, muitas vezes com a ajuda de uma equipe com psicólogo e fonoaudiólogo.",
      },
      {
        pergunta: "Síndrome alcoólica fetal tem cura?",
        resposta:
          "Não. As alterações no cérebro acompanham a pessoa pela vida toda. Mas o acompanhamento com fonoaudiólogo, terapeuta ocupacional, psicólogo e apoio na escola faz muita diferença, principalmente quando começa cedo.",
      },
      {
        pergunta: "Qual é o tratamento para a síndrome alcoólica fetal?",
        resposta:
          "Não existe um remédio que trate a síndrome. O cuidado é montado pra cada criança, com terapias, acompanhamento do pediatra, apoio na escola e, em alguns casos, remédio pra sintomas como desatenção e agitação.",
      },
      {
        pergunta: "Uma taça de vinho na gravidez faz mal?",
        resposta:
          "Não se sabe qual quantidade é segura, por isso a orientação é não beber nada na gravidez. Se você bebeu, não precisa entrar em pânico: conte à equipe do pré-natal e evite beber daqui pra frente.",
      },
      {
        pergunta: "Bebi antes de saber que estava grávida. E agora?",
        resposta:
          "Isso é muito comum e não significa que o bebê vai ter a síndrome. Pare de beber assim que puder, ou busque apoio pra isso, e conte à equipe do pré-natal quanto você bebeu, pra que eles acompanhem a gestação com mais atenção.",
      },
      {
        pergunta: "A síndrome alcoólica fetal aparece em adultos?",
        resposta:
          "Ela acompanha a pessoa pela vida, e muita gente chega à idade adulta sem diagnóstico. Pode aparecer como dificuldade de memória, de organização e de manter estudo ou trabalho. O diagnóstico em adultos é possível, e terapia e apoio ajudam em qualquer idade.",
      },
      {
        pergunta: "Se o pai bebe, o bebê pode ter síndrome alcoólica fetal?",
        resposta:
          "A síndrome é causada pelo álcool que chega ao bebê durante a gestação, pelo sangue de quem está grávida. Pesquisas ainda estudam se o álcool do pai antes da gravidez afeta o bebê de outras formas. O parceiro pode ajudar muito não bebendo junto durante a gestação.",
      },
    ],
    imagem: true,
    imagemCard: true,
    imagemAlt:
      "Uma gestante com a mão sobre a barriga conversa com uma profissional de saúde de jaleco, sentadas num consultório claro, com plantas e janela ao fundo.",
    // As cabeças ficam perto do alto do recorte: ancorado no centro, o card cortava os rostos.
    posicaoDaFotoDoCard: "center top",
  },
  // Guia "burnout sintomas" (15/12/2026, tarefa diária), escrito depois da pesquisa dos 10 primeiros do Google
  // (docs/pesquisas-blog/burnout.md). Formato dos títulos: perguntas (o anterior, sindrome-alcoolica-fetal, usou
  // afirmativos). Fatos conferidos contra a OMS (três dimensões, só contexto de trabalho, fenômeno ocupacional), o
  // Ministério da Saúde (sinais, causa principal, quem diagnostica, psicoterapia e remédio, um a três meses ou mais) e
  // a Agência Gov/INSS (15 dias pela empresa, Meu INSS, 135). Estabilidade no emprego ficou de fora por falta de fonte
  // oficial. Sinais de abstinência conferidos contra o guia de sintomas de abstinência. Mesma exceção de copy dos
  // outros guias.
  {
    slug: "burnout",
    publicadoEm: "2026-12-15",
    atualizadoEm: "2026-12-15",
    title: "Burnout: sintomas, sinais no corpo e o que fazer | Margem",
    descricao:
      "Quais são os sintomas de burnout no corpo, nas emoções e no trabalho, como diferenciar de cansaço e depressão, como funciona o afastamento e onde buscar apoio, inclusive pelo SUS.",
    h1: "Burnout: quais são os sintomas e o que dá pra fazer",
    abertura:
      "Você dorme e acorda cansado. O fim de semana passa e não recarrega nada. Uma mensagem do trabalho já aperta o peito, e coisas simples começaram a parecer enormes. Se isso soa familiar, não é preguiça nem fraqueza, e faz sentido querer entender o que está acontecendo.\n\nNeste guia, a gente explica quais são os sintomas de burnout, como ele se diferencia do cansaço comum e da depressão, o que dá pra fazer agora, mesmo quando parar de trabalhar não é uma opção, e como funciona o afastamento. No fim, mostramos onde buscar apoio, inclusive pelo SUS.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    carrosselAposSecoes: 3,
    secoes: [
      {
        titulo: "O que é burnout?",
        blocos: [
          p("Burnout, ou síndrome do esgotamento profissional, é o resultado de um estresse no trabalho que dura muito tempo e não encontra saída. A Organização Mundial da Saúde descreve três partes que costumam aparecer juntas:"),
          {
            tipo: "lista",
            itens: [
              "Esgotamento: a sensação de estar sem energia nenhuma",
              "Distância do trabalho: indiferença, irritação ou negatividade com algo que antes importava",
              "Queda no rendimento: a impressão de que nada do que você faz funciona ou tem valor",
            ],
          },
          p("A palavra burnout fala especificamente do trabalho. Um esgotamento parecido pode vir do cuidado com a família, dos estudos ou de outras situações, e merece o mesmo cuidado, mesmo que o nome seja outro."),
        ],
      },
      {
        titulo: "Quais são os sintomas de burnout?",
        blocos: [
          p("Os sinais costumam começar leves e crescer aos poucos. Por isso muita gente só percebe quando já está no limite. Eles aparecem em lugares diferentes da vida:"),
          {
            tipo: "lista",
            itens: [
              "No corpo: cansaço que não passa, dor de cabeça frequente, dores musculares, problemas no estômago ou no intestino, coração acelerado, pressão alta",
              "No sono e na alimentação: insônia, sono que não descansa, comer muito mais ou muito menos que o habitual",
              "Nas emoções: irritação, mudanças de humor, sensação de fracasso, insegurança, desesperança",
              "Na cabeça: dificuldade de se concentrar, esquecimentos, demora pra decidir coisas simples",
              "Na convivência: vontade de se isolar, falta de paciência com colegas, amigos e família",
              "No trabalho: aperto no peito antes de começar o dia, indiferença, muito esforço pra fazer o que antes era simples",
            ],
          },
          p("Ninguém precisa ter todos esses sinais, e nenhum deles, sozinho, quer dizer burnout. Vários aparecem também na depressão, na ansiedade, na anemia e em alterações da tireoide. Uma lista ajuda a perceber que algo não vai bem. Quem pode dizer o que é, é um profissional."),
        ],
      },
      {
        titulo: "É burnout, cansaço ou depressão?",
        blocos: [
          p("Os três podem se parecer, e podem acontecer ao mesmo tempo. Alguns pontos ajudam a conversar sobre isso numa consulta:"),
          {
            tipo: "tabela",
            legenda: "Como cansaço comum, burnout e depressão costumam se diferenciar",
            colunas: ["Ponto", "Cansaço comum", "Burnout", "Depressão"],
            linhas: [
              ["De onde costuma vir", "De um período mais puxado", "De um estresse longo no trabalho", "De vários fatores, com ou sem relação com o trabalho"],
              ["O que acontece com o descanso", "Melhora depois de dormir e folgar", "Uma folga curta não costuma bastar", "O descanso, sozinho, não costuma resolver"],
              ["Onde pesa", "No corpo, por alguns dias", "Principalmente na relação com o trabalho, e pode se espalhar", "Na vida como um todo, inclusive no que antes dava prazer"],
            ],
          },
          p("A tabela é só um ponto de partida. Burnout sem cuidado pode levar a uma depressão, e quem já vivia com depressão ou ansiedade pode piorar com a pressão do trabalho. Você não precisa saber o nome certo antes de pedir ajuda."),
        ],
      },
      {
        titulo: "Como é uma crise de burnout?",
        blocos: [
          p("Crise de burnout não é um termo médico, mas muita gente usa pra falar do dia em que o corpo trava. Pode ser um choro que não para, não conseguir levantar ou abrir o computador, um branco no meio de uma tarefa conhecida, coração disparado, falta de ar ou tremor."),
          p("Se isso acontecer, algumas coisas podem ajudar na hora:"),
          {
            tipo: "lista",
            itens: [
              "Sair por alguns minutos do lugar ou da tarefa, se der",
              "Soltar o ar devagar, mais devagar do que puxou, algumas vezes",
              "Beber água e sentar ou encostar em algum lugar firme",
              "Avisar uma pessoa de confiança, mesmo com uma mensagem curta",
              "Deixar as decisões grandes, como pedir demissão, pra um momento de mais calma",
            ],
          },
          p("Dor forte no peito, falta de ar que não melhora, desmaio ou confusão precisam de atendimento na hora. Não dá pra saber sozinho se é ansiedade ou um problema no coração. Ligue para o SAMU no 192 ou vá a um pronto atendimento."),
        ],
      },
      {
        titulo: "O que causa o burnout?",
        blocos: [
          p("O excesso de trabalho é a principal causa, mas não a única. Também pesam metas impossíveis, pouca autonomia, falta de reconhecimento, assédio, injustiça, medo de perder o emprego e jornadas que não terminam quando o expediente acaba."),
          p("Ele é mais conhecido entre quem trabalha sob pressão e cuidando de outras pessoas, como profissionais de saúde, professores e policiais. Mas pode acontecer em qualquer trabalho, com ou sem carteira assinada, inclusive com quem faz entrega, atende público ou soma dois empregos."),
          p("Por isso a gente não acredita que burnout seja falta de organização ou de resiliência. Dormir melhor e se exercitar ajuda, mas não conserta sozinho uma carga que ninguém aguentaria. O trabalho também precisa mudar."),
        ],
      },
      {
        titulo: "E quando a bebida ou outra substância vira o jeito de aguentar?",
        blocos: [
          p("Beber pra desligar a cabeça no fim do dia, usar estimulante pra render ou tomar calmante pra conseguir dormir é mais comum do que parece. Faz sentido buscar alívio quando o corpo está no limite. O problema é que esse alívio dura pouco e pode piorar o que já estava difícil."),
          p("O álcool deixa o sono mais leve e tende a aumentar a ansiedade no dia seguinte. Estimulantes escondem o cansaço, mas não devolvem o descanso. E calmante sem acompanhamento pode trazer tolerância e dependência, além de ser perigoso junto com álcool. [Ler sobre ansiedade e álcool](/blog/ansiedade-e-alcool) [Ler sobre o clonazepam](/blog/clonazepam)"),
          p("Se isso está acontecendo com você, vale contar na consulta. Não é motivo pra vergonha, e ajuda o profissional a cuidar do quadro inteiro. Se você bebe todos os dias ou toma calmante há bastante tempo, não pare de uma vez por conta própria: a retirada pode ser perigosa e fica mais segura com orientação médica. [Ler sobre sintomas de abstinência](/blog/sintomas-de-abstinencia)"),
        ],
      },
      {
        titulo: "Como é feito o diagnóstico?",
        blocos: [
          p("Não existe exame de sangue ou de imagem que mostre burnout. O diagnóstico é feito numa conversa clínica, com psicólogo ou psiquiatra, sobre os sintomas, há quanto tempo eles aparecem e como está o trabalho. O médico pode pedir exames pra descartar outras causas de cansaço."),
          p("Testes da internet podem ajudar a organizar o que você sente, mas não dão diagnóstico. Antes da consulta, pode ser útil anotar quando os sinais começaram, o que piora, o que alivia, como anda o sono e o que mudou no trabalho nesse período."),
        ],
      },
      {
        titulo: "Como é o tratamento?",
        blocos: [
          p("A base costuma ser a psicoterapia. Nela dá pra entender o que levou ao esgotamento, reconhecer limites e pensar no que é possível mudar, no seu ritmo. Em alguns casos, o psiquiatra avalia se um remédio pode ajudar, principalmente quando há depressão, ansiedade ou insônia junto."),
          p("Segundo o Ministério da Saúde, o tratamento costuma fazer efeito entre um e três meses, mas pode levar mais tempo. Cada pessoa tem o seu, e ter dias piores no caminho não significa que você voltou ao começo."),
          p("O cuidado também passa pelo trabalho: rever a carga, as metas, os horários ou a função. Voltar pro mesmo lugar, nas mesmas condições, pode trazer o esgotamento de volta. [Entender o que é terapia e como funciona](/blog/o-que-e-terapia)"),
        ],
      },
      {
        titulo: "O que fazer se não dá pra parar de trabalhar?",
        blocos: [
          p("Nem todo mundo pode tirar férias, se afastar ou trocar de emprego. Se esse é o seu caso, alguns passos pequenos podem aliviar enquanto você busca apoio:"),
          {
            tipo: "lista",
            itens: [
              "Escolher um horário pra silenciar as mensagens do trabalho, mesmo que seja só uma hora antes de dormir",
              "Proteger as pausas que já existem, como a do almoço, longe da tela quando der",
              "Separar o que precisa ser feito hoje do que pode esperar, e avisar quando não couber tudo",
              "Pedir por escrito a definição de prioridades, quando as tarefas não cabem no tempo",
              "Dividir alguma tarefa de casa com quem mora com você",
              "Conversar com colegas de confiança: muitas vezes mais gente está passando pelo mesmo",
            ],
          },
          p("Nada disso é obrigação, nem mais uma meta pra cumprir. Se só um desses cabe na sua semana, já é um começo."),
        ],
      },
      {
        titulo: "Burnout dá direito a afastamento?",
        blocos: [
          p("Pode dar. O que define é a avaliação de que você não está em condições de trabalhar naquele período. O médico pode emitir um atestado com o tempo de afastamento que considera necessário."),
          p("Pra quem tem carteira assinada, a empresa paga os primeiros 15 dias. Se o afastamento passar disso, o pagamento pode ser pedido ao INSS, pelo Meu INSS ou pelo telefone 135. Quem trabalha por conta própria e contribui com o INSS também pode pedir. O INSS analisa os documentos e decide, então guarde atestados, laudos e receitas."),
          p("O burnout está na lista de doenças relacionadas ao trabalho do Ministério da Saúde. Quando a ligação com o trabalho é reconhecida, as regras do benefício são diferentes. O sindicato da sua categoria, a Defensoria Pública ou um advogado trabalhista podem orientar o seu caso. No SUS, os Centros de Referência em Saúde do Trabalhador, os Cerest, também cuidam de doenças ligadas ao trabalho."),
        ],
      },
      {
        titulo: "Como ajudar alguém com burnout?",
        blocos: [
          p("Escutar sem comparar já ajuda muito. Frases como \"todo mundo está cansado\" ou \"é só tirar férias\" costumam afastar quem já está com dificuldade de falar. Você pode dizer o que percebeu, com cuidado, e perguntar como a pessoa está."),
          p("Ajuda prática também conta: preparar uma refeição, cuidar das crianças por uma tarde, procurar junto um lugar pra consulta. A decisão continua sendo da pessoa, e você não precisa dar conta de tudo sozinho."),
        ],
      },
      {
        titulo: "Onde buscar apoio?",
        blocos: [
          p("Não precisa esperar chegar ao limite pra procurar ajuda. Se os sinais duram semanas ou atrapalham o sono, o trabalho ou a convivência, já vale conversar com alguém."),
          p("Pelo SUS, a Unidade Básica de Saúde pode fazer o primeiro acolhimento e indicar o caminho. Os Centros de Atenção Psicossocial, os CAPS, atendem quem está em sofrimento mais intenso. [Ver serviços públicos presenciais e online](/redes-de-apoio)"),
          p("Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Tudo online, e você escolhe o valor dentro da faixa. O que você conta fica em sigilo, e a empresa onde você trabalha não fica sabendo do que foi conversado. [Ver como funciona a terapia a valor social](/blog/terapia-barata) [Ver como funciona a consulta com psiquiatra a valor social](/blog/psiquiatra-barato)"),
          p("Se o cansaço vier junto com pensamentos de não querer mais viver, procure ajuda na hora, sem esperar a consulta. O CVV atende 24 horas pelo 188, sem custo. Numa emergência, o SAMU atende no 192."),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Quais são os 3 pilares da síndrome de burnout?",
        resposta:
          "São as três partes descritas pela Organização Mundial da Saúde: esgotamento ou falta de energia, distância ou negatividade em relação ao trabalho e queda na sensação de que você rende no que faz.",
      },
      {
        pergunta: "Quais são 7 sinais de esgotamento emocional?",
        resposta:
          "Alguns dos mais comuns são cansaço que não passa com descanso, irritação, insônia, dificuldade de concentração, vontade de se isolar, sensação de fracasso e perda de interesse pelo que antes importava. Eles também aparecem em outras condições, então vale conversar com um profissional.",
      },
      {
        pergunta: "Quais são os 12 estágios da síndrome de burnout?",
        resposta:
          "É um modelo que descreve o esgotamento aos poucos, da necessidade de provar valor e trabalhar cada vez mais, passando por deixar de lado o próprio cuidado e se isolar, até o esgotamento completo. Ele ajuda a entender o processo, mas não serve como diagnóstico, e nem todo mundo passa por todas as etapas ou nessa ordem.",
      },
      {
        pergunta: "Quanto tempo dura o burnout?",
        resposta:
          "Varia de pessoa pra pessoa. Segundo o Ministério da Saúde, o tratamento costuma fazer efeito entre um e três meses, mas pode levar mais tempo. As condições de trabalho também pesam nessa recuperação.",
      },
      {
        pergunta: "Burnout é doença?",
        resposta:
          "A Organização Mundial da Saúde descreve o burnout como um fenômeno ligado ao trabalho, e não como uma doença em si. No Brasil, o Ministério da Saúde inclui o burnout na lista de doenças relacionadas ao trabalho. Na prática, é um sofrimento real, que merece cuidado.",
      },
      {
        pergunta: "Qual profissional procurar em caso de burnout?",
        resposta:
          "Psicólogo e psiquiatra são os mais indicados pra avaliar e acompanhar. O psicólogo conduz a terapia, e o psiquiatra avalia se precisa de remédio ou de atestado. Pelo SUS, o primeiro passo pode ser a Unidade Básica de Saúde.",
      },
      {
        pergunta: "Quem tem burnout pode beber?",
        resposta:
          "O álcool pode dar um alívio rápido, mas piora o sono e tende a aumentar a ansiedade no dia seguinte. Com calmante, a mistura é perigosa. Se a bebida virou o jeito de aguentar a rotina, vale falar sobre isso na consulta, sem medo de julgamento.",
      },
    ],
    imagem: true,
    imagemCard: true,
    imagemAlt:
      "Uma mulher de cabelo escuro e cacheado, de camisa clara, sentada perto de uma janela aberta, segura uma xícara e olha para fora. Na mesa de madeira ao lado, um notebook e um caderno fechados e um vaso de planta.",
    // A cabeça fica perto do alto do recorte: ancorado no centro, o card cortava o rosto.
    posicaoDaFotoDoCard: "center top",
  },
  // Guia "alcoolismo é doença" (17/12/2026, tarefa diária), escrito depois da pesquisa dos 10 primeiros do Google
  // (docs/pesquisas-blog/alcoolismo-e-doenca.md). Formato dos títulos: afirmativo (o anterior, burnout, usou
  // perguntas). Fatos conferidos contra o NIAAA (transtorno por uso de álcool, leve, moderado e grave, genética perto
  // de 60%, fatores de risco, tratamento), a CID-10 (F10, F10.1 e F10.2), a CID-11 (6C40), o CFM (CID no atestado só
  // com autorização) e o TST (Súmula 443 e decisões nos dois sentidos, por isso a parte de trabalho não promete
  // resultado). INSS conferido contra os guias de CAPS AD e burnout. Remédios e abstinência conferidos contra os guias
  // existentes. Mesma exceção de copy dos outros guias.
  {
    slug: "alcoolismo-e-doenca",
    publicadoEm: "2026-12-17",
    atualizadoEm: "2026-12-17",
    title: "Alcoolismo é doença? O que diz a medicina, CID e tratamento | Margem",
    descricao:
      "Sim, o alcoolismo é reconhecido como doença. Entenda por que não é falta de força de vontade, qual é o CID, o peso da genética, o que muda no trabalho e no INSS e onde buscar apoio.",
    h1: "Alcoolismo é doença: o que isso quer dizer e o que muda na prática",
    abertura:
      "Sim, o alcoolismo é reconhecido como doença pela Organização Mundial da Saúde e pela medicina. Talvez você tenha vindo confirmar isso depois de ouvir que é falta de vergonha ou de força de vontade. Talvez esteja pensando na própria relação com a bebida, ou tentando entender alguém que ama.\n\nNeste guia, a gente explica o que significa dizer que é uma doença, qual é o CID, quanto pesa a genética e o que muda no tratamento, no trabalho e no INSS. Também falamos do que essa palavra não quer dizer, porque ninguém se resume a um diagnóstico. No fim, mostramos onde buscar apoio, inclusive pelo SUS.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    carrosselAposSecoes: 3,
    secoes: [
      {
        titulo: "Por que o alcoolismo é considerado doença",
        blocos: [
          p("Porque ele muda o funcionamento do corpo e do cérebro, tem sinais que os profissionais conseguem reconhecer, traz prejuízos à saúde e tem tratamento. A Organização Mundial da Saúde inclui a dependência de álcool na Classificação Internacional de Doenças, a mesma lista que reúne a asma, a depressão e o diabetes."),
          p("Com o uso repetido, o álcool mexe com as áreas do cérebro ligadas ao prazer, ao estresse e ao controle. Aos poucos, a bebida pode ocupar o lugar de outras coisas que faziam bem, e ficar sem ela passa a trazer mal-estar. Por isso, querer parar e conseguir parar são coisas diferentes."),
          p("Hoje, muitos profissionais preferem o nome transtorno por uso de álcool, que pode ser leve, moderado ou grave. Ele mostra que não existe uma linha única separando quem tem e quem não tem um problema, e que dá pra cuidar em qualquer ponto do caminho. [Ler sobre as palavras alcoólico, alcoólatra e alcoolista](/blog/alcoolico-ou-alcoolatra)"),
        ],
      },
      {
        titulo: "Não é falta de força de vontade",
        blocos: [
          p("Muita gente que bebe demais já prometeu parar, e prometeu de verdade. Quando não consegue, ouve que é fraqueza, e a vergonha vira mais um motivo pra esconder a bebida e adiar a ajuda."),
          p("Ninguém escolhe perder o controle. A vontade de mudar ajuda, mas ela funciona melhor com cuidado, informação e gente por perto. Também pesam o lugar onde a pessoa vive, o trabalho, o dinheiro, as perdas e o acesso a um serviço de saúde."),
          p("Reconhecer a doença não apaga o que aconteceu. Quem convive pode ter se machucado, e essa dor também é real. Dá pra entender que existe uma doença e, ao mesmo tempo, colocar limites pra se proteger."),
        ],
      },
      {
        titulo: "Os sinais que os profissionais observam",
        blocos: [
          p("O diagnóstico vem de uma conversa sobre os últimos 12 meses, e não de um exame de sangue. O que conta não é só a quantidade, mas o que a bebida tem feito na vida da pessoa. Alguns dos sinais são:"),
          {
            tipo: "lista",
            itens: [
              "Beber mais, ou por mais tempo, do que tinha planejado",
              "Querer diminuir ou parar e não conseguir",
              "Sentir uma vontade muito forte de beber",
              "Precisar de mais bebida pra sentir o mesmo efeito",
              "Ter tremor, suor, enjoo ou ansiedade quando o efeito passa",
              "Continuar bebendo mesmo com problemas na saúde, em casa ou no trabalho",
              "Deixar de lado coisas que antes eram importantes",
            ],
          },
          p("A partir de dois sinais no mesmo ano, vale uma avaliação com um profissional. Você não precisa ter todos, nem esperar piorar. [Ler os sinais com mais calma](/blog/como-saber-se-sou-alcoolatra)"),
        ],
      },
      {
        titulo: "O CID do alcoolismo",
        blocos: [
          p("CID é a sigla da Classificação Internacional de Doenças, com os códigos que aparecem em laudos, atestados e pedidos de benefício. Os mais comuns quando o assunto é álcool são:"),
          {
            tipo: "tabela",
            legenda: "Códigos da CID ligados ao uso de álcool",
            colunas: ["Código", "O que quer dizer"],
            linhas: [
              ["F10 (CID-10)", "Transtornos mentais e comportamentais devidos ao uso de álcool. É o grupo inteiro"],
              ["F10.1 (CID-10)", "Uso nocivo: a bebida já causou algum dano à saúde, sem um quadro de dependência"],
              ["F10.2 (CID-10)", "Síndrome de dependência, o que no dia a dia se chama de alcoolismo"],
              ["6C40 (CID-11)", "Transtornos devidos ao uso de álcool, na versão mais nova da lista"],
            ],
          },
          p("O Brasil ainda usa a CID-10, e o Ministério da Saúde prevê começar a usar a CID-11 em janeiro de 2027."),
          p("Uma informação que protege você: o médico só pode colocar o CID no atestado com a sua autorização. Se não quiser que a empresa saiba o motivo, pode pedir o atestado sem o código."),
        ],
      },
      {
        titulo: "O peso da genética",
        blocos: [
          p("A genética influencia, mas não decide sozinha. Estudos com famílias e gêmeos calculam que ela explica por volta de metade do risco, e o instituto americano que pesquisa o álcool fala em cerca de 60%. Esse número vale pra população, não pra uma pessoa: não quer dizer que você tem 60% de chance de ter a doença."),
          p("Ter pai, mãe ou irmão com alcoolismo aumenta o risco, e muita gente com esse histórico nunca desenvolve o problema. Também pesam começar a beber cedo, passar por traumas, viver com depressão ou ansiedade e estar em lugares onde se bebe muito. [Ler sobre ansiedade e álcool](/blog/ansiedade-e-alcool)"),
          p("Se existe histórico na sua família, saber disso ajuda a prestar atenção no próprio ritmo. É uma informação de cuidado, não um destino."),
        ],
      },
      {
        titulo: "Doença crônica não é sentença",
        blocos: [
          p("Crônica quer dizer que pode durar bastante tempo e pedir acompanhamento, como a pressão alta. Por isso, muitos profissionais não falam em cura definitiva. Mas falam, e muito, em melhora: muita gente volta a ter saúde, vínculos e planos."),
          p("Você também pode ler por aí que o alcoolismo é sempre progressivo e fatal. Sem cuidado, ele pode se agravar e trazer riscos sérios. Só que esse não é o único caminho possível, e casos leves e moderados também podem mudar."),
          p("Se a pessoa volta a beber depois de um tempo, isso não apaga o que ela construiu. É um sinal de que o cuidado precisa de ajuste. [Ler sobre recaída](/blog/recaida)"),
        ],
      },
      {
        titulo: "O tratamento e as metas possíveis",
        blocos: [
          p("Reconhecer como doença muda a pergunta: em vez de \"por que você não para?\", ela vira \"do que você precisa?\". O cuidado pode juntar:"),
          {
            tipo: "lista",
            itens: [
              "Terapia, pra entender o lugar da bebida na sua vida e encontrar outras saídas",
              "Avaliação médica, com remédio quando fizer sentido, sempre com receita",
              "Grupos de apoio, como os Alcoólicos Anônimos, pra quem se identifica com eles",
              "Apoio pra família e pra quem convive",
              "Cuidado com o resto da vida: sono, comida, renda, moradia e companhia",
            ],
          },
          p("Muitos textos dizem que só a abstinência serve. Ela é o caminho mais seguro pra muita gente, principalmente em quadros graves, na gravidez ou com doença no fígado. Mas a Margem acredita que o cuidado começa de onde a pessoa está. Diminuir, comer antes de beber, não dirigir e ter dias sem álcool também protegem, e ninguém precisa prometer parar pra sempre pra merecer ajuda. [Ler sobre redução de danos](/blog/reducao-de-danos) [Ler sobre remédios usados no tratamento](/blog/remedio-para-alcoolatra)"),
          p("Um cuidado importante: se você bebe todos os dias ou em grande quantidade, não pare de uma vez por conta própria. A abstinência de álcool pode causar convulsão e confusão mental, e precisa de acompanhamento médico. [Ler sobre sintomas de abstinência](/blog/sintomas-de-abstinencia)"),
        ],
      },
      {
        titulo: "Alcoolismo e trabalho",
        blocos: [
          p("A lei trabalhista ainda cita a embriaguez habitual ou em serviço como motivo de justa causa. Ao mesmo tempo, a Justiça do Trabalho tem muitas decisões que tratam a dependência de álcool como doença, e não como falta de disciplina."),
          p("O Tribunal Superior do Trabalho também presume que é discriminatória a demissão de quem tem uma doença grave que gera estigma, e já aplicou isso a casos de alcoolismo. Não é automático: existem decisões contrárias, por exemplo quando a empresa não sabia da doença ou quando a pessoa ficou meses sem dar notícia."),
          p("Se isso está acontecendo com você, guarde laudos, receitas, atestados e mensagens, e procure orientação antes de assinar qualquer coisa. O sindicato da categoria, a Defensoria Pública da União ou um advogado trabalhista podem olhar o seu caso."),
        ],
      },
      {
        titulo: "Alcoolismo e INSS",
        blocos: [
          p("Não existe um benefício só pro alcoolismo, e o diagnóstico, sozinho, não garante o pagamento. O que o INSS avalia é se a pessoa está sem condições de trabalhar naquele período."),
          p("Quem contribui com o INSS pode pedir o benefício por incapacidade temporária, pelo Meu INSS ou pelo telefone 135. Em geral, são exigidas 12 contribuições antes do pedido, e existem exceções. Laudo, receitas e relatório do serviço onde você se trata ajudam a mostrar a situação. O CAPS AD pode fornecer esse relatório, e o CRAS orienta sobre os benefícios da assistência social."),
        ],
      },
      {
        titulo: "Como conversar com quem você ama",
        blocos: [
          p("Saber que é uma doença ajuda a trocar a acusação pela conversa. Ainda assim, dizer \"você está doente\" no meio de uma briga costuma fechar a porta. Funciona melhor escolher um momento em que a pessoa não bebeu, contar o que você viu e como aquilo afetou você, e perguntar como ela está."),
          p("Você não causou a doença e não consegue controlar a bebida de outra pessoa. Alguns textos sugerem deixar que ela sofra as consequências pra aprender. A gente prefere outro caminho: não precisar mentir nem resolver tudo por ela, mas continuar cuidando da segurança e deixando a porta aberta. [Ler como ajudar uma pessoa que bebe demais](/blog/como-ajudar-alcoolatra)"),
          p("Se há agressão ou ameaça, a doença não justifica a violência. A sua segurança vem primeiro: o Ligue 180 orienta mulheres em situação de violência, e o 190 atende emergências."),
        ],
      },
      {
        titulo: "Onde buscar apoio",
        blocos: [
          p("Pelo SUS, o [CAPS AD](/blog/caps-ad) atende quem tem uma relação difícil com o álcool, sem encaminhamento, e a Unidade Básica de Saúde pode fazer a primeira avaliação. [Ver serviços públicos presenciais e online](/redes-de-apoio)"),
          p("Os Alcoólicos Anônimos têm reuniões presenciais e online, sem custo, e familiares encontram apoio no Al-Anon. [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
          p("Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Tudo online, e você escolhe o valor dentro da faixa. O que você conta fica em sigilo. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188. Convulsão, confusão mental, desmaio ou dificuldade pra respirar são emergência: ligue para o SAMU no 192."),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Por que o alcoolismo é considerado doença?",
        resposta:
          "Porque altera o funcionamento do cérebro e do corpo, tem sinais reconhecíveis, causa prejuízos à saúde e tem tratamento. A Organização Mundial da Saúde inclui a dependência de álcool na Classificação Internacional de Doenças.",
      },
      {
        pergunta: "Qual é o CID do alcoolismo?",
        resposta:
          "Na CID-10, usada hoje no Brasil, a dependência de álcool é o F10.2, dentro do grupo F10. Na CID-11, os transtornos ligados ao álcool ficam no código 6C40. O médico só pode colocar o CID no atestado com a sua autorização.",
      },
      {
        pergunta: "Alcoolismo é doença mental?",
        resposta:
          "Ele está no capítulo dos transtornos mentais e comportamentais da CID-10, e também afeta o corpo, como o fígado, o coração e os nervos. Isso não quer dizer perder a razão: quer dizer que o cuidado pode envolver psicólogo, psiquiatra e outros profissionais de saúde.",
      },
      {
        pergunta: "Alcoolismo é genético ou hereditário?",
        resposta:
          "A genética aumenta o risco, mas não decide sozinha. Ela responde por algo perto de metade do risco, e o resto vem do ambiente, da história de vida e da saúde mental. Ter um familiar com alcoolismo não significa que você vai ter.",
      },
      {
        pergunta: "Tem cura para o alcoolismo?",
        resposta:
          "Muitos profissionais preferem não falar em cura definitiva, porque a vontade de beber pode voltar em alguns momentos. Mas existe tratamento, e muita gente consegue parar ou diminuir e viver bem. Não dá pra prometer um prazo, porque cada pessoa tem o seu caminho.",
      },
      {
        pergunta: "Quais são 3 sintomas do alcoolismo?",
        resposta:
          "Três dos mais comuns são não conseguir controlar quanto bebe, precisar de mais bebida pra sentir o mesmo efeito e ter mal-estar, como tremor e suor, quando fica sem beber. Só uma avaliação profissional pode dizer se é um transtorno.",
      },
      {
        pergunta: "Quais são os tipos de alcoólatras?",
        resposta:
          "Não existe uma lista oficial de tipos de pessoa. Os profissionais falam em transtorno por uso de álcool leve, moderado ou grave, de acordo com quantos sinais apareceram nos últimos 12 meses.",
      },
      {
        pergunta: "Alcoolismo dá direito a benefício do INSS?",
        resposta:
          "Pode dar, se a pessoa contribui com o INSS e fica comprovado que ela está sem condições de trabalhar naquele período. O diagnóstico sozinho não basta. O pedido é feito pelo Meu INSS ou pelo telefone 135.",
      },
    ],
    imagem: true,
    imagemCard: true,
    imagemAlt:
      "Um homem negro de cabelo grisalho e camisa cinza e uma mulher mais jovem, de cabelo cacheado preso, conversam sentados num banco de madeira. Ela apoia a mão no ombro dele. Ao fundo, plantas e a entrada de um prédio térreo com rampa.",
    // As cabeças ficam perto do alto do recorte: ancorado no centro, o card cortava os rostos.
    posicaoDaFotoDoCard: "center top",
  },
  // Guia "sintomas de depressão" (18/12/2026, tarefa diária), escrito depois da pesquisa dos 10 primeiros do Google
  // (docs/pesquisas-blog/sintomas-de-depressao.md). Formato dos títulos: perguntas (o anterior, alcoolismo-e-doenca,
  // usou afirmativos). Fatos conferidos contra a CID-11 e o DSM-5 como resumidos pelo Einstein e pelo BMJ (duas
  // semanas, humor deprimido ou perda de interesse, sinais no corpo e na cabeça), com cautela nos tipos. Antidepressivo
  // e parar de uma vez conferidos contra o guia de sintomas de abstinência. Sem números de prevalência, por falta de
  // fonte atual firme. Mesma exceção de copy dos outros guias.
  {
    slug: "sintomas-de-depressao",
    publicadoEm: "2026-12-18",
    atualizadoEm: "2026-12-18",
    title: "Sintomas de depressão: sinais no humor, no corpo e o que fazer | Margem",
    descricao:
      "Quais são os sintomas de depressão nas emoções, no corpo e no dia a dia, como ela aparece quando não parece tristeza, como é o diagnóstico e onde buscar apoio, inclusive pelo SUS.",
    h1: "Sintomas de depressão: como reconhecer e o que dá pra fazer",
    abertura:
      "Talvez faça semanas que nada tem graça. Levantar da cama pesa, a cabeça não acompanha e você se pega pensando se isso é só uma fase. Ou talvez seja alguém que você ama que mudou, e você não sabe bem como chegar perto. Querer entender o que está acontecendo já é um cuidado.\n\nNeste guia, a gente explica quais são os sintomas de depressão, como ela pode aparecer quando não parece tristeza, a diferença pra uma tristeza comum e como é o diagnóstico e o tratamento. No fim, mostramos onde buscar apoio, inclusive pelo SUS.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    carrosselAposSecoes: 3,
    secoes: [
      {
        titulo: "O que é depressão?",
        blocos: [
          p("Depressão é uma condição de saúde que muda o humor, o jeito de pensar e o funcionamento do corpo por um tempo longo. Ela não é frescura, preguiça nem falta de fé, e não depende de ter um motivo claro. Pode acontecer com qualquer pessoa, em qualquer idade, mesmo quando a vida parece estar indo bem por fora."),
          p("Ela tem tratamento, e muita gente melhora com acompanhamento. O caminho de cada pessoa é diferente, e não existe um tempo certo pra isso."),
        ],
      },
      {
        titulo: "Quais são os sintomas de depressão?",
        blocos: [
          p("Os profissionais olham principalmente pra dois sinais: um humor triste, vazio ou sem esperança, e a perda de interesse ou de prazer no que antes fazia bem. Pelo menos um deles costuma estar presente quase todos os dias, por duas semanas ou mais. Junto, podem aparecer outros:"),
          {
            tipo: "lista",
            itens: [
              "Nas emoções: tristeza que não passa, sensação de vazio, irritação, culpa exagerada, sensação de não ter valor",
              "Na cabeça: dificuldade de se concentrar, esquecimentos, demora pra decidir coisas simples, pensamentos negativos sobre si e sobre o futuro",
              "No corpo: cansaço que não melhora com descanso, corpo lento ou, ao contrário, inquieto, dores sem causa clara",
              "No sono e no apetite: insônia, acordar muito cedo ou dormir demais, comer bem menos ou bem mais que o habitual",
              "Na convivência: vontade de se isolar, perder o interesse por encontros e conversas",
              "Pensamentos de morte ou de não querer mais viver",
            ],
          },
          p("Ninguém precisa ter todos esses sinais, e nenhum deles, sozinho, quer dizer depressão. Os sintomas também podem ir e voltar ao longo dos dias, com momentos um pouco melhores no meio. Uma lista ajuda a perceber que algo não vai bem. Quem pode dizer o que é, é um profissional."),
          p("Se aparecerem pensamentos de morte, não espere a consulta. O CVV atende 24 horas pelo 188, sem custo."),
        ],
      },
      {
        titulo: "Quais são os sintomas físicos da depressão?",
        blocos: [
          p("A depressão também mora no corpo, e às vezes é por ele que ela se anuncia primeiro. Cansaço que deixa tarefas simples, como tomar banho, exaustivas. Dor de cabeça, dor nas costas, tensão nos músculos, estômago e intestino desregulados, aperto no peito. Queda da vontade sexual. Peso que muda sem você ter tentado."),
          p("Esses sinais também aparecem em outras condições, como alterações da tireoide, anemia e falta de vitaminas. Por isso, na consulta, o médico pode pedir exames pra descartar outras causas. Isso não quer dizer que o sofrimento seja menos real."),
        ],
      },
      {
        titulo: "E quando a depressão não parece tristeza?",
        blocos: [
          p("Nem toda depressão chora. Em muita gente ela aparece como irritação, impaciência, apatia ou uma sensação de estar anestesiado, sem sentir nada. Alguns chamam isso de depressão silenciosa. Não é um diagnóstico à parte, mas ajuda a lembrar que a pessoa pode seguir trabalhando, sorrindo e respondendo mensagens enquanto sofre por dentro."),
          p("Em homens, é comum a depressão vir como raiva, trabalho em excesso, mais bebida ou comportamento arriscado. Em adolescentes, como irritação, queda nas notas, isolamento no quarto e mudanças no sono. Em pessoas mais velhas, como esquecimento, desânimo e queixas no corpo. São tendências, não regras."),
          p("Depois do parto, tristeza e choro nos primeiros dias são comuns e costumam passar sozinhos. Quando os sinais duram mais de duas semanas ou pesam muito, pode ser depressão pós-parto, e ela também tem tratamento. Existe ainda uma forma mais leve e longa, a distimia, em que o humor fica baixo por anos e a pessoa chega a achar que esse é o jeito dela."),
        ],
      },
      {
        titulo: "Como saber se é tristeza ou depressão?",
        blocos: [
          p("A tristeza faz parte da vida e costuma ter relação com algo que aconteceu. Ela pesa, mas deixa espaço pra outras coisas e vai diminuindo com o tempo. Alguns pontos ajudam a conversar sobre a diferença numa consulta:"),
          {
            tipo: "tabela",
            legenda: "Como tristeza e depressão costumam se diferenciar",
            colunas: ["Ponto", "Tristeza", "Depressão"],
            linhas: [
              ["Quanto tempo dura", "Alguns dias, e vai aliviando", "Quase todos os dias, por duas semanas ou mais"],
              ["O que acontece com o prazer", "Ainda dá pra aproveitar alguns momentos", "Quase nada tem graça, inclusive o que antes fazia bem"],
              ["Onde pesa", "Num assunto ou numa perda", "No humor, no corpo, no sono e no jeito de se ver"],
              ["Como fica a rotina", "Segue, mesmo com esforço", "Tarefas simples passam a custar muito"],
            ],
          },
          p("A tabela é só um ponto de partida. Um luto, uma separação ou uma demissão podem abrir caminho pra uma depressão, e as duas coisas podem acontecer ao mesmo tempo. Você não precisa ter certeza do nome antes de pedir ajuda."),
        ],
      },
      {
        titulo: "Depressão e ansiedade podem vir juntas?",
        blocos: [
          p("Podem, e é bem comum. A ansiedade traz preocupação constante, coração acelerado e sensação de que algo ruim vai acontecer. A depressão traz desânimo e perda de interesse. Quando as duas se misturam, a pessoa pode se sentir cansada e agitada ao mesmo tempo, sem conseguir descansar."),
          p("Isso não muda o primeiro passo: contar na consulta tudo o que você sente, mesmo o que parece não ter relação. O tratamento pode cuidar das duas coisas juntas."),
        ],
      },
      {
        titulo: "E quando a bebida ou outra substância entra pra aliviar?",
        blocos: [
          p("Beber pra conseguir dormir, pra esquecer ou pra sentir alguma coisa é mais comum do que parece. Faz sentido buscar alívio quando tudo pesa. O problema é que o álcool deprime o sistema nervoso: o alívio dura pouco e, nos dias seguintes, o humor, o sono e a ansiedade tendem a piorar. Com outras substâncias, a queda depois do efeito também pode ser forte."),
          p("Se isso está acontecendo, vale contar na consulta, sem vergonha. Isso ajuda o profissional a entender o que é depressão, o que é efeito do uso e o que vem dos dois. Se você bebe todos os dias, não pare de uma vez por conta própria: a retirada pode ser perigosa e fica mais segura com orientação médica. [Ler sobre ansiedade e álcool](/blog/ansiedade-e-alcool) [Ler sobre sintomas de abstinência](/blog/sintomas-de-abstinencia)"),
        ],
      },
      {
        titulo: "Como é feito o diagnóstico?",
        blocos: [
          p("Não existe exame de sangue ou de imagem que mostre depressão. O diagnóstico é feito numa conversa com psicólogo, psiquiatra ou médico da Unidade Básica de Saúde, sobre o que você sente, há quanto tempo e como isso afeta o seu dia. Os exames entram pra descartar outras causas dos sintomas."),
          p("Testes da internet podem ajudar a organizar o que você sente, mas não dão diagnóstico, nem pra dizer que é, nem pra dizer que não é. Antes da consulta, pode ser útil anotar quando os sinais começaram, o que piora, o que alivia, como anda o sono e se você usa álcool, remédio ou outra substância."),
        ],
      },
      {
        titulo: "Como é o tratamento?",
        blocos: [
          p("A psicoterapia é uma das bases do cuidado. Nela dá pra entender o que está pesando, perceber os pensamentos que puxam pra baixo e encontrar, aos poucos, outros jeitos de lidar. Em muitos casos, o psiquiatra também avalia se um antidepressivo pode ajudar, principalmente quando os sintomas são mais fortes ou não melhoram só com a terapia."),
          p("O antidepressivo costuma levar algumas semanas pra fazer efeito, e às vezes é preciso ajustar a dose ou trocar de remédio. Ele não muda quem você é. Quando chegar a hora de parar, o ideal é diminuir aos poucos com quem receitou, porque parar de uma vez pode trazer tontura, enjoo e irritação."),
          p("Sono, alimentação, movimento e contato com pessoas de confiança ajudam, mas não são obrigação nem mais uma meta pra cumprir. Se só um passo pequeno cabe na sua semana, já é um começo. [Entender o que é terapia e como funciona](/blog/o-que-e-terapia)"),
        ],
      },
      {
        titulo: "Como ajudar alguém com sintomas de depressão?",
        blocos: [
          p("Escutar sem corrigir já ajuda muito. Frases como \"você tem tudo pra ser feliz\" ou \"é só pensar positivo\" costumam afastar quem já está com dificuldade de falar. Você pode dizer o que percebeu, com cuidado, e perguntar como a pessoa está, sem pressa pra resposta."),
          p("Ajuda prática também conta: levar uma refeição, fazer companhia, procurar junto um lugar pra consulta, ir junto na primeira vez. A decisão continua sendo da pessoa, e você não precisa dar conta de tudo sozinho. Se ela falar em não querer mais viver, leve a sério, fique por perto e procure ajuda na hora pelo CVV, no 188, ou pelo SAMU, no 192."),
        ],
      },
      {
        titulo: "Onde buscar apoio?",
        blocos: [
          p("Não precisa esperar ficar insuportável pra procurar ajuda. Se os sinais duram duas semanas ou mais, ou já atrapalham o sono, o trabalho, os estudos ou a convivência, já vale conversar com alguém."),
          p("Pelo SUS, a Unidade Básica de Saúde pode fazer o primeiro acolhimento e indicar o caminho. Os Centros de Atenção Psicossocial, os CAPS, atendem quem está em sofrimento mais intenso. [Ver serviços públicos presenciais e online](/redes-de-apoio)"),
          p("Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Tudo online, e você escolhe o valor dentro da faixa. O que você conta fica em sigilo. [Ver como funciona a terapia a valor social](/blog/terapia-barata) [Ver como funciona a consulta com psiquiatra a valor social](/blog/psiquiatra-barato)"),
          p("Se vierem pensamentos de não querer mais viver, procure ajuda na hora, sem esperar a consulta. O CVV atende 24 horas pelo 188, sem custo. Numa emergência, o SAMU atende no 192."),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Quais são os 5 sinais de depressão?",
        resposta:
          "Não existe uma lista oficial de cinco. Os sinais mais citados são humor triste ou vazio, perda de interesse no que antes fazia bem, cansaço que não passa, mudanças no sono e no apetite e dificuldade de se concentrar. Eles costumam durar duas semanas ou mais.",
      },
      {
        pergunta: "Como saber se estou em depressão?",
        resposta:
          "Só um profissional pode dizer, numa conversa sobre o que você sente e há quanto tempo. Se o desânimo ou a falta de prazer duram duas semanas ou mais e atrapalham o seu dia, já vale procurar um psicólogo, um psiquiatra ou a Unidade Básica de Saúde.",
      },
      {
        pergunta: "Qual a parte do corpo que a depressão afeta?",
        resposta:
          "Ela envolve o cérebro, mas os efeitos aparecem no corpo todo: cansaço, sono, apetite, dores, digestão e vontade sexual podem mudar. Por isso, muita gente procura o médico primeiro por uma queixa física.",
      },
      {
        pergunta: "O que é depressão silenciosa?",
        resposta:
          "É um nome popular, não um diagnóstico. Fala da depressão que não aparece como tristeza visível: a pessoa segue a rotina, trabalha e conversa, mas sente vazio, irritação ou apatia por dentro.",
      },
      {
        pergunta: "Depressão tem cura?",
        resposta:
          "Muita gente melhora bastante com tratamento e volta a se sentir bem. O tempo varia, e às vezes os sintomas voltam em algum momento da vida. Seguir o acompanhamento e procurar ajuda cedo, se os sinais reaparecerem, faz diferença.",
      },
      {
        pergunta: "Antidepressivo vicia?",
        resposta:
          "Antidepressivo não costuma causar a mesma dependência que calmantes como o clonazepam. Mas parar de uma vez pode trazer sintomas como tontura, enjoo e irritação, então a retirada é feita aos poucos, com quem receitou.",
      },
      {
        pergunta: "Teste online diz se eu tenho depressão?",
        resposta:
          "Não. Ele pode ajudar a organizar o que você sente e a dar o primeiro passo, mas não dá diagnóstico. Leve o resultado pra conversa com um profissional, se ajudar.",
      },
    ],
    imagem: true,
    imagemAlt: "Uma mulher de camiseta verde, sentada na beira da cama, abre a cortina de um quarto com plantas e olha pela janela.",
    imagemCard: true,
  },
  // Guia "alcoolismo e tabagismo" (19/12/2026, tarefa diária), escrito depois da pesquisa dos 10 primeiros do Google
  // (docs/pesquisas-blog/alcoolismo-e-tabagismo.md). Formato dos títulos: afirmativo (o anterior,
  // sintomas-de-depressao, usou perguntas). Fatos conferidos contra os guias como-parar-de-fumar (SUS, INCA, remédios),
  // sintomas-de-abstinencia e alcoolismo-e-doenca, e contra o INCA (risco somado nos cânceres de cabeça e pescoço,
  // ferida na boca por mais de 15 dias), a Anvisa (cigarro eletrônico proibido, RDC 855/2024) e a bula da bupropiona
  // (cautela com álcool e com a parada brusca da bebida). Sem números de risco multiplicado, que variam entre estudos.
  {
    slug: "alcoolismo-e-tabagismo",
    publicadoEm: "2026-12-19",
    atualizadoEm: "2026-12-19",
    title: "Alcoolismo e tabagismo: riscos juntos e como parar | Margem",
    descricao:
      "Álcool e cigarro costumam andar juntos, e os riscos se somam. Entenda por que um puxa o outro, se dá pra parar os dois ao mesmo tempo e onde buscar tratamento gratuito.",
    h1: "Alcoolismo e tabagismo: por que andam juntos e como cuidar dos dois",
    abertura:
      "Pra muita gente, o cigarro vem junto com o copo. É no bar, no churrasco, na pausa depois do expediente. Às vezes a pessoa nem fuma durante a semana, mas quando bebe, fuma. Se você se reconhece nisso, ou se preocupa com alguém que vive assim, este guia é pra você.\n\nA gente explica por que o álcool e o cigarro se puxam, o que acontece com a saúde quando os dois se encontram e o que dá pra fazer, desde diminuir os riscos até parar um ou os dois. Também mostramos onde buscar tratamento gratuito pelo SUS. Ninguém precisa resolver tudo de uma vez pra começar a se cuidar.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    carrosselAposSecoes: 3,
    secoes: [
      {
        titulo: "Por que álcool e cigarro costumam andar juntos",
        blocos: [
          p("É comum que quem bebe muito também fume, e que quem fuma beba mais do que quem não fuma. Isso tem explicação, e não é falta de caráter."),
          p("As duas substâncias agem nas áreas do cérebro ligadas ao prazer e à sensação de alívio. Quando aparecem juntas várias vezes, o cérebro passa a ligar uma à outra: o primeiro gole já chama o cigarro, e o cigarro dá vontade de mais um gole. A nicotina também pode disfarçar parte da sensação de estar bêbado, e a pessoa acaba bebendo mais do que planejava."),
          p("E tem a rotina. O cigarro e a bebida costumam estar nos mesmos lugares, com as mesmas pessoas e nos mesmos momentos, como o fim do dia ou a hora do nervoso. Ansiedade, tristeza e estresse também pesam nas duas coisas. [Ler sobre ansiedade e álcool](/blog/ansiedade-e-alcool)"),
        ],
      },
      {
        titulo: "Os riscos se somam",
        blocos: [
          p("Cada um, sozinho, já traz riscos sérios. Juntos, alguns deles ficam bem maiores do que a simples soma dos dois. O exemplo mais conhecido é o câncer de boca, garganta, laringe e esôfago: o álcool deixa a mucosa mais exposta às substâncias tóxicas da fumaça."),
          p("Outros cuidados com a saúde de quem bebe e fuma:"),
          {
            tipo: "lista",
            itens: [
              "Coração e circulação: pressão alta, infarto e AVC",
              "Pulmões: bronquite crônica e enfisema, mais ligados ao cigarro",
              "Fígado e pâncreas: gordura no fígado, hepatite, cirrose e pancreatite, mais ligados ao álcool",
              "Estômago e intestino, inclusive outros tipos de câncer",
              "Sono, humor e memória, que pioram com os dois",
            ],
          },
          p("Isso não quer dizer que vai acontecer com você. Quer dizer que cada passo pra diminuir o uso de um ou dos dois já protege a sua saúde."),
        ],
      },
      {
        titulo: "Sinais que merecem uma consulta",
        blocos: [
          p("Alguns sinais na boca e na garganta pedem avaliação de um médico ou dentista, principalmente em quem bebe e fuma:"),
          {
            tipo: "lista",
            itens: [
              "Ferida na boca que não cicatriza em 15 dias",
              "Manchas brancas ou vermelhas na boca, na língua ou na gengiva",
              "Rouquidão que não passa",
              "Dor ou dificuldade pra engolir",
              "Caroço no pescoço",
            ],
          },
          p("Na maioria das vezes não é nada grave, mas quanto antes se olha, mais simples costuma ser o cuidado. O dentista da Unidade Básica de Saúde pode examinar a sua boca de graça."),
        ],
      },
      {
        titulo: "Parar os dois ao mesmo tempo ou um de cada vez",
        blocos: [
          p("Não existe uma regra que sirva pra todo mundo. Tem gente que prefere mudar tudo de uma vez, porque um hábito puxa o outro. Tem gente que se sente melhor cuidando de um primeiro."),
          p("Uma informação que ajuda a decidir: estudos indicam que parar de fumar durante o tratamento do álcool não atrapalha a mudança com a bebida, e pode até ajudar. Então ninguém precisa esperar \"resolver o álcool\" pra pensar no cigarro."),
          p("Se você decidir começar só pelo cigarro, vale saber que a bebida é uma das situações em que mais se volta a fumar. Nas primeiras semanas, pode ajudar beber menos, ficar longe dos lugares onde você sempre fumava ou combinar com alguém de não aceitar cigarro. [Ler sobre como parar de fumar](/blog/como-parar-de-fumar)"),
          p("Se você bebe todos os dias ou em grande quantidade, não pare de beber de uma vez por conta própria. A abstinência de álcool pode causar convulsão e confusão mental e precisa de acompanhamento médico. [Ler sobre sintomas de abstinência](/blog/sintomas-de-abstinencia)"),
        ],
      },
      {
        titulo: "Diminuir os riscos sem parar agora",
        blocos: [
          p("Nem todo mundo quer ou consegue parar neste momento, e isso não tira o direito a cuidado. A Margem acredita na redução de danos: cada mudança conta. Algumas ideias:"),
          {
            tipo: "lista",
            itens: [
              "Comer antes e durante a bebida, e intercalar com água",
              "Combinar um limite de copos e de cigarros antes de sair",
              "Ter dias da semana sem álcool, e perceber se o cigarro diminui junto",
              "Manter a casa e o carro sem fumaça",
              "Não dirigir depois de beber",
              "Fazer exames de rotina e contar ao profissional o quanto você bebe e fuma",
            ],
          },
          p("Com o cigarro, não existe quantidade sem risco, e diminuir já ajuda. O cigarro eletrônico não é indicado como tratamento, e a venda dele é proibida no Brasil pela Anvisa. [Ler sobre redução de danos](/blog/reducao-de-danos)"),
        ],
      },
      {
        titulo: "Tratamento gratuito pelo SUS",
        blocos: [
          p("O SUS tem tratamento gratuito pra parar de fumar, coordenado pelo INCA, com consultas, grupos e, quando a equipe indica, adesivo, goma e pastilha de nicotina e bupropiona. A porta de entrada é a Unidade Básica de Saúde, e o Disque Saúde, no 136, ajuda a descobrir onde o tratamento é oferecido na sua cidade."),
          p("Pra relação com o álcool, o [CAPS AD](/blog/caps-ad) atende sem encaminhamento, e a Unidade Básica de Saúde pode fazer a primeira avaliação. Se você usa os dois, vale contar isso nos dois lugares, pra que o cuidado leve tudo em conta."),
          p("Um cuidado com remédio: a bupropiona, usada pra parar de fumar, pede atenção em quem bebe muito, porque junto com a parada brusca do álcool pode aumentar o risco de convulsão. Conte ao médico quanto você bebe antes de começar, e nunca use sem receita. [Ler sobre remédios usados no tratamento do álcool](/blog/remedio-para-alcoolatra)"),
        ],
      },
      {
        titulo: "Quando é alguém que você ama",
        blocos: [
          p("Ver alguém próximo bebendo e fumando muito dá medo, principalmente quando a saúde já começa a dar sinais. Sermão e ameaça costumam afastar. Funciona melhor escolher um momento calmo, dizer o que você tem visto e perguntar como a pessoa está."),
          p("Você não consegue decidir por ela, e não precisa carregar isso sozinho. Cuidar de você também faz parte. [Ler como ajudar uma pessoa que bebe demais](/blog/como-ajudar-alcoolatra)"),
        ],
      },
      {
        titulo: "Onde buscar apoio",
        blocos: [
          p("Além da Unidade Básica de Saúde e do CAPS AD, existem grupos de apoio, presenciais e online, sem custo, pra quem quer mudar a relação com a bebida. [Ver serviços públicos presenciais e online](/redes-de-apoio) [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
          p("Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Tudo online, e você escolhe o valor dentro da faixa. O que você conta fica em sigilo. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188. Convulsão, confusão mental, desmaio ou dificuldade pra respirar são emergência: ligue para o SAMU no 192."),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "O que prejudica mais, o álcool ou o cigarro?",
        resposta:
          "Os dois trazem riscos sérios, de jeitos diferentes: o cigarro pesa mais nos pulmões e no coração, e o álcool, no fígado, no cérebro e nos acidentes. Comparar ajuda pouco, porque juntos os riscos ficam maiores, principalmente pra câncer de boca, garganta e esôfago.",
      },
      {
        pergunta: "Por que dá vontade de fumar quando eu bebo?",
        resposta:
          "Porque o cérebro aprendeu a ligar uma coisa à outra, e porque o álcool diminui o controle sobre os impulsos. Os lugares e as pessoas do momento da bebida também lembram o cigarro. Essa vontade costuma ser mais forte nas primeiras semanas depois de parar de fumar.",
      },
      {
        pergunta: "Dá pra parar de beber e de fumar ao mesmo tempo?",
        resposta:
          "Dá, e estudos indicam que parar de fumar durante o tratamento do álcool não atrapalha a mudança com a bebida. Mas cada pessoa tem o seu ritmo. Se você bebe muito todos os dias, a parada do álcool precisa de acompanhamento médico.",
      },
      {
        pergunta: "Quem só fuma quando bebe precisa se preocupar?",
        resposta:
          "Fumar só de vez em quando também traz riscos, e a combinação com o álcool aumenta alguns deles. Se o cigarro só aparece com a bebida, diminuir a bebida costuma diminuir o cigarro junto. Vale ficar atento se os dias de fumar ficarem mais frequentes.",
      },
      {
        pergunta: "Quais são as fases do alcoolismo?",
        resposta:
          "Você pode encontrar divisões em fases, mas não existe uma lista oficial usada no diagnóstico. Os profissionais falam em transtorno por uso de álcool leve, moderado ou grave, de acordo com quantos sinais apareceram nos últimos 12 meses.",
      },
      {
        pergunta: "Quais são 3 sintomas do alcoolismo?",
        resposta:
          "Três dos mais comuns são não conseguir controlar quanto bebe, precisar de mais bebida pra sentir o mesmo efeito e ter mal-estar, como tremor e suor, quando fica sem beber. Só uma avaliação profissional pode dizer se é um transtorno.",
      },
      {
        pergunta: "O SUS ajuda a parar de fumar e de beber?",
        resposta:
          "Sim, de graça. O tratamento do tabagismo começa na Unidade Básica de Saúde, e o CAPS AD atende quem tem uma relação difícil com o álcool, sem precisar de encaminhamento.",
      },
    ],
    imagem: true,
    imagemCard: true,
    imagemAlt:
      "Uma mesa de madeira num bar de portas e azulejos verdes. De um lado, um maço de cigarros fechado, um copo de cerveja pela metade e um cinzeiro vazio. Do outro, um copo de água com gelo e uma xícara de café.",
  },
  // Guia "crise de pânico" (20/12/2026, tarefa diária), escrito depois da pesquisa dos 10 primeiros do Google
  // (docs/pesquisas-blog/crise-de-panico.md). Formato dos títulos: perguntas (o anterior, alcoolismo-e-tabagismo,
  // usou afirmativos). Fatos conferidos contra o Manual MSD (pico em cerca de 10 minutos, não perigosa por si só,
  // avaliar sintomas graves ou persistentes, síndrome quando há medo de novas crises ou mudança de rotina), o Einstein
  // (TCC, antidepressivo e ansiolítico) e os guias clonazepam, ansiedade-e-alcool e sintomas-de-depressao. Saco de papel
  // fica de fora como orientação, por não ser mais recomendado. Sem números de prevalência. Mesma exceção de copy
  // dos outros guias.
  {
    slug: "crise-de-panico",
    publicadoEm: "2026-12-20",
    atualizadoEm: "2026-12-20",
    title: "Crise de pânico: sintomas, o que fazer na hora e onde buscar apoio | Margem",
    descricao:
      "O que é uma crise de pânico, quais são os sintomas, o que fazer na hora, como ajudar alguém, a diferença pra crise de ansiedade e onde buscar tratamento, inclusive pelo SUS.",
    h1: "Crise de pânico: o que é, sintomas e o que fazer na hora",
    abertura:
      "O coração dispara, o ar parece não entrar, o peito aperta e vem a certeza de que algo muito grave está acontecendo. Quem já passou por uma crise de pânico sabe o quanto ela assusta, e muita gente vai parar no pronto-socorro achando que é um infarto. Se você está aqui depois de uma crise, ou com medo de ter outra, faz sentido querer entender.\n\nNeste guia, a gente explica o que é uma crise de pânico, quais são os sintomas, o que dá pra fazer na hora, como ajudar alguém e a diferença pra uma crise de ansiedade. No fim, mostramos onde buscar apoio, inclusive pelo SUS.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    carrosselAposSecoes: 3,
    secoes: [
      {
        titulo: "O que é uma crise de pânico?",
        blocos: [
          p("Uma crise de pânico, também chamada de ataque de pânico, é uma onda de medo muito forte que chega de repente, muitas vezes sem motivo aparente. O corpo reage como se estivesse diante de um perigo real: o coração acelera, a respiração muda, os músculos se preparam pra fugir. Só que não há perigo, e isso deixa tudo ainda mais confuso."),
          p("A crise costuma atingir o pico em cerca de 10 minutos e vai passando depois disso. Por mais assustadora que seja, ela não é perigosa por si só: ninguém morre nem enlouquece por causa de uma crise de pânico. Saber disso não faz o medo sumir na hora, mas pode ajudar a atravessar a próxima."),
        ],
      },
      {
        titulo: "Quais são os sintomas de uma crise de pânico?",
        blocos: [
          p("Os sintomas aparecem no corpo e na cabeça ao mesmo tempo. Nem todo mundo sente todos, e eles podem mudar de uma crise pra outra:"),
          {
            tipo: "lista",
            itens: [
              "Coração acelerado, batendo forte ou descompassado",
              "Falta de ar, sensação de sufocamento ou de engasgo",
              "Aperto, dor ou desconforto no peito",
              "Tontura, sensação de desmaio ou de chão instável",
              "Suor, tremores, calafrios ou ondas de calor",
              "Formigamento ou dormência nas mãos, nos pés ou no rosto",
              "Enjoo, dor de barriga ou vontade de ir ao banheiro",
              "Sensação de estar fora do corpo ou de que o mundo ficou estranho",
              "Medo de perder o controle, de enlouquecer ou de morrer",
            ],
          },
          p("Muitos desses sinais se parecem com os de um problema no coração ou no pulmão. Por isso, na primeira vez, ou quando aparece algo diferente do habitual, vale procurar atendimento pra descartar outras causas. Ir ao pronto-socorro e ouvir que era pânico não é exagero nem perda de tempo."),
        ],
      },
      {
        titulo: "O que fazer na hora de uma crise de pânico?",
        blocos: [
          p("Não existe um botão que desliga a crise, mas algumas coisas ajudam a atravessar esses minutos com menos sofrimento:"),
          {
            tipo: "lista-numerada",
            itens: [
              "Lembrar que vai passar. Dizer pra si mesmo \"é uma crise de pânico, ela sobe e desce\" ajuda a não somar medo ao medo.",
              "Soltar o ar devagar. Puxar o ar pelo nariz contando até quatro e soltar pela boca contando até seis, por alguns minutos. Soltar o ar mais devagar do que puxa costuma acalmar o corpo.",
              "Trazer a atenção pro presente. Apoiar os pés no chão, sentir a cadeira, dizer em voz baixa cinco coisas que você vê, quatro que você toca, três que você ouve.",
              "Não brigar com os sintomas. Tentar expulsar a sensação à força costuma aumentar a tensão. Deixar que ela venha e vá, como uma onda, tende a encurtar o pico.",
              "Usar o frio, se ajudar. Lavar o rosto com água fria ou segurar algo gelado pode ajudar a desacelerar.",
              "Ficar onde está, se for seguro. Sair correndo do lugar alivia na hora, mas pode reforçar a ideia de que aquele lugar é perigoso.",
            ],
          },
          p("Respirar dentro de um saco de papel, conselho antigo e comum, não é mais recomendado: pode piorar o mal-estar e atrapalhar se a causa for outra. Também não vale tomar remédio de outra pessoa ou por conta própria. Calmantes levam mais tempo pra agir do que o pico da crise e têm riscos. [Ler sobre clonazepam](/blog/clonazepam)"),
          p("Se a dor no peito for muito forte, se espalhar pro braço ou pra mandíbula, se houver desmaio, falta de ar que não melhora ou se a crise não passar, ligue para o SAMU no 192."),
        ],
      },
      {
        titulo: "Qual a diferença entre crise de ansiedade e crise de pânico?",
        blocos: [
          p("As duas mexem com o corpo e com a cabeça, e muita gente usa os nomes como sinônimos. Alguns pontos ajudam a diferenciar:"),
          {
            tipo: "tabela",
            legenda: "Como crise de ansiedade e crise de pânico costumam se diferenciar",
            colunas: ["Ponto", "Crise de ansiedade", "Crise de pânico"],
            linhas: [
              ["Como começa", "Vai crescendo aos poucos", "Chega de repente"],
              ["O que costuma estar por trás", "Preocupações, estresse acumulado, uma situação difícil", "Muitas vezes nenhum motivo claro"],
              ["Intensidade", "Varia, pode ser leve ou forte", "Muito forte, com medo de morrer ou de perder o controle"],
              ["Duração", "Pode durar horas ou se arrastar pelo dia", "Pico em minutos, depois vai passando"],
            ],
          },
          p("A tabela é só um ponto de partida. As duas podem acontecer na mesma pessoa, e uma ansiedade alta pode desembocar numa crise de pânico. Você não precisa saber o nome certo antes de procurar ajuda."),
        ],
      },
      {
        titulo: "O que é síndrome do pânico?",
        blocos: [
          p("Ter uma crise de pânico não quer dizer ter síndrome do pânico. Muita gente tem uma ou poucas crises na vida e não tem outras. A síndrome, também chamada de transtorno do pânico, é quando as crises se repetem e, por pelo menos um mês, a pessoa passa a viver com medo da próxima ou muda a rotina pra fugir dela."),
          p("Na prática, é quem para de dirigir depois de uma crise no carro, evita metrô, mercado cheio ou ficar sozinho em casa. Aos poucos, a vida pode ir encolhendo. Quando o medo de passar mal longe de ajuda faz a pessoa evitar muitos lugares, os profissionais falam em agorafobia. Tudo isso tem tratamento, e quem define o diagnóstico é um profissional, numa conversa."),
        ],
      },
      {
        titulo: "O que acontece depois de uma crise de pânico?",
        blocos: [
          p("Depois do pico, é comum ficar exausto, com o corpo dolorido, a cabeça pesada e uma sensação de estranheza que pode durar algumas horas. Algumas pessoas choram, outras sentem vergonha, outras ficam em alerta, prestando atenção em cada batida do coração."),
          p("Descansar, beber água e comer alguma coisa leve ajudam. Se puder, conte pra alguém de confiança o que aconteceu. E vale anotar quando foi, onde você estava e o que vinha acontecendo antes: isso ajuda muito na conversa com um profissional."),
        ],
      },
      {
        titulo: "Álcool, café e outras substâncias podem causar crise de pânico?",
        blocos: [
          p("Podem desencadear ou piorar. Muito café, energético e remédios estimulantes deixam o corpo mais acelerado. Maconha com muito THC, cocaína, anfetaminas e outras substâncias também podem provocar crises, inclusive em quem nunca teve."),
          p("Com o álcool, o caminho costuma ser outro. Ele parece acalmar na hora, mas, quando o efeito passa, o corpo fica mais agitado, e a ansiedade do dia seguinte pode virar crise. Em quem bebe muito todos os dias, sintomas parecidos com pânico podem ser abstinência. Nesse caso, não pare de uma vez por conta própria: a retirada pode ser perigosa e fica mais segura com orientação médica. [Ler sobre ansiedade e álcool](/blog/ansiedade-e-alcool) [Ler sobre sintomas de abstinência](/blog/sintomas-de-abstinencia)"),
          p("Se você usa alguma substância, vale contar na consulta, sem vergonha. Isso ajuda o profissional a entender o que está provocando as crises."),
        ],
      },
      {
        titulo: "Como ajudar alguém que está tendo uma crise de pânico?",
        blocos: [
          p("A sua calma ajuda mais do que qualquer frase. Fique por perto, fale baixo e devagar, e diga que você está ali e que a crise vai passar. Evite \"isso é coisa da sua cabeça\" ou \"se acalma\": a pessoa já está tentando."),
          {
            tipo: "lista",
            itens: [
              "Pergunte do que ela precisa, e respeite se pedir pra não ser tocada",
              "Se ajudar, respire devagar junto, contando em voz alta",
              "Leve pra um lugar mais tranquilo, se for possível, sem gente em volta",
              "Ajude a trazer a atenção pro presente, nomeando objetos ou sons à volta",
              "Depois que passar, ofereça água, deixe ela descansar e conversem sobre procurar apoio, sem pressão",
            ],
          },
          p("Se houver dor forte no peito, desmaio, falta de ar que não melhora ou se for a primeira crise e houver dúvida, ligue para o SAMU no 192."),
        ],
      },
      {
        titulo: "Crise de pânico tem tratamento?",
        blocos: [
          p("Tem, e muita gente melhora bastante. A psicoterapia é uma das bases, principalmente a terapia cognitivo-comportamental, a TCC. Nela, a pessoa entende o que acontece no corpo durante a crise, aprende a lidar com os pensamentos que alimentam o medo e, aos poucos, volta a frequentar os lugares que vinha evitando, no ritmo dela. [Entender o que é terapia e como funciona](/blog/o-que-e-terapia)"),
          p("Quando as crises são frequentes ou atrapalham muito a vida, o psiquiatra pode indicar um remédio. Os mais usados no tratamento contínuo são alguns antidepressivos, que levam algumas semanas pra fazer efeito. Calmantes como o clonazepam às vezes entram por pouco tempo, com acompanhamento, porque o uso longo pode levar à dependência e a retirada precisa ser gradual."),
          p("Se, junto com o pânico, vierem desânimo, perda de interesse ou tristeza que não passa, conte isso também. Pânico e depressão podem vir juntos, e o tratamento cuida dos dois. [Ler sobre sintomas de depressão](/blog/sintomas-de-depressao)"),
        ],
      },
      {
        titulo: "Onde buscar apoio?",
        blocos: [
          p("Não precisa esperar a próxima crise pra procurar ajuda. Se você já teve uma e ficou com medo de outra, ou se as crises estão mudando a sua rotina, já vale conversar com alguém."),
          p("Pelo SUS, a Unidade Básica de Saúde pode fazer o primeiro acolhimento e indicar o caminho. Os Centros de Atenção Psicossocial, os CAPS, atendem quem está em sofrimento mais intenso. [Ver serviços públicos presenciais e online](/redes-de-apoio)"),
          p("Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Tudo online, e você escolhe o valor dentro da faixa. O que você conta fica em sigilo. [Ver como funciona a terapia a valor social](/blog/terapia-barata) [Ver como funciona a consulta com psiquiatra a valor social](/blog/psiquiatra-barato)"),
          p("Se a angústia ficar pesada demais ou vierem pensamentos de não querer mais viver, o CVV atende 24 horas pelo 188, sem custo. Numa emergência, o SAMU atende no 192."),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Quanto tempo dura uma crise de pânico?",
        resposta:
          "O pico costuma vir em cerca de 10 minutos, e a maior parte das crises passa em menos de meia hora. O cansaço e a sensação de estranheza podem durar mais algumas horas.",
      },
      {
        pergunta: "Crise de pânico pode matar?",
        resposta:
          "A crise de pânico, por si só, não é perigosa, mesmo parecendo. Mas os sintomas lembram os de problemas no coração e no pulmão. Na primeira vez, ou com dor forte no peito, desmaio ou falta de ar que não melhora, procure atendimento ou ligue para o SAMU no 192.",
      },
      {
        pergunta: "Crise de pânico tem cura?",
        resposta:
          "Muita gente fica sem crises ou com crises bem mais leves depois do tratamento. O tempo varia de pessoa pra pessoa, e as crises podem voltar em fases difíceis. Procurar ajuda cedo, se isso acontecer, faz diferença.",
      },
      {
        pergunta: "Crise de pânico pode acontecer dormindo?",
        resposta:
          "Pode. Algumas pessoas acordam no meio da noite já com o coração disparado e falta de ar. É a mesma crise, e vale contar isso na consulta.",
      },
      {
        pergunta: "Por que a crise de pânico vem do nada?",
        resposta:
          "O sistema de alerta do corpo dispara mesmo sem perigo real. Cansaço, estresse acumulado, pouco sono, café em excesso e uso de álcool ou outras substâncias podem deixar esse sistema mais sensível, mesmo quando a pessoa não percebe um gatilho na hora.",
      },
      {
        pergunta: "Qual médico procurar para crise de pânico?",
        resposta:
          "Você pode começar pela Unidade Básica de Saúde, por um psicólogo ou por um psiquiatra. O psicólogo faz a terapia, e o psiquiatra avalia se um remédio pode ajudar. Muitas vezes os dois trabalham juntos.",
      },
    ],
    imagem: true,
    imagemAlt: "Sentada no sofá, uma mulher respira de olhos fechados com a mão no peito, e um homem fica ao lado dela.",
    imagemCard: true,
  },
  // Guia "alcoolismo tratamento" (21/12/2026, tarefa diária), escrito depois da pesquisa dos 10 primeiros do Google
  // (docs/pesquisas-blog/tratamento-para-alcoolismo.md). Formato dos títulos: afirmativo (o anterior,
  // crise-de-panico, usou perguntas). É o mapa geral do tratamento: clínica, remédios, CID e abstinência têm guia
  // próprio e aqui aparecem só em resumo, com link. Fatos conferidos contra o NIAAA (tipos de terapia, intervenção
  // breve, a maioria consegue reduzir ou parar), o Manual MSD (o cuidado sem internação basta pra maior parte das
  // pessoas, duração de semanas a meses, remédio junto com terapia) e os guias existentes (remédios à venda no
  // Brasil, abstinência, CAPS AD). Sem doses, de propósito. Mesma exceção de copy dos outros guias.
  {
    slug: "tratamento-para-alcoolismo",
    publicadoEm: "2026-12-21",
    atualizadoEm: "2026-12-22",
    title: "Alcoolismo: tratamento, etapas, duração e opções pelo SUS | Margem",
    descricao:
      "Como é o tratamento para alcoolismo na prática: a primeira consulta, os tipos de terapia, os remédios, quanto tempo leva, o que dá pra fazer sem internação e onde se tratar de graça.",
    h1: "Tratamento para alcoolismo: como funciona, quanto tempo leva e por onde começar",
    abertura:
      "Procurar tratamento para alcoolismo pode dar medo. Medo de ser julgado, de ser internado, de ter que prometer que nunca mais vai beber. Talvez a busca seja por você, talvez por alguém que você ama e que ainda não quer falar no assunto.\n\nO tratamento costuma ser bem diferente dessa imagem. Pra maior parte das pessoas, ele acontece sem internação, com conversa, acompanhamento médico e apoio de gente próxima. Neste guia, a gente explica o que ele inclui, como é a primeira consulta, quanto tempo leva e onde começar, inclusive pelo SUS.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    carrosselAposSecoes: 3,
    secoes: [
      {
        titulo: "O que o tratamento para alcoolismo inclui",
        blocos: [
          p("Não existe um tratamento único que sirva pra todo mundo. O que costuma funcionar é uma combinação, montada pra sua saúde, sua rotina e o que você quer mudar. Estas são as partes mais comuns:"),
          {
            tipo: "tabela",
            legenda: "As partes mais comuns do tratamento para alcoolismo e quem costuma cuidar de cada uma",
            colunas: ["Parte do cuidado", "Pra que serve", "Quem acompanha"],
            linhas: [
              ["Avaliação de saúde", "Entender o quanto você bebe, os riscos de parar e como está o corpo", "Médico da UBS, clínico ou psiquiatra"],
              ["Cuidado com a abstinência", "Atravessar com segurança os primeiros dias sem álcool, quando o corpo está acostumado", "Médico e enfermagem"],
              ["Terapia", "Entender o lugar da bebida na sua vida e criar outras saídas", "Psicólogo"],
              ["Remédio, quando faz sentido", "Diminuir a vontade de beber e ajudar a evitar recaídas", "Psiquiatra ou clínico"],
              ["Grupos de apoio", "Trocar com quem vive algo parecido", "Os próprios participantes"],
              ["Apoio à família", "Orientar e cuidar de quem está perto", "Psicólogo, CAPS AD, Al-Anon"],
            ],
          },
          p("Você não precisa começar por tudo ao mesmo tempo. Uma conversa já é começo, e o resto pode entrar aos poucos."),
        ],
      },
      {
        titulo: "Como é a primeira consulta",
        blocos: [
          p("A primeira consulta é uma conversa. O profissional costuma perguntar o quanto e com que frequência você bebe, desde quando, o que já tentou, como está o sono, o humor, o trabalho e a vida em casa. Também pergunta sobre outros remédios e substâncias, porque isso muda o cuidado."),
          p("Vale contar a verdade, mesmo que dê vergonha. O que você conta fica em sigilo, e uma informação importante protege você: se sente tremor, suor ou enjoo quando passa horas sem beber, ou se já teve convulsão ao parar, diga logo no começo."),
          p("O médico pode pedir exames, como os do fígado, mas o diagnóstico não sai de um exame de sangue. Ele vem do que a bebida tem feito na sua vida. No fim, vocês combinam os próximos passos. Se você se sentir julgado, pode procurar outro profissional: a confiança faz parte do tratamento."),
        ],
      },
      {
        titulo: "O cuidado muda conforme a situação",
        blocos: [
          p("O transtorno por uso de álcool, nome que os profissionais usam pro alcoolismo, pode ser leve, moderado ou grave. Por isso, duas pessoas que bebem demais podem receber propostas bem diferentes:"),
          {
            tipo: "lista",
            itens: [
              "Quando a bebida começou a preocupar, poucas conversas com um profissional, com metas simples, já podem ajudar a diminuir",
              "Quando parar ou diminuir está difícil, entram a terapia com mais regularidade, a avaliação pra remédio e um grupo, se fizer sentido",
              "Quando a pessoa bebe muito todo dia, tem sintomas ao ficar sem álcool ou outra doença junto, o acompanhamento médico precisa ser mais próximo, às vezes com alguns dias de internação",
            ],
          },
          p("Não precisa esperar ficar grave pra buscar ajuda. [Ler os sinais de que a bebida virou um problema](/blog/como-saber-se-sou-alcoolatra)"),
        ],
      },
      {
        titulo: "Os primeiros dias sem álcool pedem atenção",
        blocos: [
          p("Desintoxicação é o nome que se dá aos primeiros dias sem beber, quando o corpo se reorganiza. Os sintomas mais comuns são tremor, suor, enjoo, ansiedade e dificuldade pra dormir. Na maioria das vezes, eles duram de 3 a 7 dias."),
          p("Pra quem bebe muito todos os dias, parar de uma hora pra outra pode ser perigoso. Nesse caso, não pare por conta própria: fale antes com um médico, a UBS ou o CAPS AD. Eles avaliam se dá pra passar por isso em casa, com remédio e acompanhamento, ou se é mais seguro ficar num serviço de saúde. [Ler sobre os sintomas de abstinência](/blog/sintomas-de-abstinencia)"),
          p("Convulsão, confusão mental, febre, agitação intensa ou ver e ouvir coisas que não estão ali são sinais de emergência. Ligue para o SAMU no 192."),
          p("Essa etapa é importante, mas é só o começo. Limpar o corpo do álcool não muda, sozinho, o que levava a pessoa a beber. É o cuidado das semanas e dos meses seguintes que sustenta a mudança."),
        ],
      },
      {
        titulo: "Terapia ajuda a mudar a relação com a bebida",
        blocos: [
          p("Muita gente bebe pra dormir, pra aguentar o trabalho, pra não sentir uma dor ou pra conseguir conversar. A terapia olha pra isso sem bronca e ajuda a encontrar outras formas de lidar. Alguns caminhos com bons resultados em pesquisas:"),
          {
            tipo: "lista",
            itens: [
              "Terapia cognitivo-comportamental, a TCC, que ajuda a perceber os gatilhos e a planejar o que fazer quando a vontade vem",
              "Entrevista motivacional, uma conversa que parte das suas próprias razões pra mudar, inclusive quando você ainda está em dúvida",
              "Terapia de casal ou de família, quando todo mundo quer participar e a convivência é segura",
              "Prevenção de recaída, que prepara você pras situações mais difíceis antes que elas aconteçam",
            ],
          },
          p("A terapia também cuida do que vem junto. Ansiedade, depressão e insônia aparecem com frequência em quem bebe demais, e tratar só um lado costuma deixar o outro puxando de volta. [Entender o que é terapia e como funciona](/blog/o-que-e-terapia) [Ler sobre ansiedade e álcool](/blog/ansiedade-e-alcool)"),
        ],
      },
      {
        titulo: "Os remédios são uma ajuda, não o tratamento inteiro",
        blocos: [
          p("Alguns remédios diminuem a vontade de beber ou ajudam a evitar uma recaída. No Brasil, o que os médicos mais conseguem receitar hoje é a naltrexona. O acamprosato, citado em muitos sites, não é vendido aqui, e o dissulfiram ficou difícil de encontrar."),
          p("O efeito costuma ser moderado e melhora quando o remédio vem junto com terapia ou outro apoio. Todos pedem receita, e nenhum pode ser dado escondido: além de quebrar a confiança, isso pode colocar a vida da pessoa em risco. [Ler sobre remédio para alcoólatra](/blog/remedio-para-alcoolatra) [Ler sobre a naltrexona](/blog/naltrexona)"),
          p("Quem bebe muito há bastante tempo também pode precisar repor a vitamina B1, a tiamina, que protege o cérebro. O médico avalia como fazer isso."),
        ],
      },
      {
        titulo: "Tratamento sem internação é o mais comum",
        blocos: [
          p("Pra maior parte das pessoas, dá pra se tratar morando em casa, trabalhando e perto de quem importa. A Margem acredita no cuidado em liberdade, no lugar onde a vida acontece, porque é ali que a mudança precisa caber."),
          p("A internação pode fazer sentido em situações específicas, como risco de uma abstinência grave, outra doença séria junto ou perigo imediato. Em geral, ela é curta e precisa de um plano pra depois da alta. [Ler sobre clínica para alcoolismo e quando internar](/blog/clinica-alcoolismo)"),
          p("Tratar em casa não quer dizer tratar sozinho. O que ajuda é ter consultas marcadas, alguém de confiança sabendo o que você está vivendo e um combinado sobre o que fazer se a vontade apertar ou se o corpo der sinais de abstinência."),
        ],
      },
      {
        titulo: "Parar ou diminuir: a meta também é sua",
        blocos: [
          p("Muitos textos dizem que o tratamento só vale se a pessoa parar de vez. Parar é o caminho mais seguro pra muita gente, principalmente na gravidez, com doença no fígado, com uso muito intenso ou quando diminuir já foi tentado e não funcionou."),
          p("Mas ninguém precisa chegar pronto pra isso. A Margem trabalha com redução de danos: o cuidado começa de onde você está. Beber menos, ter dias sem álcool, comer antes, tomar água entre as doses e nunca dirigir depois de beber já diminuem riscos. Algumas pessoas começam assim e depois decidem parar. [Ler sobre redução de danos](/blog/reducao-de-danos)"),
          p("Se um serviço disser que não atende quem ainda bebe, procure outro. Você pode ser cuidado antes de parar."),
        ],
      },
      {
        titulo: "Quanto tempo o tratamento leva",
        blocos: [
          p("Não há um prazo certo. Os primeiros dias sem álcool passam em cerca de uma semana. O sono, o humor e a disposição podem levar mais algumas semanas pra se ajeitar. A fase de consultas mais frequentes costuma durar meses, e muita gente segue com um acompanhamento mais leve depois disso."),
          p("Desconfie de pacote com data pra ficar curado. O tratamento vai mudando: em alguns momentos pede mais presença, em outros, menos."),
          p("Também não dá pra prometer resultado, mas há motivo pra esperança. Segundo o instituto de pesquisa sobre álcool dos Estados Unidos, o NIAAA, a maior parte das pessoas que têm problemas com a bebida consegue diminuir ou parar."),
        ],
      },
      {
        titulo: "Recaída faz parte do caminho de muita gente",
        blocos: [
          p("Voltar a beber depois de um tempo não quer dizer que o tratamento fracassou, nem que você fracassou. É um sinal de que alguma coisa no plano precisa mudar: a frequência das consultas, o remédio, a rotina ou o apoio por perto."),
          p("O mais importante é não sumir. Se acontecer, conte pra quem acompanha você, sem esperar melhorar pra voltar. E um cuidado: depois de um tempo sem beber, o corpo perde a tolerância, e a quantidade de antes pode fazer muito mais mal. [Ler sobre recaída](/blog/recaida)"),
        ],
      },
      {
        titulo: "Tratamento gratuito pelo SUS",
        blocos: [
          p("O SUS oferece tratamento para alcoolismo sem custo, e você pode chegar por mais de uma porta:"),
          {
            tipo: "lista",
            itens: [
              "CAPS AD: é o serviço especializado em álcool e outras drogas. Atende sem encaminhamento, com equipe de várias áreas, conversa individual, grupos e acompanhamento médico",
              "Unidade Básica de Saúde: faz a primeira avaliação, pede exames, acompanha a saúde e indica outros serviços",
              "CAPS da sua região: em cidades sem CAPS AD, outros CAPS podem acolher",
              "UPA, pronto-socorro ou SAMU no 192: pra emergências",
            ],
          },
          p("Pra ir ao CAPS AD, leve um documento e o cartão do SUS, se tiver. Se não tiver, vá mesmo assim. A demora e a distância variam muito de um lugar pra outro, e isso não é culpa sua. Se a primeira tentativa não der certo, vale perguntar por outra unidade ou começar pela UBS. [Entender como funciona o CAPS AD](/blog/caps-ad) [Ver serviços públicos presenciais e online](/redes-de-apoio)"),
        ],
      },
      {
        titulo: "Se a pessoa ainda não quer se tratar",
        blocos: [
          p("Muitas vezes, quem procura tratamento é a família. Escolher um momento em que a pessoa não bebeu, falar do que você viu e do que sentiu, sem rótulos, costuma abrir mais espaço do que uma cobrança no meio da briga. Oferecer algo pequeno também ajuda, como ir junto a uma primeira conversa."),
          p("Você não controla a decisão dela, e pode buscar apoio pra você desde já. O CAPS AD orienta familiares, e o Al-Anon reúne quem convive com alguém que bebe, sem custo. Se houver agressão ou ameaça, a sua segurança vem primeiro: ligue 180 pra orientação a mulheres ou 190 numa emergência. [Ler como ajudar uma pessoa que bebe demais](/blog/como-ajudar-alcoolatra)"),
        ],
      },
      {
        titulo: "Por onde começar",
        blocos: [
          p("Um primeiro passo possível é escolher uma só porta e marcar, sem precisar decidir o resto agora:"),
          {
            tipo: "lista-numerada",
            itens: [
              "Anote por alguns dias quanto você bebe, em que horas e o que estava acontecendo",
              "Veja se sente tremor, suor ou enjoo quando fica sem beber. Se sim, comece por um médico, antes de parar",
              "Escolha a porta mais fácil pra você: CAPS AD, UBS, psicólogo, psiquiatra ou um grupo",
              "Conte pra uma pessoa de confiança o que você está tentando fazer",
            ],
          },
          p("Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Tudo online, e você escolhe o valor dentro da faixa. Procurar esse cuidado não leva a internação, e o que você conta fica em sigilo. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
          p("Os Alcoólicos Anônimos têm reuniões presenciais e online, sem custo. Pra algumas pessoas é o que mais ajuda, outras não se identificam, e tudo bem procurar outro caminho. [Ler sobre os Alcoólicos Anônimos](/blog/alcoolicos-anonimos) [Ver grupos de apoio presenciais e online](/redes-de-apoio?tipo=independentes)"),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188. Numa emergência de saúde, o SAMU atende no 192."),
          ...(PRUMO_ALCOOL),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Qual é o melhor tratamento para alcoolismo?",
        resposta:
          "Não existe um melhor pra todo mundo. O que mais ajuda costuma ser combinar acompanhamento médico, terapia, apoio de pessoas próximas ou de um grupo e, quando faz sentido, remédio. A combinação depende da sua saúde, do quanto você bebe e do que você quer mudar.",
      },
      {
        pergunta: "Alcoolismo tem cura?",
        resposta:
          "Muitos profissionais preferem não falar em cura definitiva, porque a vontade de beber pode voltar em fases difíceis. Mas o alcoolismo tem tratamento, e muita gente consegue parar ou diminuir e retomar a saúde, os vínculos e os planos.",
      },
      {
        pergunta: "Dá pra tratar o alcoolismo em casa?",
        resposta:
          "Muita gente se trata morando em casa, com consultas, terapia e apoio. O que não é seguro é parar de uma vez sem orientação quando se bebe muito todo dia, porque a abstinência pode ser grave. Nesse caso, fale com um médico, a UBS ou o CAPS AD antes. Remédio caseiro não tem evidência de que funcione.",
      },
      {
        pergunta: "Onde fazer tratamento para alcoolismo gratuito?",
        resposta:
          "No CAPS AD, que atende pelo SUS sem encaminhamento, ou na Unidade Básica de Saúde do seu bairro. Os Alcoólicos Anônimos também têm reuniões sem custo, presenciais e online.",
      },
      {
        pergunta: "Quanto tempo dura o tratamento para alcoolismo?",
        resposta:
          "Varia de pessoa pra pessoa. A abstinência costuma durar de 3 a 7 dias, a fase de consultas mais frequentes leva meses, e muita gente mantém um acompanhamento mais leve depois. Não existe um prazo certo.",
      },
      {
        pergunta: "Qual médico trata o alcoolismo?",
        resposta:
          "O psiquiatra é quem mais acompanha, e o médico da Unidade Básica de Saúde ou o clínico geral também podem começar o cuidado. O psicólogo faz a terapia. No CAPS AD, você encontra uma equipe com várias profissões no mesmo lugar.",
      },
      {
        pergunta: "Preciso parar de beber antes de começar o tratamento?",
        resposta:
          "Não. Você pode procurar ajuda ainda bebendo, e muita gente começa assim. Se você bebe muito todo dia, é até mais seguro conversar com um médico antes de parar.",
      },
    ],
    imagem: true,
    imagemAlt: "Um homem de camisa azul e uma psicóloga de casaco verde conversam sentados frente a frente em poltronas, com dois copos de água numa mesinha entre eles, num consultório claro com plantas e janela.",
    imagemCard: true,
  },
  // Guia "crise de ansiedade o que fazer" (22/12/2026, tarefa diária), escrito depois da pesquisa dos 10 primeiros do
  // Google (docs/pesquisas-blog/crise-de-ansiedade.md). Formato dos títulos: perguntas (o anterior,
  // tratamento-para-alcoolismo, usou afirmativos). O guia crise-de-panico já cobre o pânico e a diferença entre as
  // duas: aqui ela aparece só em resumo, com link. Fatos conferidos contra o Einstein, o núcleo de saúde do TRF5 e os
  // guias crise-de-panico, clonazepam, ansiedade-e-alcool e sintomas-de-abstinencia. Saco de papel fica de fora como
  // orientação, sem doses e sem números de prevalência. Mesma exceção de copy dos outros guias.
  {
    slug: "crise-de-ansiedade",
    publicadoEm: "2026-12-22",
    atualizadoEm: "2026-12-22",
    title: "Crise de ansiedade: o que fazer na hora, sintomas e quando procurar ajuda | Margem",
    descricao:
      "O que fazer numa crise de ansiedade, quais são os sintomas, como ajudar alguém, o que tomar e o que evitar, quando ir ao hospital e onde buscar apoio, inclusive pelo SUS.",
    h1: "Crise de ansiedade: o que fazer na hora e depois",
    abertura:
      "O coração acelera, a respiração fica curta, os pensamentos não param e parece que alguma coisa ruim está pra acontecer. Uma crise de ansiedade pode chegar no meio do trabalho, na cama antes de dormir ou numa conversa difícil, e a sensação é de perder o chão. Se você está passando por isso agora, ou quer estar preparado pra próxima, faz sentido procurar o que fazer.\n\nNeste guia, a gente explica o que é uma crise de ansiedade, o que dá pra fazer na hora, como ajudar alguém, o que tomar e o que evitar, quando vale ir ao hospital e onde buscar apoio, inclusive pelo SUS.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    carrosselAposSecoes: 3,
    secoes: [
      {
        titulo: "O que fazer numa crise de ansiedade?",
        blocos: [
          p("Se a crise está acontecendo agora, comece por aqui. Nada disso desliga a ansiedade de uma vez, mas ajuda o corpo a sair do modo de alerta aos poucos:"),
          {
            tipo: "lista-numerada",
            itens: [
              "Dar nome ao que está acontecendo. Pensar \"é uma crise de ansiedade, ela vai baixar\" ajuda a não somar medo ao medo.",
              "Soltar o ar devagar. Puxar o ar pelo nariz contando até quatro e soltar pela boca contando até seis, por alguns minutos. Soltar mais devagar do que puxa costuma acalmar o corpo.",
              "Apoiar os pés no chão. Sentir o peso do corpo na cadeira ou no chão, soltar os ombros e a mandíbula, abrir as mãos.",
              "Trazer a atenção pro presente. Dizer em voz baixa cinco coisas que você vê, quatro que você toca, três sons que você ouve, dois cheiros e um gosto.",
              "Usar o frio, se ajudar. Lavar o rosto com água fria ou segurar algo gelado pode ajudar a desacelerar.",
              "Mudar de ambiente, se puder. Ir pra um lugar mais calmo e arejado, longe de barulho e de gente, por alguns minutos.",
              "Chamar alguém de confiança. Mandar uma mensagem ou ligar pra alguém ficar com você, mesmo que seja só pra conversar sobre outra coisa.",
            ],
          },
          p("Não precisa fazer tudo. Escolha o que funciona pra você, e vale treinar a respiração em dias tranquilos: fica mais fácil lembrar dela na hora difícil."),
          p("Respirar dentro de um saco de papel, conselho antigo e ainda comum, não é mais recomendado: pode piorar o mal-estar e atrapalhar se a causa for outra."),
        ],
      },
      {
        titulo: "O que é uma crise de ansiedade?",
        blocos: [
          p("A ansiedade é uma reação normal do corpo diante de algo que parece ameaçador. Ela prepara a gente pra agir. Numa crise, esse alarme dispara forte demais e por mais tempo do que a situação pede, e o corpo inteiro entra em alerta."),
          p("\"Crise de ansiedade\" não é um diagnóstico formal. É o nome que muita gente dá a um momento de ansiedade muito intensa, que costuma crescer aos poucos, puxado por preocupações, estresse acumulado ou uma situação difícil. Ela pode durar minutos ou se arrastar por horas. Você não precisa acertar o nome antes de procurar ajuda."),
        ],
      },
      {
        titulo: "Quais são os sintomas de uma crise de ansiedade?",
        blocos: [
          p("Os sintomas aparecem no corpo e na cabeça ao mesmo tempo. Nem todo mundo sente todos:"),
          {
            tipo: "lista",
            itens: [
              "Coração acelerado ou batendo forte",
              "Respiração curta, sensação de que o ar não entra direito",
              "Aperto no peito ou na garganta",
              "Tremores, suor, mãos frias ou formigando",
              "Tontura ou sensação de cabeça leve",
              "Enjoo, dor de barriga ou vontade de ir ao banheiro",
              "Músculos tensos, principalmente nos ombros, no pescoço e na mandíbula",
              "Pensamentos acelerados, difícil se concentrar",
              "Sensação de que algo ruim vai acontecer, irritação, vontade de chorar ou de fugir",
            ],
          },
          p("Quando a respiração fica rápida, o formigamento e a tontura podem aumentar, e isso assusta ainda mais. Soltar o ar devagar costuma quebrar esse ciclo."),
        ],
      },
      {
        titulo: "Qual a diferença entre crise de ansiedade e crise de pânico?",
        blocos: [
          p("Muita gente usa os dois nomes como sinônimos. Em geral, a crise de ansiedade vai crescendo, tem relação com alguma preocupação e pode durar horas. A crise de pânico chega de repente, muitas vezes sem motivo claro, vem com um medo muito forte de morrer ou de perder o controle e tem o pico em poucos minutos."),
          p("As duas podem acontecer na mesma pessoa, e uma ansiedade alta pode desembocar numa crise de pânico. O que fazer na hora é parecido. [Ler sobre crise de pânico](/blog/crise-de-panico)"),
        ],
      },
      {
        titulo: "Quando ir ao hospital numa crise de ansiedade?",
        blocos: [
          p("Muitos sintomas de ansiedade se parecem com os de problemas no coração ou no pulmão. Procure atendimento ou ligue para o SAMU no 192 se:"),
          {
            tipo: "lista",
            itens: [
              "For a primeira vez que você sente algo assim",
              "A dor no peito for forte, diferente do habitual ou se espalhar pro braço, pras costas ou pra mandíbula",
              "A falta de ar não melhorar",
              "Houver desmaio, confusão, fala enrolada ou fraqueza de um lado do corpo",
              "A crise não passar ou ficar cada vez pior",
              "Você tiver usado álcool ou outra substância e estiver passando mal",
            ],
          },
          p("No pronto-socorro, a equipe costuma examinar, medir a pressão e às vezes fazer exames pra descartar outras causas. Pode ser que você ouça que era ansiedade. Isso não é exagero nem perda de tempo: é o jeito seguro de saber."),
        ],
      },
      {
        titulo: "O que tomar numa crise de ansiedade?",
        blocos: [
          p("Essa é uma das buscas mais comuns, e a resposta honesta é: na maior parte das vezes, o que mais ajuda na hora não é um remédio."),
          {
            tipo: "lista",
            itens: [
              "Calmante por conta própria ou de outra pessoa não é uma boa ideia. Remédios como o clonazepam costumam levar mais tempo pra agir do que o pior da crise, podem dar sonolência e o uso frequente pode levar à dependência. Se um médico já receitou um remédio pra crise, siga o que foi combinado.",
              "Chá morno pode fazer parte do ritual de se acalmar, mas não trata a ansiedade.",
              "\"Calmante natural\" não quer dizer sem risco. Fitoterápicos também têm efeitos e podem interagir com outros remédios. Vale conversar com um médico ou farmacêutico antes.",
              "Água ajuda, e comer algo leve depois da crise também.",
            ],
          },
          p("Se as crises estão frequentes, um psiquiatra pode avaliar se um tratamento com remédio faz sentido, junto com a terapia. [Ler sobre clonazepam](/blog/clonazepam)"),
        ],
      },
      {
        titulo: "Álcool e outras substâncias pioram a ansiedade?",
        blocos: [
          p("Podem piorar, e muita gente não liga uma coisa à outra. Muito café, energético e remédios estimulantes deixam o corpo mais acelerado. Maconha com muito THC, cocaína e outras substâncias também podem desencadear crises."),
          p("Com o álcool é diferente: ele parece acalmar na hora, e por isso muita gente bebe pra aliviar a ansiedade. Quando o efeito passa, o corpo fica mais agitado, e a ansiedade do dia seguinte costuma vir maior. Em quem bebe muito todos os dias, tremor, suor e agitação podem ser abstinência. Nesse caso, não pare de uma vez por conta própria: a retirada pode ser perigosa e fica mais segura com orientação médica. [Ler sobre ansiedade e álcool](/blog/ansiedade-e-alcool) [Ler sobre sintomas de abstinência](/blog/sintomas-de-abstinencia)"),
          p("Se você usa alguma substância, vale contar na consulta, sem vergonha. Isso ajuda o profissional a entender o que está por trás das crises."),
        ],
      },
      {
        titulo: "Como ajudar alguém numa crise de ansiedade?",
        blocos: [
          p("A sua calma ajuda mais do que qualquer conselho. Fique por perto, fale baixo e devagar, e diga que você está ali. Evite \"se acalma\", \"isso é frescura\" ou \"é tudo coisa da sua cabeça\": a pessoa já está tentando, e ouvir isso costuma piorar."),
          {
            tipo: "lista",
            itens: [
              "Pergunte do que ela precisa, e respeite se pedir pra não ser tocada ou pra ficar em silêncio",
              "Respire devagar junto, contando em voz alta",
              "Se der, leve pra um lugar mais tranquilo",
              "Ajude a trazer a atenção pro presente, falando de objetos, cores ou sons à volta",
              "Depois que passar, ofereça água, deixe ela descansar e, em outro momento, conversem sobre procurar apoio, sem pressão",
            ],
          },
          p("Se houver dor forte no peito, desmaio ou falta de ar que não melhora, ligue para o SAMU no 192."),
        ],
      },
      {
        titulo: "Como evitar novas crises de ansiedade?",
        blocos: [
          p("Não existe garantia de nunca mais ter uma crise, mas algumas coisas costumam deixar o corpo menos em alerta no dia a dia:"),
          {
            tipo: "lista",
            itens: [
              "Dormir o melhor que der, com horários parecidos",
              "Diminuir café, energético e álcool, principalmente em fases difíceis",
              "Mexer o corpo, do jeito que couber na sua rotina: caminhar já conta",
              "Treinar a respiração lenta em dias calmos, por alguns minutos",
              "Anotar quando as crises acontecem e o que vinha antes, pra ir percebendo os gatilhos",
              "Ter com quem conversar sobre o que preocupa, antes de tudo transbordar",
            ],
          },
          p("Nem tudo depende de você. Dívida, trabalho exaustivo, violência, falta de tempo e de dinheiro também produzem ansiedade, e cuidar disso nem sempre é escolha. Se as crises estão frequentes, buscar apoio faz parte do cuidado, e não é sinal de fraqueza. [Ler sobre burnout](/blog/burnout)"),
        ],
      },
      {
        titulo: "Crise de ansiedade tem tratamento?",
        blocos: [
          p("Tem, e muita gente melhora bastante. A psicoterapia é uma das bases, principalmente a terapia cognitivo-comportamental, a TCC. Nela, a pessoa entende como a ansiedade funciona no corpo, aprende a lidar com os pensamentos que alimentam a crise e encontra formas de atravessar as situações difíceis. [Entender o que é terapia e como funciona](/blog/o-que-e-terapia)"),
          p("Quando as crises são frequentes ou atrapalham muito a vida, o psiquiatra pode indicar um remédio. Os mais usados no tratamento contínuo são alguns antidepressivos, que levam algumas semanas pra fazer efeito. Calmantes às vezes entram por pouco tempo, com acompanhamento."),
          p("Se, junto com a ansiedade, vierem desânimo, perda de interesse ou tristeza que não passa, conte isso também. Ansiedade e depressão costumam andar juntas, e o tratamento cuida das duas. [Ler sobre sintomas de depressão](/blog/sintomas-de-depressao)"),
        ],
      },
      {
        titulo: "Onde buscar apoio?",
        blocos: [
          p("Não precisa esperar a próxima crise pra procurar ajuda. Se elas estão se repetindo, mudando a sua rotina ou deixando você com medo de sair de casa, já vale conversar com alguém."),
          p("Pelo SUS, a Unidade Básica de Saúde pode fazer o primeiro acolhimento e indicar o caminho. Os Centros de Atenção Psicossocial, os CAPS, atendem quem está em sofrimento mais intenso. [Ver serviços públicos presenciais e online](/redes-de-apoio)"),
          p("Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Tudo online, e você escolhe o valor dentro da faixa. O que você conta fica em sigilo. [Ver como funciona a terapia a valor social](/blog/terapia-barata) [Ver como funciona a consulta com psiquiatra a valor social](/blog/psiquiatra-barato)"),
          p("Se a angústia ficar pesada demais ou vierem pensamentos de não querer mais viver, o CVV atende 24 horas pelo 188, sem custo. Numa emergência, o SAMU atende no 192."),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Quanto tempo dura uma crise de ansiedade?",
        resposta:
          "Varia muito. Algumas passam em minutos, outras se arrastam por horas, subindo e descendo. Depois que passa, é comum ficar cansado e com o corpo dolorido por um tempo.",
      },
      {
        pergunta: "Crise de ansiedade pode matar?",
        resposta:
          "A crise de ansiedade, por si só, não é perigosa, mesmo parecendo. Mas os sintomas lembram os de problemas no coração e no pulmão. Na primeira vez, ou com dor forte no peito, desmaio ou falta de ar que não melhora, procure atendimento ou ligue para o SAMU no 192.",
      },
      {
        pergunta: "Como controlar uma crise de ansiedade sozinho?",
        resposta:
          "Soltar o ar devagar, apoiar os pés no chão, trazer a atenção pro que você vê e ouve e lavar o rosto com água fria ajudam muita gente. Se as crises se repetem, não precisa dar conta sozinho: um psicólogo pode ajudar a montar um jeito seu de atravessar esses momentos.",
      },
      {
        pergunta: "Crise de ansiedade pode acontecer à noite?",
        resposta:
          "Pode. Muita gente sente a ansiedade subir na hora de deitar, quando os pensamentos ficam mais altos, ou acorda no meio da noite já agitada. O que fazer é o mesmo, e vale contar isso na consulta.",
      },
      {
        pergunta: "Crise de ansiedade tem cura?",
        resposta:
          "Muita gente passa a ter crises bem mais raras e mais leves com o tratamento, ou deixa de ter. O tempo varia de pessoa pra pessoa, e as crises podem voltar em fases difíceis. Procurar ajuda cedo, se isso acontecer, faz diferença.",
      },
      {
        pergunta: "Qual médico procurar para crise de ansiedade?",
        resposta:
          "Você pode começar pela Unidade Básica de Saúde, por um psicólogo ou por um psiquiatra. O psicólogo faz a terapia, e o psiquiatra avalia se um remédio pode ajudar. Muitas vezes os dois trabalham juntos.",
      },
    ],
    imagem: true,
    imagemAlt: "Duas mulheres sentadas num sofá bege numa sala clara com plantas: uma, de suéter verde, está com a mão no peito, respirando devagar, e a outra, de camisa clara, oferece a ela um copo de água.",
    imagemCard: true,
  },
  // Guia "alcoolismo no brasil" (25/12/2026, tarefa diária), escrito depois da pesquisa dos 10 primeiros do Google
  // (docs/pesquisas-blog/alcoolismo-no-brasil.md). Formato dos títulos: afirmativo (o anterior, crise-de-ansiedade,
  // usou perguntas). É o guia de dados: sinais, tratamento e CID têm guia próprio e aqui aparecem só com link. Números
  // conferidos na página do álcool da Senad/Obid (Lenad III, Vigitel e Covitel 2023, custos, desigualdade), no
  // Panorama 2025 do CISA (mortes do DATASUS/SIM em 2023, internações em 2024, abstinência declarada em 2025) e na
  // estimativa do Global Burden of Disease citada pelo CISA (cerca de 2,9% em 2021). Ficaram de fora o "10% da
  // população" e o "1 em cada 9" por não terem a base explicada. Mesma exceção de copy dos outros guias.
  {
    slug: "alcoolismo-no-brasil",
    publicadoEm: "2026-12-25",
    atualizadoEm: "2026-12-25",
    title: "Alcoolismo no Brasil: dados, mortes, quem mais sofre e onde buscar ajuda | Margem",
    descricao:
      "Os números do alcoolismo no Brasil explicados sem alarme: quantas pessoas bebem e quantas têm problema com a bebida, mortes, internações, quem mais sofre os danos e onde buscar ajuda pelo SUS.",
    h1: "Alcoolismo no Brasil: o que os números mostram e onde buscar ajuda",
    abertura:
      "O álcool é a substância que mais se usa no Brasil e, ao mesmo tempo, uma das que menos se discute. Ele está na festa, no futebol, no almoço de domingo e no fim do expediente. Por isso, muita gente só percebe o tamanho do problema quando ele chega perto: em casa, no trabalho ou no próprio corpo.\n\nNeste guia, a gente reúne os números mais recentes sobre o alcoolismo no Brasil, explica por que eles às vezes parecem não bater e mostra quem mais sofre os danos. E, como por trás de cada número tem uma pessoa, o guia termina com os caminhos de cuidado que existem no país, inclusive de graça.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    carrosselAposSecoes: 3,
    secoes: [
      {
        titulo: "O alcoolismo no Brasil em números",
        blocos: [
          p("Os dados vêm de pesquisas diferentes, feitas de jeitos diferentes. Juntos, eles dão um retrato do país:"),
          {
            tipo: "tabela",
            legenda: "Principais números sobre álcool e alcoolismo no Brasil e de onde eles vêm",
            colunas: ["O que se mede", "Número", "Fonte"],
            linhas: [
              ["Adultos que beberam no último ano", "44,2%", "Lenad III, levantamento nacional da Unifesp com a Senad (2023)"],
              ["Adultos que beberam muito de uma vez no último mês", "Cerca de 1 em cada 5", "Vigitel e Covitel (2023)"],
              ["Pessoas com transtorno por uso de álcool", "Cerca de 3% da população", "Estimativa do Global Burden of Disease (2021)"],
              ["Mortes associadas ao álcool", "73.019 em 2023", "DATASUS, reunido no Panorama 2025 do CISA"],
              ["Internações relacionadas ao álcool", "418.467 em 2024", "DATASUS, reunido no Panorama 2025 do CISA"],
              ["Custo pro país", "Cerca de R$ 19 bilhões", "Estimativa da Senad, somando gastos do SUS e perdas na economia"],
            ],
          },
          p("Na prática, são mais de 8 mortes por hora ligadas ao álcool e mais de mil internações por dia."),
        ],
      },
      {
        titulo: "Beber muito de uma vez é o risco mais comum",
        blocos: [
          p("Quando se fala em alcoolismo, muita gente imagina alguém que bebe todo dia. Mas o padrão de risco mais frequente no Brasil é outro: beber muito numa mesma ocasião, como no fim de semana ou numa festa."),
          p("As pesquisas chamam isso de consumo pesado ou abusivo: 4 doses ou mais numa ocasião, pra mulheres, e 5 ou mais, pra homens. Uma dose é uma lata de cerveja, uma taça de vinho ou uma dose de destilado. Em 2023, cerca de 1 em cada 5 adultos contou ter bebido assim pelo menos uma vez no mês anterior."),
          p("Esse jeito de beber aumenta o risco de acidente, briga, violência, apagão e intoxicação, mesmo em quem não bebe durante a semana. [Ler se quem bebe todo final de semana tem um problema](/blog/beber-todo-final-de-semana)"),
        ],
      },
      {
        titulo: "Quantas pessoas têm alcoolismo depende de como se mede",
        blocos: [
          p("Alcoolismo é o nome popular do que os profissionais chamam de transtorno por uso de álcool. Não é a quantidade que define, e sim o quanto a bebida passou a mandar: perder o controle, precisar de mais pra sentir o mesmo efeito, passar mal sem beber, continuar mesmo com prejuízo. [Entender por que o alcoolismo é considerado uma doença](/blog/alcoolismo-e-doenca)"),
          p("Por isso os números variam tanto. Uma estimativa internacional, o Global Burden of Disease, calcula cerca de 3% da população brasileira com o transtorno em 2021. Outros levantamentos e sites de saúde falam em números bem maiores, porque usam critérios mais amplos ou contam também quem bebe de um jeito arriscado, sem o quadro completo."),
          p("Nenhum desses números diz, sozinho, se você ou alguém próximo tem um problema com a bebida. O que vale é o que a bebida tem feito na vida da pessoa. [Ler os sinais de que a bebida virou um problema](/blog/como-saber-se-sou-alcoolatra)"),
        ],
      },
      {
        titulo: "Mortes e internações ainda são altas",
        blocos: [
          p("Em 2023, o sistema de mortalidade do SUS registrou 73.019 mortes associadas ao uso de álcool. Entram aí doenças do fígado, do coração e alguns tipos de câncer, além de mortes no trânsito, por violência e por intoxicação."),
          p("Na década passada, as mortes ligadas ao álcool vinham caindo. A partir da pandemia, voltaram a subir. As internações relacionadas ao álcool também cresceram: foram 418.467 em 2024, quase um quarto a mais do que em 2010."),
          p("O álcool também é a substância mais encontrada em vítimas de mortes violentas e de trânsito, segundo pesquisa da Faculdade de Medicina da USP com a Senad. Beber e dirigir continua sendo uma das combinações mais perigosas."),
        ],
      },
      {
        titulo: "Quem mais sofre os danos",
        blocos: [
          p("Os homens são a grande maioria das mortes e das internações ligadas ao álcool, e a presença das mulheres nas internações vem crescendo. Na gravidez, não existe quantidade segura. [Ler sobre a síndrome alcoólica fetal](/blog/sindrome-alcoolica-fetal)"),
          p("Os dados mostram também uma desigualdade. O consumo de álcool aparece mais entre quem estudou mais. Mas, segundo a Senad, as internações e as mortes pesam mais sobre pessoas com menos escolaridade e sobre pessoas pretas e pardas."),
          p("Ou seja, o dano não depende só de quanto se bebe. Acesso a saúde, condições de trabalho e de moradia, violência e a demora pra conseguir cuidado também pesam. Falar de alcoolismo no Brasil é falar disso também, e não só de escolha individual."),
        ],
      },
      {
        titulo: "O álcool é muito presente na vida brasileira",
        blocos: [
          p("O álcool é barato, vendido em quase todo lugar e aparece em quase toda comemoração. A propaganda também ajuda: a lei que limita a publicidade de bebidas no Brasil vale só pras que têm mais de 13 graus, o que deixa a cerveja de fora."),
          p("Isso faz a bebida parecer inofensiva e dificulta perceber quando o consumo passou do ponto. Também faz quem decide beber menos, ou parar, precisar explicar a escolha o tempo todo."),
          p("Nada disso tira a responsabilidade de ninguém, mas ajuda a entender por que tanta gente bebe mais do que gostaria. A Organização Mundial da Saúde diz que não existe quantidade de álcool sem risco: quanto menos, menor o risco."),
        ],
      },
      {
        titulo: "Mais gente tem escolhido beber menos",
        blocos: [
          p("Ao mesmo tempo, há sinais de mudança. Numa pesquisa Ipsos-Ipec de 2025, 64% dos brasileiros disseram não ter bebido naquele ano, contra 55% em 2023. Entre jovens de 18 a 24 anos, a mudança foi ainda maior: de 46% pra 64%."),
          p("Pesquisas de opinião e levantamentos de saúde medem coisas diferentes, então os números não se comparam direto. Mas a tendência mostra que não beber, ou beber menos, ficou mais comum e mais aceito."),
          p("Pra quem quer mudar a relação com a bebida, isso é uma boa notícia. Diminuir já reduz riscos, mesmo antes de parar. [Ler sobre redução de danos](/blog/reducao-de-danos)"),
        ],
      },
      {
        titulo: "O que o país faz a respeito",
        blocos: [
          p("Algumas medidas já existem, e outras estão em debate:"),
          {
            tipo: "lista",
            itens: [
              "Lei Seca, de 2008, que proíbe dirigir depois de beber e prevê fiscalização com bafômetro",
              "Proibição de vender, servir ou dar bebida alcoólica a menores de 18 anos",
              "Imposto Seletivo, criado na reforma tributária, que vai incidir sobre bebidas alcoólicas. A OMS considera o preço uma das medidas mais eficazes pra reduzir o consumo nocivo",
              "Debate sobre a venda por aplicativo, a publicidade nas redes e o acesso de adolescentes",
              "Rede de atenção psicossocial do SUS, com os CAPS AD, que atendem pessoas com problemas com álcool e outras drogas",
            ],
          },
          p("Política pública ajuda a diminuir os danos no país inteiro. Mas quem está vivendo o problema agora precisa de cuidado agora, e ele existe."),
        ],
      },
      {
        titulo: "Por trás de cada número tem uma pessoa",
        blocos: [
          p("Quando o assunto é álcool, a conversa muitas vezes vem carregada de preconceito. Palavras como \"bêbado\" ou \"alcoólatra\" usadas como xingamento afastam justamente quem mais precisa de ajuda. Muita gente demora anos pra procurar cuidado por vergonha. [Entender a diferença entre alcoólico e alcoólatra](/blog/alcoolico-ou-alcoolatra)"),
          p("O alcoolismo tem tratamento, e muita gente consegue diminuir ou parar e retomar a saúde, os vínculos e os planos. Não dá pra prometer resultado, mas dá pra começar de onde você está. [Ver como funciona o tratamento para alcoolismo](/blog/tratamento-para-alcoolismo)"),
        ],
      },
      {
        titulo: "Onde buscar ajuda no Brasil",
        blocos: [
          p("Se a bebida está pesando na sua vida, ou na de alguém que você ama, estas portas estão abertas:"),
          {
            tipo: "lista",
            itens: [
              "CAPS AD: serviço do SUS especializado em álcool e outras drogas. Atende sem encaminhamento e sem custo, com equipe de várias áreas",
              "Unidade Básica de Saúde: faz a primeira avaliação, acompanha a saúde e indica outros serviços",
              "Grupos de apoio, como os Alcoólicos Anônimos, e o Al-Anon, pra quem convive com alguém que bebe. Sem custo, presenciais e online",
              "Atendimento psicológico e psiquiátrico, no SUS, em clínicas-escola ou com valor social",
            ],
          },
          p("Se você bebe muito e todo dia, não pare de uma vez por conta própria: converse antes com um médico, a UBS ou o CAPS AD, porque a abstinência pode ser perigosa. Convulsão, confusão mental ou ver e ouvir coisas que não estão ali são sinais de emergência: ligue para o SAMU no 192. [Ler sobre os sintomas de abstinência](/blog/sintomas-de-abstinencia)"),
          p("Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Tudo online, e você escolhe o valor dentro da faixa. Procurar esse cuidado não leva a internação, e o que você conta fica em sigilo. [Entender como funciona o atendimento pra álcool e outras drogas](/blog/psicologo-alcool-e-drogas)"),
          p("Se a preocupação é com alguém próximo, você também pode buscar apoio pra você. [Ler como ajudar uma pessoa que bebe demais](/blog/como-ajudar-alcoolatra) [Entender como funciona o CAPS AD](/blog/caps-ad) [Ver serviços públicos presenciais e online](/redes-de-apoio)"),
          p("Se precisa conversar agora, o CVV atende 24 horas pelo 188. Numa emergência de saúde, o SAMU atende no 192."),
          ...(PRUMO_ALCOOL),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Quantas pessoas têm alcoolismo no Brasil?",
        resposta:
          "Depende de como se mede. Uma estimativa internacional, o Global Burden of Disease, calcula cerca de 3% da população com transtorno por uso de álcool em 2021. Outros levantamentos encontram números maiores, porque usam critérios mais amplos. Além disso, cerca de 1 em cada 5 adultos bebe muito de uma vez pelo menos uma vez por mês.",
      },
      {
        pergunta: "Quantas pessoas morrem por causa do álcool no Brasil?",
        resposta:
          "Em 2023, foram 73.019 mortes associadas ao uso de álcool, segundo o sistema de mortalidade do SUS. É mais de 8 por hora. Entram aí doenças como as do fígado, acidentes de trânsito, violência e intoxicação.",
      },
      {
        pergunta: "O brasileiro está bebendo mais ou menos?",
        resposta:
          "As duas coisas aparecem. Mais gente diz que não bebe, principalmente entre os jovens, mas quem bebe ainda bebe muito de uma vez, e as internações ligadas ao álcool cresceram desde 2010.",
      },
      {
        pergunta: "Quais são as 4 fases do alcoolismo?",
        resposta:
          "Muitos sites dividem o alcoolismo em fases, mas esse modelo é antigo. Hoje os profissionais avaliam o transtorno por uso de álcool como leve, moderado ou grave, conforme quantos sinais aparecem. E não é uma escada obrigatória: dá pra buscar ajuda em qualquer momento.",
      },
      {
        pergunta: "Existe quantidade segura de álcool?",
        resposta:
          "Segundo a Organização Mundial da Saúde, não existe quantidade sem risco. Quanto menos se bebe, menor o risco. Beber muito de uma vez, beber na gravidez e beber antes de dirigir são as situações mais perigosas.",
      },
      {
        pergunta: "Onde tratar o alcoolismo de graça no Brasil?",
        resposta:
          "No CAPS AD, que atende pelo SUS sem encaminhamento, ou na Unidade Básica de Saúde do seu bairro. Os Alcoólicos Anônimos e o Al-Anon, pra familiares, também têm reuniões sem custo, presenciais e online.",
      },
    ],
    imagem: true,
    imagemAlt: "Pessoas de idades diferentes conversam em volta de um banco de madeira numa praça arborizada de bairro.",
    imagemCard: true,
  },
  // Guia "sertralina para que serve" (29/12/2026, tarefa diária), escrito depois da pesquisa dos 10 primeiros do Google
  // (docs/pesquisas-blog/sertralina.md). Formato dos títulos: perguntas (o anterior, alcoolismo-no-brasil, usou
  // afirmativos). Fatos conferidos na bula brasileira (indicações, dose única de até 200 mg, começa a agir em 7 dias,
  // efeitos por frequência, IMAO e pimozida, síndrome serotoninérgica, falso positivo pra benzodiazepínico na urina,
  // dose esquecida), no Einstein, na Afya e na Morsch (receita C1 com retenção, 30 dias), e nos guias
  // pode-beber-tomando-remedio, clonazepam e mdma. Sem dose por diagnóstico. Polido pelo Gemini (Neon Alto) sem mudar
  // fato. Mesma exceção de copy dos outros guias.
  {
    slug: "sertralina",
    publicadoEm: "2026-12-29",
    atualizadoEm: "2026-12-29",
    title: "Sertralina: para que serve, quanto tempo demora e efeitos colaterais | Margem",
    descricao:
      "Sertralina: para que serve, quanto tempo demora para fazer efeito, efeitos colaterais, se pode beber, como parar com segurança e onde ter acompanhamento.",
    h1: "Sertralina: para que serve, efeitos e o que esperar do tratamento",
    abertura:
      "Talvez você tenha saído da consulta com sertralina na receita e um monte de dúvidas na cabeça. Talvez já tome há algum tempo e queira entender por que o começo foi difícil, se pode beber ou se já dá para parar. Ou, quem sabe, alguém próximo começou o tratamento e você quer saber o que esperar. A sertralina é um dos antidepressivos mais receitados no Brasil, e é completamente normal ter perguntas sobre ela.\n\nNeste guia, a gente explica para que serve a sertralina, como ela age no corpo, quanto tempo demora para fazer efeito e quais são os efeitos colaterais mais comuns. Também falamos sobre o que muda com álcool e outras substâncias, como parar de tomar com segurança e onde encontrar acompanhamento, inclusive pelo SUS.",
    carrossel: ["psiquiatra", "psicologo"],
    carrosselTopo: true,
    carrosselAposSecoes: 3,
    secoes: [
      {
        titulo: "Para que serve a sertralina?",
        blocos: [
          p("A sertralina é um antidepressivo usado no tratamento da depressão e de vários transtornos de ansiedade. Segundo a bula brasileira, ela é indicada para adultos nos seguintes casos:"),
          {
            tipo: "lista",
            itens: [
              "Depressão, inclusive quando aparece junto com ansiedade",
              "Transtorno do pânico",
              "Transtorno obsessivo-compulsivo, o TOC (que também pode ser tratado com sertralina em crianças a partir de 6 anos)",
              "Transtorno do estresse pós-traumático",
              "Fobia social, também chamada de transtorno de ansiedade social",
              "Tensão pré-menstrual intensa e transtorno disfórico pré-menstrual",
            ],
          },
          p("Dependendo da avaliação, o médico também pode receitar a sertralina para outras formas de ansiedade. Nas farmácias, o nome comercial mais conhecido é Zoloft, enquanto o genérico se chama cloridrato de sertralina. Apesar da diferença no nome, os dois têm exatamente a mesma substância."),
        ],
      },
      {
        titulo: "Como a sertralina age no corpo?",
        blocos: [
          p("A sertralina age aumentando a quantidade de serotonina disponível no cérebro. Ela faz parte de uma família de antidepressivos chamada ISRS, a mesma da fluoxetina e do escitalopram, e a serotonina é uma das substâncias envolvidas na regulação do humor, da ansiedade, do sono e do apetite."),
          p("Isso não significa, porém, que a depressão ou a ansiedade sejam apenas falta de serotonina. O remédio é uma parte do cuidado, e a escolha dele leva em conta os sintomas, a história e a saúde de cada pessoa."),
          p("Vale reforçar também que a sertralina não é um calmante. Diferente do clonazepam, ela não acalma na hora nem dá a sensação de \"apagar\". Quando faz efeito, a ansiedade e a tristeza costumam diminuir aos poucos, ao longo de semanas. [Ler sobre o clonazepam](/blog/clonazepam)"),
        ],
      },
      {
        titulo: "Quanto tempo a sertralina demora para fazer efeito?",
        blocos: [
          p("A sertralina demora algumas semanas para fazer efeito. Segundo a bula, ela começa a agir em cerca de 7 dias, mas a melhora costuma ser percebida aos poucos: os primeiros sinais podem surgir entre a primeira e a segunda semana, enquanto o efeito completo pode levar de 4 a 8 semanas. Em quadros de ansiedade, esse tempo às vezes é um pouco maior."),
          p("No início, é comum que os efeitos colaterais cheguem antes do benefício, e algumas pessoas sentem até a ansiedade aumentar nas primeiras semanas. Essa fase realmente desanima e acaba sendo um dos motivos mais frequentes para abandonar o remédio cedo. Se isso acontecer com você, converse com o médico antes de parar por conta própria, porque muitas vezes dá para ajustar a dose ou o horário."),
          p("Se a melhora não vier depois de algumas semanas na dose combinada, isso também é uma informação importante para levar à consulta. Às vezes é preciso ajustar a dose ou trocar de remédio, e isso não significa que o tratamento não tem jeito."),
        ],
      },
      {
        titulo: "Como tomar a sertralina?",
        blocos: [
          p("A sertralina deve ser tomada uma vez por dia, de manhã ou à noite, com ou sem comida, de preferência sempre no mesmo horário. Os comprimidos costumam ser de 50 mg e 100 mg, com dose máxima de 200 mg por dia. Quem define a quantidade certa para você é o médico, e é bem comum começar com uma dose mais baixa para ir subindo aos poucos."),
          {
            tipo: "lista",
            itens: [
              "Se a sertralina tira o seu sono, tomar de manhã costuma funcionar melhor; se ela dá sono, o período da noite pode ajudar. Combine qualquer mudança de horário com o médico.",
              "Se esquecer uma dose, tome assim que lembrar. Caso já esteja perto da próxima, pule a esquecida e siga normalmente, sem tomar duas de uma vez para compensar.",
              "Aumentar a dose por conta própria não acelera a melhora e ainda aumenta os efeitos colaterais.",
              "Conte ao médico sobre todos os remédios que você toma, inclusive chás, fitoterápicos e suplementos.",
            ],
          },
        ],
      },
      {
        titulo: "Quais são os efeitos colaterais da sertralina?",
        blocos: [
          p("Os efeitos colaterais mais comuns da sertralina, segundo a bula, são enjoo, diarreia, dor de cabeça, tontura e insônia. Em geral, eles surgem nas primeiras semanas e tendem a melhorar com o tempo. Também podem aparecer:"),
          {
            tipo: "lista",
            itens: [
              "Sonolência ou cansaço",
              "Boca seca, suor e tremor",
              "Mudanças no apetite e no peso",
              "Diminuição do desejo sexual, dificuldade para ejacular ou para chegar ao orgasmo",
              "Ansiedade, agitação ou ranger os dentes",
            ],
          },
          p("As alterações na vida sexual são comuns, mas muita gente acaba guardando isso por vergonha. Vale levar esse ponto para a consulta, porque existem ajustes possíveis, e parar o remédio por conta própria não é um deles."),
          p("Procure atendimento rapidamente se surgirem pensamentos de se machucar ou de não querer mais viver, agitação muito forte, febre acompanhada de tremor e rigidez, confusão, inchaço no rosto ou na garganta, falta de ar ou manchas fortes na pele. Se precisar conversar, o CVV atende 24 horas pelo 188, sem custo. Em emergências, o SAMU atende pelo 192."),
        ],
      },
      {
        titulo: "Sertralina é remédio controlado?",
        blocos: [
          p("Sim, a sertralina é um remédio controlado no Brasil, de tarja vermelha. Para comprar na farmácia, é preciso apresentar a receita de controle especial em duas vias, sendo que uma delas fica retida no local. A receita tem validade de 30 dias."),
          p("Para conseguir essa receita, você precisa passar por consulta médica, que pode ser com um psiquiatra, um clínico ou um médico da Unidade Básica de Saúde, tanto presencial quanto online."),
        ],
      },
      {
        titulo: "Quem toma sertralina pode beber?",
        blocos: [
          p("A recomendação geral é evitar álcool durante o tratamento com sertralina, ou pelo menos conversar antes com o médico que receitou. Além de a mistura costumar aumentar o sono e a tontura, o álcool pode piorar justamente a ansiedade e a tristeza que o remédio está tratando, principalmente no dia seguinte. [Ler sobre o que acontece quando se bebe tomando remédio](/blog/pode-beber-tomando-remedio)"),
          p("Se você decidir beber mesmo assim, procure beber pouco, comer antes, tomar água e não dirigir. Já se você bebe muito todos os dias, não pare de uma vez por conta própria: a retirada do álcool pode ser perigosa e fica bem mais segura com orientação médica. [Ler sobre ansiedade e álcool](/blog/ansiedade-e-alcool)"),
          p("Outras substâncias também mexem com a serotonina e exigem atenção. Misturar MDMA com sertralina pode causar síndrome serotoninérgica, uma reação grave com febre, tremor, rigidez e confusão. Além disso, o antidepressivo costuma cortar o efeito do MDMA, o que leva muita gente a tomar mais. Anfetaminas, alguns remédios para dor, como o tramadol, e a erva-de-são-joão também pedem cuidado. [Ler sobre o MDMA e as misturas perigosas](/blog/mdma)"),
          p("Se você usa alguma substância, vale contar ao médico, sem vergonha. Essa conversa aberta ajuda a escolher o remédio e a dose com mais segurança."),
        ],
      },
      {
        titulo: "Como parar de tomar sertralina?",
        blocos: [
          p("A sertralina precisa ser interrompida aos poucos, sempre com orientação médica. Quando alguém para de uma vez, pode sentir tontura, enjoo, irritação, ansiedade, sonhos intensos e uma sensação de choque rápido na cabeça, quadro conhecido como síndrome de descontinuação."),
          p("Isso não é o mesmo que vício. A sertralina não gera vontade incontrolável de tomar nem exige doses cada vez maiores para fazer o mesmo efeito. O que acontece é que o corpo se acostuma com o remédio, e por isso a retirada é feita reduzindo a dose aos poucos."),
          p("O tempo de tratamento varia conforme cada caso. Muita gente continua usando por meses mesmo depois de melhorar, justamente para diminuir o risco de os sintomas voltarem. A decisão sobre quando parar, como fazer isso e em quanto tempo é construída junto com o médico."),
        ],
      },
      {
        titulo: "Sertralina pode ser usada na gravidez e na amamentação?",
        blocos: [
          p("A sertralina muitas vezes está entre as opções consideradas para gravidez e amamentação, porque é um dos antidepressivos mais estudados nessas fases. Ainda assim, a decisão é sempre feita com o médico, pesando tanto os riscos do remédio quanto os riscos de deixar a depressão ou a ansiedade sem tratamento."),
          p("Se você descobrir que está grávida enquanto toma sertralina, não interrompa o uso de repente. Fale com o médico o quanto antes."),
        ],
      },
      {
        titulo: "Onde ter acompanhamento para usar sertralina?",
        blocos: [
          p("Você pode ter acompanhamento para usar a sertralina tanto na Margem, com atendimento a valor social, quanto pelo SUS, já que o remédio funciona melhor com suporte profissional. O psiquiatra é quem ajusta a dose, avalia os efeitos e decide com você quando e como parar. Nos quadros de depressão e ansiedade, combinar a terapia com o remédio costuma trazer mais resultado do que usar apenas a medicação. [Entender o que é terapia e como funciona](/blog/o-que-e-terapia)"),
          p("Na Margem, a consulta com psiquiatra vai de R$ 130 a R$ 320, e a sessão com psicólogo, de R$ 75 a R$ 250. Todo o atendimento é online, em sigilo, e você escolhe o valor dentro da faixa. [Ver como funciona a consulta com psiquiatra a valor social](/blog/psiquiatra-barato) [Ver como funciona a terapia a valor social](/blog/terapia-barata)"),
          p("Pelo SUS, a Unidade Básica de Saúde pode fazer o primeiro atendimento, receitar e acompanhar o tratamento. Já os Centros de Atenção Psicossocial, os CAPS, acolhem quem está em sofrimento mais intenso. [Ver serviços públicos presenciais e online](/redes-de-apoio)"),
          p("Se você quiser entender melhor o seu momento antes de falar com alguém, também dá para receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "A sertralina serve para dormir?",
        resposta:
          "Não, a sertralina não é um remédio para dormir. Enquanto em algumas pessoas ela tira o sono, em outras pode dar sono, especialmente no começo do tratamento. Quando a insônia vem da depressão ou da ansiedade, ela pode melhorar ao longo das semanas, junto com esses sintomas.",
      },
      {
        pergunta: "Por que a sertralina acalma?",
        resposta:
          "A sertralina não acalma na hora como um calmante, mas ajuda a diminuir a ansiedade aos poucos ao regular a serotonina no cérebro ao longo das semanas. No começo, algumas pessoas sentem até mais ansiedade.",
      },
      {
        pergunta: "O que a pessoa sente quando começa a tomar sertralina?",
        resposta:
          "Quando começa a tomar sertralina, é comum sentir enjoo, diarreia, dor de cabeça, tontura, mudanças no sono e, às vezes, mais ansiedade nas primeiras semanas. Esses efeitos costumam melhorar com o tempo, enquanto a melhora do humor e da ansiedade vem depois, aos poucos.",
      },
      {
        pergunta: "Sertralina engorda?",
        resposta:
          "A sertralina pode alterar o apetite e o peso, tanto para mais quanto para menos, mas isso não acontece com todo mundo. Se o peso estiver incomodando você, converse com o médico antes de parar o remédio.",
      },
      {
        pergunta: "Qual a diferença entre sertralina e clonazepam?",
        resposta:
          "A sertralina é um antidepressivo que age ao longo de semanas e não provoca vontade incontrolável de tomar, enquanto o clonazepam é um calmante de ação rápida que pode levar à dependência com o uso frequente. Às vezes o médico receita os dois juntos por um período, até a sertralina começar a fazer efeito.",
      },
      {
        pergunta: "Sertralina dá positivo no exame toxicológico?",
        resposta:
          "Sim, segundo a bula, a sertralina pode dar falso positivo para benzodiazepínico no exame de urina, inclusive até alguns dias depois de parar. Outros exames conseguem diferenciar uma coisa da outra, então avise que toma sertralina antes de fazer o exame.",
      },
    ],
    imagem: true,
    imagemAlt: "Uma mulher de cabelo cacheado e casaco verde está sentada à mesa da cozinha, de manhã, segurando um copo de água e olhando pela janela, com uma caneca e uma cartela de comprimidos sobre a mesa.",
    imagemCard: true,
  },
  // Guia "escitalopram para que serve" (30/12/2026, tarefa diária), escrito depois da pesquisa dos 10 primeiros do
  // Google (docs/pesquisas-blog/escitalopram.md). Formato dos títulos: afirmativo (o anterior, sertralina, usou
  // perguntas). Fatos conferidos na bula brasileira (Consulta Remédios: indicações, dose única de 10 a 20 mg, 5 mg no
  // começo em idosos, efeito em 2 a 4 semanas e até cerca de 3 meses no pânico e na ansiedade generalizada, efeitos por
  // frequência, IMAO, pimozida e remédios que mexem no ritmo do coração, álcool não recomendado, retirada em 1 a 2
  // semanas, não recomendado abaixo de 18 anos), no Einstein (tarja vermelha com retenção, sódio baixo, gravidez perto
  // do parto, amamentação), na Morsch (receita C1 em duas vias, 30 dias) e nos guias sertralina,
  // pode-beber-tomando-remedio e mdma. Sem dose por diagnóstico. Mesma exceção de copy dos outros guias.
  {
    slug: "escitalopram",
    publicadoEm: "2026-12-30",
    atualizadoEm: "2026-12-30",
    title: "Escitalopram: para que serve, quanto tempo demora e efeitos colaterais | Margem",
    descricao:
      "Escitalopram: para que serve, quanto tempo demora para fazer efeito, efeitos colaterais, se dá sono ou engorda, se pode beber e como parar com segurança.",
    h1: "Escitalopram: para que serve, efeitos e o que esperar do tratamento",
    abertura:
      "Pode ser que o escitalopram tenha aparecido na sua receita há pouco tempo, ou que você já tome e queira entender melhor o que está sentindo. Pode ser também que alguém próximo tenha começado o tratamento. O escitalopram é um antidepressivo muito receitado no Brasil para depressão e ansiedade, e ter dúvidas sobre ele é normal.\n\nNeste guia, a gente explica para que serve o escitalopram, como ele age, quanto tempo demora para fazer efeito e quais são os efeitos colaterais mais comuns. Também falamos do que muda com álcool e outras substâncias, da diferença para a sertralina, de como parar com segurança e de onde ter acompanhamento, inclusive pelo SUS.",
    carrossel: ["psiquiatra", "psicologo"],
    carrosselTopo: true,
    carrosselAposSecoes: 3,
    secoes: [
      {
        titulo: "Para que serve o escitalopram",
        blocos: [
          p("O escitalopram é um antidepressivo usado no tratamento da depressão e de vários transtornos de ansiedade. Segundo a bula brasileira, ele é indicado para adultos nestes casos:"),
          {
            tipo: "lista",
            itens: [
              "Depressão, para tratar e para evitar que ela volte",
              "Transtorno do pânico, com ou sem agorafobia",
              "Transtorno de ansiedade generalizada, a TAG",
              "Fobia social, também chamada de transtorno de ansiedade social",
              "Transtorno obsessivo-compulsivo, o TOC",
            ],
          },
          p("Na farmácia, o escitalopram aparece como oxalato de escitalopram, que é o nome do genérico, e com nomes comerciais como Lexapro, Reconter e Exodus. Todos têm a mesma substância. Ele vem em comprimidos e em gotas."),
        ],
      },
      {
        titulo: "Como o escitalopram age no corpo",
        blocos: [
          p("O escitalopram age aumentando a quantidade de serotonina disponível no cérebro. Ele faz parte de uma família de antidepressivos chamada ISRS, a mesma da sertralina e da fluoxetina. A serotonina participa da regulação do humor, da ansiedade, do sono e do apetite."),
          p("Isso não quer dizer que a depressão ou a ansiedade sejam só falta de serotonina. O remédio é uma parte do cuidado, e a escolha dele leva em conta os sintomas, a história e a saúde de cada pessoa."),
          p("O escitalopram não é um calmante. Diferente do clonazepam, ele não acalma na hora e não serve para tomar só na crise. Quando faz efeito, a ansiedade e a tristeza diminuem aos poucos, ao longo de semanas. [Ler sobre o clonazepam](/blog/clonazepam)"),
        ],
      },
      {
        titulo: "Quanto tempo o escitalopram demora para fazer efeito",
        blocos: [
          p("O escitalopram demora algumas semanas para fazer efeito. Segundo a bula, na depressão a melhora costuma aparecer entre 2 e 4 semanas. No transtorno do pânico e na ansiedade generalizada, o efeito completo pode levar cerca de 3 meses."),
          p("No começo, os efeitos colaterais costumam chegar antes do benefício, e algumas pessoas sentem até mais ansiedade nas primeiras semanas. Essa fase desanima e é um dos motivos mais comuns para largar o remédio cedo. Se isso acontecer com você, fale com o médico antes de parar, porque muitas vezes dá para ajustar a dose."),
          p("Se a melhora não vier depois de algumas semanas na dose combinada, leve isso para a consulta. Às vezes é preciso mudar a dose ou trocar de remédio, e isso não quer dizer que o tratamento não tem jeito."),
        ],
      },
      {
        titulo: "Como tomar o escitalopram",
        blocos: [
          p("O escitalopram é tomado uma vez por dia, com ou sem comida, de preferência sempre no mesmo horário. A dose mais comum é de 10 mg por dia, e a máxima é de 20 mg. Quem define a quantidade certa para você é o médico, e muitas vezes o tratamento começa com uma dose menor, como 5 mg, principalmente em pessoas acima de 65 anos."),
          {
            tipo: "lista",
            itens: [
              "Se o escitalopram tira o seu sono, tomar de manhã costuma ajudar. Se ele dá sono, a noite pode ser melhor. Combine a mudança de horário com o médico.",
              "Se esquecer uma dose, tome assim que lembrar. Se já estiver perto da próxima, pule a esquecida e siga normalmente, sem tomar duas de uma vez.",
              "Aumentar a dose por conta própria não acelera a melhora e aumenta os efeitos colaterais.",
              "Conte ao médico todos os remédios que você toma, inclusive chás, fitoterápicos e suplementos.",
            ],
          },
        ],
      },
      {
        titulo: "Os efeitos colaterais do escitalopram",
        blocos: [
          p("Os efeitos colaterais mais comuns do escitalopram, segundo a bula, são enjoo e dor de cabeça. Em geral, eles aparecem nas primeiras semanas e melhoram com o tempo. Também podem aparecer:"),
          {
            tipo: "lista",
            itens: [
              "Insônia ou sonolência",
              "Tontura e cansaço",
              "Suor, boca seca, diarreia ou prisão de ventre",
              "Ganho de peso",
              "Menos desejo sexual, dificuldade para ejacular ou para chegar ao orgasmo",
            ],
          },
          p("As mudanças na vida sexual são comuns, e muita gente não fala delas por vergonha. Vale levar isso para a consulta, porque existem ajustes possíveis."),
          p("Em pessoas mais velhas, o escitalopram pode baixar o sódio do sangue, o que causa confusão, fraqueza e tontura. Ele também pode mexer no ritmo do coração, por isso o médico precisa saber se você tem alguma doença do coração ou toma remédio para ele."),
          p("Procure atendimento rápido se vierem pensamentos de se machucar ou de não querer mais viver, agitação muito forte, febre com tremor e rigidez nos músculos, confusão, desmaio, coração disparado ou batendo fora do ritmo, inchaço no rosto ou na garganta, ou convulsão. Se precisar conversar, o CVV (Centro de Valorização da Vida) atende 24 horas pelo 188, de graça e em sigilo. Para risco físico, como desmaio, convulsão ou coração disparado, ligue para o SAMU no 192."),
        ],
      },
      {
        titulo: "O escitalopram é remédio controlado",
        blocos: [
          p("O escitalopram é um remédio controlado no Brasil, de tarja vermelha. Para comprar na farmácia, é preciso levar a receita de controle especial em duas vias, e uma delas fica retida. A receita vale por 30 dias."),
          p("Essa receita sai de uma consulta médica, que pode ser com psiquiatra, com clínico ou com o médico da Unidade Básica de Saúde, presencial ou online."),
        ],
      },
      {
        titulo: "Escitalopram e álcool: o que muda",
        blocos: [
          p("A bula do escitalopram não recomenda tomar o remédio junto com álcool. O álcool pode piorar a ansiedade e a tristeza que o remédio está tratando, principalmente no dia seguinte, e a mistura pode aumentar o sono e a tontura. [Ler sobre o que acontece quando se bebe tomando remédio](/blog/pode-beber-tomando-remedio)"),
          p("Se você decidir beber mesmo assim, beba pouco, coma antes, tome água e não dirija. Se você bebe muito todos os dias, não pare de uma vez por conta própria: a retirada do álcool pode ser perigosa e é mais segura com orientação médica. [Ler sobre ansiedade e álcool](/blog/ansiedade-e-alcool)"),
          p("Outras substâncias também mexem com a serotonina e pedem cuidado. Misturar MDMA com escitalopram pode causar síndrome serotoninérgica, uma reação grave com febre, tremor, rigidez e confusão. O antidepressivo também costuma cortar o efeito do MDMA, o que leva muita gente a tomar mais. Anfetaminas, alguns remédios para dor, como o tramadol, e a erva-de-são-joão também pedem atenção. [Ler sobre o MDMA e as misturas perigosas](/blog/mdma)"),
          p("Se você usa alguma substância, conte ao médico, sem vergonha. Essa conversa ajuda a escolher o remédio e a dose com mais segurança."),
        ],
      },
      {
        titulo: "A diferença entre escitalopram e sertralina",
        blocos: [
          p("O escitalopram e a sertralina são antidepressivos da mesma família, os ISRS, e tratam quadros parecidos, como depressão, pânico, fobia social e TOC. A ansiedade generalizada está na bula do escitalopram, e a tensão pré-menstrual intensa e o estresse pós-traumático estão na bula da sertralina."),
          p("A dose também é diferente: o escitalopram vai de 5 a 20 mg por dia, e a sertralina, de 25 a 200 mg. Um não é melhor que o outro para todo mundo. O médico escolhe pelos sintomas, pelos outros remédios que a pessoa toma, pela saúde do coração e pela resposta a tratamentos anteriores. Trocar de um para o outro é feito com orientação médica. [Ler sobre a sertralina](/blog/sertralina)"),
        ],
      },
      {
        titulo: "Como parar de tomar escitalopram com segurança",
        blocos: [
          p("O escitalopram precisa ser interrompido aos poucos, com orientação médica. Segundo a bula, a dose é reduzida ao longo de pelo menos 1 a 2 semanas. Quem para de uma vez pode sentir tontura, enjoo, dor de cabeça, ansiedade, irritação, suor, alterações no sono e uma sensação de choque rápido ou formigamento, o que é chamado de síndrome de descontinuação."),
          p("Isso não é o mesmo que vício. O escitalopram não dá vontade incontrolável de tomar nem pede doses cada vez maiores para o mesmo efeito. O corpo se acostuma com o remédio, e por isso a retirada é feita devagar."),
          p("O tempo de tratamento muda de pessoa para pessoa. Muita gente segue tomando por meses depois de melhorar, para diminuir o risco de os sintomas voltarem. Quando e como parar é uma decisão feita junto com o médico."),
        ],
      },
      {
        titulo: "Escitalopram na gravidez, na amamentação e antes dos 18 anos",
        blocos: [
          p("O uso de escitalopram na gravidez é decidido com o médico, pesando os riscos do remédio e os riscos de deixar a depressão ou a ansiedade sem tratamento. Quando ele é tomado nas semanas antes do parto, o bebê pode ter sintomas passageiros depois de nascer. O escitalopram também passa para o leite materno, então a amamentação pede avaliação médica."),
          p("Se você descobrir que está grávida enquanto toma escitalopram, não pare de repente. Fale com o médico o quanto antes."),
          p("A bula brasileira não recomenda o escitalopram para menores de 18 anos. Para adolescentes, o médico avalia outras opções."),
        ],
      },
      {
        titulo: "Onde ter acompanhamento para usar escitalopram",
        blocos: [
          p("Você pode ter acompanhamento para usar o escitalopram na Margem, com atendimento a valor social, ou pelo SUS. O psiquiatra é quem ajusta a dose, avalia os efeitos e decide com você quando e como parar. Na depressão e na ansiedade, a terapia junto com o remédio costuma trazer mais resultado do que o remédio sozinho. [Entender o que é terapia e como funciona](/blog/o-que-e-terapia)"),
          p("Na Margem, a consulta com psiquiatra vai de R$ 130 a R$ 320, e a sessão com psicólogo, de R$ 75 a R$ 250. Todo o atendimento é online, em sigilo, e você escolhe o valor dentro da faixa. [Ver como funciona a consulta com psiquiatra a valor social](/blog/psiquiatra-barato) [Ver como funciona a terapia a valor social](/blog/terapia-barata)"),
          p("Pelo SUS, a Unidade Básica de Saúde pode fazer o primeiro atendimento, receitar e acompanhar o tratamento. Os Centros de Atenção Psicossocial, os CAPS, acolhem quem está em sofrimento mais intenso. [Ver serviços públicos presenciais e online](/redes-de-apoio)"),
          p("Se você quiser entender melhor o seu momento antes de falar com alguém, também dá para receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "O escitalopram ajuda a dormir?",
        resposta:
          "Não, o escitalopram não é um remédio para dormir. Em algumas pessoas ele tira o sono, e em outras dá sono, principalmente no começo. Quando a insônia vem da depressão ou da ansiedade, ela pode melhorar ao longo das semanas, junto com esses sintomas.",
      },
      {
        pergunta: "Quais são os benefícios de tomar escitalopram?",
        resposta:
          "O escitalopram ajuda a diminuir a tristeza, a preocupação constante, as crises de pânico e os pensamentos repetitivos do TOC, aos poucos, ao longo de semanas. Na depressão, ele também ajuda a evitar que ela volte. O benefício é maior com acompanhamento médico e, muitas vezes, com terapia junto.",
      },
      {
        pergunta: "Como a pessoa fica tomando escitalopram?",
        resposta:
          "No começo do tratamento com escitalopram, é comum sentir enjoo, dor de cabeça, mudanças no sono e, às vezes, mais ansiedade. Esses efeitos costumam passar em algumas semanas. Depois, a pessoa não fica sedada nem diferente: a ideia é que a ansiedade e a tristeza pesem menos no dia a dia.",
      },
      {
        pergunta: "Escitalopram engorda?",
        resposta:
          "O escitalopram pode causar ganho de peso, que está entre os efeitos comuns da bula, mas isso não acontece com todo mundo. Algumas pessoas têm menos apetite no começo. Se o peso estiver incomodando, converse com o médico antes de parar o remédio.",
      },
      {
        pergunta: "Escitalopram 10 mg é dose baixa?",
        resposta:
          "Escitalopram 10 mg é a dose mais comum. A bula vai de 5 mg, usada no começo em alguns casos, até 20 mg por dia, que é a dose máxima. Se o médico receitou 10 mg ou 20 mg, isso não diz se o seu caso é leve ou grave: cada pessoa responde de um jeito.",
      },
      {
        pergunta: "Escitalopram vicia?",
        resposta:
          "Não, o escitalopram não vicia: ele não dá vontade incontrolável de tomar nem pede doses maiores para o mesmo efeito. Mas o corpo se acostuma com ele, e parar de uma vez pode causar tontura, enjoo e irritação. Por isso a retirada é feita aos poucos, com o médico.",
      },
    ],
    imagem: true,
    imagemAlt: "Um homem de camiseta verde, sentado no sofá da sala cheia de plantas, conversa com uma médica por videochamada no notebook apoiado na mesinha, ao lado de um copo de água e de uma caixinha branca.",
    imagemCard: true,
  },
  // Guia "como controlar a ansiedade" (31/12/2026, tarefa diária), escrito depois da pesquisa dos 10 primeiros do
  // Google (docs/pesquisas-blog/como-controlar-a-ansiedade.md). Formato dos títulos: perguntas (o anterior,
  // escitalopram, usou afirmativos). É o guia do dia a dia: a crise tem guia próprio (crise-de-ansiedade) e aqui
  // aparece só em resumo, com link. Fatos conferidos contra o Einstein (9,3% e 18 milhões, estimativa da OMS), a CUF,
  // o Tua Saúde e os guias crise-de-ansiedade, ansiedade-e-alcool, clonazepam, sertralina e escitalopram. Sem doses e
  // sem nome de fitoterápico. Mesma exceção de copy dos outros guias.
  {
    slug: "como-controlar-a-ansiedade",
    publicadoEm: "2026-12-31",
    atualizadoEm: "2026-12-31",
    title: "Como controlar a ansiedade: o que fazer no dia a dia e quando buscar ajuda | Margem",
    descricao:
      "Como controlar a ansiedade no dia a dia: sintomas, o que fazer na hora, hábitos que ajudam, pensamentos ansiosos, álcool, remédio, calmante natural, tratamento e onde buscar apoio.",
    h1: "Como controlar a ansiedade no dia a dia",
    abertura:
      "A cabeça não desliga, o corpo fica tenso, o sono piora e qualquer coisa parece motivo de preocupação. A ansiedade faz parte da vida de todo mundo, mas, quando ela fica alta por muito tempo, cansa e atrapalha o trabalho, os estudos e as relações. Segundo uma estimativa da Organização Mundial da Saúde, cerca de 9,3% das pessoas no Brasil, mais de 18 milhões, vivem com algum transtorno de ansiedade.\n\nNeste guia, a gente explica como controlar a ansiedade no dia a dia: quais são os sintomas, o que fazer quando ela sobe, os hábitos que ajudam, como lidar com os pensamentos ansiosos, o que álcool, remédios e calmantes naturais têm a ver com isso, como é o tratamento e onde buscar apoio.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    carrosselAposSecoes: 3,
    secoes: [
      {
        titulo: "Como controlar a ansiedade no dia a dia?",
        blocos: [
          p("Controlar a ansiedade quer dizer baixar o volume dela, pra que ela não mande na sua rotina. O que mais ajuda costuma ser a soma de coisas pequenas, repetidas:"),
          {
            tipo: "lista-numerada",
            itens: [
              "Respirar devagar algumas vezes por dia, e não só na hora ruim. Puxar o ar pelo nariz contando até quatro e soltar pela boca contando até seis, por alguns minutos.",
              "Mexer o corpo do jeito que couber na rotina. Caminhar já conta.",
              "Proteger o sono, com horários parecidos pra deitar e levantar.",
              "Diminuir café, energético, cigarro e álcool, principalmente nas fases mais difíceis.",
              "Anotar o que deixa você ansioso e separar o que está no seu controle do que não está.",
              "Dar pausas ao longo do dia e diminuir o tempo de tela e de notícia.",
              "Conversar com alguém de confiança sobre o que preocupa, antes de tudo transbordar.",
              "Procurar um psicólogo quando a ansiedade estiver atrapalhando, sem esperar piorar.",
            ],
          },
          p("Não precisa fazer tudo de uma vez. Escolha uma ou duas coisas e vá somando. E nem tudo depende de você: dívida, trabalho exaustivo, violência e falta de tempo também produzem ansiedade."),
        ],
      },
      {
        titulo: "O que é ansiedade e quando ela deixa de ser normal?",
        blocos: [
          p("A ansiedade é uma reação natural do corpo diante de algo que parece ameaçador ou incerto. Ela deixa a gente em alerta e ajuda a se preparar, como antes de uma prova ou de uma entrevista."),
          p("A ansiedade deixa de ser só uma reação do dia a dia quando fica forte demais pra situação, dura semanas ou meses, aparece sem motivo claro ou começa a atrapalhar o sono, o trabalho, os estudos e as relações. Nesses casos, pode ser um transtorno de ansiedade, e vale conversar com um profissional. Você não precisa ter certeza do nome antes de procurar ajuda."),
        ],
      },
      {
        titulo: "Quais são os sintomas de ansiedade?",
        blocos: [
          p("Os sintomas de ansiedade aparecem na cabeça e no corpo. Nem todo mundo sente todos:"),
          {
            tipo: "lista",
            itens: [
              "Preocupação que não para, com a sensação de que algo ruim vai acontecer",
              "Dificuldade de se concentrar ou de relaxar",
              "Irritação e impaciência",
              "Sono ruim: demorar pra dormir ou acordar de madrugada com a cabeça a mil",
              "Músculos tensos, principalmente nos ombros, no pescoço e na mandíbula",
              "Coração acelerado, respiração curta, suor ou tremor",
              "Dor de barriga, enjoo ou mudança no apetite",
              "Cansaço, mesmo sem ter feito esforço",
            ],
          },
          p("Muitos desses sintomas também aparecem em outros problemas de saúde. Se forem novos ou fortes, vale passar por uma consulta pra entender o que está acontecendo."),
        ],
      },
      {
        titulo: "Como aliviar a ansiedade rapidamente?",
        blocos: [
          p("Quando a ansiedade sobe de repente, o objetivo é tirar o corpo do modo de alerta aos poucos:"),
          {
            tipo: "lista",
            itens: [
              "Soltar o ar mais devagar do que puxa, por alguns minutos",
              "Apoiar os pés no chão e soltar os ombros, a mandíbula e as mãos",
              "Trazer a atenção pro presente, dizendo o que você vê, ouve e toca à sua volta",
              "Lavar o rosto com água fria ou segurar algo gelado",
              "Dar um nome ao que está acontecendo: \"é ansiedade, ela vai baixar\"",
              "Deixar decisões grandes e mensagens difíceis pra depois que a onda passar",
            ],
          },
          p("Se a ansiedade vira uma crise, com coração disparado, falta de ar e medo forte, tem um guia só sobre isso. [Ler sobre crise de ansiedade](/blog/crise-de-ansiedade) [Ler sobre crise de pânico](/blog/crise-de-panico)"),
        ],
      },
      {
        titulo: "Quais hábitos ajudam a diminuir a ansiedade?",
        blocos: [
          p("Alguns hábitos deixam o corpo menos em alerta ao longo dos dias. Não substituem o tratamento quando ele é necessário, mas ajudam muita gente:"),
          {
            tipo: "lista",
            itens: [
              "Atividade física regular, do jeito que der: caminhada, dança, bicicleta, alongamento",
              "Sono com horários parecidos, e o celular longe da cama",
              "Refeições em horários regulares",
              "Menos cafeína e energético, principalmente à tarde e à noite",
              "Técnicas de relaxamento, como meditação, respiração lenta ou relaxamento dos músculos, treinadas em dias calmos",
              "Tempo pra algo de que você gosta, mesmo que seja pouco",
              "Pausas durante o trabalho e limites pra responder mensagem fora de hora",
            ],
          },
          p("Se algum hábito parece impossível agora, tudo bem. Começar pequeno costuma funcionar melhor do que tentar mudar tudo de uma vez."),
        ],
      },
      {
        titulo: "Como lidar com os pensamentos ansiosos?",
        blocos: [
          p("A ansiedade costuma vir com pensamentos que imaginam o pior cenário e não param de rodar. Pra lidar com os pensamentos ansiosos, ajuda olhar pra eles de outro jeito:"),
          {
            tipo: "lista",
            itens: [
              "Escrever o que está preocupando. No papel, a preocupação costuma parecer menor e mais clara",
              "Perguntar: isso está acontecendo agora ou é algo que eu estou imaginando?",
              "Separar o que dá pra resolver do que não dá, e fazer um primeiro passo pequeno no que dá",
              "Reservar um horário do dia pra pensar nas preocupações, em vez de pensar nelas o dia inteiro",
              "Aceitar que não dá pra controlar tudo, e que a ansiedade também passa",
            ],
          },
          p("Na terapia, esse trabalho fica mais fácil, porque o psicólogo ajuda a perceber os padrões de pensamento e a encontrar formas de lidar com eles. [Entender o que é terapia e como funciona](/blog/o-que-e-terapia)"),
        ],
      },
      {
        titulo: "Álcool e outras substâncias ajudam a controlar a ansiedade?",
        blocos: [
          p("Álcool e outras substâncias não ajudam a controlar a ansiedade, mesmo que pareçam ajudar na hora. O álcool relaxa no começo, e por isso muita gente bebe pra aliviar. Quando o efeito passa, o corpo fica mais agitado, o sono piora e a ansiedade do dia seguinte costuma vir maior. Com o tempo, é fácil entrar num ciclo de beber pra aliviar a ansiedade que a própria bebida aumentou. [Ler sobre ansiedade e álcool](/blog/ansiedade-e-alcool)"),
          p("Café em excesso, energéticos, cigarro, maconha com muito THC e cocaína também podem deixar a ansiedade mais alta. Se você usa alguma substância pra lidar com a ansiedade, vale contar na consulta, sem vergonha. Isso ajuda o profissional a entender o que está acontecendo, e você não precisa parar tudo antes de procurar ajuda."),
          p("Se você bebe muito todos os dias, não pare de uma vez por conta própria: a abstinência pode ser perigosa e fica mais segura com orientação médica. [Ler sobre sintomas de abstinência](/blog/sintomas-de-abstinencia)"),
        ],
      },
      {
        titulo: "Existe remédio ou calmante natural para controlar a ansiedade?",
        blocos: [
          p("Existe remédio para controlar a ansiedade, mas ele precisa ser indicado e acompanhado por um médico, de preferência um psiquiatra. Os mais usados no tratamento contínuo são alguns antidepressivos, como a sertralina e o escitalopram, que levam algumas semanas pra fazer efeito. [Ler sobre sertralina](/blog/sertralina) [Ler sobre escitalopram](/blog/escitalopram)"),
          p("Calmantes como o clonazepam às vezes entram por pouco tempo, com acompanhamento. Tomar calmante por conta própria, ou o de outra pessoa, não é uma boa ideia: ele pode dar sonolência, e o uso frequente pode levar à dependência. [Ler sobre clonazepam](/blog/clonazepam)"),
          p("\"Calmante natural\" não quer dizer sem risco. Chás e fitoterápicos também têm efeitos e podem interagir com outros remédios. Um chá morno pode fazer parte de um momento de calma, mas não trata a ansiedade. Antes de tomar qualquer fitoterápico, vale conversar com um médico ou farmacêutico."),
        ],
      },
      {
        titulo: "Ansiedade tem tratamento?",
        blocos: [
          p("Ansiedade tem tratamento, e muita gente melhora bastante. A psicoterapia é uma das bases, principalmente a terapia cognitivo-comportamental, a TCC. Nela, a pessoa entende como a ansiedade funciona, aprende a lidar com os pensamentos que alimentam a preocupação e treina formas de atravessar as situações que dão medo."),
          p("Quando a ansiedade é muito forte ou atrapalha muito a vida, o psiquiatra pode indicar um remédio junto com a terapia. Muitas vezes, psicólogo e psiquiatra trabalham juntos."),
          p("Se, junto com a ansiedade, vierem desânimo, perda de interesse ou tristeza que não passa, conte isso também. Ansiedade e depressão costumam andar juntas, e o tratamento cuida das duas. [Ler sobre sintomas de depressão](/blog/sintomas-de-depressao) [Ler sobre burnout](/blog/burnout)"),
        ],
      },
      {
        titulo: "Onde buscar apoio para controlar a ansiedade?",
        blocos: [
          p("Não precisa esperar a ansiedade ficar insuportável pra procurar ajuda. Se ela está mudando a sua rotina, o seu sono ou as suas relações, já vale conversar com alguém."),
          p("Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. Tudo online, e você escolhe o valor dentro da faixa. O que você conta fica em sigilo. [Ver como funciona a terapia a valor social](/blog/terapia-barata) [Ver como funciona a consulta com psiquiatra a valor social](/blog/psiquiatra-barato)"),
          p("Pelo SUS, a Unidade Básica de Saúde pode fazer o primeiro acolhimento e indicar o caminho. Os Centros de Atenção Psicossocial, os CAPS, atendem quem está em sofrimento mais intenso. [Ver serviços públicos presenciais e online](/redes-de-apoio)"),
          p("Se a angústia ficar pesada demais, o CVV (Centro de Valorização da Vida) oferece apoio emocional de graça, 24 horas, pelo 188. Se você se machucou, está passando mal ou em perigo agora, ligue para o SAMU no 192."),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, dá pra receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Como controlar a ansiedade sozinho?",
        resposta:
          "Dá pra controlar a ansiedade sozinho em parte, com respiração lenta, atividade física, sono regular, menos café e álcool e o hábito de anotar o que preocupa. Se a ansiedade continua alta por semanas ou atrapalha a rotina, não precisa dar conta sozinho: um psicólogo ajuda a montar um jeito seu de lidar com ela.",
      },
      {
        pergunta: "Como controlar a ansiedade em casa?",
        resposta:
          "Em casa, ajudam a respiração lenta por alguns minutos, alongamento, um banho, uma pausa longe do celular e das notícias e escrever o que está preocupando. Ter horários parecidos pra dormir, comer e trabalhar também deixa o corpo menos em alerta.",
      },
      {
        pergunta: "Como controlar a ansiedade e o nervosismo?",
        resposta:
          "Pra controlar a ansiedade e o nervosismo antes de uma situação difícil, como uma prova ou uma entrevista, ajuda se preparar com antecedência, respirar devagar nos minutos antes, soltar os ombros e lembrar que um pouco de nervosismo é normal e até ajuda a ficar atento.",
      },
      {
        pergunta: "Quais são os tipos de ansiedade?",
        resposta:
          "Os manuais de diagnóstico descrevem alguns tipos de transtorno de ansiedade, entre eles o transtorno de ansiedade generalizada, o transtorno de pânico, a ansiedade social, as fobias específicas e a agorafobia. Quem diz se é um transtorno, e qual, é um profissional de saúde mental, numa consulta.",
      },
      {
        pergunta: "Ansiedade tem cura?",
        resposta:
          "Com tratamento, muita gente passa a ter a ansiedade bem mais baixa e sob controle, e algumas pessoas deixam de ter sintomas. A ansiedade pode voltar em fases difíceis, e procurar ajuda cedo, se isso acontecer, faz diferença.",
      },
      {
        pergunta: "Como acalmar a mente ansiosa?",
        resposta:
          "Pra acalmar a mente ansiosa, ajuda trazer a atenção pro presente, prestando atenção no que você vê, ouve e toca, soltar o ar devagar e escrever os pensamentos que estão rodando. Práticas como meditação e relaxamento ficam mais fáceis com treino, em dias calmos.",
      },
    ],
    imagem: false,
    imagemAlt: "",
  },
  // Guia "sintomas de ansiedade" (01/01/2027, tarefa diária), escrito depois da pesquisa dos 10 primeiros do Google
  // (docs/pesquisas-blog/sintomas-de-ansiedade.md). Formato dos títulos: afirmativo (o anterior, como controlar a
  // ansiedade, usou perguntas). É o guia dos sintomas: o que fazer no dia a dia fica em como-controlar-a-ansiedade e a
  // crise em crise-de-ansiedade, aqui só em resumo, com link. Fatos conferidos contra o Einstein, a Amil, o Tua Saúde,
  // o MSD (seis meses para o transtorno de ansiedade generalizada) e os guias crise-de-ansiedade, como-controlar-a-ansiedade
  // e ansiedade-e-alcool. Sem doses e sem teste de diagnóstico. Passou pelo Gemini (respondeu o Helium, com o Neon em
  // alta demanda); as trocas de "sintomas de ansiedade" por pronome ou "sinais" foram desfeitas. Mesma exceção de copy
  // dos outros guias.
  {
    slug: "sintomas-de-ansiedade",
    publicadoEm: "2027-01-01",
    atualizadoEm: "2027-01-01",
    title: "Sintomas de ansiedade: no corpo, na cabeça e quando buscar ajuda | Margem",
    descricao:
      "Sintomas de ansiedade físicos, emocionais e no comportamento, quando deixam de ser normais, sinais de crise, quando ir ao hospital e onde buscar ajuda, inclusive pelo SUS.",
    h1: "Sintomas de ansiedade: como reconhecer no corpo e na cabeça",
    abertura:
      "O coração acelera sem motivo, os ombros não relaxam, o sono não vem e a cabeça insiste em repassar a mesma preocupação. Muita gente convive com sintomas de ansiedade por meses sem perceber o que está acontecendo, justamente porque eles aparecem tanto no corpo quanto nos pensamentos.\n\nNeste guia, a gente explica quais são os sintomas de ansiedade físicos, emocionais e no comportamento, quando eles deixam de ser uma reação normal, como reconhecer uma crise, quais sinais pedem atendimento na hora e onde buscar ajuda, inclusive pelo SUS.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    carrosselAposSecoes: 3,
    secoes: [
      {
        titulo: "Os sintomas de ansiedade mais comuns",
        blocos: [
          p("Os sintomas de ansiedade mais comuns são preocupação que não desliga, tensão muscular, coração acelerado, sono ruim, irritação e dificuldade para se concentrar. Tudo isso acontece porque o corpo entra em modo de alerta, como se estivesse se preparando para um perigo, mesmo quando não há ameaça nenhuma por perto."),
          p("Na prática, os sintomas de ansiedade costumam aparecer em três frentes ao mesmo tempo: no corpo, na cabeça e no jeito de agir. Nem todo mundo sente todos os sintomas, e a intensidade varia de pessoa para pessoa e de um dia para o outro."),
        ],
      },
      {
        titulo: "Sintomas físicos de ansiedade",
        blocos: [
          p("Os sintomas físicos de ansiedade são os que mais confundem, porque muitas vezes lembram outros problemas de saúde:"),
          {
            tipo: "lista",
            itens: [
              "Coração acelerado ou batendo forte",
              "Respiração curta, sensação de falta de ar ou aperto no peito",
              "Músculos tensos, principalmente nos ombros, no pescoço e na mandíbula",
              "Tremor nas mãos ou nas pernas",
              "Suor, mesmo sem calor, ou ondas de calor e frio",
              "Formigamento ou dormência nas mãos, nos pés ou no rosto",
              "Tontura ou sensação de cabeça leve",
              "Dor de cabeça",
              "Nó no estômago, enjoo, dor de barriga ou diarreia",
              "Boca seca",
              "Cansaço que não passa, mesmo depois de dormir",
            ],
          },
          p("Vários desses sintomas também aparecem em problemas do coração, da tireoide, do pulmão e em outras condições. Se forem novos, fortes ou não passarem, vale marcar uma consulta para entender o que está acontecendo."),
        ],
      },
      {
        titulo: "Sintomas emocionais e de pensamento",
        blocos: [
          p("Na cabeça, os sintomas de ansiedade costumam ser estes:"),
          {
            tipo: "lista",
            itens: [
              "Preocupação difícil de desligar, muitas vezes com coisas pequenas",
              "Sensação de que algo ruim vai acontecer",
              "Nervosismo, agitação e impressão de estar sempre no limite",
              "Irritação e impaciência com as pessoas",
              "Dificuldade para se concentrar, esquecimentos e sensação de cabeça em branco",
              "Dificuldade para tomar decisões simples",
              "Medo de perder o controle",
            ],
          },
        ],
      },
      {
        titulo: "Sintomas de ansiedade no comportamento e no sono",
        blocos: [
          p("A ansiedade também mexe com o sono e com as atitudes do dia a dia, e esses sinais passam despercebidos com facilidade:"),
          {
            tipo: "lista",
            itens: [
              "Demorar para dormir, acordar de madrugada com a cabeça a mil ou já levantar cansado",
              "Evitar lugares, conversas ou tarefas que deixam você ansioso",
              "Adiar o que precisa ser feito e, depois, se cobrar por isso",
              "Conferir várias vezes a mesma coisa ou pedir confirmação o tempo todo",
              "Comer muito mais ou muito menos do que o normal",
              "Beber, fumar ou usar outras substâncias para tentar relaxar",
            ],
          },
        ],
      },
      {
        titulo: "Quando os sintomas de ansiedade deixam de ser normais",
        blocos: [
          p("Sentir ansiedade é normal. Ela aparece antes de uma prova, de uma entrevista ou de uma conversa difícil, e vai embora depois que a situação passa."),
          p("Os sintomas de ansiedade deixam de ser uma reação normal quando ficam fortes demais para a situação, aparecem sem motivo claro, duram semanas ou meses, ou começam a atrapalhar o sono, o trabalho, os estudos e as relações. Nesses casos, pode ser um transtorno de ansiedade. No transtorno de ansiedade generalizada, por exemplo, a preocupação aparece na maioria dos dias por seis meses ou mais."),
          p("Quem confirma se é um transtorno é um profissional de saúde mental, em consulta. E você não precisa ter certeza do nome nem esperar seis meses para procurar ajuda."),
        ],
      },
      {
        titulo: "Sintomas de uma crise de ansiedade",
        blocos: [
          p("Em uma crise de ansiedade, os sintomas chegam de uma vez e com muita força: coração disparado, falta de ar, aperto no peito, tremor, suor, tontura e um medo intenso, às vezes de morrer ou de enlouquecer. Em geral, a crise atinge o pico em alguns minutos e depois vai baixando aos poucos."),
          p("Para saber o que fazer na hora e como ajudar alguém, você encontra um guia só sobre isso. [Ler sobre crise de ansiedade](/blog/crise-de-ansiedade) [Ler sobre crise de pânico](/blog/crise-de-panico)"),
        ],
      },
      {
        titulo: "Sintomas de ansiedade que pedem atendimento na hora",
        blocos: [
          p("Alguns sintomas de ansiedade se parecem com os de problemas no coração ou no pulmão. Procure um pronto-socorro ou ligue para o SAMU no 192, que atende situações de risco à saúde física, se:"),
          {
            tipo: "lista",
            itens: [
              "For a primeira vez que você sente algo assim",
              "A dor no peito for forte, diferente do habitual ou se espalhar para o braço, as costas ou a mandíbula",
              "A falta de ar não melhorar",
              "Houver desmaio, confusão, fala enrolada ou fraqueza de um lado do corpo",
              "Você tiver usado álcool ou outra substância e estiver passando mal",
            ],
          },
        ],
      },
      {
        titulo: "Sintomas de ansiedade e depressão juntos",
        blocos: [
          p("Ansiedade e depressão costumam andar juntas. Se, além da preocupação e da tensão, surgirem desânimo, tristeza que não passa, perda de interesse pelo que antes dava prazer e um cansaço constante, pode ser que as duas estejam presentes."),
          p("Vale contar tudo na consulta, mesmo o que parece não ter relação com a ansiedade, porque o tratamento cuida das duas. [Ler sobre sintomas de depressão](/blog/sintomas-de-depressao) [Ler sobre burnout](/blog/burnout)"),
        ],
      },
      {
        titulo: "Sintomas de ansiedade depois de beber",
        blocos: [
          p("No começo, o álcool traz sensação de relaxamento, e é por isso que muita gente bebe para aliviar a ansiedade. Quando o efeito passa, porém, o corpo fica mais agitado, e no dia seguinte a ansiedade costuma voltar mais forte, com coração acelerado, tremor e culpa. Com o tempo, fica fácil entrar no ciclo de beber para tentar aliviar a ansiedade que a própria bebida aumentou. [Ler sobre ansiedade e álcool](/blog/ansiedade-e-alcool)"),
          p("Para quem bebe muito todos os dias, tremor, suor, coração acelerado e agitação ao ficar sem beber podem ser sintomas de abstinência, e não apenas de ansiedade. Como a abstinência de álcool pode ser perigosa, não pare de uma vez por conta própria e procure orientação médica. [Ler sobre sintomas de abstinência](/blog/sintomas-de-abstinencia)"),
        ],
      },
      {
        titulo: "O que fazer quando os sintomas de ansiedade aparecem",
        blocos: [
          p("Quando os sintomas de ansiedade aparecem, o primeiro passo é ajudar o corpo a sair do modo de alerta:"),
          {
            tipo: "lista",
            itens: [
              "Soltar o ar mais devagar do que puxa, por alguns minutos",
              "Apoiar os pés no chão e relaxar os ombros, a mandíbula e as mãos",
              "Dar um nome ao que está acontecendo: \"é ansiedade, ela vai baixar\"",
              "Reduzir café, energético, cigarro e álcool nas fases mais difíceis",
              "Anotar quando os sintomas surgem e o que estava acontecendo, para levar na consulta",
            ],
          },
          p("Tomar calmante por conta própria, ou usar o de outra pessoa, não é recomendado: além de dar sonolência, o uso frequente pode levar à dependência. Qualquer remédio para ansiedade precisa de indicação e acompanhamento médico. [Ler como controlar a ansiedade no dia a dia](/blog/como-controlar-a-ansiedade)"),
        ],
      },
      {
        titulo: "Onde buscar ajuda para os sintomas de ansiedade",
        blocos: [
          p("Você não precisa esperar os sintomas ficarem insuportáveis para procurar ajuda. Se a ansiedade já está mexendo com o seu sono, a sua rotina ou as suas relações, vale conversar com alguém. Ansiedade tem tratamento, com psicoterapia e, quando necessário, remédio indicado por um psiquiatra."),
          p("Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. O atendimento é todo online, você escolhe o valor dentro da faixa e tudo o que você conta fica em sigilo. [Ver como funciona a terapia a valor social](/blog/terapia-barata) [Ver como funciona a consulta com psiquiatra a valor social](/blog/psiquiatra-barato)"),
          p("Pelo SUS, a Unidade Básica de Saúde pode fazer o primeiro acolhimento e orientar o caminho. Já os Centros de Atenção Psicossocial, os CAPS, atendem quem está em sofrimento mais intenso. [Ver serviços públicos presenciais e online](/redes-de-apoio)"),
          p("Se a angústia ficar pesada demais, o CVV (Centro de Valorização da Vida) oferece apoio emocional gratuito, 24 horas por dia, pelo 188. Se você se machucou, está passando mal ou em perigo agora, ligue para o SAMU no 192."),
          p("E, se quiser entender melhor o seu momento antes de falar com alguém, dá para receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Qual é o primeiro sinal da ansiedade?",
        resposta:
          "O primeiro sinal da ansiedade muda de pessoa para pessoa. Em muitos casos, começa com uma preocupação que não desliga, o sono que piora ou algum sintoma no corpo, como tensão nos ombros, coração acelerado ou nó no estômago. Observar o que surge primeiro em você ajuda a procurar cuidado mais cedo.",
      },
      {
        pergunta: "Qual parte do corpo a ansiedade mais afeta?",
        resposta:
          "A ansiedade costuma afetar mais o peito, com coração acelerado e sensação de aperto, os músculos dos ombros, do pescoço e da mandíbula, e o estômago, com enjoo e dor de barriga. Ainda assim, ela pode atingir o corpo inteiro, porque o modo de alerta mexe com vários sistemas ao mesmo tempo.",
      },
      {
        pergunta: "Quais são as dores causadas pela ansiedade?",
        resposta:
          "As dores causadas pela ansiedade mais comuns são dor de cabeça, dor nos ombros e no pescoço, dor na mandíbula, dor de barriga e aperto no peito. Mas atenção: se a dor no peito for forte, diferente do habitual ou se espalhar para o braço, as costas ou a mandíbula, busque atendimento na hora pelo SAMU no 192.",
      },
      {
        pergunta: "Quais são os sintomas de ansiedade no corpo feminino?",
        resposta:
          "No corpo feminino, os sintomas de ansiedade são os mesmos: coração acelerado, tensão, tremor, falta de ar, sono ruim e desconforto no estômago. Mudanças hormonais, como na TPM, na gravidez, depois do parto e na menopausa, podem deixar os sintomas mais fortes em algumas fases. Vale contar isso na consulta.",
      },
      {
        pergunta: "Quais são os sintomas de ansiedade grave?",
        resposta:
          "Os sintomas de ansiedade grave são os que não dão trégua ou passam a atrapalhar bastante a rotina: crises frequentes, medo de sair de casa, dificuldade para trabalhar ou estudar e sono muito prejudicado por semanas. Nesses casos, vale procurar um psicólogo ou um psiquiatra logo, sem esperar piorar.",
      },
      {
        pergunta: "Quais são os tipos de ansiedade?",
        resposta:
          "Os manuais de diagnóstico descrevem diferentes tipos de transtorno de ansiedade, entre eles o transtorno de ansiedade generalizada, o transtorno de pânico, a ansiedade social, as fobias específicas e a agorafobia. Quem confirma se é um transtorno, e qual deles, é um profissional de saúde mental em consulta.",
      },
      {
        pergunta: "Teste online serve para saber se tenho ansiedade?",
        resposta:
          "Um teste online pode ajudar você a perceber sintomas de ansiedade, mas não dá diagnóstico. Se o resultado ou os sintomas preocuparem, leve isso para uma consulta com um psicólogo ou um psiquiatra.",
      },
    ],
    imagem: false,
    imagemAlt: "",
  },
  // Guia "ansiedade crônica" (02/01/2027, tarefa diária), escrito depois da pesquisa dos 10 primeiros do Google
  // (docs/pesquisas-blog/ansiedade-cronica.md). Formato dos títulos: perguntas (o anterior, sintomas de ansiedade,
  // usou afirmativos). É o guia da ansiedade que dura: os sintomas em geral ficam em sintomas-de-ansiedade, o dia a
  // dia em como-controlar-a-ansiedade e a crise em crise-de-ansiedade, aqui só em resumo, com link. Fatos conferidos
  // contra o MSD (seis meses, cerca de 2% dos adultos, mulheres com o dobro de chance, curso de anos com pioras no
  // estresse, junto com uso de álcool, depressão e pânico), a visão de IA do Google e os guias sintomas-de-ansiedade,
  // como-controlar-a-ansiedade, ansiedade-e-alcool, clonazepam, sertralina e escitalopram. Sem doses e sem riscos de
  // longo prazo que não dá para afirmar com segurança. Passou pelo Gemini (respondeu o Helium, com o Neon em alta
  // demanda); a descrição, que ficou mais longa, voltou à original. Mesma exceção de copy dos outros guias.
  {
    slug: "ansiedade-cronica",
    publicadoEm: "2027-01-02",
    atualizadoEm: "2027-01-02",
    title: "Ansiedade crônica: o que é, sintomas, tratamento e onde buscar ajuda | Margem",
    descricao:
      "Ansiedade crônica: o que é, a diferença para a ansiedade generalizada, sintomas físicos e emocionais, causas, se tem cura, como é o tratamento e onde buscar ajuda.",
    h1: "Ansiedade crônica: o que é, sintomas e tratamento",
    abertura:
      "A preocupação não vai embora, o corpo vive em estado de tensão e o cansaço não passa nem depois de dormir. Quando a ansiedade fica alta por meses, muita gente até para de perceber o quanto ela pesa e começa a achar que aquele é só o seu jeito de ser. É a esse quadro que normalmente se dá o nome de ansiedade crônica.\n\nNeste guia, a gente explica de um jeito direto o que é ansiedade crônica, qual a diferença para a ansiedade generalizada e quais são os sintomas. Também mostramos o que pode causar esse quadro, se tem cura, como é o tratamento, o que ajuda no dia a dia e onde buscar ajuda, inclusive pelo SUS.",
    carrossel: ["psicologo", "psiquiatra"],
    carrosselTopo: true,
    carrosselAposSecoes: 3,
    secoes: [
      {
        titulo: "O que é ansiedade crônica?",
        blocos: [
          p("Ansiedade crônica é aquela ansiedade que dura meses ou anos e não vai embora mesmo depois que a situação que preocupava se resolve. Quem vive assim costuma ficar em alerta quase todos os dias, com preocupações difíceis de controlar e sintomas no corpo, como tensão e cansaço."),
          p("Vale saber que \"ansiedade crônica\" não é o nome de um diagnóstico formal, mas o jeito comum de falar de uma ansiedade que não dá trégua. O quadro mais ligado a ela é o transtorno de ansiedade generalizada, o TAG, embora outros transtornos de ansiedade também possam durar bastante tempo. Quem confirma o que está acontecendo é um profissional de saúde mental, em consulta."),
        ],
      },
      {
        titulo: "Qual a diferença entre ansiedade crônica e ansiedade generalizada?",
        blocos: [
          p("A diferença entre ansiedade crônica e ansiedade generalizada é que a primeira fala de duração, enquanto a segunda é um diagnóstico. Ansiedade crônica descreve uma ansiedade que persiste por muito tempo. Já a ansiedade generalizada corresponde ao transtorno de ansiedade generalizada, em que a preocupação excessiva envolve várias áreas do dia a dia, como trabalho, dinheiro, saúde e família."),
          p("Segundo o Manual MSD, no transtorno de ansiedade generalizada a ansiedade aparece na maioria dos dias por seis meses ou mais, acompanhada de outros sintomas, como cansaço fácil, dificuldade de concentração e tensão muscular. O transtorno atinge cerca de 2% dos adultos no mundo a cada ano, e as mulheres têm o dobro de chance de desenvolvê-lo."),
          p("Nem toda ansiedade crônica é ansiedade generalizada, mas é comum que as duas andem juntas. E o mais importante: você não precisa esperar seis meses nem saber o nome certo do que sente para procurar ajuda."),
        ],
      },
      {
        titulo: "Quais são os sintomas da ansiedade crônica?",
        blocos: [
          p("Os sintomas da ansiedade crônica aparecem tanto na mente quanto no corpo, quase todos os dias, e variam de uma pessoa para outra. Nem todo mundo sente todos, mas os sinais mais comuns incluem:"),
          {
            tipo: "lista",
            itens: [
              "Preocupação que não desliga, muitas vezes ligada a coisas pequenas",
              "Pensamentos do tipo \"e se der errado?\" que não param de rodar",
              "Inquietação e sensação constante de estar no limite",
              "Irritação e impaciência no dia a dia",
              "Dificuldade para se concentrar e para tomar decisões simples",
              "Dificuldade para relaxar, mesmo no tempo livre",
              "Músculos tensos, principalmente nos ombros, no pescoço e na mandíbula",
              "Cansaço que não melhora com o sono",
              "Sono ruim, seja demorando para dormir ou acordando de madrugada com a cabeça a mil",
              "Nó no estômago, enjoo ou dor de barriga",
            ],
          },
          p("Como muitos desses sintomas também aparecem em problemas da tireoide, do coração e em outras condições de saúde, vale passar por uma consulta se eles forem novos ou fortes. Assim, dá para entender com calma o que está acontecendo. [Ler sobre sintomas de ansiedade](/blog/sintomas-de-ansiedade)"),
        ],
      },
      {
        titulo: "Qual a diferença entre ansiedade crônica, ansiedade comum e crise de ansiedade?",
        blocos: [
          p("Enquanto a ansiedade comum é passageira e a crise de ansiedade é um pico forte e rápido, a ansiedade crônica continua alta por meses, às vezes sem motivo claro."),
          p("A ansiedade comum é uma reação natural diante de algo que preocupa, como uma prova ou uma entrevista, e vai embora quando a situação passa. Já a crise de ansiedade chega de uma vez, com coração disparado, falta de ar e medo intenso, mas tende a baixar em alguns minutos."),
          p("Quem tem ansiedade crônica pode até ter crises, embora isso nem sempre aconteça. Quando as crises voltam de repente, sem aviso, podem ser sinal de transtorno de pânico. [Ler sobre crise de ansiedade](/blog/crise-de-ansiedade) [Ler sobre crise de pânico](/blog/crise-de-panico)"),
        ],
      },
      {
        titulo: "O que causa a ansiedade crônica?",
        blocos: [
          p("A ansiedade crônica não tem uma causa única e costuma surgir da soma de vários fatores. Entre os mais comuns estão:"),
          {
            tipo: "lista",
            itens: [
              "Histórico de ansiedade na família",
              "Jeito mais preocupado ou perfeccionista de lidar com as coisas",
              "Estresse que dura muito tempo, como dívida, trabalho exaustivo ou cuidar de alguém doente",
              "Situações difíceis na vida, como perdas, violência e grandes mudanças",
              "Outros problemas de saúde, físicos ou mentais",
              "Uso de álcool, outras drogas ou apostas na tentativa de aliviar a tensão",
            ],
          },
          p("Ter ansiedade crônica não é fraqueza nem falta de força de vontade. E nem tudo depende só de você: condições de vida difíceis também mantêm a ansiedade lá em cima."),
        ],
      },
      {
        titulo: "O que acontece se a ansiedade crônica não for tratada?",
        blocos: [
          p("Quando não é tratada, a ansiedade crônica costuma seguir por anos, alternando fases melhores e piores e piorando nos períodos de mais estresse. Com o tempo, esse desgaste constante cansa e atrapalha o sono, o trabalho, os estudos e as relações."),
          p("Também é comum que a ansiedade crônica venha junto com outros problemas, como depressão, crises de pânico e uso de álcool para tentar relaxar. Se, além da preocupação, surgirem desânimo, tristeza que não passa ou perda de interesse pelo que antes dava prazer, conte isso na consulta. [Ler sobre sintomas de depressão](/blog/sintomas-de-depressao) [Ler sobre burnout](/blog/burnout)"),
        ],
      },
      {
        titulo: "Ansiedade crônica tem cura?",
        blocos: [
          p("A ansiedade crônica tem tratamento e, com acompanhamento, muita gente melhora bastante. Ela costuma ficar bem mais baixa e sob controle, e algumas pessoas chegam até a deixar de ter sintomas."),
          p("Ainda assim, a ansiedade pode voltar em fases difíceis da vida. Por isso, o tratamento também ensina a perceber os primeiros sinais e a procurar ajuda cedo, se ela voltar a subir."),
        ],
      },
      {
        titulo: "Como é o tratamento da ansiedade crônica?",
        blocos: [
          p("O tratamento da ansiedade crônica costuma combinar psicoterapia e, quando necessário, remédio indicado por um psiquiatra."),
          p("Na psicoterapia, uma das abordagens mais usadas é a terapia cognitivo-comportamental, conhecida como TCC. Nesse espaço, você entende como a preocupação funciona, aprende a lidar com os pensamentos que alimentam a ansiedade e treina formas de enfrentar o que vinha evitando. [Entender o que é terapia e como funciona](/blog/o-que-e-terapia)"),
          p("Quando a ansiedade é muito forte ou atrapalha demais a vida, o psiquiatra pode indicar um remédio junto com a terapia. Os mais usados no tratamento contínuo são alguns antidepressivos, como a sertralina e o escitalopram, que levam algumas semanas para fazer efeito. [Ler sobre sertralina](/blog/sertralina) [Ler sobre escitalopram](/blog/escitalopram)"),
          p("Calmantes como o clonazepam às vezes entram por pouco tempo e com acompanhamento. Tomar calmante por conta própria, ou usar o de outra pessoa, não é recomendado, porque ele pode dar sonolência e o uso frequente pode levar à dependência. [Ler sobre clonazepam](/blog/clonazepam)"),
        ],
      },
      {
        titulo: "Como lidar com a ansiedade crônica no dia a dia?",
        blocos: [
          p("Para lidar com a ansiedade crônica no dia a dia, o que mais ajuda é a soma de pequenos hábitos repetidos com constância. Eles não substituem o tratamento, mas deixam o corpo menos em alerta:"),
          {
            tipo: "lista",
            itens: [
              "Respirar devagar algumas vezes por dia, soltando o ar mais devagar do que puxa",
              "Mexer o corpo do jeito que couber na rotina, lembrando que caminhar já conta",
              "Manter horários parecidos para dormir e acordar, com o celular longe da cama",
              "Diminuir café, energético, cigarro e álcool, principalmente nas fases mais difíceis",
              "Colocar no papel o que preocupa e separar o que dá para resolver do que não dá",
              "Reservar um horário do dia para pensar nas preocupações, em vez de pensar nelas o tempo todo",
              "Conversar com alguém de confiança sobre o que está pesando",
            ],
          },
          p("Não precisa fazer tudo de uma vez. Escolha uma ou duas práticas e vá encaixando aos poucos. [Ler como controlar a ansiedade no dia a dia](/blog/como-controlar-a-ansiedade)"),
        ],
      },
      {
        titulo: "Álcool e outras substâncias pioram a ansiedade crônica?",
        blocos: [
          p("Álcool e outras substâncias costumam piorar a ansiedade crônica, mesmo quando dão uma sensação passageira de alívio. O álcool até relaxa no começo, mas, quando o efeito passa, o corpo fica mais agitado, o sono piora e a ansiedade do dia seguinte costuma vir maior. Com o tempo, fica fácil entrar num ciclo de beber para aliviar a ansiedade que a própria bebida aumentou. [Ler sobre ansiedade e álcool](/blog/ansiedade-e-alcool)"),
          p("Se você usa alguma substância ou aposta para lidar com a ansiedade, vale contar isso na consulta, sem vergonha. Essa conversa ajuda o profissional a entender o que está acontecendo, e você não precisa parar tudo antes de procurar ajuda."),
          p("Um cuidado importante: se você bebe muito todos os dias, não pare de uma vez por conta própria. A abstinência pode ser perigosa e fica mais segura com orientação médica. [Ler sobre sintomas de abstinência](/blog/sintomas-de-abstinencia)"),
        ],
      },
      {
        titulo: "Quando a ansiedade crônica pede atendimento na hora?",
        blocos: [
          p("A ansiedade crônica pede atendimento na hora quando surgem sintomas parecidos com os de problemas no coração ou no pulmão, ou outros sinais de alerta no corpo. Procure um pronto-socorro ou ligue para o SAMU no 192, que atende situações de risco à saúde física, se:"),
          {
            tipo: "lista",
            itens: [
              "A dor no peito for forte, diferente do habitual ou se espalhar para o braço, as costas ou a mandíbula",
              "A falta de ar não melhorar",
              "Houver desmaio, confusão, fala enrolada ou fraqueza de um lado do corpo",
              "Você tiver usado álcool ou outra substância e estiver passando mal",
            ],
          },
        ],
      },
      {
        titulo: "Onde buscar ajuda para ansiedade crônica?",
        blocos: [
          p("Você pode buscar ajuda para ansiedade crônica na Margem, na rede pública pelo SUS ou, em momentos de angústia intensa, pelo CVV. E você não precisa esperar a ansiedade ficar insuportável para dar esse passo: se ela já dura meses e está mexendo com o seu sono, a sua rotina ou as suas relações, vale conversar com alguém."),
          p("Na Margem, a sessão com psicólogo custa de R$ 75 a R$ 250, e a consulta com psiquiatra, de R$ 130 a R$ 320. O atendimento é todo online, você escolhe o valor dentro da faixa e tudo o que você conta fica em sigilo. [Ver como funciona a terapia a valor social](/blog/terapia-barata) [Ver como funciona a consulta com psiquiatra a valor social](/blog/psiquiatra-barato)"),
          p("Pelo SUS, a Unidade Básica de Saúde pode fazer o primeiro acolhimento e orientar o caminho. Já os Centros de Atenção Psicossocial, os CAPS, atendem quem está em sofrimento mais intenso. [Ver serviços públicos presenciais e online](/redes-de-apoio)"),
          p("Se a angústia ficar pesada demais, o CVV (Centro de Valorização da Vida) oferece apoio emocional gratuito, 24 horas por dia, pelo 188. E se você se machucou, está passando mal ou em perigo agora, ligue para o SAMU no 192."),
          p("Se quiser entender melhor o seu momento antes de falar com alguém, também dá para receber orientação gratuita na Margem."),
          { tipo: "botoes", botoes: [{ texto: "Receber orientação gratuita", href: "/inicio" }] },
        ],
      },
    ],
    perguntas: [
      {
        pergunta: "Ansiedade crônica tem cura?",
        resposta:
          "A ansiedade crônica tem tratamento, feito com psicoterapia e, quando necessário, remédio indicado por um psiquiatra. Com acompanhamento, muita gente vê a ansiedade ficar bem mais baixa e sob controle, e algumas pessoas deixam até de ter sintomas. Como ela pode voltar em fases difíceis, procurar ajuda cedo faz diferença.",
      },
      {
        pergunta: "Como controlar a ansiedade crônica?",
        resposta:
          "Para controlar a ansiedade crônica, o caminho mais seguro é o tratamento com psicólogo e, quando necessário, psiquiatra. No dia a dia, hábitos simples também ajudam, como respiração lenta, atividade física, sono com horários regulares, menos café e álcool e o costume de escrever o que preocupa.",
      },
      {
        pergunta: "Ansiedade generalizada é grave?",
        resposta:
          "A ansiedade generalizada, ou transtorno de ansiedade generalizada, pode atrapalhar bastante a vida quando não é tratada, já que a preocupação e a tensão aparecem quase todos os dias por meses. Ela tem tratamento, e muita gente melhora bastante com psicoterapia e, quando necessário, remédio.",
      },
      {
        pergunta: "Qual a diferença entre ansiedade aguda e ansiedade crônica?",
        resposta:
          "A diferença entre ansiedade aguda e ansiedade crônica está no tempo que cada uma dura: a ansiedade aguda é intensa e passageira, surgindo diante de uma situação ou numa crise antes de baixar, enquanto a ansiedade crônica se estende por meses ou anos, com preocupação e tensão quase todos os dias, mesmo sem motivo claro.",
      },
      {
        pergunta: "Quais são os tipos de ansiedade?",
        resposta:
          "Entre os tipos de transtorno de ansiedade descritos nos manuais de diagnóstico estão o transtorno de ansiedade generalizada, o transtorno de pânico, a ansiedade social, as fobias específicas e a agorafobia. Quem confirma se é um transtorno, e qual deles, é um profissional de saúde mental em consulta.",
      },
      {
        pergunta: "Qual o grau mais alto de ansiedade?",
        resposta:
          "Não existe uma escala única para definir qual é o grau mais alto de ansiedade. Os profissionais avaliam a intensidade observando o quanto os sintomas atrapalham a vida: a ansiedade é considerada grave quando não dá trégua, traz crises frequentes ou impede de trabalhar, estudar ou sair de casa. Quando chega a esse ponto, vale procurar um psicólogo ou um psiquiatra logo.",
      },
    ],
    imagem: false,
    imagemAlt: "",
  },
];

export function caminhoDaImagem(guia: Guia) {
  return `/blog/${guia.slug}.webp`;
}

export function caminhoDaImagemDoCard(guia: Guia) {
  return guia.imagemCard ? `/blog/${guia.slug}-card.webp` : caminhoDaImagem(guia);
}

// De AAAA-MM-DD pra DD/MM/AAAA, sem passar por Date: assim o fuso do servidor não muda o dia.
export function formatarDataDoGuia(data: string) {
  return data.split("-").reverse().join("/");
}

export function buscarGuia(slug: string) {
  return GUIAS.find((guia) => guia.slug === slug) ?? null;
}

// A ordem da lista do /blog: os quatro primeiros guias ficam no topo, porque levam ao atendimento, e
// os demais vão do mais novo pro mais antigo. No mesmo dia, o acrescentado por último vem antes.
export function guiasNaOrdemDaLista(): Guia[] {
  const demais = GUIAS.slice(4)
    .reverse()
    .sort((a, b) => b.publicadoEm.localeCompare(a.publicadoEm));
  return [...GUIAS.slice(0, 4), ...demais];
}
