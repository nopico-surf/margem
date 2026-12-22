"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GlifoAutoAwesome, GlifoCalendarToday, GlifoCheckCircle, GlifoMotionPhotosPaused } from "@/components/icons/glifos";
import { HREF_PAINEL_PRUMO } from "@/lib/prumo/config";

// Barra de baixo do programa do Prumo (redesenho do painel, etapa 2): 4 lugares, sempre os mesmos. Só aparece nas
// quatro telas de entrada, para não ficar por cima de formulário, passo a passo ou leitura. Sem faixa fixa de
// "Estou com vontade agora": a vontade é um lugar da barra como os outros. Ícones já existentes em
// components/icons/glifos.tsx (o de Vontade não é coração, de propósito).
const ABAS = [
  { id: "hoje", rotulo: "Hoje", href: HREF_PAINEL_PRUMO, Icone: GlifoCheckCircle },
  { id: "programa", rotulo: "Programa", href: `${HREF_PAINEL_PRUMO}/semanas`, Icone: GlifoCalendarToday },
  { id: "vontade", rotulo: "Vontade", href: `${HREF_PAINEL_PRUMO}/vontade`, Icone: GlifoMotionPhotosPaused },
  { id: "ferramentas", rotulo: "Ferramentas", href: `${HREF_PAINEL_PRUMO}/ferramentas`, Icone: GlifoAutoAwesome },
] as const;

export function BarraAbasPrumo() {
  const caminho = (usePathname() ?? "").replace(/\/$/, "");
  const aba = ABAS.find((item) => item.href === caminho);
  if (!aba) return null;

  return (
    <nav className="prumo-abas" aria-label="Programa">
      <ul className="prumo-abas-lista">
        {ABAS.map(({ id, rotulo, href, Icone }) => (
          <li key={id}>
            <Link href={href} className="prumo-aba" aria-current={id === aba.id ? "page" : undefined}>
              <Icone size={24} />
              <span className="text-small-regular">{rotulo}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
