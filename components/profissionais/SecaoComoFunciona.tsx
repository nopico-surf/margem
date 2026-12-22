import type { ReactNode } from "react";
import { CardHomeHeader } from "@/components/app/CardHomeHeader";
import { CardsLp } from "@/components/bem-vindo/CardsLp";
import { ActionRow } from "@/components/conversa/ActionRow";
import { CardHeader } from "@/components/conversa/CardHeader";
import { IconeAgendarWhatsapp } from "@/components/icons";
import { GlifoFactCheck, GlifoForum, GlifoPsychology } from "@/components/icons/glifos";
import { Accordion } from "@/components/ui/Accordion";
import { Button } from "@/components/ui/Button";
import {
  alemDoUsoPara,
  ANTES_DA_PRIMEIRA_SESSAO,
  antesDaPrimeiraSessaoPara,
  CANNABIS,
  comoFuncionaPara,
  COMPARATIVO,
  faqPara,
  fontesPara,
  funcionaPara,
  ID_LISTA_PROFISSIONAIS,
  NEM_TUDO_E_DOENCA,
  SE_CONHECER,
  TITULO_FONTES,
  type Especialidade,
  type ItemTexto,
  type Link,
} from "@/lib/profissionais/como-funciona";
import { FaqProfissionais } from "./FaqProfissionais";

// "Como funciona" abaixo da lista em /profissionais e /profissionais/psiquiatras. Componente de
// servidor, pra o texto sair inteiro no HTML. Blocos de docs/profissionais/como-funciona-conteudo.md,
// recortados por especialidade. Escondidos por enquanto (04/12/2026): "Sem julgamento", "Sua privacidade",
// "Se agora nem R$ 75 cabe" e "O valor muda. O cuidado, não." (seguem no arquivo de dados). A faixa
// que corre de "Terapia também é pra se conhecer" saiu dos profissionais. Os textos moram em lib/profissionais/como-funciona.ts.

// Mesma cor dos ícones dos cards de caminho da home. O do WhatsApp não recebe cor por propriedade: a
// dele vem do CSS (.profissionais-como-funciona .pathway-icon).
const COR_DO_ICONE = "var(--colors-brand-primary-700)";

// Um ícone por passo, na ordem dos passos de comoFuncionaPara. Os passos do perfil usam os mesmos.
export const ICONES_DOS_PASSOS: ReactNode[] = [
  <GlifoPsychology key="escolher" className="pathway-icon familia-icone-compensado" size={28} color={COR_DO_ICONE} />,
  <IconeAgendarWhatsapp key="whatsapp" className="pathway-icon" size={28} />,
  <GlifoForum key="sessao" className="pathway-icon" size={28} color={COR_DO_ICONE} />,
  <GlifoFactCheck key="valor" className="pathway-icon" size={28} color={COR_DO_ICONE} />,
];

function Botoes({ botoes }: { botoes: Link[] }) {
  return (
    <div className="profissionais-como-botoes">
      {botoes.map((botao) => (
        <Button key={botao.href} tamanho="medium" href={botao.href}>
          {botao.rotulo}
        </Button>
      ))}
    </div>
  );
}

function GradeDeCards({ cards }: { cards: ItemTexto[] }) {
  return (
    <div className="familia-lp-grade familia-lp-grade-eixos">
      {cards.map((card) => (
        <CardsLp key={card.titulo} icone={null} titulo={card.titulo} texto={card.texto} />
      ))}
    </div>
  );
}

function Paragrafos({ textos }: { textos: string[] }) {
  return textos.map((texto) => (
    <p key={texto} className="text-medium-regular">
      {texto}
    </p>
  ));
}

function ListaComNome({ itens }: { itens: ItemTexto[] }) {
  return (
    <ul className="profissionais-como-lista text-medium-regular">
      {itens.map((item) => (
        <li key={item.titulo}>
          <strong>{item.titulo}:</strong> {item.texto}
        </li>
      ))}
    </ul>
  );
}

