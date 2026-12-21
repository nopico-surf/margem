import type { Metadata } from "next";
import { FerramentasPrumo } from "./FerramentasPrumo";

// Ferramentas do programa (redesenho do painel, etapa 2): o hub agrupado, sempre aberto, sem esperar a semana do
// módulo de cada uma. O acesso é conferido pelo hook da tela e pela rota de cada ferramenta.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function FerramentasPrumoPage() {
  return <FerramentasPrumo />;
}
