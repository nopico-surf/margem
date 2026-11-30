import type { Metadata } from "next";
import { ApagarContaCliente } from "./ApagarContaCliente";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function ApagarContaPage() {
  return <ApagarContaCliente />;
}
