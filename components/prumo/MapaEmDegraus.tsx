import { Badge } from "@/components/ui/Badge";

// Mapa do uso em degraus (resultado do Prumo): o que vem antes, o que o uso resolve, o que cobra, nesta
// ordem, em cartões empilhados. Não existe no Figma: autorizado pelo fundador em 21/12/2026. Composição do
// cartão da família e do Badge, sem estado (só leitura). Cada degrau mostra as escolhas da pessoa em chips
// neutros (Badge secondary): nada de vermelho para o custo, o mapa descreve e não julga.
// Degrau sem chip não aparece.

export type DegrauDoMapa = { titulo: string; itens: string[] };

export function MapaEmDegraus({ degraus, rotulo }: { degraus: DegrauDoMapa[]; rotulo: string }) {
  const visiveis = degraus.filter((degrau) => degrau.itens.length > 0);
  if (visiveis.length === 0) return null;

  return (
    <ol className="mapa-degraus" aria-label={rotulo}>
      {visiveis.map((degrau) => (
        <li key={degrau.titulo} className="mapa-degraus-item">
          <div className="familia-cartao">
            <h3 className="header-small">{degrau.titulo}</h3>
            <div className="familia-chips">
              {degrau.itens.map((item) => (
                <Badge key={item} color="secondary">
                  {item}
                </Badge>
              ))}
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
