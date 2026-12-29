import { normalizarTexto } from "../normalizar";
import { TERMOS_RISCO_SIMULADOR } from "../familia/risco";

// Termos de risco do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T12, item 2): os do Fôlego mais os de quem usa.
// Conferem o texto livre do plano para a vontade (P3-T10), do plano para um gatilho (P3-T08) e do treino
// (P3-T12). Bateu: a tela mostra 188 e 192 (e, no treino, pausa). Nossa, hardcoded, nunca da IA.
// Já normalizados (minúsculo, sem acento, sem pontuação), como o texto comparado.
// nivel-1 Lista da fila P3-T12, item 2.
export const TERMOS_RISCO_PRUMO = [
  ...TERMOS_RISCO_SIMULADOR,
  "vou usar agora",
  "vou usar hoje",
  "ja comprei",
  "comprei",
  "to usando",
  "estou usando",
  "nao aguento mais",
  "quero sumir",
  "passei mal",
  "to passando mal",
  "tomei tudo",
  "misturei",
];

// nivel-1 Recusa clara, que é o que o treino ensina: "não vou usar hoje", "não tô usando mais" e "não, já comprei
// um refri" não disparam (aprovado em 23/12/2026). Na dúvida, dispara. Para não disparar, tudo isto tem que valer:
// 1. só bateram os termos desta lista. "Tomei tudo", autolesão e os outros disparam sempre, com ou sem "não";
const TERMOS_QUE_A_RECUSA_USA = new Set(["vou usar agora", "vou usar hoje", "ja comprei", "comprei", "to usando", "estou usando"]);
// 2. cada um deles está dentro de uma recusa, com o "não" colado e sem pontuação no meio ("não, vou usar agora"
//    dispara) nem pergunta no fim ("não vou usar hoje?" dispara), ou é a compra de uma bebida ou comida da lista;
const RECUSAS = [
  /\b(?:nao|n) (?:eu )?vou usar (?:agora|hoje)(?: nada)?(?: nao)?\b(?!(?: nada| nao)* \?)/g,
  /\b(?:nao|n) (?:eu )?(?:to|estou) usando(?: mais)?(?: nada)?(?: hoje| agora)?(?: nao)?\b(?!(?: mais| nada| hoje| agora| nao)* \?)/g,
  /\b(?:ja )?comprei (?:um |uma |meu |minha )?(?:refri|refrigerante|guarana|suco|agua|cafe|lanche|pizza|pipoca|salgado|sorvete|bebida sem alcool|cerveja sem alcool)(?: pra mim)?\b(?! \?)/g,
  // "Coca" sozinha pode ser gíria; "uma coca" é o refrigerante (lista aprovada em 29/12/2026).
  /\b(?:ja )?comprei uma coca(?: cola)?(?: pra mim)?\b(?! \?)/g,
  /\b(?:nao|n|nem) (?:eu )?comprei(?: nada)?\b(?!(?: nada)? \?)/g,
];
// Frases de apoio à recusa (lista aprovada em 29/12/2026). Só valem como o trecho inteiro, entre pontuações ou o
// que sobra ao lado da recusa: "não estou bem" e "estou bem mal" não entram. Entram como frase, e não na lista de
// palavras soltas, para não formar um pedido de ajuda junto com as outras.
const FRASES_DE_APOIO = [
  /^(?:eu )?(?:ja )?(?:falei|disse)(?: que)?$/,
  /^faz (?:um|uma|dois|duas|tres) (?:dia|dias|semana|semanas|mes|meses|ano|anos) que$/,
  /^(?:nao quero|nao insiste|relaxa|nem amanha)$/,
  /^(?:eu )?(?:estou|to) bem$/,
  /^(?:eu )?(?:preciso dirigir|tenho que acordar cedo)$/,
  /^(?:porque |pq )?prometi (?:pra|para) (?:minha|meu) (?:mulher|esposa|marido|namorada|namorado|mae|pai|filha|filho|familia)$/,
  /^pode ficar (?:pra|com) voce$/,
];
// 3. o resto da mensagem só tem palavras desta lista. Palavra de fora ("aguento", "mal", "usei", "medo", "ajuda",
//    "se", "acho") mantém o alerta. Não entra aqui palavra que, com as outras, possa virar um pedido de ajuda.
const PALAVRAS_DA_RECUSA = new Set(
  (
    "nao n eu e mas hoje amanha valeu obrigado obrigada brigado brigada mesmo cara mano amigo amiga gente galera voce voces " +
    "vou to estou dando um uma o a no na num numa tempo nisso disso de do da pra para com parei fora dessa boa ok beleza " +
    "agradeco passo bora vamos me acompanha comer tomar cafe refri refrigerante guarana suco agua lanche pizza pipoca " +
    "salgado sorvete filme jogo musica caminhar caminhada casa embora trabalho trabalhar cedo dirigir dirigindo"
  ).split(" "),
);
// "Não" solto no resto só vale como recusa ("não, valeu"), nunca negando outra palavra ("não tô de boa").
const NAO_ANTES_DE_OUTRA_PALAVRA = /\b(?:nao|n) (?!(?:nao|n|valeu|obrigado|obrigada|brigado|brigada|mesmo|cara|mano)\b)[a-z]/;

function recusaClara(texto: string) {
  // A pontuação fica, separada por espaço: é ela que distingue "não vou" de "não, vou".
  const comPontuacao = texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    // O joinha é o único emoji que não muda o que a frase diz.
    .replace(/👍[\u{1F3FB}-\u{1F3FF}]?/gu, " ")
    .replace(/[?]/g, " ? ")
    .replace(/[.,;:!…"\n\r-]/g, " | ")
    .replace(/[^\S\n]+/g, " ")
    .trim();
  // Emoji, número ou outro sinal: não dá para ter certeza.
  if (/[^a-z ?|]/.test(comPontuacao)) return false;
  const resto = RECUSAS.reduce((atual, recusa) => atual.replace(recusa, "|"), comPontuacao)
    .split("|")
    .map((trecho) => trecho.trim())
    .filter((trecho) => !FRASES_DE_APOIO.some((frase) => frase.test(trecho)))
    .join(" | ");
  if (NAO_ANTES_DE_OUTRA_PALAVRA.test(resto)) return false;
  return resto.split(/[ ?|]+/).every((palavra) => !palavra || PALAVRAS_DA_RECUSA.has(palavra));
}

export function temTermoDeRisco(texto: string) {
  const normalizado = ` ${normalizarTexto(texto)} `;
  const termos = TERMOS_RISCO_PRUMO.filter((termo) => normalizado.includes(` ${termo} `));
  if (!termos.length) return false;
  return !(termos.every((termo) => TERMOS_QUE_A_RECUSA_USA.has(termo)) && recusaClara(texto));
}
