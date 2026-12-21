import { Children, type ReactNode } from "react";
import { ActionRow } from "@/components/conversa/ActionRow";

// Avisos do Prumo lado a lado, num trilho que arrasta (21/12/2026, autorizado). Com um aviso só, ele ocupa a
// largura toda; com mais de um, cada um tem a largura de um cartão e o resto aparece cortado na borda, para
// mostrar que dá para arrastar. O arrasto com mouse é o do ActionRow (no toque vale o scroll nativo).
export function CarrosselAvisos({ children }: { children: ReactNode }) {
  const avisos = Children.toArray(children).filter(Boolean);
  if (avisos.length === 0) return null;
  if (avisos.length === 1) return <div className="prumo-avisos prumo-avisos-unico">{avisos[0]}</div>;
  return (
    <ActionRow className="prumo-avisos">
      {avisos.map((aviso, indice) => (
        <div key={indice} className="prumo-aviso">
          {aviso}
        </div>
      ))}
    </ActionRow>
  );
}
