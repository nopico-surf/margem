// Escala "Como está a sua vida", meta pequena e meta do programa do Prumo (fila docs/prumo/P2-P4-fila.md,
// P3-T07). Áreas, dias, momentos e regras vêm de lib/familia/escala.ts sem mudança; aqui ficam só os textos que,
// no Fôlego, falam da outra pessoa. O resto é o texto do Fôlego, sem troca.

import { TEXTOS_ESCALA, TEXTOS_META } from "../familia/escala";
import type { MetaPrumo } from "./painel";

export const TEXTOS_ESCALA_PRUMO = {
  ...TEXTOS_ESCALA,
  naoSeAplica: "Não se aplica",
  // Sai só a primeira frase do Fôlego, sobre quem cuida de alguém.
  // Fica claro qual ponta é a pior e qual é a melhor (21/12/2026).
  pergunta: "De 1 a 10, como está esta área da sua vida hoje? 1 é muito difícil e 10 é muito bem.",
  introTexto: "Em uns 2 minutos, você dá uma nota para 8 áreas da sua vida e escolhe por onde começar a se cuidar. Não tem resposta certa, e só você vê as notas.",
};

export const TEXTOS_META_PRUMO = {
  ...TEXTOS_META,
  // Escala de 0 a 10 da confiança: as duas pontas ficam escritas.
  confiancaLegendaMin: "0 · sem certeza",
  confiancaLegendaMax: "10 · certeza total",
  obstaculoRotulo: "O que pode atrapalhar?",
  obstaculoDica: "Exemplo: o dia ficar corrido.",
  seAcontecerRotulo: "O que você faz se acontecer?",
  seAcontecerDica: "Exemplo: faço só 5 minutos antes de dormir.",
  conferencia: [TEXTOS_META.conferencia[0], TEXTOS_META.conferencia[1], "Depende só de você?"],
  // O terceiro item da lista "Uma meta que funciona é assim".
  dependeDeVoce: "depende só de você",
};

export const OPCOES_META_PRUMO: MetaPrumo[] = ["entender", "menos_risco", "diminuir", "parar"];

// Tela da meta do programa (tabela da P3-T07). Os rótulos das opções são os ROTULOS_META_PRUMO.
export const TEXTOS_TELA_META_PRUMO = {
  titulo: "O que você quer agora?",
  descricao: "Não tem resposta certa, e dá para mudar depois. A meta só serve para o programa falar do que faz sentido para você.",
  salvar: "Salvar meta",
  salva: "Meta salva. Você pode trocar quando quiser, em Configurações.",
};
