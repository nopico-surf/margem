import { AVISO_TELEFONES } from "@/lib/prumo/telefones";
import type { ReactNode } from "react";
import { CardsLp } from "@/components/bem-vindo/CardsLp";
import { CardHomeHeader } from "@/components/app/CardHomeHeader";
import { CardHeader } from "@/components/conversa/CardHeader";
import { ActionRow } from "@/components/conversa/ActionRow";
import { BlocoComImagem } from "@/components/familia/BlocoComImagem";
import { Rastrear } from "@/components/familia/Rastrear";
import {
  GlifoCalendarToday,
  GlifoCasino,
  GlifoFactCheck,
  GlifoForum,
  GlifoLocalBar,
  GlifoPsychology,
  GlifoOfflineBolt,
} from "@/components/icons/glifos";
import { BotaoCanalFaq } from "@/components/prumo/BotaoCanalFaq";
import { AlternarVagasPrumo } from "@/components/prumo/AlternarVagasPrumo";
import { OfertaPrumo } from "@/components/prumo/OfertaPrumo";
import { VagasPrumo } from "@/components/prumo/VagasPrumo";
import { Accordion } from "@/components/ui/Accordion";
import { Button } from "@/components/ui/Button";
import { Marquee } from "@/components/ui/Marquee";
import {
  DIAS_PARA_DESISTIR,
  MENOR_VALOR_OFERECIDO,
  VALOR_SUGERIDO,
  VALORES_PROGRAMA,
  VALORES_PROGRAMA_COM_ACOMPANHAMENTO,
} from "@/lib/familia/oferta";
import { URL_CANAL_WHATSAPP_PRUMO } from "@/lib/prumo/config";
import { DESCRICAO_PRUMO, MODULOS_PRUMO } from "@/lib/prumo/lp";

// Landing page do Prumo (fila P1, T07): mesma estrutura e classes da LpFolego, só no modo de vagas
// encerradas. De servidor, usada pela /prumo, que é estática. A medição daqui é só o prumo_lp_vista e os
// cliques do canal: os cards de caminho não levam onClick nem origem.

// Imagens da LP, em /public/assets. O que ainda não chegou fica vazio (cinza).
// Tamanhos: topo 16:9; marquee 400x400 (1:1, repetem na ordem); cartões 1200x900 (4:3).
// Nomes dos cartões que faltam: prumo-sem-julgamento.webp, prumo-privacidade.webp.
const IMAGENS_PRUMO: {
  topo?: string;
  marquee: string[];
  semJulgamento?: string;
  privacidade?: string;
} = {
  topo: "/assets/prumo-topo.webp",
  marquee: [1, 2, 3, 4, 5].map((n) => `/assets/prumo-marquee-${n}.webp`),
  semJulgamento: "/assets/prumo-sem-julgamento.webp",
  privacidade: "/assets/prumo-privacidade.webp",
};

// Ordem das 5 fotos em cada linha da faixa, escolhida pra mesma pessoa não aparecer duas vezes
// na tela (medido em 375 e 1280 px). Ao mudar a quantidade de fotos ou as frases, medir de novo.
const ORDENS_MARQUEE = [
  [0, 1, 2, 3, 4],
  [1, 0, 4, 3, 2],
  [3, 4, 0, 1, 2],
];

const CTA = "Fazer diagnóstico grátis";
const HREF_DIAGNOSTICO = "/prumo/diagnostico";
const HREF_CHECKOUT = "/prumo/checkout";
const CTA_VALOR = "Escolher valor";
// Mesma cor dos ícones dos cards de caminho da home (IconeCaminho).
const COR_DO_ICONE = "var(--colors-brand-primary-700)";

const MAXIMO = VALORES_PROGRAMA[VALORES_PROGRAMA.length - 1];
const MAXIMO_COM_ACOMPANHAMENTO = VALORES_PROGRAMA_COM_ACOMPANHAMENTO[VALORES_PROGRAMA_COM_ACOMPANHAMENTO.length - 1];

