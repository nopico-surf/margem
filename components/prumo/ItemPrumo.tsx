import type { ReactNode } from "react";
import Link from "next/link";
import { IconeFeito } from "@/components/icons";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { TEXTOS_PAINEL_PRUMO } from "@/lib/prumo/painel";

// Linha clicável do programa do Prumo, como o `.item` do protótipo (docs/prumo/prototipo-painel.html): bolinha
// numerada (✓ quando feito), rótulo pequeno acima do título, título, apoio e um texto à direita ("Editar", "›").
// `naoIniciado` escreve "Não iniciado" abaixo do título e do apoio, em texto simples (21/12/2026).
// Estados: `feito` (bolinha cheia), `atual` (borda destacada) e `bloqueado` (cinza, sem clique).
// `selo` é o do que vale continuar fazendo mesmo depois de feito (o diário), num Badge primário (23/12/2026).
type ItemPrumoProps = {
  titulo: ReactNode;
  rotulo?: ReactNode;
  apoio?: ReactNode;
  numero?: ReactNode;
  aside?: ReactNode;
  // Ação de editar, adicionar ou cadastrar: botão transparente sem padding lateral, abaixo do texto (22/12/2026).
  acao?: string;
  // O que a pessoa preenche para este item, dentro do mesmo cartão (só em item com `acao`).
  abaixo?: ReactNode;
  feito?: boolean;
  atual?: boolean;
  bloqueado?: boolean;
  naoIniciado?: boolean;
  selo?: string | null;
  // Frase curta no mesmo estilo do "Não iniciado" (ex.: "Abre na semana 4").
  aviso?: string | null;
  href?: string;
  onClick?: () => void;
};

export function ItemPrumo({ titulo, rotulo, apoio, numero, aside, acao, abaixo, feito, atual, bloqueado, naoIniciado, selo, aviso, href, onClick }: ItemPrumoProps) {
  const conteudo = (
    <>
      {numero !== undefined && <span className="prumo-item-n label-medium-medium">{feito ? <IconeFeito /> : numero}</span>}
      <span className="prumo-item-texto">
        {rotulo && <span className="label-small-medium familia-texto-suave">{rotulo}</span>}
        <span className="label-medium-medium">{titulo}</span>
        {apoio && <span className="text-small-regular familia-texto-suave">{apoio}</span>}
        {naoIniciado && !feito && <span className="text-small-regular prumo-nao-iniciado">{TEXTOS_PAINEL_PRUMO.naoIniciado}</span>}
        {aviso && <span className={`text-small-regular ${bloqueado ? "familia-texto-suave" : "prumo-nao-iniciado"}`}>{aviso}</span>}
        {selo && <Badge>{selo}</Badge>}
        {acao && (
          <span className="prumo-item-acao">
            <Button variante="transparent" tamanho="medium" semPadding onClick={onClick}>
              {acao}
            </Button>
          </span>
        )}
        {abaixo && <span className="prumo-item-abaixo">{abaixo}</span>}
      </span>
      {aside && <span className="prumo-item-aside label-small-medium">{aside}</span>}
    </>
  );
  const dados = { className: "prumo-item", "data-feito": feito ? "true" : undefined, "data-atual": atual ? "true" : undefined, "data-bloqueado": bloqueado ? "true" : undefined };
  // Bloqueado com href só acontece na conta de teste: aparece cinza e abre, para ver o que o cliente vê.
  if (acao) return <div {...dados}>{conteudo}</div>;
  if (!href && (bloqueado || !onClick)) return <div {...dados}>{conteudo}</div>;
  if (href) return <Link {...dados} href={href}>{conteudo}</Link>;
  return <button {...dados} type="button" onClick={onClick}>{conteudo}</button>;
}
