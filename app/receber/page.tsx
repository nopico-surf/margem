import type { Metadata } from "next";
import { ReceberCliente } from "./ReceberCliente";

// Página que o profissional abre pelo link pessoal (/receber#{codigo_receber}, coluna link_receber) pra cadastrar onde recebe o
// pagamento das consultas: cria a subconta dele no Asaas e guarda a chave Pix do repasse. O código vai
// depois do "#" pra não chegar ao servidor nem aos logs, como no /plano. Sem medição (lib/sem-medicao.ts).
export const metadata: Metadata = {
  title: "Receber pela Margem",
  robots: { index: false, follow: false },
};

export default function ReceberPage() {
  return <ReceberCliente />;
}
