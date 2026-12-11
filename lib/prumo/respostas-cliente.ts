"use client";

import { CHAVE_RESPOSTAS_PRUMO } from "./config";
import { sanitizarRespostas, type Respostas } from "./diagnostico";

// As respostas do diagnóstico do Prumo ficam só no aparelho, nunca no servidor. Tudo aqui tolera
// localStorage bloqueado.

export function lerRespostasPrumo(): Respostas {
  try {
    return sanitizarRespostas(JSON.parse(window.localStorage.getItem(CHAVE_RESPOSTAS_PRUMO) ?? "{}"));
  } catch {
    return {};
  }
}

export function salvarRespostasPrumo(respostas: Respostas) {
  try {
    window.localStorage.setItem(CHAVE_RESPOSTAS_PRUMO, JSON.stringify(respostas));
  } catch {}
}

export function apagarRespostasPrumo() {
  try {
    window.localStorage.removeItem(CHAVE_RESPOSTAS_PRUMO);
  } catch {}
}
