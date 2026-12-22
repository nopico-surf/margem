"use client";

import { useRouter } from "next/navigation";
import { GlifoArrowBack } from "@/components/icons/glifos";
import { voltarPrumo } from "@/lib/prumo/voltar";

// Botão de voltar das telas do programa do Prumo (redesenho do painel, etapa 4): o mesmo botão, no mesmo lugar,
// com o nome de para onde leva. Reaproveita a classe .familia-voltar que as outras telas já usam.
export function VoltarPrumo({ href, rotulo }: { href: string; rotulo: string }) {
  const router = useRouter();
  return (
    <div className="familia-pergunta-topo">
      <button className="familia-voltar" type="button" aria-label={rotulo} onClick={() => voltarPrumo(router.push, href)}>
        <GlifoArrowBack size={24} />
      </button>
    </div>
  );
}
