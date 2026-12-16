import { PASSOS_PROBLEMA, type PassoProblema } from "../familia/problema";

// "Resolver um problema em 8 passos" e o registro de pensamento do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T13,
// itens 1 e 2). Os passos, os textos da tela e a limpeza do plano são os do Fôlego (lib/familia/problema.ts);
// aqui ficam os exemplos de quem usa. Os textos da pessoa nunca vão para a IA nem para o Mixpanel.

export const PROBLEMAS_EXEMPLO_PRUMO = [
  "Chegar em casa no fim do dia e ter vontade",
  "Ter dinheiro na mão no dia do pagamento",
  "Não conseguir dormir sem usar",
  "Um amigo que sempre chama para usar",
  "Uma dívida que está tirando o sono",
] as const;

// [PENDÊNCIA DO FUNDADOR: confirmar] A fila não traz o exemplo de cada passo: o mesmo problema do início ao fim.
const EXEMPLOS = [
  ["Chegar em casa no fim do dia e ter vontade.", "Não é: nunca mais sentir vontade."],
  ["Tomar banho assim que chegar", "Jantar logo", "Voltar por outro caminho", "Ligar para alguém", "Ficar no sofá esperando a vontade"],
  ["Riscar: ficar no sofá esperando a vontade."],
  ["Tomar banho e jantar assim que chegar."],
  ["Chegar tarde e não ter nada pronto para comer."],
  ["Comer algo simples e ligar para alguém."],
  ["Segunda, 18h: chego e vou direto para o banho."],
  ["Terça de manhã: como foi a noite? O que ajustar?"],
];

export const PASSOS_PROBLEMA_PRUMO: PassoProblema[] = PASSOS_PROBLEMA.map((passo, indice) => ({ ...passo, exemplo: EXEMPLOS[indice] }));

// Registro de pensamento (módulo 6): as duas perguntas da fila.
export const TEXTOS_PENSAMENTO_PRUMO = {
  titulo: "Responder a um pensamento",
  pensamento: "Qual pensamento costuma aparecer antes do uso?",
  resposta: "O que você responderia a esse pensamento?",
  salvar: "Salvar",
};

export function sanitizarPensamento(entrada: unknown) {
  if (!entrada || typeof entrada !== "object") return null;
  const bruto = entrada as Record<string, unknown>;
  const curto = (valor: unknown) => (typeof valor === "string" ? valor.replace(/\s+/g, " ").trim().slice(0, 200) : "");
  const pensamento = curto(bruto.pensamento);
  const resposta = curto(bruto.resposta);
  return pensamento && resposta ? { pensamento, resposta } : null;
}