const CAMINHOS: Array<{ titulo: string; texto: string; href: string; icone: ReactNode }> = [
  {
    titulo: "Álcool",
    texto: "Você bebe mais, ou mais vezes, do que gostaria.",
    href: HREF_DIAGNOSTICO,
    icone: <GlifoLocalBar className="pathway-icon" size={28} color={COR_DO_ICONE} />,
  },
  {
    titulo: "Outras drogas",
    texto: "O uso está afetando a sua saúde, o seu dinheiro ou as pessoas perto de você.",
    href: HREF_DIAGNOSTICO,
    icone: <GlifoOfflineBolt className="pathway-icon" size={28} color={COR_DO_ICONE} />,
  },
  {
    titulo: "Apostas e bets",
    texto: "As apostas estão levando o seu dinheiro, o seu tempo ou o seu sono.",
    href: HREF_DIAGNOSTICO,
    icone: <GlifoCasino className="pathway-icon" size={28} color={COR_DO_ICONE} />,
  },
];

const PASSOS: Array<{ titulo: string; texto: string; icone: ReactNode }> = [
  {
    titulo: "Diagnóstico grátis",
    texto: "São uns 3 minutos de perguntas. No fim, você vê um mapa do seu uso e um plano para a hora da vontade. Antes do resultado, a gente pede seu nome, e-mail e WhatsApp.",
    icone: <GlifoFactCheck className="pathway-icon" size={28} color={COR_DO_ICONE} />,
  },
  {
    titulo: "Uma semana por vez",
    texto: "Cada semana tem um texto, um exercício e perguntas curtas sobre como foi. Leva de 15 a 20 minutos.",
    icone: <GlifoCalendarToday className="pathway-icon" size={28} color={COR_DO_ICONE} />,
  },
  {
    titulo: "Treino de conversa",
    texto: "Você ensaia por texto, com uma inteligência artificial, como recusar uma oferta ou contar a alguém o que está vivendo.",
    icone: <GlifoForum className="pathway-icon" size={28} color={COR_DO_ICONE} />,
  },
  {
    titulo: "Psicólogos e psiquiatras",
    texto: "Se quiser atendimento, você chama um parceiro da Margem no WhatsApp. As sessões são online, com valor social, pagas à parte.",
    icone: <GlifoPsychology className="pathway-icon familia-icone-compensado" size={28} color={COR_DO_ICONE} />,
  },
];

const APRENDIZADOS = [
  "Ver o que puxa você para o uso.",
  "Escolher a sua meta.",
  "Passar pela hora da vontade.",
  "Dizer não sem se explicar.",
  "Ter outras coisas boas no dia.",
];

const EIXOS = [
  {
    titulo: "Ver o que o uso te dá e o que ele te custa",
    texto: "Muita gente usa para relaxar, dormir ou esquecer um problema. Você olha para o que o uso faz por você e para o que ele custa depois.",
  },
  {
    titulo: "Escolher a sua meta",
    texto: "Usar menos, usar com menos risco, dar um tempo ou parar. Se ainda não souber, dá para começar só entendendo melhor o seu uso. E dá para trocar depois.",
  },
  {
    titulo: "Passar pela hora da vontade",
    texto: "Você deixa pronto o que fazer, quem chamar e o que lembrar quando a vontade vier forte.",
  },
  {
    titulo: "Dizer não sem se explicar",
    texto: "Você prepara o que dizer quando oferecerem e ensaia antes, por texto.",
  },
  {
    titulo: "Ter outras coisas boas no dia",
    texto: "Você volta a fazer coisas de que gosta, para o uso não ser o único jeito de relaxar ou se divertir.",
  },
];

// canal: link do canal do WhatsApp, que abre em aba nova e mede o clique (BotaoCanalFaq).
type Pergunta = { pergunta: string; resposta: string; link?: { rotulo: string; href: string; canal?: boolean } };

// Com as vagas abertas (fila P4, T01), "Quando abrem novas vagas?" sai e entra esta.
const PERGUNTA_VAGAS_ABERTAS: Pergunta = {
  pergunta: "Como eu começo?",
  resposta: "Faça o diagnóstico grátis e veja o resultado. Depois, escolha quanto pagar, entre com o seu e-mail ou com o Google e pague no Pix. O acesso abre assim que o pagamento cai.",
};
const PERGUNTA_VAGAS_ENCERRADAS = "Quando abrem novas vagas?";

