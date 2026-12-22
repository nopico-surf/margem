import type { ReactNode } from "react";
import { CardsLp } from "@/components/bem-vindo/CardsLp";
import { CardHomeHeader } from "@/components/app/CardHomeHeader";
import { CardHeader } from "@/components/conversa/CardHeader";
import { ActionRow } from "@/components/conversa/ActionRow";
import { BlocoComImagem } from "@/components/familia/BlocoComImagem";
import { BotaoGrupoFaq } from "@/components/familia/BotaoGrupoFaq";
import { OfertaPrograma } from "@/components/familia/OfertaPrograma";
import { Rastrear } from "@/components/familia/Rastrear";
import { VagasEncerradas } from "@/components/familia/VagasEncerradas";
import {
  GlifoCalendarToday,
  GlifoCasino,
  GlifoFactCheck,
  GlifoForum,
  GlifoLocalBar,
  GlifoPsychology,
  GlifoOfflineBolt,
} from "@/components/icons/glifos";
import { Accordion } from "@/components/ui/Accordion";
import { Button } from "@/components/ui/Button";
import { Marquee } from "@/components/ui/Marquee";
import { LOGIN_APPLE_ATIVO, REVISAO_DO_TREINO_DECIDIDA, URL_GRUPO_WHATSAPP } from "@/lib/familia/config";
import type { resumosDosModulos } from "@/lib/familia/conteudo";
import { aplicarApelido } from "@/lib/familia/diagnostico";
import { DESCRICAO } from "@/lib/familia/lp";

// Landing page do programa para familiares. Texto do conteúdo v2 (10/11/2026); layout das
// referências do fundador de 09/11/2026. Onde vai imagem, por enquanto, fica o espaço vazio.
// De servidor, usada por duas páginas estáticas (fila N14): a /familia (modo "normal") e a
// /familia/vagas (modo "vagas_encerradas", com o "Vagas encerradas" no lugar do preço e uma pergunta a
// mais na FAQ). Quem decide qual delas a pessoa vê é o proxy.ts.

type Modo = "normal" | "vagas_encerradas";

const CTA = "Fazer o diagnóstico grátis (3 minutos)";
// Mesma cor dos ícones dos cards de caminho da home (IconeCaminho).
const COR_DO_ICONE = "var(--colors-brand-primary-700)";

const PUBLICOS: Array<{ valor: string; titulo: string; texto: string; icone: ReactNode }> = [
  { valor: "alcool", titulo: "Álcool", texto: "Quando a bebida virou preocupação em casa.", icone: <GlifoLocalBar className="pathway-icon" size={28} color={COR_DO_ICONE} /> },
  { valor: "outras_drogas", titulo: "Outras drogas", texto: "Quando o uso está mudando quem você ama.", icone: <GlifoOfflineBolt className="pathway-icon" size={28} color={COR_DO_ICONE} /> },
  { valor: "apostas", titulo: "Apostas / bets", texto: "Quando as bets estão pesando na vida e no dinheiro.", icone: <GlifoCasino className="pathway-icon" size={28} color={COR_DO_ICONE} /> },
];

const PASSOS: Array<{ titulo: string; texto: string; icone: ReactNode }> = [
  {
    titulo: "Diagnóstico grátis",
    texto: "Em 3 minutos, você conta a situação e recebe na hora um mapa e um roteiro para a primeira conversa.",
    icone: <GlifoFactCheck className="pathway-icon" size={28} color={COR_DO_ICONE} />,
  },
  {
    titulo: "Um passo por semana",
    texto: "Uma leitura curta por semana, com exercícios para encaixar no dia a dia.",
    icone: <GlifoCalendarToday className="pathway-icon" size={28} color={COR_DO_ICONE} />,
  },
  {
    titulo: "Treine antes de falar",
    texto: "Ensaie a conversa por texto ou voz e veja o que funcionou antes de falar de verdade.",
    icone: <GlifoForum className="pathway-icon" size={28} color={COR_DO_ICONE} />,
  },
  {
    titulo: "Profissionais por perto",
    texto: "Psicólogos e psiquiatras parceiros da Margem, para você ou para quem você ama, quando precisar.",
    icone: <GlifoPsychology className="pathway-icon familia-icone-compensado" size={28} color={COR_DO_ICONE} />,
  },
];

