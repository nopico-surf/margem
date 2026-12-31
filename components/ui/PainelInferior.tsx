"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { traco } from "@/lib/icones-traco";

// Figma: ainda não existe como componente (só as instâncias soltas nas telas de /bem-vindo). Nome
// proposto: `painel-inferior`, com a propriedade `variant` = cookies, continuar.
//
// Fica fixo embaixo, entra subindo e sai descendo. Quando `visivel` é false ele continua no DOM,
// mas fora da tela e inerte, senão a saída não teria animação.
//
// No `cookies` não tem X: fechar é escolher. O que cada botão faz (gravar o consentimento ou
// só fechar sem gravar) é decidido pela tela, não por este componente.
//
// `gravacao` é o `cookies` do Prumo: mesmo desenho, com o aviso da gravação de tela.
//
// Os handlers são opcionais só para a galeria /ui, que é componente de servidor e não passa função.
//
// O `continuar` só existe no mobile: no desktop o botão está dentro da própria página. Quando a ação
// salva algo, aceita `desabilitado`, `carregando` e a frase de `erro`, mostrada acima do botão.
//
// O `pix` é a barra da tela "Seus dados para o Pix" (Figma: Experiência do produto, 1537:36746):
// uma linha de texto com o valor total e o botão Gerar Pix, que carrega sem aceitar segundo clique.
// Como o `continuar`, só existe no mobile: no desktop o valor e o botão ficam dentro da página
// (1545:40601).
//
// O `concluido` é a aba de "módulo concluído" do programa /familia: sobe até uns 70% da tela, com o
// check se desenhando, o título, uma frase de incentivo, o aviso de quando chega o próximo módulo e um
// só botão (`hrefIr`). Atrás dela entra um fundo escurecido; tocar nele ou apertar Esc chama `onFechar`.
// Existe no mobile e no desktop.
type PainelInferiorProps = { visivel: boolean } & (
  | { variante: "cookies"; onAceitar?: () => void; onRecusar?: () => void; onVerDados?: () => void }
  | { variante: "gravacao"; onAceitar?: () => void; onRecusar?: () => void }
  | { variante: "continuar"; onContinuar?: () => void; texto?: string; desabilitado?: boolean; carregando?: boolean; erro?: string }
  | { variante: "pix"; texto: string; onGerar?: () => void; carregando?: boolean }
  | { variante: "concluido"; titulo: string; apoio: string; aviso?: string; rotuloIr: string; hrefIr: string; onFechar?: () => void }
);

// Aviso da gravação no Prumo (31/12/2026, texto do Gemini). A /privacidade diz o mesmo.
const TEXTO_GRAVACAO =
  "Só gravamos a tela, os toques e a rolagem se você aceitar, para ver onde fica difícil e melhorar o programa. Os textos ficam escondidos, mas pelo lugar do toque pode dar para imaginar a opção escolhida. Parte do processamento é fora do Brasil. Sempre registramos telas abertas e botões tocados, sem o que você escreve ou responde. Se recusar, você usa o Prumo do mesmo jeito.";
const ROTULO_RECUSAR_GRAVACAO = "Usar sem gravação";
const ROTULO_ACEITAR_GRAVACAO = "Aceitar gravação";

// Check do `concluido`: o mesmo desenho do GlifoCheckCircle (grade 24, traço redondo), em 96 px, com
// o círculo e o check se desenhando um depois do outro (pathLength 1 e dash, ver painel-inferior.css).
function CheckAnimado() {
  return (
    <span className="painel-inferior-check" aria-hidden="true">
      <svg width={96} height={96} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={traco(96)} strokeLinecap="round" strokeLinejoin="round">
        <path className="painel-inferior-check-circulo" pathLength={1} d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0" />
        <path className="painel-inferior-check-marca" pathLength={1} d="M8 12.2l2.8 2.8L16 9.5" />
      </svg>
      <i className="painel-inferior-faisca" />
      <i className="painel-inferior-faisca" />
      <i className="painel-inferior-faisca" />
      <i className="painel-inferior-faisca" />
      <i className="painel-inferior-faisca" />
      <i className="painel-inferior-faisca" />
    </span>
  );
}

