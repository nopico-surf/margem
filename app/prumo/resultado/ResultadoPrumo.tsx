"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { diagnosticoAbreResultado, type Respostas } from "@/lib/prumo/diagnostico";
import { lerRespostasPrumo } from "@/lib/prumo/respostas-cliente";
import { montarResultadoPrumo, type ResultadoPrumo as Resultado } from "@/lib/prumo/resultado";
import type { ProfissionalCadastrado } from "@/lib/supabase";
import { trackPrumo } from "@/lib/prumo/eventos";
import { recarregarSemGtm } from "@/lib/sem-medicao";
import { ResultadoPrumoVisao } from "./ResultadoPrumoVisao";

// Lê as respostas do aparelho e monta o resultado no navegador (fila P1, T04). Sem diagnóstico
// completo, volta para o diagnóstico. O evento do Mixpanel vai sem propriedade nenhuma.
export function ResultadoPrumo({ blocos, profissionais }: { blocos: Record<string, string[]>; profissionais?: ProfissionalCadastrado[] }) {
  const router = useRouter();
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [respostas, setRespostas] = useState<Respostas | null>(null);
  const visto = useRef(false);

  useEffect(() => {
    if (recarregarSemGtm()) return;
    const respostas = lerRespostasPrumo();
    if (!diagnosticoAbreResultado(respostas)) {
      router.replace("/prumo/diagnostico");
      return;
    }
    setRespostas(respostas);
    setResultado(montarResultadoPrumo(respostas, new Map(Object.entries(blocos))));
    if (!visto.current) {
      visto.current = true;
      trackPrumo("prumo_resultado_visto");
    }
  }, [blocos, router]);

  if (!resultado || !respostas) return <EsqueletoFamilia variante="resultado" />;
  return <ResultadoPrumoVisao resultado={resultado} respostas={respostas} profissionais={profissionais} />;
}
