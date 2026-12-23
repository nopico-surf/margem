// Escala "Como está a sua vida", meta pequena e meta do programa do Prumo (fila docs/prumo/P2-P4-fila.md,
// P3-T07). Ids das áreas, dias, momentos e regras vêm de lib/familia/escala.ts sem mudança; aqui ficam os textos do
// Prumo, por cima dos do Fôlego.

import { AREAS, TEXTOS_ESCALA, TEXTOS_META, type AreaId } from "../familia/escala";
import type { MetaPrumo } from "./painel";

const AREAS_COM_OUTRO_TEXTO: Partial<Record<AreaId, { nome?: string; dica: string }>> = {
  FAMILIA: { dica: "Pense em como tem sido a convivência com a sua família." },
  DINHEIRO: { dica: "Pense em como você tem lidado com as contas e com o seu dinheiro." },
  EMOCIONAL: { nome: "Emoções", dica: "Pense em como você tem lidado com medo, tristeza, raiva e cansaço." },
  SENTIDO: { nome: "Paz e fé", dica: "Pense no que te dá paz ou força, com ou sem religião." },
};

export const AREAS_PRUMO = AREAS.map((area) => ({ ...area, ...AREAS_COM_OUTRO_TEXTO[area.id] }));

export function nomeDaAreaPrumo(area: AreaId) {
  return AREAS_PRUMO.find((item) => item.id === area)?.nome ?? area;
}

// Sem frequência ("em 3 dias"): a tela seguinte pergunta os dias.
export const EXEMPLOS_META_PRUMO: Record<AreaId, string[]> = {
  SONO: ["Beber um copo de água ao acordar", "Deitar 30 minutos mais cedo", "Fazer uma refeição sem celular", "Caminhar 15 minutos"],
  FAMILIA: ["Mandar uma mensagem carinhosa para um parente", "Conversar 10 minutos com alguém da casa", "Fazer uma refeição com a família", "Ver um filme com alguém da família"],
  AMIZADES: ["Mandar um \"oi, sumi\" para alguém", "Ligar 10 minutos para uma pessoa amiga", "Tomar um café com alguém", "Marcar um encontro"],
  LAZER: ["Ouvir 3 músicas de que eu gosto", "Ver um episódio de uma série", "Ler 5 páginas de um livro", "Separar 1 hora para algo de que eu gosto"],
  TRABALHO: ["Fazer uma pausa de 5 minutos", "Organizar o meu espaço", "Parar no horário", "Anotar as 3 coisas mais importantes da semana"],
  DINHEIRO: ["Anotar tudo o que eu gastei no dia", "Ver o saldo antes de comprar", "Listar as contas do mês", "Separar o dinheiro de uma conta"],
  EMOCIONAL: ["Respirar devagar 3 vezes quando a ansiedade subir", "Escrever 3 coisas boas do dia", "Ficar 10 minutos em silêncio", "Contar para alguém como eu estou"],
  SENTIDO: ["Olhar o céu ou uma planta por 5 minutos", "Fazer uma oração ou pensar no dia ao acordar", "Escrever uma frase que me faz bem", "Ler 15 minutos"],
};

export const TEXTOS_ESCALA_PRUMO = {
  ...TEXTOS_ESCALA,
  introTitulo: "Como está a sua vida hoje?",
  introTituloModulo7: "Como está a sua vida agora?",
  naoSeAplica: "Não se aplica",
  // Fica claro qual ponta é a pior e qual é a melhor (21/12/2026).
  pergunta: "De 1 a 10, como está esta área da sua vida hoje? 1 é muito difícil e 10 é muito bem.",
  introTexto: "Dê uma nota para 8 áreas da sua vida, como sono, família e dinheiro. No fim, você escolhe uma para cuidar nesta semana. Leva uns 2 minutos, e só você vê as notas.",
  resultadoTitulo: "Suas notas",
  resultadoTexto: "Escolha uma área para cuidar nesta semana. A de nota mais baixa costuma ser um bom começo.",
  resultadoTextoModulo7: "Compare com as notas da primeira vez. É comum umas subirem e outras descerem. Escolha uma área para cuidar agora.",
  tudoAlto: "Suas notas estão altas. Escolha uma área para continuar cuidando nesta semana.",
  muitoBaixo: "Você deu uma nota bem baixa para {{area_nome}}. Conversar com um psicólogo pode ajudar com isso.",
  notaMaisBaixa: (area: string, nota: number | null | undefined) => `Sua nota mais baixa: ${area}, nota ${nota}`,
};

export const TEXTOS_META_PRUMO = {
  ...TEXTOS_META,
  apoio: "Escolha uma coisa pequena, que dê para fazer até numa semana ruim.",
  porQueTitulo: "Ver como escolher",
  porQueTexto: ["Prefira algo que dê para responder com fiz ou não fiz. \"Caminhar 15 minutos\" dá. \"Me cuidar mais\" não tem fim, e sempre parece pouco."],
  campoAcaoRotulo: "O que você vai fazer?",
  campoAcaoDica: "Toque num exemplo ou escreva o seu.",
  campoQuandoRotulo: "Em quais dias você vai fazer?",
  momentoRotulo: "Em que parte do dia? (opcional)",
  confiancaPergunta: "De 0 a 10, quanta certeza você tem de que vai conseguir?",
  confiancaBaixa: "Que tal deixar mais fácil? Você pode:",
  maisFacil: "Deixar mais fácil",
  manter: "Manter como está",
  // Escala de 0 a 10 da confiança: as duas pontas ficam escritas.
  confiancaLegendaMin: "0 · sem certeza",
  confiancaLegendaMax: "10 · certeza total",
  obstaculoRotulo: "O que pode atrapalhar?",
  obstaculoDica: "Opcional. Exemplo: o dia ficar corrido.",
  seAcontecerRotulo: "O que você faz se acontecer?",
  seAcontecerDica: "Opcional. Exemplo: faço só 5 minutos antes de dormir.",
  conferencia: ["No fim da semana, vou saber dizer se fiz", "Cabe na minha semana, até num dia puxado", "Depende só de mim"],
  conferenciaAjuste: "Ficou algum sem marcar? Dá para deixar a meta menor ou mais clara.",
  salva: "Meta salva. Se já fez hoje, toque no dia para marcar.",
  // É para onde o item "Minha meta" de Ferramentas leva hoje (HREFS_PAINEL_PRUMO.meta).
  ondeAchar: "Ela fica em Ferramentas, em Minha meta. Dá para mudar quando precisar.",
};

export const OPCOES_META_PRUMO: MetaPrumo[] = ["entender", "menos_risco", "diminuir", "parar"];

// Tela da meta do programa (tabela da P3-T07). Os rótulos das opções são os ROTULOS_META_PRUMO.
export const TEXTOS_TELA_META_PRUMO = {
  titulo: "Qual é a sua meta no programa?",
  descricao: "Escolha a que mais combina com você hoje. Os textos de cada semana mudam um pouco de acordo com ela, e dá para trocar quando quiser.",
  salvar: "Salvar meta",
  salva: "Meta salva. Você pode trocar quando quiser, em Configurações.",
};
