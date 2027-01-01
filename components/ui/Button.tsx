"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { aoTocarLinkDoPrograma, ehLinkDoPrograma } from "@/lib/prumo/link-do-programa";
import { Loader } from "./Loader";

// Figma: página Button core, componente `button`.
//
// Eram sete componentes no código (ActionButton, BotaoAgendar, BotaoContinuar,
// BotaoServicosPublicos, BotaoTopicos (saiu com a home de 07/10/2026), mais os dois de ícone) para um único set no Figma. Cada um
// tinha o estilo escrito num CSS diferente, e nenhum tinha hover, foco, pressionado ou carregando.
//
// Aqui estão só os eixos que aparecem em tela. O Figma tem `mode`, `padding` e `function=danger`
// também, mas nenhuma tela usa, e criar abstração para caso que não apareceu é o que o CLAUDE.md
// proíbe. Quando aparecer, acrescenta.

type ButtonProps = {
  children: ReactNode;
  variante?: "primary" | "secondary" | "transparent";
  tamanho?: "xx-small" | "x-small" | "small" | "medium";
  // Canto 999 em vez de 12. No Figma é a propriedade `radius-full`.
  redondo?: boolean;
  larguraTotal?: boolean;
  // Figma: `padding=false`. 2 de padding vertical e nenhum lateral, em qualquer tamanho.
  semPadding?: boolean;
  // Vira <a>. Serve para as ações de recurso, que são link de verdade.
  href?: string;
  alvoExterno?: boolean;
  disabled?: boolean;
  carregando?: boolean;
  className?: string;
  onClick?: () => void;
  "aria-label"?: string;
  // Botão que abre e fecha algo (a lista de passos do módulo do Prumo).
  "aria-expanded"?: boolean;
  // Opção de pergunta de escolha única ou múltipla (diagnóstico do Prumo), com aria-checked.
  role?: "radio" | "checkbox";
};

export function Button({
  children,
  variante = "primary",
  tamanho = "small",
  redondo = false,
  larguraTotal = false,
  semPadding = false,
  href,
  alvoExterno = false,
  disabled = false,
  carregando = false,
  className,
  onClick,
  ...resto
}: ButtonProps) {
  const atributos = {
    className: ["btn", className].filter(Boolean).join(" "),
    "data-variante": variante,
    "data-tamanho": tamanho,
    "data-redondo": String(redondo),
    "data-largura": larguraTotal ? "total" : "conteudo",
    ...(semPadding ? { "data-sem-padding": "true" } : {}),
    ...(carregando ?{ "data-carregando": "true" } : {}),
    ...resto,
  };

  // Carregando (Figma: state=loading): o conteúdo some sem tirar o botão do lugar e o loader fica no
  // centro, de 20 no medium e de 16 nos menores.
  const conteudo = (
    <>
      <span className="btn-conteudo">{children}</span>
      {carregando && (
        <span className="btn-loader">
          <Loader tamanho={tamanho === "medium" ? "medium" : "small"} />
        </span>
      )}
    </>
  );

  if (href && !alvoExterno && ehLinkDoPrograma(href)) {
    return (
      <Link
        {...atributos}
        href={href}
        onClick={(evento) => {
          onClick?.();
          aoTocarLinkDoPrograma(evento, href);
        }}
      >
        {conteudo}
      </Link>
    );
  }

  if (href) {
    return (
      <a {...atributos} href={href} onClick={onClick} {...(alvoExterno ? { target: "_blank", rel: "noreferrer" } : {})}>
        {conteudo}
      </a>
    );
  }

  return (
    <button {...atributos} type="button" disabled={disabled || carregando} onClick={onClick}>
      {conteudo}
    </button>
  );
}
