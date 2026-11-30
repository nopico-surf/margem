// Só servidor. Áudio dos módulos do programa para familiares (fila N13, T05).
// O texto do módulo muda conforme o problema, o modo segurança e a cautela, então o áudio é gerado
// para a versão da pessoa, guardado por hash do texto e reaproveitado por todo mundo com a mesma
// versão. O apelido nunca entra no texto: vira "quem você ama", e nada pessoal vai para o Google.
import { createHash } from "node:crypto";
import { Mp3Encoder } from "@breezystack/lamejs";
import { aplicarApelido } from "./diagnostico";
import { condicoesBatem, type BlocoMarkdown, type Contexto, type Trecho } from "./markdown";
import type { Modulo } from "./conteudo";

// Trocar a voz ou a versão regera tudo: o hash do arquivo muda.
export const VOZ_AUDIO = "Sulafat";
export const VERSAO_AUDIO = 1;
// Nome do modelo de voz do Gemini (texto para fala). Em nov/2026 era este; a variável troca sem deploy de código.
const MODELO_VOZ = process.env.GEMINI_MODELO_VOZ || "gemini-2.5-flash-preview-tts";
const TAMANHO_TRECHO = 1200;
const TRECHOS_EM_PARALELO = 3;
const TIMEOUT_TRECHO_MS = 60000;
// A voz do Gemini devolve PCM de 16 bits, mono, a 24 kHz.
const TAXA_PCM = 24000;
const KBPS = 64;

const ESTILO =
  "Leia em português do Brasil, com calma e num tom acolhedor, como uma pessoa conversando com outra. " +
  "Nas frases entre aspas, leia como quem dá um exemplo do que dizer.";

const ABERTURA_REGUA = "Uma coisa que costuma acontecer nesta semana:";
const FECHAMENTO = "Os exercícios desta semana estão na tela, logo depois do texto.";

type Segmento = { texto: string; titulo: boolean };

function juntar(trechos: Trecho[]) {
  return trechos.map((trecho) => trecho.texto).join("").trim();
}

