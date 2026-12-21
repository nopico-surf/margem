import { GlifoArrowBack } from "@/components/icons/glifos";
import { ProgressoPasso, type ProgressoPassoProps } from "@/components/ui/ProgressoPasso";

// Topo de toda tela com passos do Prumo (21/12/2026, autorizado): a seta de voltar à esquerda, na mesma linha da
// barra de progresso. Só compõe o que já existia, o .familia-pergunta-topo com o .familia-voltar e o ProgressoPasso.
// Com a barra na tela, o CSS esconde a seta do header (app/familia.css), então a tela nunca tem duas setas.
// Sem `atual` e `total` fica só a seta, que o CSS esconde (quem volta é a seta do header).
type TopoComProgressoProps = Partial<ProgressoPassoProps> & {
  onVoltar: () => void;
  rotuloVoltar: string;
};

export function TopoComProgresso({ onVoltar, rotuloVoltar, atual, total, ...progresso }: TopoComProgressoProps) {
  return (
    <div className="familia-pergunta-topo">
      <button className="familia-voltar" type="button" aria-label={rotuloVoltar} onClick={onVoltar}>
        <GlifoArrowBack size={24} />
      </button>
      {atual !== undefined && total !== undefined && <ProgressoPasso atual={atual} total={total} {...progresso} />}
    </div>
  );
}
