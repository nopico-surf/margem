import { GlifoArrowBack } from "@/components/icons/glifos";
import { ProgressoPasso, type ProgressoPassoProps } from "@/components/ui/ProgressoPasso";

// Topo de toda tela com passos do Prumo (21/12/2026, autorizado): a seta de voltar, a barra e o "n/N" numa linha só,
// com o contexto (ex.: "Semana 1") em cima. Só compõe o que já existia, o .familia-voltar e o ProgressoPasso.
// Com a barra na tela, o CSS esconde a seta do header (app/familia.css), então a tela nunca tem duas setas.
// Sem `atual` e `total` fica só a seta, que o CSS esconde (quem volta é a seta do header).
type TopoComProgressoProps = Partial<ProgressoPassoProps> & {
  onVoltar: () => void;
  rotuloVoltar: string;
};

export function TopoComProgresso({ onVoltar, rotuloVoltar, atual, total, ...progresso }: TopoComProgressoProps) {
  const seta = (
    <button className="familia-voltar" type="button" aria-label={rotuloVoltar} onClick={onVoltar}>
      <GlifoArrowBack size={24} />
    </button>
  );
  if (atual === undefined || total === undefined) return <div className="familia-pergunta-topo">{seta}</div>;
  return <ProgressoPasso atual={atual} total={total} {...progresso} antes={seta} className="familia-topo-progresso" />;
}
