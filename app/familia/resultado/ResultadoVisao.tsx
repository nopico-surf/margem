"use client";

import { Fragment, useState } from "react";
import { GlifoContentCopy } from "@/components/icons/glifos";
import { CardProfissionais } from "@/components/conversa/CardProfissionais";
import type { ProfissionalCadastrado } from "@/lib/supabase";
import { ContatosEmergencia } from "@/components/familia/ContatosEmergencia";
import { OfertaPrograma } from "@/components/familia/OfertaPrograma";
import { VagasEncerradas } from "@/components/familia/VagasEncerradas";
import { ActionButton } from "@/components/ui/ActionButton";
import { Button } from "@/components/ui/Button";
import { aplicarApelido, ROTULO_PROBLEMA } from "@/lib/familia/diagnostico";
import { TEXTOS_AUTOLESAO_PESSOA, type Resultado } from "@/lib/familia/resultado";
import { track } from "@/lib/mixpanel";

// O desenho da página de resultado (briefing, seção 6), separado de onde os dados vêm: a página real
// busca o diagnóstico da conta; a de exemplo (só no localhost) monta com as respostas do aparelho.
// Ordem: acolhimento, alerta de risco da pessoa (só com pessoa_autolesao_alerta), a seu favor e ponto de atenção, primeira conversa (ou segurança), um passo
// pra você, avisos e, no fim, o banner de oferta ou o módulo 1. O banner (briefing 01, variação b) vem
// depois dos avisos e, em modo de segurança, depois do cartão de segurança, nunca antes. Sem
// `modulosDaOferta` (quem já comprou, ou a página de exemplo), entra "Começar o módulo 1" no lugar.
// `profissionais`: lista dos carrosséis (aviso de álcool diário e contatos de emergência).
// `modoVagas` (fila N14): no lugar da oferta entra "Vagas encerradas".
export function ResultadoVisao({
  resultado,
  apelido,
  modulosDaOferta = null,
  modoVagas = false,
  profissionais,
}: {
  resultado: Resultado;
  apelido: string;
  modulosDaOferta?: string[] | null;
  modoVagas?: boolean;
  profissionais?: ProfissionalCadastrado[];
}) {
  const [copiado, setCopiado] = useState(false);
  const t = (texto: string) => aplicarApelido(texto, apelido);
  const conversa = resultado.conversa;

  async function copiarRoteiro() {
    if (!conversa) return;
    const texto = [t(conversa.abertura), ...conversa.frasesUteis.map(t)].join("\n\n");
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      track("roteiro_copiado");
    } catch {}
  }

  return (
    <>
      {/* Abertura da página, com mais peso que as seções: título grande e faixa verde-clara de ponta
          a ponta (a mesma cor do topo da /inicio). */}
      <section className="familia-secao familia-resultado-topo">
        <h1 className="header-large">Seu mapa da situação</h1>
        <p className="text-large">{resultado.acolhimento.map(t).join(" ")}</p>
      </section>

      {/* Alerta de risco da pessoa (fila N15, T02): antes de tudo, logo depois do acolhimento, também em
          safety_mode. Os botões de ligar no estilo dos contatos de emergência (ActionButton). */}
      {resultado.alertaAutolesao && (
        <section className="familia-secao">
          <div className="familia-cartao familia-cartao-alerta">
            {resultado.alertaAutolesao.map((paragrafo) => (
              <p key={paragrafo} className="text-large">
                {t(paragrafo)}
              </p>
            ))}
            <div className="familia-acoes">
              <ActionButton label={TEXTOS_AUTOLESAO_PESSOA.ligar192} icon="phone" href="tel:192" />
              <ActionButton label={TEXTOS_AUTOLESAO_PESSOA.ligar188} icon="phone" href="tel:188" />
              <Button variante="secondary" tamanho="small" href="/profissionais">
                {TEXTOS_AUTOLESAO_PESSOA.verPsicologo}
              </Button>
            </div>
          </div>
        </section>
      )}

      <section className="familia-secao">
        <h2 className="header-medium">O que joga a seu favor</h2>
        <ul className="familia-lista text-large">
          {resultado.aSeuFavor.map((item) => (
            <li key={item}>{t(item)}</li>
          ))}
        </ul>
        <div className="familia-cartao familia-cartao-alerta">
          <h3 className="header-small">Ponto de atenção</h3>
          <p className="text-large">{t(resultado.pontoDeAtencao)}</p>
        </div>
      </section>

      {conversa ? (
        <section className="familia-secao">
          <div id="primeira-conversa" className="familia-cartao familia-cartao-destaque">
            <h2 className="header-medium">Sua primeira conversa</h2>
            <h3 className="header-small">{t("Quando conversar com {{apelido}}")}</h3>
            <p className="text-large">{t(conversa.quando)}</p>
            <h3 className="header-small">Para começar a conversa</h3>
            <p className="familia-fala text-large">{t(conversa.abertura)}</p>
            <h3 className="header-small">Frases úteis para a conversa</h3>
            {conversa.frasesUteis.map((frase) => (
              <p key={frase} className="familia-fala text-large">
                {t(frase)}
              </p>
            ))}
            <Button variante="secondary" tamanho="small" onClick={copiarRoteiro}>
              <GlifoContentCopy size={20} />
              {copiado ? "Roteiro copiado" : "Copiar o roteiro da conversa"}
            </Button>
            <h3 className="header-small">O que evitar na conversa</h3>
            <ul className="familia-lista text-large">
              {conversa.evite.map((item) => (
                <li key={item}>{t(item)}</li>
              ))}
            </ul>
            <h3 className="header-small">{t("Se {{apelido}} reagir mal")}</h3>
            <p className="text-large">{t(conversa.seReagirMal.orientacao)}</p>
            {conversa.seReagirMal.frase && <p className="familia-fala text-large">{t(conversa.seReagirMal.frase)}</p>}
            {/* A porta do treino grátis (briefing 01b, item 2): quem não comprou faz um treino inteiro, com
                retorno. Quem decide se pode é a rota do simulador. */}
            <p className="text-medium-regular familia-texto-suave">Dá para treinar esta conversa antes, de graça, sem compromisso.</p>
            <Button variante="secondary" tamanho="small" href="/familia/programa/simulador/primeira-conversa">
              Treinar o meu roteiro
            </Button>
          </div>
        </section>
      ) : (
        <section className="familia-secao">
          <header className="familia-titulo">
            <h2 className="header-medium">Sua segurança vem primeiro</h2>
            <p className="text-large">{t(resultado.seguranca ?? "")}</p>
          </header>
          <ContatosEmergencia profissionais={profissionais} />
        </section>
      )}

      {/* Em cartão: no fundo branco do resultado, solto, ele parecia desconectado do resto. */}
      <section className="familia-secao">
        <div className="familia-cartao">
          <h2 className="header-small">Um passo para você</h2>
          <p className="text-large">{t(resultado.umPasso)}</p>
        </div>
      </section>

      <section className="familia-secao">
        {resultado.avisos.map((aviso) => (
          <Fragment key={aviso.problema}>
            <div className="familia-variacao">
              <span className="label-small-medium">{ROTULO_PROBLEMA[aviso.problema]}</span>
              <p className="text-large">{t(aviso.texto)}</p>
            </div>
            {/* Álcool diário: só psiquiatras, logo abaixo do aviso. A consulta é pra quem bebe, não pro
                familiar: título e mensagem do WhatsApp são os padrões, sem "para mim". */}
            {aviso.psiquiatra && profissionais && (
              <CardProfissionais
                profissionais={profissionais}
                variante="home"
                especialidades={["psiquiatra"]}
                id={`familia-profissionais-aviso-${aviso.problema}`}
                origem="familia-resultado"
              />
            )}
          </Fragment>
        ))}
      </section>

      {/* Quem não comprou: o banner é o botão principal (briefing 01b). Quem comprou: o módulo 1. */}
      {modulosDaOferta ? (
        <section className="familia-secao">
          {modoVagas ? (
            <VagasEncerradas variante="resultado" apelido={apelido} modulos={modulosDaOferta} seguranca={!conversa} />
          ) : (
            <OfertaPrograma variante="resultado" apelido={apelido} modulos={modulosDaOferta} seguranca={!conversa} />
          )}
        </section>
      ) : (
        <section className="familia-secao">
          <Button tamanho="medium" larguraTotal href="/familia/programa/modulo/1">
            Começar o módulo 1
          </Button>
        </section>
      )}
    </>
  );
}
