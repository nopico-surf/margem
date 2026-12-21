"use client";

import { useState } from "react";
import { TopoComProgresso } from "@/components/prumo/TopoComProgresso";
import { DiasDaMeta } from "@/components/familia/DiasDaMeta";
import { EscalaNota } from "@/components/familia/EscalaNota";
import { alternarDiaFeito, TEXTOS_ESCALA, TEXTOS_META } from "@/lib/familia/escala";

// Dias da meta tocáveis (painel e meta salva): marca e desmarca hoje e os dias que já passaram; dia futuro responde "Esse dia ainda não chegou.".
export function DiasDaMetaGaleria() {
  const semanaInicio = "2026-11-09";
  const [feitos, setFeitos] = useState<string[]>(["2026-11-10"]);
  return (
    <DiasDaMeta
      dias={["ter", "qui"]}
      diasFeitos={feitos}
      semanaInicio={semanaInicio}
      hoje="2026-11-10"
      onAlternar={(data) => setFeitos((atual) => alternarDiaFeito({ semana_inicio: semanaInicio, dias_feitos: atual }, data, "2026-11-10") ?? atual)}
    />
  );
}

// Estados da escala de nota na galeria: sem nota, com nota (tocável) e a versão 0 a 10 da confiança.
export function EscalaNotaGaleria() {
  const [nota, setNota] = useState<number | null>(4);
  const [confianca, setConfianca] = useState<number | null>(null);
  return (
    <>
      <EscalaNota minimo={1} maximo={10} valor={null} onEscolher={() => {}} rotulo="Sem nota" legendaMinimo={TEXTOS_ESCALA.legendaMin} legendaMaximo={TEXTOS_ESCALA.legendaMax} />
      <EscalaNota minimo={1} maximo={10} valor={nota} onEscolher={setNota} rotulo={TEXTOS_ESCALA.pergunta} legendaMinimo={TEXTOS_ESCALA.legendaMin} legendaMaximo={TEXTOS_ESCALA.legendaMax} />
      <EscalaNota minimo={0} maximo={10} valor={confianca} onEscolher={setConfianca} rotulo={TEXTOS_META.confiancaPergunta} />
    </>
  );
}

// Topo de tela com passos do Prumo: a seta de voltar na mesma linha da barra de progresso.
export function TopoComProgressoGaleria() {
  return <TopoComProgresso onVoltar={() => undefined} rotuloVoltar="Voltar" atual={2} total={5} contexto="Semana 1" />;
}
