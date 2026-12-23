// Diário de uso do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T06). Um registro por dia, em até 3 toques, sem
// texto livre e sem campo obrigatório de contexto. Textos, opções e a limpeza do que vem do navegador.
//
// Sem import de runtime: o teste (scripts/prumo-diario.test.mjs) roda direto no .ts. Os rótulos das perguntas
// "O que estava acontecendo antes?" são os ROTULOS_SITUACAO daqui; os de "Na hora, usar ajudou em quê?" são os de `ganho`
// do diagnóstico (rotuloDaOpcao, na tela). Os valores são os mesmos do diagnóstico, e o teste confere.

import type { Familia, Gatilho, Respostas } from "./diagnostico";

export type Uso = "nao" | "sim" | "passou_mal";
export type TipoQuantidade = "doses" | "reais" | "costume";
export type Ganho = NonNullable<Respostas["ganho"]>;

export type Opcao<V extends string = string> = { valor: V; rotulo: string };

export const USOS: Opcao<Uso>[] = [
  { valor: "nao", rotulo: "Não usei" },
  { valor: "sim", rotulo: "Usei" },
  { valor: "passou_mal", rotulo: "Usei e passei mal" },
];

// Passo 2: a pergunta e as opções saem da família principal (a primeira marcada no diagnóstico).
export const QUANTIDADES: Record<TipoQuantidade, { pergunta: string; opcoes: Opcao[] }> = {
  doses: {
    pergunta: "Quantas doses, mais ou menos? Conta como 1 dose: uma lata de cerveja, uma taça de vinho ou um copinho de cachaça, vodca ou uísque.",
    opcoes: [
      { valor: "1_2", rotulo: "1 ou 2" },
      { valor: "3_4", rotulo: "3 ou 4" },
      { valor: "5_7", rotulo: "5 a 7" },
      { valor: "8_mais", rotulo: "8 ou mais" },
    ],
  },
  reais: {
    pergunta: "Quanto você gastou, mais ou menos?",
    opcoes: [
      { valor: "ate_50", rotulo: "Até R$ 50" },
      { valor: "51_200", rotulo: "De R$ 51 a R$ 200" },
      { valor: "201_1000", rotulo: "De R$ 201 a R$ 1.000" },
      { valor: "mais_1000", rotulo: "Mais de R$ 1.000" },
    ],
  },
  costume: {
    pergunta: "Foi mais ou menos do que você costuma usar?",
    opcoes: [
      { valor: "menos", rotulo: "Menos" },
      { valor: "igual", rotulo: "O de sempre" },
      { valor: "mais", rotulo: "Mais" },
    ],
  },
};

export function tipoDeQuantidade(familiaPrincipal: Familia | null | undefined): TipoQuantidade {
  if (familiaPrincipal === "alcool") return "doses";
  if (familiaPrincipal === "apostas") return "reais";
  return "costume";
}

// Passo 3: o número é o que vai para prumo_diario.vontade (0 a 3).
export const DIRECAO_VONTADE = "Da mais fraca para a mais forte";
export const VONTADES: Opcao<"0" | "1" | "2" | "3">[] = [
  { valor: "0", rotulo: "Fraca" },
  { valor: "1", rotulo: "Média" },
  { valor: "2", rotulo: "Forte" },
  { valor: "3", rotulo: "Muito forte" },
];

// "Contar mais sobre este dia" (opcional, recolhido). Cada pergunta aceita mais de um chip.
export type CampoContexto = "com_quem" | "onde" | "antes" | "resolveu";
export type Contexto = Record<CampoContexto, string[]>;

export const COM_QUEM: Opcao[] = [
  { valor: "ninguem", rotulo: "Só eu" },
  { valor: "amigos", rotulo: "Amigos" },
  { valor: "familia", rotulo: "Família" },
  { valor: "colegas", rotulo: "Colegas" },
  { valor: "parceria", rotulo: "Parceiro ou parceira" },
  { valor: "desconhecidos", rotulo: "Desconhecidos" },
];

export const ONDE: Opcao[] = [
  { valor: "casa", rotulo: "Em casa" },
  { valor: "rua_bar", rotulo: "Na rua ou num bar" },
  { valor: "festa", rotulo: "Numa festa" },
  { valor: "trabalho", rotulo: "No trabalho" },
  { valor: "celular", rotulo: "No celular" },
];

// Os valores de `gatilhos` e de `ganho` do diagnóstico, na mesma ordem.
export const ANTES: Gatilho[] = ["estresse", "tristeza", "pessoas", "dinheiro", "tedio", "cansaco", "nao_sei"];

// Os mesmos valores com rótulo curto, só para os exercícios (diário, mapa, plano e escorregão). No diagnóstico valem
// os de lá, escritos para "Quando a vontade costuma aparecer?".
export const ROTULOS_SITUACAO: Record<Gatilho, string> = {
  estresse: "Estresse ou ansiedade",
  tristeza: "Tristeza ou solidão",
  pessoas: "Certas pessoas ou festas",
  dinheiro: "Dinheiro na mão",
  tedio: "Fim do dia ou tempo sobrando",
  cansaco: "Cansaço, dor ou noite sem dormir",
  nao_sei: "Não sei dizer",
};

