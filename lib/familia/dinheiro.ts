// "Cuidar do dinheiro da casa" (briefing M6, C9; fila N13, T08). A pessoa escolhe UMA medida para a
// semana e marca como feita no painel.

export const ITEM_DINHEIRO_M6 = { modulo: 6, item: "dinheiro" } as const;

export const AUTOEXCLUSAO_URL = "https://www.gov.br/autoexclusaoapostas";

export const MEDIDAS_DINHEIRO = [
  { id: "separar", titulo: "Separar o seu dinheiro", texto: "Tenha uma conta só sua para receber e pagar o que é seu. Muitos bancos digitais abrem conta pelo celular, sem custo." },
  { id: "cartoes", titulo: "Rever os cartões compartilhados", texto: "Diminua limites, tire cartões adicionais ou troque senhas que outras pessoas conhecem. Faça isso pelo app do banco." },
  { id: "essencial", titulo: "Pagar primeiro o essencial", texto: "Quando o dinheiro entrar, pague antes aluguel, luz, água e comida. O resto vem depois." },
  { id: "pendencias", titulo: "Anotar o que está pendente", texto: "Coloque no papel as contas e dívidas da casa, com valor e vencimento. Ver tudo junto ajuda a decidir." },
  {
    id: "nao_emprestar",
    titulo: "Não emprestar para cobrir perdas",
    texto: "Emprestar para cobrir o que foi gasto com o uso ou com apostas costuma alimentar o ciclo. Se for preciso decidir sobre uma dívida grande, use os 8 passos ou fale com um profissional.",
  },
  { id: "orientacao", titulo: "Buscar orientação gratuita", texto: "O Procon e a Defensoria Pública da sua cidade ajudam a entender e a renegociar dívidas, de graça." },
] as const;

export const TEXTOS_DINHEIRO = {
  titulo: "Cuidar do dinheiro da casa",
  intro: "Proteger o dinheiro da casa é cuidado, não desconfiança. Escolha uma medida para esta semana.",
  escolher: "Escolher esta",
  servicos: "Ver serviços perto de mim",
  autoexclusao: "Ver como funciona a autoexclusão",
  apostas:
    "{{apelido}} também pode pedir o bloqueio de todos os sites de apostas autorizados no Brasil, de graça, pela plataforma de autoexclusão do governo, com a conta gov.br nível prata ou ouro. Só a própria pessoa pode fazer o pedido, mas você pode contar que ele existe, numa conversa calma.",
  confirmacao: "Medida escolhida. Ela fica no painel até você marcar como feita.",
  voltar: "Voltar ao módulo",
  painelRotulo: "Sua medida da semana",
  concluir: "Concluir esta medida",
  escolherOutra: "Escolher outra medida",
};

export function tituloDaMedida(id: string) {
  return MEDIDAS_DINHEIRO.find((medida) => medida.id === id)?.titulo ?? null;
}

export function medidaValida(id: unknown): id is string {
  return typeof id === "string" && MEDIDAS_DINHEIRO.some((medida) => medida.id === id);
}

export type MedidaDoDinheiro = { id: string; medida: string; escolhida_em: string; feita_em: string | null };
