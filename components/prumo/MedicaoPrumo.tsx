"use client";

import { useEffect, useState } from "react";
import { PainelInferior } from "@/components/ui/PainelInferior";
import { gravarTela } from "@/lib/mixpanel";
import { trackPrumo } from "@/lib/prumo/eventos";
import { destinoDoLink, guardarEscolhaGravacao, lerEscolhaGravacao, nomeDoBotao, type EscolhaGravacao } from "@/lib/prumo/gravacao";

const TOCAVEL = 'a[href], button, [role="radio"], [role="checkbox"], [role="switch"]';

// Em todas as telas do /prumo: pede o aceite da gravação (painel de baixo), grava quem aceitou e registra cada
// botão ou link tocado. A gravação para quando a pessoa sai do Prumo.
export function MedicaoPrumo() {
  // undefined até ler o aparelho, para o painel não piscar para quem já escolheu.
  const [escolha, setEscolha] = useState<EscolhaGravacao | null | undefined>(undefined);

  useEffect(() => {
    queueMicrotask(() => setEscolha(lerEscolhaGravacao()));
  }, []);

  useEffect(() => {
    if (escolha !== "sim") return;
    gravarTela(true);
    return () => gravarTela(false);
  }, [escolha]);

  useEffect(() => {
    const aoTocar = (evento: MouseEvent) => {
      const alvo = evento.target instanceof Element ? evento.target.closest<HTMLElement>(TOCAVEL) : null;
      if (!alvo) return;
      const href = alvo.getAttribute("href");
      let botao = nomeDoBotao(alvo.getAttribute("aria-label") ?? alvo.textContent ?? "");
      // Link sem nome na lista vai pelo destino, sem dizer qual profissional.
      if (botao === "outro" && href) botao = destinoDoLink(href, window.location.origin).replace(/^\/profissionais\/.+/, "/profissionais");
      trackPrumo("prumo_toque", { tela: window.location.pathname, botao: botao.slice(0, 80) });
    };
    document.addEventListener("click", aoTocar, true);
    return () => document.removeEventListener("click", aoTocar, true);
  }, []);

  const escolher = (nova: EscolhaGravacao) => {
    guardarEscolhaGravacao(nova);
    setEscolha(nova);
    trackPrumo("prumo_gravacao_escolhida", { aceitou: nova === "sim" });
  };

  return <PainelInferior visivel={escolha === null} variante="gravacao" onAceitar={() => escolher("sim")} onRecusar={() => escolher("nao")} />;
}