export function rotuloDaSituacao(valor: string) {
  return ROTULOS_SITUACAO[valor as Gatilho] ?? valor;
}

export const RESOLVEU: Ganho[] = ["relaxar", "esquecer", "social", "energia", "dormir", "virar_o_jogo", "nao_sei"];

const VALORES_CONTEXTO: Record<CampoContexto, readonly string[]> = {
  com_quem: COM_QUEM.map((opcao) => opcao.valor),
  onde: ONDE.map((opcao) => opcao.valor),
  antes: ANTES,
  resolveu: RESOLVEU,
};

export const CAMPOS_CONTEXTO: CampoContexto[] = ["com_quem", "onde", "antes", "resolveu"];

export const TEXTOS_DIARIO_PRUMO = {
  titulo: "Como foi o dia?",
  dia: "Qual dia você quer registrar?",
  dias: ["Hoje", "Ontem", "Anteontem"],
  usou: "Você usou neste dia?",
  // Nível 1.
  passouMal:
    "Se ainda estiver passando mal, ou alguém perto de você, ligue 192 agora: dificuldade para respirar, desmaio, convulsão, dor no peito ou confusão forte são sinais de emergência.",
  ligar192: "Ligar 192",
  verOQueFazer: "Ver o que fazer",
  vontade: "Antes de usar, como estava a vontade?",
  salvar: "Salvar este dia",
  contarMais: "Contar mais detalhes",
  perguntasContexto: {
    com_quem: "Com quem você estava?",
    onde: "Onde você estava?",
    antes: "O que estava acontecendo antes?",
    resolveu: "Na hora, usar ajudou em quê?",
  } as Record<CampoContexto, string>,
  jaRegistrado: "Você já registrou este dia. Se salvar de novo, vale o novo.",
  registrado: "Dia registrado.",
  registradoComUso: "Dia registrado. Esses dias ajudam a ver o que se repete no seu uso.",
};

// "2026-12-16" no horário de Brasília. A tela e a rota usam o mesmo relógio, para "hoje" ser o mesmo dia.
export function hojeEmBrasilia(agora = new Date()) {
  const partes = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(agora);
  const parte = (tipo: string) => partes.find((p) => p.type === tipo)?.value;
  return `${parte("year")}-${parte("month")}-${parte("day")}`;
}

const DATA = /^\d{4}-\d{2}-\d{2}$/;

// Hoje, ontem e anteontem, nessa ordem (a dos chips).
export function diasRegistraveis(hoje: string): string[] {
  if (!DATA.test(hoje)) return [];
  const base = new Date(`${hoje}T12:00:00Z`).getTime();
  if (!Number.isFinite(base)) return [];
  return [0, 1, 2].map((atras) => new Date(base - atras * 24 * 60 * 60 * 1000).toISOString().slice(0, 10));
}

export type Registro = {
  dia: string;
  uso: Uso;
  quantidade: string | null;
  vontade: number | null;
  contexto: Contexto | null;
};

function contextoLimpo(entrada: unknown): Contexto | null {
  if (!entrada || typeof entrada !== "object") return null;
  const bruto = entrada as Record<string, unknown>;
  const contexto = {} as Contexto;
  let algum = false;
  for (const campo of CAMPOS_CONTEXTO) {
    const lista = Array.isArray(bruto[campo]) ? (bruto[campo] as unknown[]) : [];
    const valores = VALORES_CONTEXTO[campo].filter((valor) => lista.includes(valor));
    contexto[campo] = valores;
    if (valores.length) algum = true;
  }
  return algum ? contexto : null;
}

// O registro que vem do navegador, limpo. null quando não vale: dia fora de hoje, ontem e anteontem, uso
// desconhecido, quantidade que não é da família principal ou vontade fora de 0 a 3. Com "Não usei", só o dia e o
// uso ficam. O contexto descarta o que não é opção, sem recusar o registro.
export function sanitizarRegistro(entrada: unknown, hoje: string, tipo: TipoQuantidade): Registro | null {
  if (!entrada || typeof entrada !== "object") return null;
  const bruto = entrada as Record<string, unknown>;
  if (typeof bruto.dia !== "string" || !diasRegistraveis(hoje).includes(bruto.dia)) return null;
  const uso = USOS.find((opcao) => opcao.valor === bruto.uso)?.valor;
  if (!uso) return null;
  if (uso === "nao") return { dia: bruto.dia, uso, quantidade: null, vontade: null, contexto: null };

  let quantidade: string | null = null;
  if (bruto.quantidade !== undefined && bruto.quantidade !== null) {
    if (!QUANTIDADES[tipo].opcoes.some((opcao) => opcao.valor === bruto.quantidade)) return null;
    quantidade = bruto.quantidade as string;
  }
  let vontade: number | null = null;
  if (bruto.vontade !== undefined && bruto.vontade !== null) {
    if (typeof bruto.vontade !== "number" || !Number.isInteger(bruto.vontade) || bruto.vontade < 0 || bruto.vontade > 3) return null;
    vontade = bruto.vontade;
  }
  return { dia: bruto.dia, uso, quantidade, vontade, contexto: contextoLimpo(bruto.contexto) };
}
