import { SIMULADOR_MODELO, SIMULADOR_MODELO_RESERVA } from "../familia/config";
import type { Fala, Feedback } from "../familia/simulador";
import { transcricaoPrumo } from "./treino";

// Retorno do treino de recusa do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T12). Cópia do gerarFeedback de
// lib/familia/simulador.ts, que o Prumo não refatora: a única diferença é a transcrição, com "Você:" e
// "Personagem:" no lugar de "Familiar:" e "Pessoa:". A resposta do personagem usa o responderComoPersonagem do
// Fôlego sem mudança. Só servidor (chave do Gemini).

const TIMEOUT_MS = 30000;
const TIMEOUT_PRINCIPAL_MS = 20000;
const STATUS_DE_SOBRECARGA = new Set([429, 500, 503]);

// O travessão por código, para a checagem do lint (que conta o caractere) não confundir com texto de interface.
const TRAVESSAO = new RegExp(`\\s*${String.fromCharCode(0x2014)}\\s*`, "g");

function semTravessao(texto: string) {
  return texto.replace(TRAVESSAO, ", ").trim();
}

function tempoEsgotado(erro: unknown) {
  return erro instanceof Error && (erro.name === "TimeoutError" || erro.name === "AbortError");
}

function pedir(modelo: string, corpo: string, timeoutMs: number) {
  return fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`, {
    method: "POST",
    // Chave no header, nunca na URL.
    headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY ?? "" },
    body: corpo,
    signal: AbortSignal.timeout(timeoutMs),
  });
}

async function chamarGemini(sistema: string, transcricao: string) {
  const corpo = JSON.stringify({
    systemInstruction: { parts: [{ text: sistema }] },
    contents: [{ role: "user", parts: [{ text: transcricao }] }],
    generationConfig: { maxOutputTokens: 1024, responseMimeType: "application/json" },
  });
  let resposta: Response | null = null;
  if (SIMULADOR_MODELO !== SIMULADOR_MODELO_RESERVA) {
    try {
      resposta = await pedir(SIMULADOR_MODELO, corpo, TIMEOUT_PRINCIPAL_MS);
      if (STATUS_DE_SOBRECARGA.has(resposta.status)) {
        console.warn("[prumo] treino usou o modelo reserva:", `http ${resposta.status}`);
        resposta = null;
      }
    } catch (erro) {
      if (!tempoEsgotado(erro)) throw erro;
      console.warn("[prumo] treino usou o modelo reserva:", "tempo_esgotado");
    }
  }
  resposta ??= await pedir(SIMULADOR_MODELO_RESERVA, corpo, TIMEOUT_MS);
  if (!resposta.ok) return { ok: false as const, motivo: "erro_google" as const, detalhe: `http ${resposta.status}` };
  const dados = await resposta.json();
  const texto = dados?.candidates?.[0]?.content?.parts?.map((parte: { text?: string }) => parte.text ?? "").join("").trim();
  if (!texto) return { ok: false as const, motivo: "resposta_vazia" as const, detalhe: dados?.candidates?.[0]?.finishReason };
  return { ok: true as const, texto: texto as string };
}

export async function gerarFeedbackPrumo(sistema: string, historico: Fala[]) {
  if (!process.env.GEMINI_API_KEY) return { ok: false as const, motivo: "sem_chave" as const };
  try {
    const resultado = await chamarGemini(sistema, transcricaoPrumo(historico));
    if (!resultado.ok) return resultado;
    let lido: Record<string, unknown>;
    try {
      lido = JSON.parse(resultado.texto.replace(/^```json\s*|\s*```$/g, ""));
    } catch {
      return { ok: false as const, motivo: "formato_invalido" as const, detalhe: "json" };
    }
    const lista = (valor: unknown) => (Array.isArray(valor) ? valor.filter((item): item is string => typeof item === "string").map(semTravessao) : null);
    const funcionou = lista(lido.o_que_funcionou);
    const diferente = lista(lido.o_que_tentar_diferente);
    if (!funcionou || !diferente || typeof lido.frase_para_levar !== "string") return { ok: false as const, motivo: "formato_invalido" as const, detalhe: "campos" };
    const feedback: Feedback = { o_que_funcionou: funcionou, o_que_tentar_diferente: diferente, frase_para_levar: semTravessao(lido.frase_para_levar) };
    return { ok: true as const, feedback };
  } catch (erro) {
    if (tempoEsgotado(erro)) return { ok: false as const, motivo: "tempo_esgotado" as const };
    return { ok: false as const, motivo: "erro_inesperado" as const, detalhe: erro instanceof Error ? erro.message : undefined };
  }
}
