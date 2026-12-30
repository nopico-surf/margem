"use client";

// Só o pixel da Meta nas telas do Prumo que não carregam o GTM (ROTA_COM_RESPOSTAS), pedido em 30/12/2026.
// Sai só o PageView: a leitura automática de cliques, botões e textos fica desligada (autoConfig), e o pixel não
// segue a navegação sozinho (disablePushState), para não ver o endereço de telas sem medição. Sem GTM, sem Clarity.

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { HOST_LOCAL } from "@/lib/host-local";
import { permiteAvisarMeta } from "@/lib/meta-conversao";
import { ROTA_COM_RESPOSTAS } from "@/lib/sem-medicao";

const PIXEL_ID = "1123678280124680";
// O pixel manda o endereço inteiro: com e-mail ou código de entrada nele, não sai nada.
const ENDERECO_COM_DADO = /(email|code|token)[^=&#]*=/i;

type Fbq = {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push: Fbq;
  loaded: boolean;
  version: string;
  disablePushState: boolean;
};

function carregarPixel(): Fbq {
  const janela = window as Window & { fbq?: Fbq; _fbq?: Fbq };
  if (janela.fbq) return janela.fbq;
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  } as Fbq;
  Object.assign(fbq, { queue: [], push: fbq, loaded: true, version: "2.0", disablePushState: true });
  janela.fbq = janela._fbq = fbq;
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);
  fbq("set", "autoConfig", false, PIXEL_ID);
  fbq("init", PIXEL_ID);
  return fbq;
}

export function PixelPrumo() {
  const rota = usePathname();

  useEffect(() => {
    if (!ROTA_COM_RESPOSTAS.test(rota)) return;
    if (HOST_LOCAL.test(window.location.hostname) || !permiteAvisarMeta()) return;
    // Quem chegou de uma página com o GTM é recarregado pela própria tela (recarregarSemGtm).
    if (document.querySelector('script[src*="googletagmanager.com/gtm.js"]')) return;
    if (ENDERECO_COM_DADO.test(window.location.search + window.location.hash)) return;
    carregarPixel()("track", "PageView");
  }, [rota]);

  return null;
}
