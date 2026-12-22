import type { Familia } from "./diagnostico";
import type { MetaPrumo } from "./painel";

// Treino de recusa do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T12). Cenários, montagem dos prompts e textos da
// tela, sem import de runtime, para os testes rodarem direto no Node. A conversa nunca é gravada: o servidor
// guarda só a data, o cenário, os turnos e o retorno (prumo_simulacoes, como no Fôlego).

export type CenarioTreino = "oferta-de-amigo" | "oferta-na-festa" | "alguem-insiste" | "convite-para-apostar" | "pedir-apoio";

// Os 5 cenários (tabela do item 3) e o item do módulo 5 de cada um. `conclui`: o item conta como feito quando o
// retorno aparece; o "pedido" não, porque o pedido de verdade é fora do app (conclui pelo "Marcar como concluído").
export const MODULO_DO_TREINO = 5;
export const CENARIOS_TREINO_PRUMO: Array<{ id: CenarioTreino; item: string; conclui: boolean; oferta: boolean }> = [
  { id: "oferta-de-amigo", item: "treino_amigo", conclui: true, oferta: true },
  { id: "oferta-na-festa", item: "treino_festa", conclui: true, oferta: true },
  { id: "alguem-insiste", item: "treino_insiste", conclui: true, oferta: true },
  { id: "convite-para-apostar", item: "treino_apostas", conclui: true, oferta: false },
  { id: "pedir-apoio", item: "pedido", conclui: false, oferta: false },
];

export function cenarioDoTreino(id: unknown) {
  return CENARIOS_TREINO_PRUMO.find((cenario) => cenario.id === id) ?? null;
}

// Rótulo de cada família no {{familias}} do prompt, em minúsculas (item 3). A fila não traz a tabela: os rótulos
// saem dos títulos "No caso de..." dos módulos da P2, sem vírgula para não confundir a lista.
// [PENDÊNCIA DO FUNDADOR: confirmar os rótulos]
export const ROTULO_FAMILIA_TREINO: Record<Familia, string> = {
  alcool: "álcool",
  calmante: "calmantes ou remédios para dormir",
  remedio_indefinido: "remédios",
  opioide: "opioides",
  estimulante: "cocaína ou crack",
  empatogeno: "bala ou ecstasy",
  psicodelico: "psicodélicos",
  dissociativo: "cetamina ou outros dissociativos",
  inalante: "inalantes",
  nitrito: "poppers",
  nps: "k2 ou outras substâncias novas",
  maconha: "maconha",
  nicotina: "cigarro",
  apostas: "apostas",
  outra: "outras drogas",
};

// {{familias}}: sem "apostas" nos cenários de oferta e só "apostas" no convite para apostar. Vazio: "álcool ou
// outras drogas". O pedido de apoio leva todas as marcadas.
export function familiasDoPrompt(familias: Familia[], cenario: CenarioTreino) {
  const escolhidas =
    cenario === "convite-para-apostar"
      ? familias.filter((familia) => familia === "apostas")
      : cenario === "pedir-apoio"
        ? familias
        : familias.filter((familia) => familia !== "apostas");
  return escolhidas.map((familia) => ROTULO_FAMILIA_TREINO[familia].toLowerCase()).join(", ") || "álcool ou outras drogas";
}

// {{meta}} (item 3). Vazio: "mudar a relação com o uso".
const TEXTO_META: Record<MetaPrumo, string> = {
  parar: "parar",
  diminuir: "diminuir",
  menos_risco: "usar com menos risco",
  entender: "entender melhor o próprio uso antes de decidir",
};

export function metaDoPrompt(meta: MetaPrumo | null) {
  return meta ? TEXTO_META[meta] : "mudar a relação com o uso";
}

type DadosDoPrompt = { familias: Familia[]; meta: MetaPrumo | null };
type CenarioDoPrompt = { id: CenarioTreino; contexto: string; notaDoPersonagem: string; focoDoFeedback: string };

// Prompt do personagem: a cena e a nota entram antes das trocas, como no Fôlego. Só as famílias e a meta vão para
// a IA: nenhum nome, contato ou resposta do diagnóstico.
export function promptDoPersonagemPrumo(base: string, cenario: CenarioDoPrompt, dados: DadosDoPrompt) {
  const comCena = base.replaceAll("{{contexto_do_cenario}}", cenario.contexto);
  const prompt = cenario.notaDoPersonagem ? `${comCena}\n\nAjuste para esta cena: ${cenario.notaDoPersonagem}` : comCena;
  return prompt.replaceAll("{{familias}}", familiasDoPrompt(dados.familias, cenario.id)).replaceAll("{{meta}}", metaDoPrompt(dados.meta));
}

// Prompt do retorno: o foco do cenário entra no fim, como no Fôlego.
export function promptDoFeedbackPrumo(base: string, cenario: CenarioDoPrompt, dados: DadosDoPrompt) {
  const prompt = cenario.focoDoFeedback ? `${base}\n\nFoco desta cena: ${cenario.focoDoFeedback}` : base;
  return prompt.replaceAll("{{meta}}", metaDoPrompt(dados.meta));
}

// Transcrição para o retorno: "Você:" é quem treina e "Personagem:" é a IA (item 3). As falas usam os autores do
// simulador do Fôlego ("familiar" é quem treina), para reaproveitar o historicoValido.
export function transcricaoPrumo(historico: Array<{ autor: "familiar" | "pessoa"; texto: string }>) {
  return historico.map((fala) => `${fala.autor === "familiar" ? "Você" : "Personagem"}: ${fala.texto}`).join("\n");
}

// Textos da tela. Os da fila: semIa e aviso. Os outros são os do simulador do Fôlego.
export const TEXTOS_TREINO_PRUMO = {
  semIa:
    "O treino de conversa usa inteligência artificial, e você escolheu não usar. Dá para ligar em Configurações. Enquanto isso, as frases prontas abaixo ajudam do mesmo jeito.",
  aviso: "Este treino é feito por uma inteligência artificial, não por uma pessoa nem por um profissional. Ela pode errar.",
  objetivo: "Seu objetivo:",
  // Fôlego: "Você escreve ou fala até N mensagens..."; o Prumo não tem o microfone.
  mensagens: (maximo: number) => `Você escreve até ${maximo} mensagens. Quando quiser, termine e veja o retorno.`,
  comecar: "Começar o treino",
  campo: "Escreva o que você diria",
  dica: (atual: number, maximo: number) => `Mensagem ${atual} de ${maximo}`,
  terminar: "Terminar e ver o retorno",
  erro: "Não foi possível carregar o treino agora.",
  tentar: "Tentar carregar o treino de novo",
  limiteDiario: "Você chegou ao limite de treinos por hoje. Amanhã dá pra treinar de novo.",
  segurancaTitulo: "Sua segurança vem primeiro",
  segurancaTexto: "Se você ou alguém perto de você está em perigo agora, peça ajuda já. Nenhuma conversa vale mais do que a sua segurança.",
  abrirPlano: "Abrir meu plano para a vontade",
  retornoTitulo: "Como foi o seu treino",
  retornoAviso: "Este retorno foi escrito por uma IA e pode ter erros. Use o que fizer sentido pra você.",
  funcionou: "O que funcionou",
  diferente: "O que tentar diferente",
  frase: "Uma frase para levar",
  voltarModulo: (numero: number) => `Voltar para o módulo ${numero}`,
  voltarPainel: "Voltar ao painel",
  verFrases: "Ver minhas frases",
  rotuloPersonagem: "Personagem, no treino com IA",
};
