import type { Metadata } from "next";
import { ConfiguracoesCliente } from "./ConfiguracoesCliente";

// Configurações e privacidade (fila N13, T10): modo discreto, avisos e apagar a conta. Tudo no cliente.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function ConfiguracoesPage() {
  return <ConfiguracoesCliente />;
}
