"use client";

// Vagas do Prumo (fila P4, T01): chave PRUMO_VAGAS_ABERTAS e a saída do time (?vagas=1 e ?vagas=0), no mesmo
// padrão de lib/familia/vagas.ts, com o sentido invertido: no Fôlego o cookie tira do modo vagas; aqui o
// cookie abre as vagas.

import { useEffect, useState } from "react";
import { COOKIE_TESTE_VAGAS_PRUMO, PRUMO_VAGAS_ABERTAS } from "@/lib/prumo/config";
import { HOST_LOCAL } from "@/lib/host-local";

const NOVENTA_DIAS_EM_SEGUNDOS = 90 * 24 * 60 * 60;

// Na carga do módulo, antes de qualquer redirect apagar a query da URL.
function sincronizarCookieDeTeste() {
  if (typeof window === "undefined") return;
  try {
    const valor = new URLSearchParams(window.location.search).get("vagas");
    if (valor !== "0" && valor !== "1") return;
    const idade = valor === "1" ? NOVENTA_DIAS_EM_SEGUNDOS : 0;
    const seguro = HOST_LOCAL.test(window.location.hostname) ? "" : "; Secure";
    document.cookie = `${COOKIE_TESTE_VAGAS_PRUMO}=1; path=/; max-age=${idade}; SameSite=Lax${seguro}`;
  } catch {}
}

sincronizarCookieDeTeste();

// No servidor ou com erro: na dúvida, vale a chave.
export function vagasAbertas(): boolean {
  if (PRUMO_VAGAS_ABERTAS) return true;
  try {
    return document.cookie.split(";").some((cookie) => cookie.trim().startsWith(`${COOKIE_TESTE_VAGAS_PRUMO}=`));
  } catch {
    return PRUMO_VAGAS_ABERTAS;
  }
}

// Para telas que renderizam no servidor: começa com a chave (igual no servidor e no primeiro render do
// navegador) e confere o cookie de teste depois de montar.
export function useVagasAbertas(): boolean {
  const [abertas, setAbertas] = useState(PRUMO_VAGAS_ABERTAS);
  useEffect(() => {
    setAbertas(vagasAbertas());
  }, []);
  return abertas;
}
