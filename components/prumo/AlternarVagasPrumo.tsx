"use client";

import type { ReactNode } from "react";
import { useVagasAbertas } from "@/lib/prumo/vagas";

// Fila P4, T01: a LP do Prumo é de servidor e estática, então quem escolhe entre o bloco de vagas encerradas e
// o de vagas abertas (chave ou cookie de teste) é este envoltório de navegador. Só o escolhido monta, então os
// eventos dele só disparam quando aparece.
export function AlternarVagasPrumo({ fechadas, abertas }: { fechadas: ReactNode; abertas: ReactNode }) {
  return useVagasAbertas() ? abertas : fechadas;
}
