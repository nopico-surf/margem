import type { ReactNode } from "react";
import { ProgressBar } from "@/components/ui/ProgressBar";

// Formato único do progresso por passos (Prumo, 21/12/2026, autorizado): o texto "Passo n de N" em cima e a
// barra embaixo. `contexto` vem antes, ex.: "Semana 1 · Passo 2 de 5". `texto` troca a frase inteira
// ("Semana 3 de 8", "Pergunta 2 de 12"), `valor` deixa a barra andar em fração (semana com passos feitos) e
// `acao` põe um botão à direita do texto (o "Passos" do módulo).
export type ProgressoPassoProps = {
  atual: number;
  total: number;
  contexto?: string;
  texto?: string;
  valor?: number;
  neutra?: boolean;
  acao?: ReactNode;
  className?: string;
};

export function ProgressoPasso({ atual, total, contexto, texto, valor, neutra, acao, className }: ProgressoPassoProps) {
  const frase = texto ?? `Passo ${atual} de ${total}`;
  const completo = contexto ? `${contexto} · ${frase}` : frase;
  return (
    <div className={["progresso-passo", className].filter(Boolean).join(" ")}>
      <div className="progresso-passo-topo">
        <p className="label-small-medium familia-texto-suave" role="status">
          {completo}
        </p>
        {acao}
      </div>
      <ProgressBar atual={valor ?? atual} total={total} rotulo={completo} neutra={neutra} />
    </div>
  );
}
