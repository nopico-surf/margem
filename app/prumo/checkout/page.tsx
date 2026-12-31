import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PRUMO_GRATUITO } from "@/lib/prumo/config";
import { hrefComecar } from "@/lib/prumo/entrada";
import { CheckoutPrumo } from "./CheckoutPrumo";

// Checkout do Prumo (fila docs/prumo/P2-P4-fila.md, P4-T02): valor, valor da sessão (com acompanhamento), dados
// para o Pix, Pix e confirmação, uma etapa por tela. O plano vem de ?plano=programa|acompanhamento (a oferta da LP
// e do resultado leva para cá); sem ele, a primeira etapa é a escolha do plano. Exige conta com login.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function CheckoutPrumoPage() {
  if (PRUMO_GRATUITO) redirect(hrefComecar("link_antigo"));
  return <CheckoutPrumo />;
}
