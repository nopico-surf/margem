"use client";

import { track } from "@/lib/mixpanel";

// Sem nenhum dado da pessoa: só de onde o clique veio.
export function clicarCanalPrumo(origem: "lp" | "resultado" | "faq") {
  track("prumo_canal_whatsapp_clicado", { origem });
  window.dataLayer?.push({ event: "prumo_canal_whatsapp" });
}
