import type { Metadata } from "next";
import { GostaPrumo } from "./GostaPrumo";

// O que te faz bem (fila docs/prumo/P2-P4-fila.md, P3-T13).
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function GostaPrumoPage() {
  return <GostaPrumo />;
}
