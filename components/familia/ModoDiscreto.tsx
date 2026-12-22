"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { EVENTO_MODO_DISCRETO, modoDiscretoLigado, rotaComModoDiscreto, SEGUNDOS_FORA_PARA_CAPA } from "@/lib/familia/modo-discreto";

// Modo discreto (fila N13, T10). Ligado, em todas as telas do programa e do plano de segurança: o título da
// aba vira "Anotações", o ícone da aba vira uma folha cinza e uma capa neutra cobre a tela ao abrir e ao voltar
// depois de 30 segundos fora. A capa não tem logo, cor da Margem nem ilustração: tem de passar por um app de notas.
const TITULO = "Anotações";
const ICONE = "/icons/anotacoes.svg";

export function ModoDiscreto() {
  const caminho = usePathname();
  const [ligado, setLigado] = useState(false);
  const [capa, setCapa] = useState(false);
  const valeAqui = rotaComModoDiscreto(caminho ?? "");

  // Lê a preferência na abertura e quando a página de configurações a muda.
  useEffect(() => {
    const ler = () => setLigado(modoDiscretoLigado());
    ler();
    window.addEventListener(EVENTO_MODO_DISCRETO, ler);
    return () => window.removeEventListener(EVENTO_MODO_DISCRETO, ler);
  }, []);

  const ativo = ligado && valeAqui;

  // A capa aparece ao abrir a página, mas não no instante em que a pessoa liga o modo nas configurações.
  useEffect(() => {
    if (modoDiscretoLigado() && rotaComModoDiscreto(window.location.pathname)) setCapa(true);
  }, []);

  useEffect(() => {
    if (!ativo) return;
    let escondidoEm: number | null = null;
    const aoMudarVisibilidade = () => {
      if (document.hidden) escondidoEm = Date.now();
      else if (escondidoEm !== null && Date.now() - escondidoEm >= SEGUNDOS_FORA_PARA_CAPA * 1000) setCapa(true);
    };
    document.addEventListener("visibilitychange", aoMudarVisibilidade);
    return () => document.removeEventListener("visibilitychange", aoMudarVisibilidade);
  }, [ativo]);

  // Título e ícone: o Next reescreve os dois a cada navegação, então um observador reaplica.
  useEffect(() => {
    if (!ativo) return;
    const aplicar = () => {
      if (document.title !== TITULO) document.title = TITULO;
      const icones = document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"], link[rel="shortcut icon"]');
      if (icones.length === 0) {
        const novo = document.createElement("link");
        novo.rel = "icon";
        novo.href = ICONE;
        document.head.appendChild(novo);
      }
      icones.forEach((icone) => {
        if (!icone.getAttribute("href")?.endsWith(ICONE)) {
          icone.setAttribute("href", ICONE);
          icone.removeAttribute("type");
          icone.removeAttribute("sizes");
        }
      });
    };
    aplicar();
    const observador = new MutationObserver(aplicar);
    observador.observe(document.head, { childList: true, subtree: true, characterData: true, attributes: true });
    return () => observador.disconnect();
  }, [ativo, caminho]);

  // No Prumo não há capa: o modo só troca o nome e o ícone da aba.
  if (!ativo || !capa || caminho?.startsWith("/prumo")) return null;

  return (
    <div className="modo-discreto-capa" role="dialog" aria-modal="true" aria-label={TITULO}>
      <h1 className="modo-discreto-titulo">{TITULO}</h1>
      <Button variante="secondary" tamanho="medium" onClick={() => setCapa(false)}>
        Continuar
      </Button>
    </div>
  );
}
