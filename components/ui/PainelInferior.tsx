"use client";

import { useEffect, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { traco } from "@/lib/icones-traco";

// Figma: ainda não existe como componente (só as instâncias soltas nas telas de /bem-vindo). Nome
// proposto: `painel-inferior`, com a propriedade `variant` = cookies, continuar.
//
// Fica fixo embaixo, entra subindo e sai descendo. Quando `visivel` é false ele continua no DOM,
// mas fora da tela e inerte, senão a saída não teria animação.
//
// No `cookies` há dois momentos: `abertura` é o aviso curto da primeira visita (só medição, botão
// "Entendi"); `uso` pede o aceite quando a pessoa tenta conversar. Não tem X: fechar é escolher. O que cada botão faz (gravar o consentimento ou
// só fechar sem gravar) é decidido pela tela, não por este componente.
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
  | {
      variante: "cookies";
      momento?: "abertura" | "uso";
      onEntendi?: () => void;
      onAceitar?: () => void;
      onRecusar?: () => void;
      onVerDados?: () => void;
    }
  | { variante: "continuar"; onContinuar?: () => void; texto?: string; desabilitado?: boolean; carregando?: boolean; erro?: string }
  | { variante: "pix"; texto: string; onGerar?: () => void; carregando?: boolean }
  | { variante: "concluido"; titulo: string; apoio: string; aviso?: string; rotuloIr: string; hrefIr: string; onIr?: () => void; onFechar?: () => void; botoes?: ReactNode }
);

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

  // No aviso da abertura, tocar fora vale como "Entendi". O toque segue para onde foi (captura sem barrar);
  // rolar a tela não é toque.
  const onEntendi = props.variante === "cookies" && props.momento === "abertura" ? props.onEntendi : undefined;
  useEffect(() => {
    if (!visivel || !onEntendi) return;
    const aoTocar = (evento: MouseEvent) => {
      if (evento.target instanceof Element && !evento.target.closest(".painel-inferior")) onEntendi();
    };
    document.addEventListener("click", aoTocar, true);
    return () => document.removeEventListener("click", aoTocar, true);
  }, [visivel, onEntendi]);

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
            {props.botoes ?? (
              <Button tamanho="medium" larguraTotal {...(props.onIr ? { onClick: props.onIr } : { href: props.hrefIr })}>
                {props.rotuloIr}
              </Button>
            )}
          </div>
        </div>
      </>
    );
  }

  return (
    <div
      className="painel-inferior"
      data-variante={props.variante}
      data-visivel={visivel ? "true" : "false"}
      inert={!visivel}
      {...(props.variante === "cookies" ? { role: "dialog", "aria-label": "Dados e cookies" } : {})}
    >
      <div className="painel-inferior-cartao">
        {props.variante === "cookies" ? (
          <>
            <div className="painel-inferior-texto">
              <p>
                {props.momento === "abertura"
                  ? "Medimos o uso do site sem identificar você."
                  : "Para responder, uma IA lê o que você contar aqui. Sem seu nome, isso pode ajudar pesquisas."}
              </p>
            </div>
            <div className="painel-inferior-acoes">
              {props.momento === "abertura" ? (
                <Button tamanho="medium" larguraTotal onClick={props.onEntendi}>
                  Entendi
                </Button>
              ) : (
                <>
                  <Button tamanho="medium" larguraTotal onClick={props.onAceitar}>
                    Aceitar personalização
                  </Button>
                  <Button tamanho="medium" larguraTotal variante="secondary" onClick={props.onRecusar}>
                    Navegar sem personalização
                  </Button>
                </>
              )}
              <Button tamanho="medium" larguraTotal variante="transparent" onClick={props.onVerDados}>
                Ver como a gente cuida dos seus dados
              </Button>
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
