import type { Metadata } from "next";
import { ConfiguracoesPrumo } from "./ConfiguracoesPrumo";

// Configurações do programa do Prumo (fila P3, T16): meta, modo discreto, avisos, IA, baixar e apagar. Tudo no cliente.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function ConfiguracoesPrumoPage() {
  return <ConfiguracoesPrumo />;
}
