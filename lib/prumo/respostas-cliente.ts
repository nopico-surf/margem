"use client";

import { CHAVE_ESTATISTICA_PRUMO, CHAVE_RESPOSTAS_PRUMO } from "./config";
import { diagnosticoCompleto, migrarRespostasAntigas, respostasDaEstatistica, sanitizarRespostas, type Respostas } from "./diagnostico";

// As respostas do diagnóstico do Prumo ficam no aparelho, e é delas que o resultado sai. Para o servidor vai
// só a estatística, sem nada da pessoa (enviarEstatisticaPrumo). Tudo aqui tolera localStorage bloqueado.

export function lerRespostasPrumo(): Respostas {
  try {
    // Respostas gravadas antes da P1b trocam de valor antes da limpeza (migrarRespostasAntigas).
    return sanitizarRespostas(migrarRespostasAntigas(JSON.parse(window.localStorage.getItem(CHAVE_RESPOSTAS_PRUMO) ?? "{}")));
  } catch {
    return {};
  }
}

// Em que pergunta a pessoa está (só o número), para atualizar ou voltar depois não recomeçar.
const CHAVE_PERGUNTA = "margem-prumo-pergunta";

export function lerPerguntaPrumo() {
  try {
    const numero = Number(window.localStorage.getItem(CHAVE_PERGUNTA));
    return Number.isInteger(numero) && numero > 0 ? numero : 0;
  } catch {
    return 0;
  }
}

export function guardarPerguntaPrumo(indice: number) {
  try {
    if (indice > 0) window.localStorage.setItem(CHAVE_PERGUNTA, String(indice));
    else window.localStorage.removeItem(CHAVE_PERGUNTA);
  } catch {}
}

// Respondido sem login neste aparelho: quem entrar depois fica com estas respostas (lib/prumo/aparelho.ts).
export const CHAVE_RESPOSTAS_NOVAS_PRUMO = "margem-prumo-respostas-novas";

export function salvarRespostasPrumo(respostas: Respostas) {
  try {
    window.localStorage.setItem(CHAVE_RESPOSTAS_PRUMO, JSON.stringify(respostas));
    if (!window.localStorage.getItem("margem-prumo-auth")) window.localStorage.setItem(CHAVE_RESPOSTAS_NOVAS_PRUMO, "1");
  } catch {}
}

// Com o localStorage bloqueado, a marca da estatística fica só aqui, enquanto a aba não recarrega.
let estatisticaNaMemoria: string | null = null;

// A marca é um resumo das respostas (FNV-1a), não uma segunda cópia legível delas no aparelho.
function resumo(texto: string) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < texto.length; i++) {
    hash ^= texto.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

// Nome e e-mail que a pessoa deixou antes do resultado, só no aparelho, para o login e o checkout não pedirem
// de novo. Sai junto com as respostas e depois do pagamento.
const CHAVE_CONTATO = "margem-prumo-contato";

export function guardarContatoPrumo(contato: { nome: string; email: string; whatsapp?: string }) {
  try {
    window.localStorage.setItem(CHAVE_CONTATO, JSON.stringify(contato));
  } catch {}
}

export function lerContatoPrumo(): { nome?: string; email?: string; whatsapp?: string } | null {
  try {
    return JSON.parse(window.localStorage.getItem(CHAVE_CONTATO) ?? "null");
  } catch {
    return null;
  }
}

export function apagarContatoPrumo() {
  try {
    window.localStorage.removeItem(CHAVE_CONTATO);
  } catch {}
}

// O que continua no aparelho quando as respostas são de quem está entrando.
export const CHAVES_DAS_RESPOSTAS_PRUMO = [CHAVE_RESPOSTAS_PRUMO, CHAVE_PERGUNTA, CHAVE_ESTATISTICA_PRUMO, CHAVE_CONTATO];

export function apagarRespostasPrumo() {
  apagarContatoPrumo();
  estatisticaNaMemoria = null;
  try {
    window.localStorage.removeItem(CHAVE_RESPOSTAS_PRUMO);
    window.localStorage.removeItem(CHAVE_PERGUNTA);
    window.localStorage.removeItem(CHAVE_ESTATISTICA_PRUMO);
  } catch {}
}

function estatisticaJaEnviada(marca: string) {
  try {
    if (window.localStorage.getItem(CHAVE_ESTATISTICA_PRUMO) === marca) return true;
  } catch {}
  return estatisticaNaMemoria === marca;
}

function marcarEstatisticaEnviada(marca: string) {
  estatisticaNaMemoria = marca;
  try {
    window.localStorage.setItem(CHAVE_ESTATISTICA_PRUMO, marca);
  } catch {}
}

// Estatística do diagnóstico (fila docs/prumo/P1b-fila.md, T01), chamada ao fechar a última pergunta, e não
// no clique do contato. Vai só { respostas }, por fetch direto: sem o token do login e sem cookie
// (credentials "omit"). Fechar de novo com as mesmas respostas (voltar, recarregar, reabrir) não manda outra.
// A marca entra antes do envio e não sai se ele falhar: melhor perder uma estatística do que contar duas
// vezes. A falha nunca chega à pessoa.
export function enviarEstatisticaPrumo(respostas: Respostas) {
  if (!diagnosticoCompleto(sanitizarRespostas(respostas))) return;
  const limpas = respostasDaEstatistica(respostas);
  const marca = resumo(JSON.stringify(limpas));
  if (estatisticaJaEnviada(marca)) return;
  marcarEstatisticaEnviada(marca);
  try {
    fetch("/api/prumo/estatistica", {
      method: "POST",
      credentials: "omit",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ respostas: limpas }),
    }).catch(() => {});
  } catch {}
}
