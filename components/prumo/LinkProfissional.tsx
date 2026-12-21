"use client";

import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import type { Especialidade } from "@/components/conversa/FiltroEspecialidade";
import { rolarAteSecao } from "@/components/ui/SectionJump";
import { lerTrechos } from "@/lib/familia/markdown";

// Menção a médico, psiquiatra ou psicólogo que abre o carrossel de parceiros (Prumo, 21/12/2026, autorizado).
// Com `aoAbrir`, a tela já tem o carrossel e só o liga (e rola até ele). Sem `aoAbrir`, leva ao carrossel do
// painel (/prumo/programa?profissionais=...), que abre sozinho. No texto, a sintaxe é a do markdown do módulo:
// [médico](#profissionais:psiquiatra) e [psicólogo](#profissionais:psicologo).

export const idProfissionaisPrumo = (especialidade: Especialidade) => `prumo-profissionais-${especialidade}`;
export const hrefProfissionaisPrumo = (especialidade: Especialidade) => `/prumo/programa?profissionais=${especialidade}`;

// Espera o carrossel entrar na tela para rolar até ele.
export function rolarAoCarrossel(id: string) {
  window.requestAnimationFrame(() => window.requestAnimationFrame(() => rolarAteSecao(id)));
}

type LinkProfissionalProps = {
  especialidade: Especialidade;
  children: ReactNode;
  aoAbrir?: (especialidade: Especialidade) => void;
};

export function LinkProfissional({ especialidade, children, aoAbrir }: LinkProfissionalProps) {
  if (!aoAbrir) {
    return (
      <Link className="prumo-link-profissional" href={hrefProfissionaisPrumo(especialidade)}>
        {children}
      </Link>
    );
  }
  return (
    <button className="prumo-link-profissional" type="button" onClick={() => aoAbrir(especialidade)}>
      {children}
    </button>
  );
}

// Texto corrido (de um módulo, do resultado ou de um arquivo de textos) com os links acima.
export function TextoComLinks({ texto, aoAbrir }: { texto: string; aoAbrir?: (especialidade: Especialidade) => void }) {
  return (
    <>
      {lerTrechos(texto).map((trecho, indice) => {
        if (trecho.profissional) {
          return (
            <LinkProfissional key={indice} especialidade={trecho.profissional} aoAbrir={aoAbrir}>
              {trecho.texto}
            </LinkProfissional>
          );
        }
        return trecho.negrito ? <strong key={indice}>{trecho.texto}</strong> : <Fragment key={indice}>{trecho.texto}</Fragment>;
      })}
    </>
  );
}
