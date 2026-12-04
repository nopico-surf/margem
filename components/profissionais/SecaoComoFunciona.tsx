import type { ReactNode } from "react";
import { CardHomeHeader } from "@/components/app/CardHomeHeader";
import { CardsLp } from "@/components/bem-vindo/CardsLp";
import { ActionRow } from "@/components/conversa/ActionRow";
import { CardHeader } from "@/components/conversa/CardHeader";
import { BlocoComImagem } from "@/components/familia/BlocoComImagem";
import { IconeAgendarWhatsapp } from "@/components/icons";
import { GlifoFactCheck, GlifoForum, GlifoPsychology } from "@/components/icons/glifos";
import { Accordion } from "@/components/ui/Accordion";
import { Button } from "@/components/ui/Button";
import { Marquee } from "@/components/ui/Marquee";
import {
  ALEM_DO_USO,
  ANTES_DA_PRIMEIRA_SESSAO,
  CANNABIS,
  COMO_FUNCIONA,
  COMPARATIVO,
  FONTES,
  FUNCIONA,
  NEM_TUDO_E_DOENCA,
  PRIVACIDADE,
  SEM_JULGAMENTO,
  SEM_PAGAR,
  SE_CONHECER,
  SUBTITULO_NA_PSICOLOGIA,
  SUBTITULO_NA_PSIQUIATRIA,
  TITULO_FONTES,
  VALOR,
  type ItemTexto,
  type Link,
} from "@/lib/profissionais/como-funciona";
import { FaqProfissionais } from "./FaqProfissionais";

// "Como funciona" abaixo da lista em /profissionais e /profissionais/psiquiatras. Componente de
// servidor, pra o texto sair inteiro no HTML. Blocos A1 a A14 de docs/profissionais/como-funciona-conteudo.md,
// no ritmo da LP do Fôlego. Os textos moram em lib/profissionais/como-funciona.ts.

// Mesma cor dos ícones dos cards de caminho da home. O do WhatsApp não recebe cor por propriedade: a
// dele vem do CSS (.profissionais-como-funciona .pathway-icon).
const COR_DO_ICONE = "var(--colors-brand-primary-700)";