function PerguntaFaq({ item }: { item: Pergunta }) {
  return (
    <Accordion titulo={item.pergunta}>
      {item.resposta.split("\n").map((paragrafo) => (
        <p key={paragrafo} className="text-medium-regular">
          {paragrafo}
        </p>
      ))}
      {/* Sem o link do canal ainda, a linha do botão não aparece. */}
      {item.link?.href && (
        <div className="familia-exercicio-acoes">
          {item.link.canal ? (
            <BotaoCanalFaq href={item.link.href}>{item.link.rotulo}</BotaoCanalFaq>
          ) : (
            <Button variante="transparent" tamanho="small" href={item.link.href}>
              {item.link.rotulo}
            </Button>
          )}
        </div>
      )}
    </Accordion>
  );
}

const GRUPOS_FAQ: Array<{ titulo: string; perguntas: Pergunta[] }> = [
  {
    titulo: "Sobre o Prumo",
    perguntas: [
      {
        pergunta: "O que é o Prumo?",
        resposta:
          "É um programa online de 8 semanas para quem quer usar menos, dar um tempo ou parar, com álcool, outras drogas ou apostas. Toda semana tem um texto curto, um exercício e perguntas sobre como foi. Você também monta um plano para a hora da vontade e ensaia por texto as conversas difíceis.",
      },
      {
        pergunta: "Isso é terapia?",
        resposta:
          "Não. É um programa que você faz por conta própria, com textos e exercícios. Se quiser atendimento, a Margem tem psicólogos e psiquiatras parceiros. As sessões são online e pagas à parte.",
      },
      {
        pergunta: "Isso funciona mesmo?",
        resposta:
          "O Prumo junta abordagens estudadas há décadas. A principal é a abordagem de reforço comunitário, conhecida pela sigla CRA: em vez de só tirar o uso, ela ajuda a construir uma vida em que o uso faz menos falta. A outra é a terapia cognitivo-comportamental, que ensina a lidar com a vontade, com os pensamentos e com as situações de risco.\nProgramas online com essa base também foram testados. Num estudo da Organização Mundial da Saúde no Brasil, no México, na Índia e em Belarus, com um programa online para álcool, cerca de 1 em cada 4 pessoas que fizeram e responderam ao acompanhamento saiu do padrão de risco em 6 meses, o dobro do grupo que não fez.\nMuita gente parou no meio, e com material sem acompanhamento os resultados costumam ser menores. Por isso a gente recomenda combinar o programa com um profissional.",
      },
      {
        pergunta: "Preciso parar de vez?",
        resposta:
          "Não. Diminuir, dar um tempo ou parar são caminhos válidos, e você pode mudar de meta no meio do caminho. Em algumas situações, como beber todos os dias ou usar calmantes há muito tempo, a meta precisa de um médico junto, e o diagnóstico avisa quando for o caso.",
      },
      {
        pergunta: "O que eu consigo ver antes de pagar?",
        resposta:
          "O diagnóstico e o resultado inteiro, com o mapa do seu uso e o seu plano para a hora da vontade. Para ver o resultado, a gente pede nome, e-mail e WhatsApp. A página de ajuda, com os telefones de emergência, é aberta para qualquer pessoa.",
      },
      {
        pergunta: "Eu não tenho tempo. Dá para fazer?",
        resposta:
          "Dá. São de 15 a 20 minutos por semana, somando o texto, o exercício e as perguntas. Pode ser em partes, pelo celular.",
      },
      {
        pergunta: "Já existe grupo de apoio de graça. Por que fazer o Prumo?",
        resposta:
          "Os grupos ajudam muita gente, e o programa mostra onde achar um. No Prumo, você faz no seu horário, sem falar na frente de ninguém, e monta um plano a partir das suas respostas. Dá para fazer os dois.",
      },
      {
        pergunta: "O que acontece depois das 8 semanas?",
        resposta:
          "As ferramentas ficam liberadas para sempre, como o seu plano para a vontade e o seu mapa. E, se precisar de mais tempo, as 8 semanas podem ser feitas em até 10.",
      },
    ],
  },
  {
    titulo: "Sobre o seu uso",
    perguntas: [
      {
        pergunta: "Eu não sei se tenho um problema. Serve para mim?",
        resposta:
          "Serve. Você não precisa saber isso para começar. Na primeira semana, você olha o que o uso te dá e o que ele te custa, e decide se quer mudar alguma coisa.",
      },
      {
        pergunta: "Uso todo dia. Posso começar por conta própria?",
        resposta:
          "Pode começar o programa, sim. Só não pare de uma vez se você bebe todos os dias ou usa calmantes ou remédios para dor há um tempo: parar de repente pode ser perigoso. Nesse caso, o primeiro passo é falar com um médico, e o diagnóstico já mostra isso.",
      },
      {
        pergunta: "Já tentei parar e voltei. Serve para mim?",
        resposta:
          "Serve. Voltar a usar é comum e não apaga o que você já conseguiu. O programa tem um passo a passo para essa hora: como parar por ali, com quem falar e o que mudar no plano.",
      },
      {
        pergunta: "Já faço tratamento. Faz sentido?",
        resposta:
          "Faz. Dá para usar o Prumo entre uma consulta e outra. Conte para quem te atende e, se quiser, mostre o que você anotou.",
      },
      {
        pergunta: "Serve para apostas?",
        resposta:
          "O programa tem partes só para apostas, como bloquear os sites e proteger o seu dinheiro. Os métodos do Prumo foram mais estudados com álcool e outras drogas do que com apostas. Por isso, em apostas, vale ainda mais ter um profissional junto.",
      },
      {
        pergunta: "Tenho menos de 18 anos. Posso fazer?",
        resposta:
          "Pode fazer o diagnóstico. Se puder, converse com um adulto de confiança. A UBS e o CAPS da sua cidade também atendem adolescentes, sem custo.",
      },
    ],
  },
  {
    titulo: "Treino de conversa e profissionais",
    perguntas: [
      {
        pergunta: "Como funciona o treino de conversa?",
        resposta:
          "Você troca mensagens com um personagem que te oferece bebida ou droga, ou que pergunta sobre o seu uso, e treina o que responder. No fim, vê o que funcionou e o que tentar da próxima vez. Quem responde é uma inteligência artificial.",
      },
      {
        pergunta: "Tem inteligência artificial no Prumo?",
        resposta:
          "Só no treino de conversa, e só se você aceitar antes. Ela não dá diagnóstico nem orientação médica. Os textos e os exercícios já vêm prontos e mudam conforme o que você respondeu.",
      },
      {
        pergunta: "Como falo com um profissional?",
        resposta:
          "Dentro do programa, você vê os psicólogos e psiquiatras parceiros, escolhe um e chama no WhatsApp para marcar. A sessão é paga direto ao profissional, num valor social dentro da faixa dele.\nSe você comprar o Prumo com acompanhamento, a primeira sessão já vai no mesmo Pix.",
      },
    ],
  },
  {
    titulo: "Valor e pagamento",
    perguntas: [
      {
        pergunta: "Quando abrem novas vagas?",
        resposta:
          "Ainda não tem data. O aviso sai no grupo do Prumo no WhatsApp.\nEnquanto isso, o diagnóstico, o seu plano para quando a vontade apertar e a página de ajuda continuam abertos, de graça.",
        link: { rotulo: "Entrar no grupo do WhatsApp", href: URL_CANAL_WHATSAPP_PRUMO, canal: true },
      },
      {
        pergunta: "Quanto custa?",
        resposta: `Você escolhe. Só o programa: de R$ ${VALORES_PROGRAMA[0]} a R$ ${MAXIMO}, com valor sugerido de R$ ${VALOR_SUGERIDO}. Com a primeira sessão com um psicólogo: a partir de R$ ${MENOR_VALOR_OFERECIDO} + sessão. É um Pix só, sem mensalidade, e o programa é o mesmo em qualquer valor.`,
      },
      {
        pergunta: "O que é o Prumo com acompanhamento?",
        resposta: `É o programa com a primeira sessão com um psicólogo parceiro já incluída. Levando a sessão, o programa fica 20% mais barato em qualquer valor, de R$ ${MENOR_VALOR_OFERECIDO} a R$ ${MAXIMO_COM_ACOMPANHAMENTO}, e você escolhe quanto paga pela sessão, dentro da faixa social dos psicólogos.\nO total aparece somado antes de pagar, num Pix só.`,
      },
      {
        pergunta: "E se eu me arrepender?",
        resposta: `Você tem ${DIAS_PARA_DESISTIR} dias para pedir o seu dinheiro de volta, sem precisar explicar por quê.`,
      },
    ],
  },
  {
    titulo: "Privacidade e segurança",
    perguntas: [
      {
        pergunta: "Alguém vai ver isso no meu celular?",
        resposta:
          "O nome Prumo não diz do que se trata, e os avisos nunca falam de álcool, drogas ou apostas. Dentro do programa, dá para trocar o nome da aba por \"Anotações\". O histórico do navegador ainda mostra o endereço do site. As respostas do diagnóstico você apaga no fim do resultado.",
      },
      {
        pergunta: "O que vocês fazem com as minhas respostas?",
        resposta:
          "As respostas que a gente usa para melhorar o programa não têm seu nome nem seu contato. Outra cópia, criptografada, fica guardada com o seu e-mail, para você não precisar responder de novo quando entrar no programa. O seu contato serve só para avisar das vagas do Prumo. No programa, o acesso é por login, e você pode apagar tudo o que guardar lá quando quiser.",
      },
      {
        pergunta: "Se eu contar que uso, alguém vai ser avisado?",
        resposta:
          "Não. A Margem não avisa ninguém: nem família, nem polícia, nem serviço de saúde.",
      },
      {
        pergunta: "E se eu estiver mal agora?",
        resposta:
          AVISO_TELEFONES,
        link: { rotulo: "Ver ajuda", href: "/prumo/ajuda-agora" },
      },
    ],
  },
];