export function SecaoComoFunciona({ especialidade }: { especialidade: Especialidade }) {
  const psicologia = especialidade === "psicologo";
  const como = comoFuncionaPara(especialidade);
  const funciona = funcionaPara(especialidade);
  const alemDoUso = alemDoUsoPara(especialidade);
  // Nesta tela o botão volta pro começo da lista, em vez de recarregar a própria rota.
  const botoes = como.botoes.map((botao) => ({ ...botao, href: `#${ID_LISTA_PROFISSIONAIS}` }));
  // Só no desktop (.familia-lp-cta-bloco): no celular a BarraVerProfissionais já fica fixa.
  const botaoEntreSecoes = (
    <div className="familia-lp-cta-bloco">
      <Button tamanho="medium" href={botoes[0].href}>
        {botoes[0].rotulo}
      </Button>
    </div>
  );

  return (
    <section id="como-funciona" className="profissionais-como-funciona">
      {/* A1 */}
      <section className="familia-lp-secao">
        <h2 className="home-secao-titulo">{como.titulo}</h2>
        <p className="text-medium-regular">{como.texto}</p>
        <ActionRow className="pathway-list">
          {como.passos.map((passo, indice) => (
            <CardHomeHeader
              key={passo.titulo}
              titulo={passo.titulo}
              descricao={passo.texto}
              icone={ICONES_DOS_PASSOS[indice]}
              acao={null}
            />
          ))}
        </ActionRow>
        <Botoes botoes={botoes} />
      </section>

      {/* A13 */}
      <FaqProfissionais grupos={faqPara(especialidade)} entreGrupos={botaoEntreSecoes} />
      {botaoEntreSecoes}

      {/* A3 */}
      <section className="familia-lp-secao">
        <h2 className="home-secao-titulo">{funciona.titulo}</h2>
        <p className="text-medium-regular">{funciona.texto}</p>
        <div className="familia-lp-grade">
          {funciona.cards.map((card) => (
            <article key={card.titulo} className="profissionais-como-card">
              <h3 className="header-small">{card.titulo}</h3>
              {/* O card-header "cartao" respeita as quebras de linha, então os parágrafos vão juntos. */}
              <CardHeader variante="cartao" title={funciona.subtitulo} description={card.paragrafos.join("\n\n")} />
              {card.link && (
                <div className="familia-exercicio-acoes">
                  <Button variante="transparent" href={card.link.href}>
                    {card.link.rotulo}
                  </Button>
                </div>
              )}
            </article>
          ))}
        </div>
      </section>
      {botaoEntreSecoes}

      {/* A5 */}
      {!psicologia && (
        <section className="familia-lp-secao">
          <h2 className="home-secao-titulo">{CANNABIS.titulo}</h2>
          <p className="text-medium-regular">{CANNABIS.texto}</p>
          <GradeDeCards cards={[...CANNABIS.cards, ...CANNABIS.complementos]} />
          <p className="text-medium-regular">{CANNABIS.fecho}</p>
        </section>
      )}
      {!psicologia && botaoEntreSecoes}

      {/* A6 */}
      <section className="familia-lp-secao">
        <h2 className="home-secao-titulo">{alemDoUso.titulo}</h2>
        <Paragrafos textos={alemDoUso.paragrafos} />
        <GradeDeCards cards={alemDoUso.cards} />
      </section>
      {botaoEntreSecoes}

      {/* A7 e A8, sobre terapia */}
      {psicologia && (
        <>
          <section className="familia-lp-secao">
            <h2 className="home-secao-titulo">{NEM_TUDO_E_DOENCA.titulo}</h2>
            <p className="text-medium-regular">{NEM_TUDO_E_DOENCA.texto}</p>
            <ListaComNome itens={NEM_TUDO_E_DOENCA.itens} />
            <Paragrafos
              textos={NEM_TUDO_E_DOENCA.paragrafos.map((texto) =>
                texto.replace("o psicólogo ou o psiquiatra ajudam", "o psicólogo ajuda"),
              )}
            />
          </section>
          {botaoEntreSecoes}

          <section className="familia-lp-secao">
            <h2 className="home-secao-titulo">{SE_CONHECER.titulo}</h2>
            <p className="text-medium-regular">{SE_CONHECER.texto}</p>
            <GradeDeCards cards={SE_CONHECER.cards} />
          </section>
          {botaoEntreSecoes}
        </>
      )}

      {/* A12 */}
      <section className="familia-lp-secao">
        <h2 className="home-secao-titulo">{ANTES_DA_PRIMEIRA_SESSAO.titulo}</h2>
        <ul className="profissionais-como-lista text-medium-regular">
          {antesDaPrimeiraSessaoPara(especialidade).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      {botaoEntreSecoes}

      {/* A4, logo acima das fontes (ajuste de 04/12/2026) */}
      <section className="familia-lp-secao">
        <h2 className="home-secao-titulo">{COMPARATIVO.titulo}</h2>
        <div className="familia-lp-grade familia-lp-grade-2">
          {(["psicologo", "psiquiatra"] as const).map((coluna, indice) => (
            <article key={coluna} className="cards-lp">
              <h3 className="header-small">{COMPARATIVO.colunas[indice]}</h3>
              <dl className="profissionais-como-definicoes">
                {COMPARATIVO.linhas.map((linha) => (
                  <div key={linha.rotulo}>
                    <dt className="text-small-bold">{linha.rotulo}</dt>
                    <dd className="text-medium-regular">{linha[coluna]}</dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
        </div>
        <Paragrafos textos={COMPARATIVO.paragrafos} />
      </section>
      {botaoEntreSecoes}

      {/* A14 */}
      <div className="familia-lp-secao">
        <Accordion titulo={TITULO_FONTES}>
          <ol className="profissionais-como-lista text-small-regular">
            {fontesPara(especialidade).map((fonte) => (
              <li key={fonte.url}>
                <a href={fonte.url} target="_blank" rel="noopener noreferrer">
                  {fonte.rotulo}
                </a>
              </li>
            ))}
          </ol>
        </Accordion>
      </div>
    </section>
  );
}
