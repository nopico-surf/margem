// "Resolver um problema em 8 passos" (briefing M6, C8; fila N13, T08). Um passo por tela, com o mesmo
// problema-exemplo do início ao fim. O passo 8 (avaliar depois) volta como pergunta no check-in. O texto
// escrito nunca vai pra IA nem pro Mixpanel.

export const ITEM_PROBLEMA_M6 = { modulo: 6, item: "problema" } as const;
export const TOTAL_PASSOS_PROBLEMA = 8;
export const MAXIMO_IDEIAS = 12;
export const MAXIMO_TEXTO_PROBLEMA = 200;

export const PROBLEMAS_EXEMPLO = [
  "Fico sem dormir esperando {{apelido}} chegar no fim de semana",
  "{{apelido}} me pede dinheiro e eu não sei dizer não",
  "Os almoços de família viram tensão por causa do assunto",
  "Não sei o que responder quando perguntam de {{apelido}}",
  "As crianças perguntam o que está acontecendo",
  "Eu não tenho mais tempo para mim",
  "A gente briga sempre no mesmo horário",
  "Eu chego do trabalho e já fico em alerta",
] as const;

export type PassoProblema = { n: number; titulo: string; pergunta: string; dica?: string; exemplo: string[] };

// O exemplo acompanha o mesmo problema do início ao fim.
export const PASSOS_PROBLEMA: PassoProblema[] = [
  {
    n: 1,
    titulo: "Deixar o problema do seu tamanho",
    pergunta: "Qual parte disso está ao seu alcance mudar?",
    dica: "Foque no que depende de você.",
    exemplo: ["Fico sem dormir esperando {{apelido}} chegar no fim de semana.", "Não é: {{apelido}} sai demais."],
  },
  {
    n: 2,
    titulo: "Todas as ideias",
    pergunta: "Que ideias vêm à cabeça? Vale tudo, sem julgar.",
    exemplo: ["Pedir uma mensagem quando estiver saindo", "Ir dormir no meu horário", "Usar protetor de ouvido", "Deixar a chave num lugar combinado", "Passar a noite olhando o celular"],
  },
  { n: 3, titulo: "Tirar o que não serve", pergunta: "Quais dessas são impossíveis ou cansam demais?", exemplo: ["Riscar: passar a noite olhando o celular."] },
  { n: 4, titulo: "Escolher uma", pergunta: "Qual dá para testar nesta semana?", exemplo: ["Combinar uma mensagem e ir dormir no meu horário."] },
  { n: 5, titulo: "O que pode atrapalhar", pergunta: "O que pode dar errado?", exemplo: ["{{apelido}} esquecer de mandar a mensagem e eu passar a noite em claro."] },
  { n: 6, titulo: "Se atrapalhar", pergunta: "O que você faz se acontecer?", exemplo: ["Ir dormir mesmo assim, com o celular no silencioso e som só para ligação."] },
  { n: 7, titulo: "Virar tarefa", pergunta: "Quando você começa? Dia e hora.", exemplo: ["Sábado, 22h: deito, chegue quando chegar."] },
  { n: 8, titulo: "Avaliar depois", pergunta: "Como foi? O que você ajustaria?", exemplo: ["Domingo de manhã: dormi melhor? O que ajustar?"] },
];

export const TEXTOS_PROBLEMA = {
  titulo0: "Um problema por vez",
  texto0: "Escolha algo pequeno e concreto, que acontece de verdade aí. Quanto menor, mais fácil de resolver.",
  campoProprio: "Ou escreva o seu",
  verExemplo: "Ver o exemplo",
  campoResposta: "Sua resposta",
  adicionarIdeia: "Adicionar ideia",
  continuar: "Continuar",
  passo: (n: number) => `Passo ${n} de ${TOTAL_PASSOS_PROBLEMA}`,
  planoTitulo: "Seu plano",
  planoProblema: "O problema",
  planoIdeia: "A ideia escolhida",
  planoB: "O plano B",
  planoQuando: "Quando começa",
  salvar: "Salvar e colocar no painel",
  confirmacaoVoltar: "Voltar ao módulo",
  painelTitulo: "Resolver um problema",
  painelAbrir: "Resolver um problema",
  verPlano: "Ver meu plano",
  resolverOutro: "Resolver outro problema",
};

export type Problema = {
  id?: string;
  problema: string;
  ideias: string[];
  riscadas: string[];
  escolhida: string;
  risco: string;
  plano_b: string;
  quando: string | null;
  avaliacao?: string | null;
  criado_em?: string;
};

function curto(valor: unknown, maximo = MAXIMO_TEXTO_PROBLEMA) {
  return typeof valor === "string" ? valor.replace(/\s+/g, " ").trim().slice(0, maximo) : "";
}

function lista(valor: unknown) {
  if (!Array.isArray(valor)) return [];
  return valor.map((item) => curto(item)).filter(Boolean).slice(0, MAXIMO_IDEIAS);
}

export function sanitizarProblema(entrada: unknown): Problema | null {
  if (!entrada || typeof entrada !== "object") return null;
  const bruto = entrada as Record<string, unknown>;
  const problema = curto(bruto.problema);
  const ideias = lista(bruto.ideias);
  const escolhida = curto(bruto.escolhida);
  if (!problema || !escolhida || !ideias.includes(escolhida)) return null;
  const riscadas = lista(bruto.riscadas).filter((item) => ideias.includes(item));
  let quando: string | null = null;
  if (typeof bruto.quando === "string") {
    const data = new Date(bruto.quando);
    if (Number.isFinite(data.getTime())) quando = data.toISOString();
  }
  return { problema, ideias, riscadas, escolhida, risco: curto(bruto.risco), plano_b: curto(bruto.plano_b), quando };
}