export function LpPrumo() {
  // Com as vagas abertas, o primário é o diagnóstico e o "Escolher meu valor" vira secundário, só no desktop
  // (no celular o botão fixo no rodapé já é o diagnóstico).
  const botoesAbertas = (
    <>
      <Button tamanho="medium" href={HREF_DIAGNOSTICO}>
        {CTA}
      </Button>
      <Button variante="secondary" tamanho="medium" href={HREF_CHECKOUT} className="familia-lp-so-desktop">
        {CTA_VALOR}
      </Button>
    </>
  );
  // Fora da barra fixa, no celular, só o "Escolher meu valor" (o diagnóstico já está na barra).
  const botoesAbertasBloco = (
    <>
      <Button tamanho="medium" href={HREF_DIAGNOSTICO} className="familia-lp-so-desktop">
        {CTA}
      </Button>
      <Button variante="secondary" tamanho="medium" href={HREF_CHECKOUT}>
        {CTA_VALOR}
      </Button>
    </>
  );
  const ctaDoBloco = (
    <AlternarVagasPrumo
      fechadas={
        <div className="familia-lp-cta-bloco">
          <Button tamanho="medium" href={HREF_DIAGNOSTICO}>
            {CTA}
          </Button>
        </div>
      }
      abertas={<div className="familia-lp-cta-bloco familia-lp-cta-dupla">{botoesAbertasBloco}</div>}
    />
  );
  return (
    <div className="familia-lp">
      <Rastrear evento="prumo_lp_vista" />

      <BlocoComImagem variante="topo" imagem={IMAGENS_PRUMO.topo}>
        <p className="text-small-regular familia-lp-rotulo">Prumo · um programa da Margem</p>
        <h1 className="familia-lp-titulo-topo">Diminuir, dar um tempo ou parar: quem decide o caminho é você.</h1>
        <p className="text-medium-regular">{DESCRICAO_PRUMO}</p>
        <AlternarVagasPrumo
          fechadas={
            <div className="familia-lp-cta-topo">
              <Button tamanho="medium" href={HREF_DIAGNOSTICO}>
                {CTA}
              </Button>
            </div>
          }
          abertas={
            <div className="familia-lp-cta-topo familia-lp-cta-dupla">{botoesAbertasBloco}</div>
          }
        />
      </BlocoComImagem>

      <section className="familia-lp-secao">
        <h2 className="home-secao-titulo">Para quem é o Prumo</h2>
        <ActionRow className="pathway-list">
          {CAMINHOS.map((caminho) => (
            <CardHomeHeader
              key={caminho.titulo}
              titulo={caminho.titulo}
              descricao={caminho.texto}
              icone={caminho.icone}
              href={caminho.href}
              acao="Fazer diagnóstico grátis"
            />
          ))}
        </ActionRow>
      </section>

      <section className="familia-lp-faixa-verde">
        <div className="familia-lp-secao">
          <h2 className="home-secao-titulo">Como funciona</h2>
          <ActionRow className="pathway-list">
            {PASSOS.map((passo) => (
              <CardHomeHeader key={passo.titulo} titulo={passo.titulo} descricao={passo.texto} icone={passo.icone} acao={null} />
            ))}
          </ActionRow>
          {ctaDoBloco}
        </div>
      </section>

      <section className="familia-lp-aprender">
        <Marquee frases={APRENDIZADOS} imagens={IMAGENS_PRUMO.marquee} ordens={ORDENS_MARQUEE} />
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

      {/* Amostra do conteúdo. Sem botão e sem ícone. */}
      <section className="familia-lp-secao">
        <h2 className="home-secao-titulo">Um exemplo do que você treina</h2>
        <p className="text-medium-regular">Depois de usar mais do que queria, é comum pensar:</p>
        <p className="text-large familia-lp-amostra-frase">&ldquo;Já usei um pouco mesmo, agora tanto faz. Estraguei tudo.&rdquo;</p>
        <p className="text-medium-regular">No programa, você treina pensar assim:</p>
        <p className="text-large familia-lp-amostra-frase familia-lp-amostra-frase-destaque">
          &ldquo;Usei mais do que queria hoje. Eu paro aqui, e amanhã volto ao meu combinado.&rdquo;
        </p>
        <p className="text-medium-regular">
          O primeiro pensamento empurra para continuar usando. O segundo ajuda a parar por ali.
        </p>
      </section>

      <section className="familia-lp-secao familia-lp-grade familia-lp-grade-2">
        <BlocoComImagem variante="bloco" imagem={IMAGENS_PRUMO.semJulgamento}>
          <CardHeader
            title="Sem julgamento"
            description="Para começar, você não precisa dizer que tem um problema nem prometer que vai parar."
          />
        </BlocoComImagem>
        <BlocoComImagem variante="bloco" imagem={IMAGENS_PRUMO.privacidade}>
          <CardHeader
            title="Sua privacidade"
            description="Ninguém precisa saber que você está aqui. Suas respostas são guardadas com criptografia, e as deste aparelho você pode apagar quando quiser."
          />
        </BlocoComImagem>
        {ctaDoBloco}
      </section>

      <section className="familia-lp-secao">
        <div className="familia-lp-modulos-cabecalho">
          <h2 className="home-secao-titulo">{`As ${MODULOS_PRUMO.length} semanas`}</h2>
          <p className="text-medium-regular">A próxima semana abre a cada 7 dias, contando do dia em que você começou. Para abrir, termine os 4 passos da atual.</p>
        </div>
        <div className="familia-lp-grade familia-lp-grade-4 familia-lp-grade-eixos">
          {MODULOS_PRUMO.map((modulo) => (
            <CardsLp
              key={modulo.numero}
              icone={<span className="label-small-medium familia-texto-suave">Semana {modulo.numero}</span>}
              titulo={modulo.titulo}
              texto={modulo.descricao}
            />
          ))}
        </div>
        {ctaDoBloco}
      </section>

      <section className="familia-lp-secao">
        <AlternarVagasPrumo fechadas={<VagasPrumo variante="lp" />} abertas={<OfertaPrumo variante="lp" />} />
      </section>

      <section className="familia-lp-secao">
        <h2 className="home-secao-titulo">Perguntas frequentes</h2>
        {GRUPOS_FAQ.map((grupo) => (
          <div key={grupo.titulo} className="familia-lp-faq">
            <h3 className="header-small familia-lp-faq-subtitulo">{grupo.titulo}</h3>
            {grupo.perguntas.map((item) =>
              item.pergunta === PERGUNTA_VAGAS_ENCERRADAS ? (
                <AlternarVagasPrumo
                  key={item.pergunta}
                  fechadas={<PerguntaFaq item={item} />}
                  abertas={<PerguntaFaq item={PERGUNTA_VAGAS_ABERTAS} />}
                />
              ) : (
                <PerguntaFaq key={item.pergunta} item={item} />
              ),
            )}
          </div>
        ))}
      </section>

      {/* Fixo no rodapé no celular; no desktop fica aqui, no fim. */}
      <div className="familia-lp-cta-barra">
        <AlternarVagasPrumo
          fechadas={
            <Button tamanho="medium" larguraTotal href={HREF_DIAGNOSTICO}>
              {CTA}
            </Button>
          }
          abertas={<div className="familia-lp-cta-dupla">{botoesAbertas}</div>}
        />
      </div>
    </div>
  );
}
