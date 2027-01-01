"use client";

import { useEffect, useState } from "react";

// Liga e desliga a aba de concluído (PainelInferior variante="concluido") de uma tela do Prumo. Ao sair da tela,
// fecha: a tela fica guardada em memória (cacheComponents) e, sem isto, a aba reapareceria na volta.
export function useAbaConcluida() {
  const [aberta, setAberta] = useState(false);
  useEffect(() => () => setAberta(false), []);
  return { aberta, abrir: () => setAberta(true), fechar: () => setAberta(false) };
}