// Um ícone por passo, na ordem de COMO_FUNCIONA.passos. Os passos do perfil usam os mesmos.
export const ICONES_DOS_PASSOS: ReactNode[] = [
  <GlifoPsychology key="escolher" className="pathway-icon familia-icone-compensado" color={COR_DO_ICONE} />,
  <IconeAgendarWhatsapp key="whatsapp" className="pathway-icon" />,
  <GlifoForum key="sessao" className="pathway-icon" color={COR_DO_ICONE} />,
  <GlifoFactCheck key="valor" className="pathway-icon" color={COR_DO_ICONE} />,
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

export function SecaoComoFunciona() {
  return (
    <section id="como-funciona" className="profissionais-como-funciona">
      {/* A1 */}
      <section className="familia-lp-faixa-verde">
        <div className="familia-lp-secao">
          <div className="familia-lp-modulos-cabecalho">
            <p className="text-small-regular profissionais-como-claro">{COMO_FUNCIONA.rotulo}</p>
            <h2 className="home-secao-titulo">{COMO_FUNCIONA.titulo}</h2>
          </div>
          <p className="text-medium-regular profissionais-como-claro">{COMO_FUNCIONA.texto}</p>
          <ActionRow className="pathway-list">
            {COMO_FUNCIONA.passos.map((passo, indice) => (
              <CardHomeHeader
                key={passo.titulo}
                titulo={passo.titulo}
                descricao={passo.texto}
                icone={ICONES_DOS_PASSOS[indice]}
                acao={null}
              />
            ))}
          </ActionRow>
          <Botoes botoes={COMO_FUNCIONA.botoes} />
        </div>
      </section>

      {/* A2 */}
      <section className="familia-lp-secao">
        <h2 className="home-secao-titulo">{VALOR.titulo}</h2>
        <p className="text-large">{VALOR.itens.join(" · ")}</p>
        <Accordion titulo={VALOR.rotuloLink}>
          <Paragrafos textos={VALOR.painel.paragrafos} />
        </Accordion>
      </section>

      {/* A3 */}
      <section className="familia-lp-secao">
        <h2 className="home-secao-titulo">{FUNCIONA.titulo}</h2>
        <p className="text-medium-regular">{FUNCIONA.texto}</p>
        <div className="familia-lp-grade">
          {FUNCIONA.cards.map((card) => (
            <article key={card.titulo} className="profissionais-como-card">
              <h3 className="header-small">{card.titulo}</h3>
              {/* O card-header "cartao" respeita as quebras de linha, então os parágrafos vão juntos. */}
              <CardHeader variante="cartao" title={SUBTITULO_NA_PSICOLOGIA} description={card.psicologia.join("\n\n")} />
              <CardHeader variante="cartao" title={SUBTITULO_NA_PSIQUIATRIA} description={card.psiquiatria.join("\n\n")} />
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

      {/* A4 */}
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

      {/* A5 */}
      <section className="familia-lp-secao">
        <h2 className="home-secao-titulo">{CANNABIS.titulo}</h2>
        <p className="text-medium-regular">{CANNABIS.texto}</p>
        <GradeDeCards cards={[...CANNABIS.cards, ...CANNABIS.complementos]} />
        <p className="text-medium-regular">{CANNABIS.fecho}</p>
      </section>

      {/* A6 */}
      <section className="familia-lp-secao">
        <h2 className="home-secao-titulo">{ALEM_DO_USO.titulo}</h2>
        <Paragrafos textos={ALEM_DO_USO.paragrafos} />
        <GradeDeCards cards={ALEM_DO_USO.cards} />
      </section>

      {/* A7 */}
      <section className="familia-lp-secao">
        <h2 className="home-secao-titulo">{NEM_TUDO_E_DOENCA.titulo}</h2>
        <p className="text-medium-regular">{NEM_TUDO_E_DOENCA.texto}</p>
        <ListaComNome itens={NEM_TUDO_E_DOENCA.itens} />
        <Paragrafos textos={NEM_TUDO_E_DOENCA.paragrafos} />
      </section>

      {/* A8 */}
      <section className="familia-lp-aprender">
        <Marquee frases={SE_CONHECER.faixa} />
        <div className="familia-lp-secao">
          <h2 className="home-secao-titulo">{SE_CONHECER.titulo}</h2>
          <p className="text-medium-regular">{SE_CONHECER.texto}</p>
          <GradeDeCards cards={SE_CONHECER.cards} />
        </div>
      </section>

      {/* A9 e A10 */}
      <section className="familia-lp-secao familia-lp-grade familia-lp-grade-2">
        <BlocoComImagem variante="bloco">
          <CardHeader title={SEM_JULGAMENTO.titulo} description={SEM_JULGAMENTO.texto} />
        </BlocoComImagem>
        <BlocoComImagem variante="bloco">
          <CardHeader title={PRIVACIDADE.titulo} description={PRIVACIDADE.texto} />
        </BlocoComImagem>
        <Botoes botoes={PRIVACIDADE.botoes} />
      </section>

      {/* A11 */}
      <section className="familia-lp-secao">
        <h2 className="home-secao-titulo">{SEM_PAGAR.titulo}</h2>
        <ListaComNome itens={SEM_PAGAR.itens} />
        <div className="familia-exercicio-acoes">
          <Button variante="transparent" href={SEM_PAGAR.link.href}>
            {SEM_PAGAR.link.rotulo}
          </Button>
        </div>
      </section>

      {/* A12 */}
      <section className="familia-lp-secao">
        <h2 className="home-secao-titulo">{ANTES_DA_PRIMEIRA_SESSAO.titulo}</h2>
        <ul className="profissionais-como-lista text-medium-regular">
          {ANTES_DA_PRIMEIRA_SESSAO.itens.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      {/* A13 */}
      <FaqProfissionais />

      {/* A14 */}
      <div className="familia-lp-secao">
        <Accordion titulo={TITULO_FONTES}>
          <ol className="profissionais-como-lista text-small-regular">
            {FONTES.map((fonte) => (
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
