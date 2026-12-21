import type { ReactNode } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { TEXTOS_PAINEL_PRUMO } from "@/lib/prumo/painel";

// Linha clicável do programa do Prumo, como o `.item` do protótipo (docs/prumo/prototipo-painel.html): bolinha
// numerada (✓ quando feito), rótulo pequeno acima do título, título, apoio e um texto à direita ("Editar", "›").
// `naoIniciado` põe o selo amarelo "Não iniciado" no lugar do texto da direita (21/12/2026).
// Estados: `feito` (bolinha cheia), `atual` (borda destacada) e `bloqueado` (cinza, sem clique).
type ItemPrumoProps = {
  titulo: ReactNode;
  rotulo?: ReactNode;
  apoio?: ReactNode;
  numero?: ReactNode;
  aside?: ReactNode;
  feito?: boolean;
  atual?: boolean;
  bloqueado?: boolean;
  naoIniciado?: boolean;
  href?: string;
  onClick?: () => void;
};

export function ItemPrumo({ titulo, rotulo, apoio, numero, aside, feito, atual, bloqueado, naoIniciado, href, onClick }: ItemPrumoProps) {
  const conteudo = (
    <>
      {numero !== undefined && <span className="prumo-item-n label-medium-medium">{feito ? "✓" : numero}</span>}
      <span className="prumo-item-texto">
        {rotulo && <span className="label-small-medium familia-texto-suave">{rotulo}</span>}
        <span className="label-medium-medium">{titulo}</span>
        {apoio && <span className="text-small-regular familia-texto-suave">{apoio}</span>}
      </span>
      {naoIniciado && !feito ? (
        <span className="prumo-item-aside label-small-medium">
          <Badge color="warning">{TEXTOS_PAINEL_PRUMO.naoIniciado}</Badge>
        </span>
      ) : (
        aside && <span className="prumo-item-aside label-small-medium">{aside}</span>
      )}
    </>
  );
  const dados = { className: "prumo-item", "data-feito": feito ? "true" : undefined, "data-atual": atual ? "true" : undefined, "data-bloqueado": bloqueado ? "true" : undefined };
  if (bloqueado || (!href && !onClick)) return <div {...dados}>{conteudo}</div>;
  if (href) return <Link {...dados} href={href}>{conteudo}</Link>;
  return <button {...dados} type="button" onClick={onClick}>{conteudo}</button>;
}
