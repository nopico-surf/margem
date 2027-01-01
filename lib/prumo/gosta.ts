import type { BuscaId } from "../familia/valorizar";

// "O que te faz bem" do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T13, item 3): cópia da lista do Fôlego com os
// textos falando da própria pessoa. A lista nunca vai para a IA nem para o Mixpanel.
// [PENDÊNCIA DO FUNDADOR: confirmar] Textos e ideias adaptados dos de lib/familia/valorizar.ts.

export const TEXTOS_GOSTA_PRUMO = {
  titulo: "O que te faz bem",
  intro: (maximo: number) => `Escolha até ${maximo} coisas que você gosta de fazer sem usar. Elas aparecem para você na hora da vontade. Se não vier nada, pense no que você curtia antes.`,
  usoDa: (texto: string) => `Na semana 1, você escreveu o que busca quando usa: “${texto}”. Escolha outra coisa que também te traga isso.`,
  sugestoes: "Toque numa ideia ou escreva a sua.",
  campoRotulo: "Primeira coisa",
  campoRotulo2: "Segunda coisa (opcional)",
  campoRotuloOutra: "Outra coisa (opcional)",
  maisCampo: "Adicionar linha",
  campoDica: "Algo fácil de fazer no dia a dia.",
  maisUma: "Que tal mais uma?",
  salvar: "Salvar minha lista",
  contador: (n: number, maximo: number) => `${n} de ${maximo}`,
  verMais: "Ver mais ideias",
  jaEscolheuTudo: (maximo: number) => `Você já escolheu ${maximo}. Para trocar, toque numa das escolhidas para tirar.`,
};

// Até a semana 7 a lista guarda 2 coisas; dela em diante, 6.
export const MAXIMO_GOSTA_PRUMO = 6;
export const SEMANA_DA_LISTA_MAIOR = 7;

export const GRUPOS_DE_IDEIAS_PRUMO: Array<{ id: BuscaId; rotulo: string; ideias: string[] }> = [
  { id: "relaxar", rotulo: "Relaxar", ideias: ["Ouvir uma música calma", "Um banho demorado", "Sentar na varanda ou na calçada para ver o movimento", "Um chá ou café no fim da tarde", "Alongar o corpo"] },
  { id: "divertir", rotulo: "Se divertir", ideias: ["Ver um filme de comédia", "Uma partida de baralho ou dominó", "Ver vídeos engraçados", "Olhar fotos de momentos bons", "Cozinhar uma receita nova"] },
  { id: "enturmar", rotulo: "Ficar com gente", ideias: ["Chamar amigos ou parentes para um café em casa", "Um passeio na praça do bairro", "Ver um jogo de futebol com a família", "Um lanche com gente querida", "Uma ligação de vídeo com alguém de quem você gosta"] },
  { id: "alivio", rotulo: "Aliviar a cabeça", ideias: ["Uma caminhada ao ar livre", "Pensar no problema com calma", "Resolver uma pendência pequena", "Um tempo em silêncio", "Conversar sobre outra coisa"] },
  { id: "emocao", rotulo: "Sentir emoção", ideias: ["Assistir a um jogo importante do time", "Um esporte ou exercício", "Um passeio a um lugar novo", "Montar ou consertar algo", "Ver um filme de ação ou suspense"] },
  { id: "dormir", rotulo: "Dormir melhor", ideias: ["Deixar o quarto escuro e silencioso", "Um som de chuva para dormir", "Um leite ou chá quente antes de deitar", "Deixar o celular longe na hora de deitar", "Uma rotina tranquila no fim da noite"] },
];