const APRENDIZADOS = [
  "Conversar sem brigar.",
  "Valorizar o que vai bem.",
  "Devolver o que é da pessoa.",
  "Cuidar de você no meio disso.",
  "Convidar para ajuda na hora certa.",
];

const EIXOS = [
  {
    titulo: "Conversar sem brigar",
    texto: "Trocar sermão e cobrança por frases curtas, ditas na hora certa, que falam do que você sente.",
  },
  {
    titulo: "Valorizar o que vai bem",
    texto: "Perceber os momentos em que a pessoa está bem e presente, e fazer esses momentos valerem mais do que o uso.",
  },
  {
    titulo: "Devolver o que é da pessoa",
    texto:
      "Parar de cobrir as consequências do uso, como dar desculpas no trabalho ou pagar dívidas, sem brigar, sem punir e sempre com segurança.",
  },
  {
    titulo: "Cuidar de quem cuida",
    texto: "Voltar a dormir, a ver gente e a fazer o que você gosta, com uma meta pequena por semana. Você também merece cuidado.",
  },
  {
    titulo: "Convidar na hora certa",
    texto: "Reconhecer quando a pessoa está mais aberta e ter a ajuda já pronta: um profissional, um grupo ou um serviço de saúde.",
  },
];

// externo: abre em aba nova e mede o clique no grupo do WhatsApp (BotaoGrupoFaq).
type Pergunta = { pergunta: string; resposta: string; link?: { rotulo: string; href: string; externo?: boolean } };

