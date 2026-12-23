"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GlifoAutoAwesome, GlifoRoute, GlifoWaves, GlifoWbSunny } from "@/components/icons/glifos";
import { HREF_PAINEL_PRUMO } from "@/lib/prumo/config";

// Barra de baixo do programa do Prumo (redesenho do painel, etapa 2): 4 lugares, sempre os mesmos. Só aparece nas
// quatro telas de entrada, para não ficar por cima de formulário, passo a passo ou leitura. Sem faixa fixa de
// "Estou com vontade agora": a vontade é um lugar da barra como os outros. Ícones já existentes em
// components/icons/glifos.tsx, de traço (o de Vontade não é coração, de propósito). A aba ativa tem pílula atrás do ícone.
const ABAS = [
  { id: "hoje", rotulo: "Hoje", href: HREF_PAINEL_PRUMO, Icone: GlifoWbSunny },
  { id: "programa", rotulo: "Programa", href: `${HREF_PAINEL_PRUMO}/semanas`, Icone: GlifoRoute },
  { id: "vontade", rotulo: "Vontade", href: `${HREF_PAINEL_PRUMO}/vontade`, Icone: GlifoWaves },
  { id: "ferramentas", rotulo: "Ferramentas", href: `${HREF_PAINEL_PRUMO}/ferramentas`, Icone: GlifoAutoAwesome },
] as const;

export function BarraAbasPrumo() {
  const caminho = (usePathname() ?? "").replace(/\/$/, "");
  const aba = ABAS.find((item) => item.href === caminho);
  if (!aba) return null;

  return (
    <nav className="prumo-abas" aria-label="Partes do programa">
      <ul className="prumo-abas-lista">
        {ABAS.map(({ id, rotulo, href, Icone }) => (
          <li key={id}>
            <Link href={href} className="prumo-aba" aria-current={id === aba.id ? "page" : undefined}>
              <span className="prumo-aba-icone">
                <Icone size={24} />
              </span>
              <span className="text-small-regular">{rotulo}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
