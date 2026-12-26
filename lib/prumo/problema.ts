import { PASSOS_PROBLEMA, TEXTOS_PROBLEMA, type PassoProblema } from "../familia/problema";

// "Resolver um problema em 8 passos" e o registro de pensamento do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T13,
// itens 1 e 2). Os 8 passos e a limpeza do plano são os do Fôlego (lib/familia/problema.ts);
// aqui ficam os textos e os exemplos de quem usa. Os textos da pessoa nunca vão para a IA nem para o Mixpanel.

export const PROBLEMAS_EXEMPLO_PRUMO = [
  "Chegar em casa no fim do dia e ter vontade",
  "Ter dinheiro na mão no dia do pagamento",
  "Não conseguir dormir sem usar",
  "Um amigo que sempre chama para usar",
  "Uma dívida que está tirando o sono",
] as const;

// [PENDÊNCIA DO FUNDADOR: confirmar] A fila não traz o exemplo de cada passo: o mesmo problema do início ao fim.
const EXEMPLOS = [
  ["Chegar em casa no fim do dia e ter vontade.", "Grande demais: nunca mais sentir vontade."],
  ["Tomar banho assim que chegar", "Jantar logo", "Voltar por outro caminho", "Ligar para alguém", "Ficar no sofá esperando a vontade"],
  ["Risquei: ficar no sofá esperando a vontade."],
  ["Tomar banho e jantar assim que chegar."],
  ["Chegar tarde e não ter nada pronto para comer."],
  ["Comer algo simples e ligar para alguém."],
  ["Segunda, 18h: chego e vou direto para o banho."],
  // O passo 8 é a conferência: sem exemplo.
  [],
];

// Título (a pergunta) e a linha de apoio de cada passo, no lugar dos do Fôlego.
const TITULOS = [
  ["O que depende de você?", "Reescreva o problema só com a parte que você pode mudar."],
  ["O que dá para fazer?", "Escreva todas as ideias que vierem. Vale qualquer uma."],
  ["O que não dá para fazer?", "Toque para riscar o que é impossível ou cansa demais."],
  ["Qual você vai testar?", "Escolha uma para esta semana."],
  ["O que pode atrapalhar?", "Opcional."],
  ["O que você faz se atrapalhar?", "Opcional."],
  ["Quando você começa?", "Escolha o dia e a hora."],
  ["Confira o seu plano", "Se quiser mudar algo, volte."],
];

export const PASSOS_PROBLEMA_PRUMO: PassoProblema[] = PASSOS_PROBLEMA.map(({ n }, indice) => ({
  n,
  titulo: TITULOS[indice][0],
  pergunta: TITULOS[indice][1],
  exemplo: EXEMPLOS[indice],
}));

export const TEXTOS_PROBLEMA_PRUMO = {
  ...TEXTOS_PROBLEMA,
  titulo0: "Qual problema você quer resolver?",
  texto0: "Escolha um problema pequeno, que esteja acontecendo agora. Em uns 5 minutos, você sai com um plano.",
  verExemplo: "Ver um exemplo",
  // O nome do campo, nos passos que têm um.
  campos: { 1: "A parte que depende de mim", 2: "Escreva uma ideia", 5: "O que pode atrapalhar", 6: "O que eu faço" },
  planoTitulo: "Seu plano para este problema",
  planoIdeia: "O que vou fazer",
  planoB: "Se atrapalhar",
  planoQuando: "Quando começo",
  salvar: "Salvar meu plano",
  comoFoi: "Testou? Como foi?",
  confirmacaoVoltar: "Voltar à semana",
};

// Registro de pensamento (módulo 6). Os exemplos são os do texto do módulo.
export const TEXTOS_PENSAMENTO_PRUMO = {
  titulo: "Responder a um pensamento",
  explicacao: "Antes de usar, quase sempre passa uma frase pela cabeça. Escreva a sua e o que você diria de volta.",
  pensamento: "Que frase costuma passar pela sua cabeça?",
  pensamentoExemplo: "Por exemplo: uma vez só não faz diferença.",
  resposta: "O que você diria de volta?",
  respostaExemplo: "Por exemplo: na última vez, uma virou quantas?",
  salvar: "Salvar resposta",
  salva: "Resposta salva.",
  comuns: "Toque em um parecido ou escreva o seu.",
  jeitos: "Para montar a resposta, escolha um jeito.",
  outro: "Escrever outro",
  meus: "Meus pensamentos",
  vezes: (total: number) => `Apareceu ${total} vezes`,
};

// Os exemplos e os quatro jeitos de responder são os do texto do módulo 6.
export const PENSAMENTOS_COMUNS_PRUMO = [
  "Eu mereço, depois de hoje",
  "Uma vez só não faz diferença",
  "Eu dou conta",
  "Vou passar lá rapidinho",
  "Já passei do combinado, agora tanto faz",
];

export const JEITOS_DE_RESPONDER_PRUMO = [
  { id: "depois", rotulo: "Pensar no depois", pergunta: "Como você vai estar mais tarde e no dia seguinte?" },
  { id: "amigo", rotulo: "Falar como amigo", pergunta: "O que você diria a um amigo com o mesmo pensamento?" },
  { id: "motivo", rotulo: "Lembrar o motivo", pergunta: "Qual é o seu motivo para mudar, com as suas palavras?" },
  { id: "sair", rotulo: "Sair ou chamar", pergunta: "Para onde você vai ou com quem vai falar?" },
];

export const AVALIACOES_PROBLEMA_PRUMO = ["Ajudou", "Ajudou em parte", "Não ajudou"];

export type PensamentoSalvo = { id: string; pensamento: string; resposta: string; criado_em: string };

// Um cartão por pensamento (o mesmo texto, sem contar maiúscula e ponto final, soma), com a resposta mais nova.
// Recebe os registros do mais novo para o mais antigo.
export function agruparPensamentos(registros: PensamentoSalvo[]) {
  const grupos = new Map<string, PensamentoSalvo & { vezes: number }>();
  for (const registro of registros) {
    const chave = registro.pensamento.toLowerCase().replace(/[.!\s]+$/, "");
    const grupo = grupos.get(chave);
    if (grupo) grupo.vezes += 1;
    else grupos.set(chave, { ...registro, vezes: 1 });
  }
  return [...grupos.values()];
}

export function sanitizarPensamento(entrada: unknown) {
  if (!entrada || typeof entrada !== "object") return null;
  const bruto = entrada as Record<string, unknown>;
  const curto = (valor: unknown) => (typeof valor === "string" ? valor.replace(/\s+/g, " ").trim().slice(0, 200) : "");
  const pensamento = curto(bruto.pensamento);
  const resposta = curto(bruto.resposta);
  return pensamento && resposta ? { pensamento, resposta } : null;
}
