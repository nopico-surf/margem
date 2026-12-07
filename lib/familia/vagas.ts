"use client";

// Fôlego com vagas encerradas (fila N14, docs/familia-briefings/N14-fila.md): quem está no modo, a
// saída do time (?vagas=0 e ?vagas=1) e a medição.

import { COOKIE_SAIR_DAS_VAGAS, VAGAS_ENCERRADAS_LIGADO } from "@/lib/familia/config";
import { HOST_LOCAL } from "@/lib/host-local";
import { registrar, track } from "@/lib/mixpanel";

const NOVENTA_DIAS_EM_SEGUNDOS = 90 * 24 * 60 * 60;

// Na carga do módulo, antes de qualquer redirect apagar a query da URL. Mesmo padrão do ?sem_medicao.
function sincronizarSaidaDoTime() {
  if (typeof window === "undefined") return;
  try {
    const valor = new URLSearchParams(window.location.search).get("vagas");
    if (valor !== "0" && valor !== "1") return;
    const idade = valor === "0" ? NOVENTA_DIAS_EM_SEGUNDOS : 0;
    const seguro = HOST_LOCAL.test(window.location.hostname) ? "" : "; Secure";
    document.cookie = `${COOKIE_SAIR_DAS_VAGAS}=1; path=/; max-age=${idade}; SameSite=Lax${seguro}`;
    // Quem saiu do modo para de mandar modo_folego já, sem esperar o resultado ou o checkout.
    if (valor === "0") sincronizarModoNoMixpanel();
  } catch {}
}

sincronizarSaidaDoTime();

// No servidor ou com erro: na dúvida, a compra fica fechada.
export function emModoVagas(): boolean {
  if (!VAGAS_ENCERRADAS_LIGADO) return false;
  try {
    return !document.cookie.split(";").some((cookie) => cookie.trim().startsWith(`${COOKIE_SAIR_DAS_VAGAS}=`));
  } catch {
    return VAGAS_ENCERRADAS_LIGADO;
  }
}

// A superpropriedade fica salva no navegador: precisa ser reescrita com null quando o modo acaba.
export function sincronizarModoNoMixpanel() {
  registrar({ modo_folego: emModoVagas() ? "vagas_encerradas" : null });
}

// Sem nenhum dado da pessoa: só de onde o clique veio.
export function clicarGrupo(origem: "lp" | "resultado" | "checkout" | "faq") {
  track("grupo_whatsapp_clicado", { origem });
  window.dataLayer?.push({ event: "folego_grupo_whatsapp" });
}
