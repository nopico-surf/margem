import type { Metadata } from "next";
import { PlanoSegurancaCliente } from "./PlanoSegurancaCliente";

// Plano de segurança (fila N13, T09). Abre sem compra e sem conta. Tudo no cliente: o plano é da pessoa
// logada e passa pela rota /api/familia/plano-seguranca. Fora do mapa do site e sem indexação.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function PlanoSegurancaPage() {
  return <PlanoSegurancaCliente />;
}
