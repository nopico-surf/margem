import type { ReactNode } from "react";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { contagemDaPosicao, type UnidadeDaContagem } from "@/lib/prumo/contagem";

// Formato único do progresso por passos (Prumo, 21/12/2026, autorizado): numa linha só, a seta de voltar (`antes`,
// quando existe), a barra e a contagem "n/N" à direita. Sem seta, some só a seta e o resto fica no mesmo lugar.
// `contexto` vai em cima da linha, ex.: "Semana 1". `valor` deixa a barra andar em fração (semana com passos
// feitos) e `acao` põe um botão à direita do contexto (o "Passos" do módulo). Com `unidade`, o "n/N" dá lugar a
// uma linha embaixo da barra dizendo quanto já foi e quanto falta (01/01/2027).
export type ProgressoPassoProps = {
  atual: number;
  total: number;
  contexto?: string;
  valor?: number;
  neutra?: boolean;
  acao?: ReactNode;
  antes?: ReactNode;
  unidade?: UnidadeDaContagem;
  className?: string;
};

export function ProgressoPasso({ atual, total, contexto, valor, neutra, acao, antes, unidade, className }: ProgressoPassoProps) {
  const contagem = `${atual}/${total}`;
  const rotulo = contexto ? `${contexto}, ${contagem}` : contagem;
  const porExtenso = unidade ? contagemDaPosicao(unidade, atual, total) : null;
  return (
    <div className={["progresso-passo", className].filter(Boolean).join(" ")}>
      {(contexto || acao) && (
        <div className="progresso-passo-topo">
          {contexto ? <p className="label-small-medium familia-texto-suave">{contexto}</p> : <span />}
          {acao}
        </div>
      )}
      <div className="progresso-passo-linha">
        {antes}
        <ProgressBar atual={valor ?? atual} total={total} rotulo={rotulo} neutra={neutra} />
        {!porExtenso && (
          <p className="label-small-medium familia-texto-suave progresso-passo-contagem" role="status">
            {contagem}
          </p>
        )}
      </div>
      {porExtenso && (
        <p className="label-small-medium familia-texto-suave" role="status">
          {porExtenso}
        </p>
      )}
    </div>
  );
}