// FAQ do briefing N3 (docs/familia-briefings/folego-N0-a-N4.md), em 5 blocos, com o texto exato do briefing (nivel-2).
// Função por causa do modo: "Quando abrem novas vagas?" só existe com as vagas encerradas (fila N14).
function gruposFaq(modo: Modo): Array<{ titulo: string; perguntas: Array<Pergunta | false> }> {
  return [
    {
      titulo: "Sobre o Fôlego",
      perguntas: [
        {
          pergunta: "O que é o Fôlego?",
          resposta:
            "É um programa de 8 semanas da Margem para quem convive com alguém que tem problema com álcool, outras drogas ou apostas. Uma leitura curta por semana, com ferramentas para usar no dia a dia e um treino onde você ensaia as conversas difíceis antes de ter que fazer de verdade.",
        },
        {
          pergunta: "Isso é terapia?",
          resposta:
            "Não. É um programa de apoio e aprendizado, com coisas práticas para fazer a cada semana. Se você ou quem você ama quiser atendimento, a Margem tem psicólogos e psiquiatras parceiros, e o programa te ajuda a chegar até eles.",
        },
        {
          pergunta: "Isso funciona mesmo?",
          resposta:
            "O Fôlego junta duas abordagens estudadas há décadas, e elas prometem coisas diferentes. Uma trabalha o que a família pode fazer para que a mudança fique mais atraente: nos estudos, quando a família teve apoio de um terapeuta, cerca de 2 em cada 3 pessoas acabaram buscando tratamento. A outra cuida de você, e o que ela melhora é medido em você: menos sobrecarga, menos ansiedade, mais apoio por perto, aconteça o que acontecer com quem você ama.\nCom material sem acompanhamento, os números são menores nas duas. Por isso a gente recomenda combinar o programa com um profissional.\nSe você quiser procurar por conta própria: a primeira abordagem se chama treinamento de reforço comunitário e familiar, conhecida pela sigla CRAFT. A segunda é o método de cinco passos para familiares, construído sobre o modelo de estresse, tensão, enfrentamento e apoio.",
        },
        {
          pergunta: "Já tentei de tudo. O que tem de diferente aqui?",
          resposta:
            "Aqui você não vai ouvir conselho genérico. Você aprende o que dizer, quando dizer e o que fazer quando a conversa esquenta, e ensaia antes num treino de conversa. E boa parte do programa é sobre você: o que muda em casa quando você muda o jeito de reagir, e o que muda em você no caminho.",
        },
        {
          pergunta: "O que eu consigo ver antes de pagar?",
          resposta:
            "O diagnóstico, o resultado inteiro com o roteiro e as frases para a sua situação, e um treino de conversa completo, com retorno no fim. A página de segurança, com os telefones de emergência, é aberta para qualquer pessoa, sempre, com ou sem compra.",
        },
        {
          pergunta: "Eu não tenho tempo. Dá para fazer?",
          resposta:
            "Dá. Cada semana tem uma leitura de 5 a 7 minutos e alguns exercícios para encaixar no dia a dia. Você faz no seu ritmo, pelo celular.",
        },
        {
          pergunta: "Já existe grupo de apoio de graça. Por que fazer o Fôlego?",
          resposta:
            "Grupos de familiares ajudam muito, e o próprio programa indica onde encontrar. A diferença é que aqui o foco é prático e montado para a sua situação: o que dizer, como ensaiar e o que fazer em casa. Dá para fazer os dois.",
        },
        {
          pergunta: "O que acontece depois das 8 semanas?",
          resposta:
            "O conteúdo continua disponível para você rever quando precisar, sem prazo. Os profissionais parceiros continuam por perto.",
        },
      ],
    },
    {
      titulo: "Sobre quem você ama",
      perguntas: [
        {
          pergunta: "E se a pessoa não quiser saber de nada?",
          resposta:
            "É para essa situação que o programa existe. Ninguém consegue obrigar outra pessoa a mudar, e ninguém pode garantir que ela vai aceitar ajuda. Mas o jeito como a família reage pode deixar a mudança mais atraente, e você aprende a fazer isso.",
        },
        {
          pergunta: "Garante que a pessoa vai aceitar ajuda?",
          resposta:
            "Não, e desconfie de quem garante. O que o programa faz é aumentar as chances e te ajudar a ficar melhor, qualquer que seja a decisão da pessoa. Nos estudos, os melhores resultados aparecem quando quem convive tem apoio de um profissional.",
        },
        {
          pergunta: "A culpa é minha?",
          resposta:
            "Não, a culpa não é sua. Você não causou isso e não controla o que a pessoa faz. Mas você tem mais influência do que imagina, e é isso que o programa trabalha.",
        },
        {
          pergunta: "A pessoa precisa saber que eu estou fazendo?",
          resposta:
            "Não. Você faz no seu tempo, de forma discreta. Mais para a frente, se fizer sentido, contar que você está fazendo um programa pode até despertar curiosidade, mas quem decide é você.",
        },
        {
          pergunta: "Não moramos juntos. Serve para mim?",
          resposta:
            "Serve. O programa é para quem convive ou se preocupa com alguém: mãe, pai, parceiro ou parceira, filho ou filha, irmão ou irmã, amigo ou amiga. As conversas e o cuidado com você funcionam mesmo à distância.",
        },
        {
          pergunta: "A pessoa já está em tratamento, ou voltou a usar depois de parar. Faz sentido?",
          resposta:
            "Faz. Você aprende a apoiar sem vigiar, a valorizar o que vai bem e a lidar com uma volta ao uso sem culpa e sem briga.",
        },
        {
          pergunta: "O objetivo é a pessoa parar de vez?",
          resposta:
            "Não necessariamente. Parar de vez e diminuir os riscos do uso são caminhos válidos. Quem escolhe é a própria pessoa, de preferência com um profissional.",
        },
        {
          pergunta: "Funciona para apostas?",
          resposta:
            "Sim. O programa tem conteúdo específico para apostas, inclusive sobre proteger o dinheiro da casa. Com uma diferença que vale dizer: a parte que trabalha o convite para tratamento tem menos estudo em apostas do que em álcool e outras drogas.\nA parte que cuida de você foi estudada também com familiares de quem aposta. De qualquer jeito, em apostas o apoio de um profissional faz ainda mais diferença.",
        },
      ],
    },
    {
      titulo: "Treino de conversa e profissionais",
      perguntas: [
        {
          pergunta: "Como funciona o treino de conversa?",
          resposta:
            "Você conversa, por texto ou por voz, com um personagem que reage como alguém que ainda não quer mudar. No fim, recebe um retorno sobre o que funcionou e o que tentar da próxima vez. É um treino: não é a pessoa real e não é um profissional.",
        },
        {
          pergunta: "A inteligência artificial fala com quem eu amo?",
          resposta:
            "Não. A IA só aparece no treino de conversa, com você. Ela segue regras para não sair do método, sem dar diagnóstico nem orientação médica.",
        },
        REVISAO_DO_TREINO_DECIDIDA && {
          pergunta: "Alguém lê o que eu escrevo no treino?",
          resposta:
            "Para cuidar da qualidade e da segurança, uma pequena parte das conversas pode ser revisada pela equipe, sem o seu nome e sem o apelido da pessoa. Esse aviso aparece antes do primeiro treino, e você pode apagar seus dados quando quiser.",
        },
        {
          pergunta: "Como falo com um profissional?",
          resposta:
            "Pelo próprio programa, você vê os psicólogos e psiquiatras parceiros da Margem e fala com quem escolher pelo WhatsApp, para combinar o atendimento. Pode ser para você ou para quem você ama, quando a pessoa topar.\nAs sessões são pagas direto ao profissional, no valor social que você escolher dentro da faixa de cada um. A exceção é a primeira sessão do Fôlego com acompanhamento, que entra no mesmo Pix do programa.",
        },
      ],
    },
    {
      titulo: "Preço e pagamento",
      perguntas: [
        modo === "vagas_encerradas" && {
          pergunta: "Quando abrem novas vagas?",
          resposta:
            "Ainda não tem data. O aviso sai no grupo do WhatsApp do Fôlego.\nEnquanto isso, o diagnóstico e um treino de conversa continuam abertos, de graça.",
          link: { rotulo: "Entrar no grupo do WhatsApp", href: URL_GRUPO_WHATSAPP, externo: true },
        },
        {
          pergunta: "Quanto custa?",
          resposta:
            "Você escolhe quanto pagar, entre R$ 37 e R$ 147, em pagamento único no Pix. O valor sugerido é R$ 97, e o conteúdo é o mesmo em qualquer valor.",
        },
        {
          pergunta: "O que é o Fôlego com acompanhamento?",
          resposta:
            "É o programa com a primeira sessão com um psicólogo parceiro já incluída. Levando a sessão, o programa fica 20% mais barato em qualquer valor, de R$ 37 a R$ 117, e você escolhe quanto paga pela sessão, dentro da faixa social dos psicólogos.\nO total aparece somado antes de pagar, num Pix só. Nos estudos, os melhores resultados aparecem quando quem convive tem apoio de um profissional.",
        },
        {
          pergunta: "E se eu me arrepender?",
          resposta:
            "Você tem 14 dias para pedir o seu dinheiro de volta, num toque, sem precisar explicar por quê.",
        },
      ],
    },
    {
      titulo: "Privacidade e segurança",
      perguntas: [
        {
          pergunta: "Alguém vai ver isso no meu celular?",
          resposta:
            "O programa se chama Fôlego justamente para não denunciar o assunto na tela. Você também pode ligar o modo discreto, em Configurações e privacidade, e usar o botão \"Sair rápido\", que troca a página por um site comum na hora. E pode apagar a sua conta e tudo o que guardou quando quiser, no mesmo lugar.",
        },
        {
          pergunta: "O que vocês fazem com os meus dados?",
          resposta:
            `Seus dados não são compartilhados sem a sua autorização. O login é pelo ${LOGIN_APPLE_ATIVO ? "Google, pela Apple ou pelo Facebook" : "Google ou pelo Facebook"}, e a Margem não guarda senha. Você não precisa dizer o nome de ninguém: escolhe um apelido para a pessoa.`,
        },
        {
          pergunta: "E se eu tiver medo dentro de casa?",
          resposta:
            "A sua segurança vem antes de tudo. Se houver violência ou medo, o programa muda: o foco vira a sua segurança e os contatos de emergência, e algumas partes ficam guardadas até você conversar com um profissional. Se estiver em perigo agora, ligue 190.",
          link: { rotulo: "Ver o que fazer em caso de risco", href: "/familia/seguranca" },
        },
      ],
    },
  ];
}

