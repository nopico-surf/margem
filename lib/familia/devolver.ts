// "Devolver o que é de {{apelido}}" (briefing M6, C7; fila N13, T08). A pessoa escolhe UMA coisa que faz
// hoje pela pessoa e que é dela, passa por 4 perguntas e avisa com calma. O texto escrito nunca vai pra
// IA nem pro Mixpanel.

export const ITEM_DEVOLVER_M6 = { modulo: 6, item: "devolver" } as const;
export const MAXIMO_FRASE_DEVOLVER = 200;
export const MAXIMO_OUTRO_DEVOLVER = 60;

export type GrupoDevolver = "gerais" | "alcool" | "outras_drogas" | "apostas";

export const CHIPS_DEVOLVER: Array<{ id: string; rotulo: string; grupo: GrupoDevolver }> = [
  { id: "desculpa_trabalho", rotulo: "Dar desculpas no trabalho ou na faculdade", grupo: "gerais" },
  { id: "desculpa_familia", rotulo: "Inventar desculpas para a família ou amigos", grupo: "gerais" },
  { id: "arrumar_bagunca", rotulo: "Arrumar a bagunça depois de um episódio", grupo: "gerais" },
  { id: "acordar", rotulo: "Acordar {{apelido}} para não perder compromisso depois de uma noite de uso", grupo: "gerais" },
  { id: "cancelar_compromissos", rotulo: "Cancelar ou remarcar compromissos de {{apelido}}", grupo: "gerais" },
  { id: "buscar", rotulo: "Buscar {{apelido}} onde estiver, a qualquer hora", grupo: "gerais" },
  { id: "esconder_garrafas", rotulo: "Esconder as garrafas para ninguém ver", grupo: "alcool" },
  { id: "cuidar_de_tudo", rotulo: "Cuidar de tudo no dia seguinte como se nada tivesse acontecido", grupo: "alcool" },
  { id: "dar_dinheiro", rotulo: "Dar dinheiro sem saber para onde vai", grupo: "outras_drogas" },
  { id: "resolver_dividas_pessoas", rotulo: "Resolver problemas com pessoas a quem {{apelido}} deve", grupo: "outras_drogas" },
  { id: "pagar_dividas_aposta", rotulo: "Pagar dívidas de aposta", grupo: "apostas" },
  { id: "transferir_saldo", rotulo: "Transferir dinheiro para cobrir o saldo", grupo: "apostas" },
  { id: "negociar_credores", rotulo: "Negociar com credores no lugar de {{apelido}}", grupo: "apostas" },
  { id: "explicar_dinheiro", rotulo: "Explicar para a família para onde foi o dinheiro", grupo: "apostas" },
];

// Os chips do problema marcado vêm primeiro; "Outro" fica no fim, num campo curto.
export function chipsOrdenados(problemas: string[]) {
  const ordem = (grupo: GrupoDevolver) => (problemas.includes(grupo) ? 0 : grupo === "gerais" ? 1 : 2);
  return [...CHIPS_DEVOLVER].sort((a, b) => ordem(a.grupo) - ordem(b.grupo));
}

export const PERGUNTAS_DEVOLVER = [
  { titulo: "Tem relação direta com o uso?", ajuda: "Por exemplo: a desculpa no trabalho depois de uma noite de uso. Lavar a louça do dia a dia não entra aqui." },
  { titulo: "É fácil para você deixar de fazer?", ajuda: "Comece pelo mais simples. Ninguém precisa começar pelo mais difícil." },
  { titulo: "Não cria um problema maior para você ou para a casa?", ajuda: "Deixar de pagar a luz, por exemplo, pesa em todo mundo." },
  { titulo: "É seguro para todos?", ajuda: "Saúde e segurança vêm sempre primeiro. Se houver risco, não é por aqui." },
] as const;

export const FRASES_AVISO = [
  "A partir de agora, eu não vou mais ligar pro seu trabalho quando você faltar. Não é castigo. Eu só não quero mais fazer isso.",
  "Eu não vou mais pagar essa conta. Eu te amo, e isso é seu para resolver.",
  "Eu não vou mais inventar desculpa pra família. Se perguntarem, eu vou dizer que é melhor falar com você.",
] as const;

// A frase que já vem preenchida, pela escolha. Sem correspondência, o campo começa vazio e a pessoa toca numa das três.
export function fraseInicial(item: string | null) {
  if (item === "desculpa_trabalho") return FRASES_AVISO[0];
  if (item === "pagar_dividas_aposta" || item === "transferir_saldo" || item === "negociar_credores" || item === "dar_dinheiro" || item === "resolver_dividas_pessoas") return FRASES_AVISO[1];
  if (item === "desculpa_familia" || item === "explicar_dinheiro") return FRASES_AVISO[2];
  return "";
}

export const TEXTOS_DEVOLVER = {
  titulo1: "O que você faz hoje que é de {{apelido}}",
  intro: "Resolver pela pessoa quase sempre nasce do amor: proteger, evitar vergonha, evitar briga. Aqui você escolhe uma coisa só para devolver, com segurança.",
  outro: "Outro",
  outroRotulo: "Outra coisa",
  continuar: "Continuar",
  qualPrimeiro: "Qual delas você quer devolver primeiro?",
  sim: "Sim",
  nao: "Não",
  algumNao: "Essa ainda não é a melhor para começar, e tudo bem. Escolha outra da lista.",
  escolherOutra: "Escolher outra",
  medoDaReacao: "Se você tem medo da reação, converse antes com um profissional.",
  verPsicologo: "Ver psicólogo parceiro",
  vouDevolver: "Vou devolver esta",
  titulo3: "Avise antes, num momento tranquilo",
  texto3: "Escolha um momento sem efeito e sem briga. Uma frase curta, sem acusar.",
  campoFrase: "A sua frase",
  depois: "Nos primeiros dias, é comum vir reclamação. Cumpra com calma e não volte a discutir o assunto. Se {{apelido}} passar mal, ajude e, se for preciso, ligue 192.",
  salvar: "Salvar",
  confirmacao: "Combinado com você. No check-in, a gente vê como foi.",
  voltar: "Voltar ao módulo",
  painelRotulo: "Você vai devolver",
  verEditar: "Ver e editar",
  escolherOutraDepois: "Escolher outra",
};

// "Esta semana" no painel e o card do módulo: o item escolhido, por extenso.
export function rotuloDoItemDevolvido(item: string, itemOutro: string | null) {
  if (item === "outro") return itemOutro?.trim() || "Outra coisa";
  return CHIPS_DEVOLVER.find((chip) => chip.id === item)?.rotulo ?? "Outra coisa";
}

export type Devolver = { id?: string; item: string; item_outro: string | null; frase: string };

function curto(valor: unknown, maximo: number) {
  return typeof valor === "string" ? valor.replace(/\s+/g, " ").trim().slice(0, maximo) : "";
}

export function sanitizarDevolver(entrada: unknown): Devolver | null {
  if (!entrada || typeof entrada !== "object") return null;
  const { item, item_outro, frase } = entrada as Record<string, unknown>;
  if (typeof item !== "string") return null;
  const conhecido = item === "outro" || CHIPS_DEVOLVER.some((chip) => chip.id === item);
  if (!conhecido) return null;
  const outro = curto(item_outro, MAXIMO_OUTRO_DEVOLVER);
  if (item === "outro" && !outro) return null;
  const fraseLimpa = curto(frase, MAXIMO_FRASE_DEVOLVER);
  if (!fraseLimpa) return null;
  return { item, item_outro: item === "outro" ? outro : null, frase: fraseLimpa };
}