export function PainelInferior(props: PainelInferiorProps) {
  const { visivel } = props;
  const onFechar = props.variante === "concluido" ? props.onFechar : undefined;

  // Esc fecha a aba de concluído.
  useEffect(() => {
    if (!visivel || !onFechar) return;
    const aoApertar = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") onFechar();
    };
    window.addEventListener("keydown", aoApertar);
    return () => window.removeEventListener("keydown", aoApertar);
  }, [visivel, onFechar]);

  if (props.variante === "concluido") {
    return (
      <>
        <div className="painel-inferior-fundo" data-visivel={visivel ? "true" : "false"} onClick={props.onFechar} aria-hidden="true" />
        <div
          className="painel-inferior"
          data-variante="concluido"
          data-visivel={visivel ? "true" : "false"}
          inert={!visivel}
          role="dialog"
          aria-modal="true"
          aria-label={props.titulo}
        >
          <div className="painel-inferior-cartao">
            <CheckAnimado />
            <div className="painel-inferior-conclusao">
              <h2 className="header-medium">{props.titulo}</h2>
              <p className="text-large">{props.apoio}</p>
              {props.aviso && <p className="text-medium-regular painel-inferior-aviso">{props.aviso}</p>}
            </div>
            <Button tamanho="medium" larguraTotal href={props.hrefIr}>
              {props.rotuloIr}
            </Button>
          </div>
        </div>
      </>
    );
  }

  return (
    <div
      className="painel-inferior"
      data-variante={props.variante === "gravacao" ? "cookies" : props.variante}
      data-visivel={visivel ? "true" : "false"}
      inert={!visivel}
      {...(props.variante === "cookies" || props.variante === "gravacao" ? { role: "dialog", "aria-label": "Dados e cookies" } : {})}
    >
      <div className="painel-inferior-cartao">
        {props.variante === "cookies" ? (
          <>
            <div className="painel-inferior-texto">
              <p>
                Medimos de forma anônima o uso da Margem, independentemente do seu consentimento. Para criar
                orientações personalizadas, processamos suas interações usando inteligência artificial. Como isso
                pode envolver dados sensíveis e processamento parcialmente fora do Brasil, só fazemos isso se você
                aceitar. Essas informações, sem identificação, também podem apoiar pesquisas públicas. Se não
                aceitar, você pode continuar navegando pela Margem sem receber orientações personalizadas.
              </p>
            </div>
            <div className="painel-inferior-acoes">
              <Button tamanho="medium" larguraTotal variante="transparent" onClick={props.onVerDados}>
                Ver como a gente cuida dos seus dados
              </Button>
              <div className="painel-inferior-acoes">
                <Button tamanho="medium" larguraTotal variante="secondary" onClick={props.onRecusar}>
                  Navegar sem personalização
                </Button>
                <Button tamanho="medium" larguraTotal onClick={props.onAceitar}>
                  Aceitar personalização
                </Button>
              </div>
            </div>
          </>
        ) : props.variante === "gravacao" ? (
          <>
            <div className="painel-inferior-texto">
              <p>{TEXTO_GRAVACAO}</p>
            </div>
            <div className="painel-inferior-acoes">
              <Button tamanho="medium" larguraTotal variante="transparent" href="/privacidade">
                Ver como a gente cuida dos seus dados
              </Button>
              <div className="painel-inferior-acoes">
                <Button tamanho="medium" larguraTotal variante="secondary" onClick={props.onRecusar}>
                  {ROTULO_RECUSAR_GRAVACAO}
                </Button>
                <Button tamanho="medium" larguraTotal onClick={props.onAceitar}>
                  {ROTULO_ACEITAR_GRAVACAO}
                </Button>
              </div>
            </div>
          </>
        ) : props.variante === "pix" ? (
          <>
            <p className="painel-inferior-total">{props.texto}</p>
            <Button tamanho="medium" larguraTotal onClick={props.onGerar} carregando={props.carregando}>
              Gerar Pix
            </Button>
          </>
        ) : (
          <>
            {props.erro && (
              <p className="text-small-regular familia-erro" role="alert">
                {props.erro}
              </p>
            )}
            <Button tamanho="medium" larguraTotal onClick={props.onContinuar} disabled={props.desabilitado} carregando={props.carregando}>
              {props.texto ?? "Continuar"}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
