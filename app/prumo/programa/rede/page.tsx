import type { Metadata } from "next";
import { RedePrumoTela } from "./RedePrumoTela";

// Rede de apoio (fila docs/prumo/P2-P4-fila.md, P3-T13).
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function RedePrumoTelaPage() {
  return <RedePrumoTela />;
}
