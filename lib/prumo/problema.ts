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
  ["Chegar em casa no fim do dia e ter vontade"],
  ["Tomar banho assim que chegar", "Jantar logo", "Voltar por outro caminho", "Ligar para alguém"],
  ["Risquei: ficar no sofá esperando a vontade."],
  ["Tomar banho e jantar assim que chegar."],
  ["Chegar tarde e não ter nada pronto para comer"],
  ["Comer algo simples e ligar para alguém"],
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
  // Linha antes dos exemplos tocáveis, quando a tela não explica o que são.
  toqueExemplo: "Toque num exemplo ou escreva o seu.",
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

// O "Quando" do plano salvo, por extenso.
export function rotuloQuando(iso: string | null) {
  if (!iso) return "";
  return new Date(iso).toLocaleString("pt-BR", { weekday: "long", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}

// Registro de pensamento (módulo 6). Os exemplos são os do texto do módulo.
export const TEXTOS_PENSAMENTO_PRUMO = {
  titulo: "Responder a um pensamento",
  explicacao: "Antes de usar, quase sempre passa uma frase pela cabeça. Escreva a sua e o que você diria de volta.",
  pensamento: "Que frase costuma passar pela sua cabeça?",
  resposta: "O que você diria de volta?",
  respostaExemplo: "Na última vez, uma virou quantas?",
  salvar: "Salvar resposta",
  salva: "Resposta salva.",
  comuns: "Toque em um parecido ou escreva o seu.",
  respostasProntas: "Toque em uma resposta ou escreva a sua.",
  comecos: "Toque em um começo e complete a frase.",
  outro: "Escrever outro",
  meus: "Meus pensamentos",
  vezes: (total: number) => `Apareceu ${total} vezes`,
};

// Os exemplos são os do texto do módulo 6. As respostas passaram por leitura sem contexto (27/12/2026).
// [PENDÊNCIA DO FUNDADOR: revisão clínica antes de abrir vagas]
export const RESPOSTAS_SUGERIDAS_PRUMO: Record<string, string[]> = {
  "Eu mereço, depois de hoje": ["Mereço um alívio que não me faça mal amanhã", "Hoje foi pesado. Vou ligar para alguém e contar"],
  "Uma vez só não faz diferença": ["Já pensei isso antes, e não parei em uma", "Depois que começo, fica mais difícil parar"],
  "Eu dou conta": ["Já achei que dava conta, e não dei", "Não preciso me testar hoje"],
  "Vou passar lá rapidinho": ["Se eu for até lá, é bem provável que eu use", "Se eu for, já decido agora que horas vou embora"],
  "Já passei do combinado, agora tanto faz": ["Daqui para frente, quanto menos, melhor", "Vou tomar água, comer alguma coisa e ir para casa"],
};

export const PENSAMENTOS_COMUNS_PRUMO = Object.keys(RESPOSTAS_SUGERIDAS_PRUMO);

// Para o pensamento que a pessoa escreveu.
export const COMECOS_DE_RESPOSTA_PRUMO = ["Amanhã eu quero acordar sem", "Em vez de fazer isso agora, eu posso"];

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
