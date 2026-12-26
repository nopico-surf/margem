"use client";

import { useRouter } from "next/navigation";
import { DadosPrivacidadeModal } from "@/components/protecao-de-dados/DadosPrivacidadeModal";
import { track } from "@/lib/mixpanel";
import { voltarTela } from "@/lib/voltar";

export default function PrivacidadePage() {
  const router = useRouter();

  function voltar(origem: "x" | "botao_fechar") {
    track("politica_dados_fechada", { origem });
    voltarTela(router, "/inicio");
  }

  return (
    <main className="dados-page">
      <DadosPrivacidadeModal onClose={voltar} />
    </main>
  );
}