type LpFolegoProps = {
  modo: Modo;
  // resumosDosModulos(), lido no build pela página, como no painel: a página continua estática (briefing L1).
  modulos: Awaited<ReturnType<typeof resumosDosModulos>>;
};

export function LpFolego({ modo, modulos }: LpFolegoProps) {
  // Repetido no fim dos blocos, só no desktop (no celular o botão já fica fixo no rodapé).
  const ctaDoBloco = (
    <div className="familia-lp-cta-bloco">
      <Button tamanho="medium" href="/familia/diagnostico">
        {CTA}
      </Button>
    </div>
  );
  return (
    <div className="familia-lp">
      {modo === "vagas_encerradas" ? (
        <Rastrear evento="lp_visualizada" propriedades={{ modo: "vagas_encerradas" }} />
      ) : (
        <Rastrear evento="lp_visualizada" />
      )}

      <BlocoComImagem variante="topo">
        <p className="text-small-regular familia-lp-rotulo">Fôlego · um programa da Margem</p>
        <h1 className="familia-lp-titulo-topo">Você não precisa escolher entre ajudar quem você ama e cuidar de você.</h1>
        <p className="text-medium-regular">{DESCRICAO}</p>
        <div className="familia-lp-cta-topo">
          <Button tamanho="medium" href="/familia/diagnostico">
            {CTA}
          </Button>
        </div>
      </BlocoComImagem>

      {/* Cards de caminho da home ("Você pode começar por aqui"), com a fileira que rola de lado no celular. */}
      <section className="familia-lp-secao">
        <h2 className="home-secao-titulo">O que te preocupa hoje?</h2>
        <ActionRow className="pathway-list" origem="familia_publicos">
          {PUBLICOS.map((publico) => (
            <CardHomeHeader
              key={publico.valor}
              titulo={publico.titulo}
              descricao={publico.texto}
              icone={publico.icone}
              href={`/familia/diagnostico?problema=${publico.valor}`}
              acao="Começar o diagnóstico grátis"
            />
          ))}
        </ActionRow>
      </section>

      <section className="familia-lp-faixa-verde">
        <div className="familia-lp-secao">
          <h2 className="home-secao-titulo">Como funciona</h2>
          <ActionRow className="pathway-list" origem="familia_passos">
            {PASSOS.map((passo) => (
              <CardHomeHeader key={passo.titulo} titulo={passo.titulo} descricao={passo.texto} icone={passo.icone} acao={null} />
            ))}
          </ActionRow>
          {ctaDoBloco}
        </div>
      </section>

      <section className="familia-lp-aprender">
        <Marquee frases={APRENDIZADOS} />
        <div className="familia-lp-secao">
          <h2 className="home-secao-titulo">O que você vai aprender</h2>
          <div className="familia-lp-grade familia-lp-grade-eixos">
            {EIXOS.map((eixo) => (
              <CardsLp key={eixo.titulo} icone={null} titulo={eixo.titulo} texto={eixo.texto} />
            ))}
          </div>
          {ctaDoBloco}
        </div>
      </section>

      {/* Amostra do conteúdo (briefing N4), entre "O que você vai aprender" e o preço. Sem botão e sem ícone. */}
      <section className="familia-lp-secao">
        <h2 className="home-secao-titulo">O que você vai aprender, na prática</h2>
        <p className="text-medium-regular">O que costuma sair:</p>
        <p className="text-large familia-lp-amostra-frase">&ldquo;Você gastou tudo de novo! Vai acabar com a família!&rdquo;</p>
        <p className="text-medium-regular">O que você vai aprender a dizer:</p>
        <p className="text-large familia-lp-amostra-frase familia-lp-amostra-frase-destaque">
          &ldquo;Vi que a conta ficou no negativo e fiquei com medo. Vamos sentar no domingo para olhar as contas juntos?&rdquo;
        </p>
        <p className="text-medium-regular">
          A segunda frase não é mais educada. Ela é mais eficiente, e tem motivo para cada pedaço dela: fala de um fato, diz o que você sente e pede algo possível, sem acusar ninguém.
        </p>
        <p className="text-medium-regular">São 8 semanas disso, com as frases da sua casa.</p>
      </section>

      <section className="familia-lp-secao familia-lp-grade familia-lp-grade-2">
        <BlocoComImagem variante="bloco">
          <CardHeader
            title="Sem julgamento"
            description="Aqui não tem rótulo nem culpa. Parar de vez ou diminuir os riscos: quem escolhe o caminho é a própria pessoa."
          />
        </BlocoComImagem>
        <BlocoComImagem variante="bloco">
          <CardHeader
            title="Sua privacidade"
            description="Você não precisa dizer o nome de ninguém, e ninguém precisa saber que você está aqui. Seus dados não são compartilhados sem a sua autorização."
          />
        </BlocoComImagem>
        {ctaDoBloco}
      </section>

      {modulos.length > 0 && (
        <section className="familia-lp-secao">
          <div className="familia-lp-modulos-cabecalho">
            <h2 className="home-secao-titulo">{`Os ${modulos.length} módulos`}</h2>
            <p className="text-medium-regular">Um módulo por semana, com uma leitura curta e exercícios para encaixar no dia a dia.</p>
          </div>
          <div className="familia-lp-grade familia-lp-grade-4 familia-lp-grade-eixos">
            {modulos.map((modulo) => (
              <CardsLp
                key={modulo.numero}
                icone={<span className="label-small-medium familia-texto-suave">Módulo {modulo.numero}</span>}
                titulo={modulo.titulo}
                texto={aplicarApelido(modulo.descricao, undefined)}
              />
            ))}
          </div>
          {ctaDoBloco}
        </section>
      )}

      {/* Banner de oferta, antes da FAQ (briefing 01, variação a). Com as vagas encerradas, o bloco da fila N14. */}
      <section className="familia-lp-secao">
        {modo === "vagas_encerradas" ? <VagasEncerradas variante="lp" /> : <OfertaPrograma variante="lp" />}
      </section>

      <section className="familia-lp-secao">
        <h2 className="home-secao-titulo">Perguntas frequentes</h2>
        {gruposFaq(modo).map((grupo) => (
          <div key={grupo.titulo} className="familia-lp-faq">
            <h3 className="header-small familia-lp-faq-subtitulo">{grupo.titulo}</h3>
            {grupo.perguntas.map(
              (item) =>
                item && (
                  <Accordion key={item.pergunta} titulo={item.pergunta}>
                    {item.resposta.split("\n").map((paragrafo) => (
                      <p key={paragrafo} className="text-medium-regular">
                        {paragrafo}
                      </p>
                    ))}
                    {item.link && (
                      <div className="familia-exercicio-acoes">
                        {item.link.externo ? (
                          <BotaoGrupoFaq href={item.link.href}>{item.link.rotulo}</BotaoGrupoFaq>
                        ) : (
                          <Button variante="transparent" tamanho="small" href={item.link.href}>
                            {item.link.rotulo}
                          </Button>
                        )}
                      </div>
                    )}
                  </Accordion>
                ),
            )}
          </div>
        ))}
      </section>

      {/* Fixo no rodapé no celular, como o "Agendar" da página do profissional; no desktop fica aqui, no fim. */}
      <div className="familia-lp-cta-barra">
        <Button tamanho="medium" larguraTotal href="/familia/diagnostico">
          {CTA}
        </Button>
      </div>
    </div>
  );
}