function pontuar(texto: string) {
  return /[.!?:…"”]$/.test(texto) ? texto : `${texto}.`;
}

// Troca de pronúncia, só no texto que vai para a voz.
export function ajustarPronuncia(texto: string) {
  return texto
    .replace(/\bCAPS AD\b/g, "Caps A D")
    .replace(/\bCAPS\b/g, "Caps")
    .replace(/\bUBS\b/g, "U B S")
    .replace(/\bSUS\b/g, "Sus")
    .replace(/\bSAMU\b/g, "Samu")
    .replace(/\bCVV\b/g, "C V V")
    .replace(/\bgov\.br\b/g, "gov ponto br")
    .replace(/R\$\s*(\d[\d.,]*)/g, "$1 reais")
    .replace(/\bon-line\b/gi, (achado) => (achado[0] === "O" ? "Online" : "online"));
}

// Lê os blocos já com as condições aplicadas. Não lê botões, links, exercícios, seletores nem comentários.
function segmentosDosBlocos(blocos: BlocoMarkdown[], contexto: Contexto, problemas: string[], saida: Segmento[]) {
  for (const bloco of blocos) {
    if (bloco.tipo === "titulo") saida.push({ texto: pontuar(bloco.texto.trim()), titulo: true });
    else if (bloco.tipo === "paragrafo") {
      const texto = juntar(bloco.trechos);
      if (texto) saida.push({ texto, titulo: false });
    } else if (bloco.tipo === "lista") {
      for (const item of bloco.itens) {
        const texto = juntar(item);
        if (texto) saida.push({ texto: pontuar(texto), titulo: false });
      }
    } else if (bloco.tipo === "variacao") {
      if (problemas.includes(bloco.problema)) segmentosDosBlocos(bloco.blocos, contexto, problemas, saida);
    } else if (bloco.tipo === "condicional") {
      if (condicoesBatem(bloco.condicoes, contexto)) segmentosDosBlocos(bloco.blocos, contexto, problemas, saida);
    }
  }
}

// O texto da versão da pessoa, pronto para a voz.
export function textoParaAudio(modulo: Pick<Modulo, "numero" | "titulo" | "regua" | "blocos">, contexto: Contexto): string {
  return segmentosParaAudio(modulo, contexto)
    .map((segmento) => segmento.texto)
    .join("\n\n");
}

function segmentosParaAudio(modulo: Pick<Modulo, "numero" | "titulo" | "regua" | "blocos">, contexto: Contexto): Segmento[] {
  const segmentos: Segmento[] = [{ texto: `Módulo ${modulo.numero}. ${pontuar(modulo.titulo)}`, titulo: true }];
  segmentosDosBlocos(modulo.blocos, contexto, contexto.problemas, segmentos);
  if (modulo.regua) {
    segmentos.push({ texto: ABERTURA_REGUA, titulo: true });
    segmentos.push({ texto: modulo.regua, titulo: false });
  }
  segmentos.push({ texto: FECHAMENTO, titulo: false });
  // Sem apelido: o áudio serve para todo mundo da mesma versão.
  return segmentos.map((segmento) => ({ ...segmento, texto: ajustarPronuncia(aplicarApelido(segmento.texto, undefined)) }));
}

// Trechos de até ~1.200 caracteres, cortados nos títulos de seção.
export function dividirEmTrechos(segmentos: Segmento[]): string[] {
  const trechos: string[] = [];
  let atual = "";
  const fechar = () => {
    if (atual) trechos.push(atual);
    atual = "";
  };
  for (const segmento of segmentos) {
    const acrescimo = atual ? `\n\n${segmento.texto}` : segmento.texto;
    if (atual && (segmento.titulo || atual.length + acrescimo.length > TAMANHO_TRECHO)) {
      // Título abre trecho novo só se o atual já tem corpo; senão o título fica com o que vem depois.
      if (segmento.titulo && atual.length < 200) {
        atual += acrescimo;
        continue;
      }
      fechar();
      atual = segmento.texto;
    } else atual += acrescimo;
  }
  fechar();
  return trechos;
}

export function trechosParaAudio(modulo: Pick<Modulo, "numero" | "titulo" | "regua" | "blocos">, contexto: Contexto) {
  return dividirEmTrechos(segmentosParaAudio(modulo, contexto));
}

export function hashDoAudio(texto: string) {
  return createHash("sha256").update(`${VERSAO_AUDIO}${VOZ_AUDIO}${texto}`).digest("hex");
}

async function gerarTrecho(texto: string): Promise<Buffer> {
  const resposta = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODELO_VOZ}:generateContent`, {
    method: "POST",
    // Chave no header, não na URL: URL aparece em log e em mensagem de erro.
    headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY ?? "" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: `${ESTILO}\n\n${texto}` }] }],
      generationConfig: {
        responseModalities: ["AUDIO"],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOZ_AUDIO } } },
      },
    }),
    signal: AbortSignal.timeout(TIMEOUT_TRECHO_MS),
  });
  if (!resposta.ok) throw new Error(`voz http ${resposta.status}`);
  const dados = (await resposta.json()) as { candidates?: Array<{ content?: { parts?: Array<{ inlineData?: { data?: string } }> } }> };
  const base64 = dados.candidates?.[0]?.content?.parts?.find((parte) => parte.inlineData?.data)?.inlineData?.data;
  if (!base64) throw new Error("voz sem áudio");
  return Buffer.from(base64, "base64");
}

function pcmParaMp3(pcm: Buffer): Buffer {
  const amostras = new Int16Array(pcm.buffer, pcm.byteOffset, Math.floor(pcm.byteLength / 2));
  const codificador = new Mp3Encoder(1, TAXA_PCM, KBPS);
  const partes: Uint8Array[] = [];
  const bloco = 1152;
  for (let i = 0; i < amostras.length; i += bloco) {
    const saida = codificador.encodeBuffer(amostras.subarray(i, i + bloco));
    if (saida.length) partes.push(saida);
  }
  const fim = codificador.flush();
  if (fim.length) partes.push(fim);
  return Buffer.concat(partes);
}

// Gera o mp3 do módulo: trechos em paralelo (no máximo 3), emendados na ordem.
export async function gerarAudio(trechos: string[]): Promise<Buffer> {
  if (!process.env.GEMINI_API_KEY) throw new Error("sem chave");
  const resultados: Buffer[] = new Array(trechos.length);
  let proximo = 0;
  async function trabalhador() {
    while (proximo < trechos.length) {
      const indice = proximo++;
      resultados[indice] = await gerarTrecho(trechos[indice]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(TRECHOS_EM_PARALELO, trechos.length) }, trabalhador));
  // O PCM de cada trecho tem tamanho par; emendar em ordem preserva o alinhamento das amostras.
  const pcm = Buffer.concat(resultados.map((parte) => (parte.byteLength % 2 ? parte.subarray(0, parte.byteLength - 1) : parte)));
  return pcmParaMp3(Buffer.from(pcm));
}
