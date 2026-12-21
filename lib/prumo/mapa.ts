// Mapa do uso e plano para um gatilho (fila docs/prumo/P2-P4-fila.md, P3-T08). Regras puras, sem banco e sem tela,
// para o teste rodar direto no Node (scripts/prumo-mapa.test.mjs). O mapa termina em ação: o plano para um
// gatilho. Nada daqui vai para o Mixpanel, e o mapa nunca mostra porcentagem nem sequência de dias.

import type { Gatilho, Respostas } from "./diagnostico";
import { ANTES, COM_QUEM, diasRegistraveis, hojeEmBrasilia, ONDE, RESOLVEU, type CampoContexto, type Ganho, type Registro } from "./diario";

export const DIAS_DO_MAPA = 14;
export const MINIMO_DE_REGISTROS = 3;
// "Dias com vontade forte": Forte (2) ou Muito forte (3) no diário.
export const VONTADE_FORTE = 2;
export const MAXIMO_PLANO_GATILHO = 280;
// Acima disto, a tela sugere um plano mais fácil, sem bloquear.
export const DIFICULDADE_ALTA = 7;

export type Custo = NonNullable<Respostas["custos"]>[number];
export type Pesou = Custo | "nada_pesou";
export type Jeito = "evitar" | "ambiente" | "outra_coisa";

// "Pense na última vez": o que vai para prumo_exercicios.dados (modulo 2, item ultima_vez). Só chips.
export type CampoUltimaVez = CampoContexto | "pesou";
export type UltimaVez = Record<CampoContexto, string[]> & { pesou: Pesou[] };

export const PERGUNTAS_ULTIMA_VEZ: CampoUltimaVez[] = ["onde", "com_quem", "antes", "resolveu", "pesou"];

export const ULTIMA_VEZ_VAZIA: UltimaVez = { onde: [], com_quem: [], antes: [], resolveu: [], pesou: [] };

// As opções de `custos` do diagnóstico, na mesma ordem, mais "Nada pesou". O teste confere com o diagnóstico.
export const PESOU: Pesou[] = ["saude", "dinheiro", "trabalho", "relacoes", "riscos", "nada_ainda", "nada_pesou"];
// Respostas que dizem que nada pesou: não somam no mapa, e marcar uma desmarca o resto.
export const SEM_PESO: Pesou[] = ["nada_ainda", "nada_pesou"];

const VALORES: Record<CampoUltimaVez, readonly string[]> = {
  onde: ONDE.map((opcao) => opcao.valor),
  com_quem: COM_QUEM.map((opcao) => opcao.valor),
  antes: ANTES,
  resolveu: RESOLVEU,
  pesou: PESOU,
};

// Marca ou desmarca um chip. Em "pesou", "Nada pesou" (ou "Nada ainda") fica sempre sem companhia.
export function alternarUltimaVez(atual: UltimaVez, campo: CampoUltimaVez, valor: string): UltimaVez {
  const marcados: string[] = atual[campo];
  if (marcados.includes(valor)) return { ...atual, [campo]: marcados.filter((item) => item !== valor) };
  if (campo !== "pesou") return { ...atual, [campo]: [...marcados, valor] };
  const semPeso = SEM_PESO as string[];
  const outros = semPeso.includes(valor) ? [] : marcados.filter((item) => !semPeso.includes(item));
  return { ...atual, pesou: [...outros, valor] as Pesou[] };
}

// O que vem do navegador (ou do banco): só opções conhecidas. null quando não sobra nenhuma.
export function sanitizarUltimaVez(entrada: unknown): UltimaVez | null {
  if (!entrada || typeof entrada !== "object") return null;
  const bruto = entrada as Record<string, unknown>;
  const limpo = {} as Record<CampoUltimaVez, string[]>;
  let algum = false;
  for (const campo of PERGUNTAS_ULTIMA_VEZ) {
    const lista = Array.isArray(bruto[campo]) ? (bruto[campo] as unknown[]) : [];
    limpo[campo] = VALORES[campo].filter((valor) => lista.includes(valor));
    if (limpo[campo].length) algum = true;
  }
  const semPeso = limpo.pesou.find((valor) => (SEM_PESO as string[]).includes(valor));
  if (semPeso) limpo.pesou = [semPeso];
  return algum ? (limpo as UltimaVez) : null;
}

// Quantas vezes a vontade passou, entre as vezes em que a pessoa abriu o plano e respondeu "Como foi?"
// (prumo_vontades). Sem nenhuma em que passou, devolve null: o mapa não mostra o zero.
export type ResumoDeVontades = { passou: number; total: number };
export function resumoDeVontades(linhas: Array<{ desfecho?: unknown }>): ResumoDeVontades | null {
  const validas = linhas.filter((linha) => linha.desfecho === "passou" || linha.desfecho === "ainda_nao" || linha.desfecho === "usei");
  const passou = validas.filter((linha) => linha.desfecho === "passou").length;
  return passou > 0 ? { passou, total: validas.length } : null;
}

export type Mapa = {
  diasComUso: number;
  diasSemUso: number;
  antecedentes: Gatilho[];
  resolve: Ganho | null;
  custos: Custo[];
  diasVontadeForte: number;
  poucoRegistro: boolean;
};

// Os mais marcados primeiro; no empate, a ordem da lista de opções. "Não sei dizer" não conta.
function maisComuns<V extends string>(ordem: readonly V[], listas: Array<string[] | undefined>): V[] {
  const contagem = new Map<string, number>();
  for (const lista of listas) for (const valor of lista ?? []) contagem.set(valor, (contagem.get(valor) ?? 0) + 1);
  return ordem
    .filter((valor) => valor !== "nao_sei" && contagem.has(valor))
    .sort((a, b) => (contagem.get(b) ?? 0) - (contagem.get(a) ?? 0));
}

// `registros`: os dias do diário (os de fora dos últimos 14 não contam). `ultimaVez`: o "Pense na última vez",
// que é um registro de contexto, não de dia: conta no que vem antes, no que resolve e no que pesou, nunca nos dias.
// Com menos de 3 dias registrados, o diário ainda não entra no contexto: vale a última vez e, sem ela, o
// diagnóstico.
export function montarMapa(diagnostico: Respostas | null | undefined, registros: Registro[], agora: Date, ultimaVez?: UltimaVez | null): Mapa {
  const hoje = hojeEmBrasilia(agora);
  const inicio = inicioDoMapa(agora);
  const dias = registros.filter((registro) => registro.dia >= inicio && registro.dia <= hoje);
  const poucoRegistro = dias.length < MINIMO_DE_REGISTROS;
  const contextos = [...(poucoRegistro ? [] : dias.map((registro) => registro.contexto)), ultimaVez ?? null];

  let antecedentes = maisComuns(ANTES, contextos.map((contexto) => contexto?.antes)).slice(0, 2);
  if (!antecedentes.length) antecedentes = (diagnostico?.gatilhos ?? []).filter((gatilho) => gatilho !== "nao_sei").slice(0, 2);

  const doDiagnostico = diagnostico?.ganho && diagnostico.ganho !== "nao_sei" ? diagnostico.ganho : null;
  const resolve = maisComuns(RESOLVEU, contextos.map((contexto) => contexto?.resolveu))[0] ?? doDiagnostico;

  const custos = [...new Set<Pesou>([...(ultimaVez?.pesou ?? []), ...(diagnostico?.custos ?? [])])].filter(
    (custo): custo is Custo => !SEM_PESO.includes(custo),
  );

  return {
    diasComUso: dias.filter((registro) => registro.uso !== "nao").length,
    diasSemUso: dias.filter((registro) => registro.uso === "nao").length,
    antecedentes,
    resolve,
    custos,
    diasVontadeForte: dias.filter((registro) => (registro.vontade ?? 0) >= VONTADE_FORTE).length,
    poucoRegistro,
  };
}

// O primeiro dia da janela do mapa: hoje e os 13 anteriores.
export function inicioDoMapa(agora: Date) {
  const hoje = diasRegistraveis(hojeEmBrasilia(agora))[0];
  return new Date(new Date(`${hoje}T12:00:00Z`).getTime() - (DIAS_DO_MAPA - 1) * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export const JEITOS: Array<{ valor: Jeito; rotulo: string; descricao: string }> = [
  { valor: "evitar", rotulo: "Evitar", descricao: "Ficar longe do que puxa a vontade, antes de ela chegar." },
  { valor: "ambiente", rotulo: "Mudar o ambiente", descricao: "Sair do lugar ou mudar o que está ao seu redor quando a vontade vier." },
  { valor: "outra_coisa", rotulo: "Fazer outra coisa", descricao: "Ocupar o corpo e a cabeça por uns minutos, até a onda baixar." },
];

// Sugestões concretas por gatilho e por jeito, mostradas como chips na etapa do texto. Vêm de estratégias
// descritas na prevenção de recaída em TCC: adiar e deixar a onda passar (urge surfing, atrasar 10 a 15 minutos),
// sair do ambiente, trocar o comportamento, planos "se... então..." (intenções de implementação), cuidar de fome,
// cansaço, solidão e raiva (HALT) e contato social. Curtas, em primeira pessoa, sem prometer resultado.
export const SUGESTOES_PLANO: Record<Exclude<Gatilho, "nao_sei">, Record<Jeito, string[]>> = {
  estresse: {
    evitar: [
      "Nos dias de muita pressão, não passo no lugar onde costumo comprar.",
      "Deixo o que uso longe de casa nos dias mais pesados.",
      "Separo 10 minutos no fim do trabalho antes de qualquer outra coisa.",
    ],
    ambiente: [
      "Se a tensão subir, saio do lugar e dou uma volta de 10 minutos.",
      "Lavo o rosto e vou para um cômodo mais quieto.",
      "Vou para a rua tomar ar antes de decidir qualquer coisa.",
    ],
    outra_coisa: [
      "Respiro devagar: puxo o ar contando 4 e solto contando 6, por 5 minutos.",
      "Ponho uma música e caminho até ela acabar.",
      "Faço alguns alongamentos ou uns minutos de exercício.",
      "Escrevo no celular o que me estressou, só para tirar da cabeça.",
    ],
  },
  tristeza: {
    evitar: [
      "Nos dias mais pesados, não deixo o que costumo usar por perto.",
      "Se bater a solidão, não abro o aplicativo de pedir bebida nem a conversa com quem vende.",
      "Combino de antemão um horário para falar com alguém nos dias ruins.",
    ],
    ambiente: [
      "Se a tristeza vier em casa, vou para um lugar com gente, como uma padaria ou a casa de alguém.",
      "Abro a janela, acendo a luz e saio do quarto.",
      "Vou até a casa de alguém de confiança, mesmo que seja por meia hora.",
    ],
    outra_coisa: [
      "Mando um oi para alguém e deixo a conversa rolar, sem falar do uso.",
      "Tomo um banho e troco de roupa.",
      "Deixo a vontade como uma onda e espero 15 minutos antes de decidir qualquer coisa.",
      "Ligo para o 188 (CVV) se estiver pesado demais, a qualquer hora.",
    ],
  },
  pessoas: {
    evitar: [
      "Por enquanto, não aceito convite de lugar onde o uso é o centro da noite.",
      "Aviso antes que não vou usar, para não ter de explicar na hora.",
      "Escolho encontros de dia ou em lugares sem bebida.",
    ],
    ambiente: [
      "Se oferecerem, digo 'hoje não' e vou para outro canto.",
      "Chego com um horário de saída combinado e vou embora quando chegar.",
      "Fico perto de quem sabe que estou me cuidando.",
      "Levo algo de que eu goste para ter um copo na mão.",
    ],
    outra_coisa: [
      "Se oferecerem, digo a frase que deixei pronta e mudo de assunto.",
      "Ajudo com alguma coisa na festa, como servir ou trocar a música.",
      "Mando mensagem para alguém de fora e espero 15 minutos.",
    ],
  },
  dinheiro: {
    evitar: [
      "Deixo o cartão e o dinheiro de reserva em casa nos dias de risco.",
      "Tiro o aplicativo do banco da tela inicial do celular.",
      "Peço para alguém de confiança guardar uma parte do valor por alguns dias.",
    ],
    ambiente: [
      "Se estiver com dinheiro na mão, vou direto para casa e pago o que preciso primeiro.",
      "Evito o caminho onde costumo gastar com isso.",
      "Faço as compras da semana logo que o dinheiro entra.",
    ],
    outra_coisa: [
      "Quando o dinheiro entrar, separo o das contas antes de qualquer outra coisa.",
      "Ligo para alguém de confiança e conto que o dinheiro entrou, antes de decidir.",
      "Espero 15 minutos antes de gastar e uso esse tempo para anotar o que preciso comprar.",
    ],
  },
  tedio: {
    evitar: [
      "Encho o fim do dia com um compromisso fixo, como treino, curso ou encontro com alguém.",
      "No horário em que a vontade costuma vir, não fico em casa sem programação.",
      "Deixo uma lista no celular do que posso fazer quando sobrar tempo.",
    ],
    ambiente: [
      "Quando sobrar tempo, saio de casa e vou a algum lugar, mesmo perto.",
      "Mudo a arrumação do cômodo onde costumo ficar parado.",
      "Vou a um lugar com movimento, como praça, mercado ou academia.",
    ],
    outra_coisa: [
      "Cozinho alguma coisa de que eu gosto.",
      "Faço uma caminhada de 15 minutos.",
      "Ligo para um amigo ou parente.",
      "Vejo um episódio de uma série e só depois decido o resto.",
    ],
  },
  cansaco: {
    evitar: [
      "Não pulo refeição nem água, porque fome e sede aumentam a vontade.",
      "Vou deitar mais cedo nos dias em que dormi mal.",
      "Evito decidir algo importante quando estou muito cansado(a).",
    ],
    ambiente: [
      "Deito em um lugar quieto e escuro por 20 minutos, mesmo sem dormir.",
      "Tomo um banho morno e saio do lugar onde costumo usar.",
      "Deixo o celular longe e o quarto em silêncio.",
    ],
    outra_coisa: [
      "Como alguma coisa e tomo um copo de água antes de qualquer decisão.",
      "Faço uma pausa de 10 minutos com os olhos fechados e respiro devagar.",
      "Se a dor ou o sono ruim forem frequentes, marco uma consulta com um médico.",
    ],
  },
};

// As sugestões do jeito escolhido para o gatilho, até 4. Sem gatilho ou jeito, nenhuma.
export function sugestoesDoPlano(gatilho: Gatilho | null, jeito: Jeito | null): string[] {
  if (!gatilho || !jeito || gatilho === "nao_sei") return [];
  return SUGESTOES_PLANO[gatilho][jeito].slice(0, 4);
}

// Os gatilhos que dá para preparar: os do mapa ou, sem nenhum, todos menos "Não sei dizer".
export function gatilhosDoPlano(mapa: Mapa): Gatilho[] {
  return mapa.antecedentes.length ? mapa.antecedentes : ANTES.filter((gatilho) => gatilho !== "nao_sei");
}

export type PlanoGatilho = { gatilho: Gatilho; jeito: Jeito; plano: string; dificuldade: number };

// O plano só vale completo. `gatilho` é o id do diagnóstico: o plano para a vontade escreve "Se for" mais o
// rótulo dele em minúscula (tituloDoGatilho, lib/prumo/plano-vontade.ts).
export function sanitizarPlanoGatilho(entrada: unknown): PlanoGatilho | null {
  if (!entrada || typeof entrada !== "object") return null;
  const bruto = entrada as Record<string, unknown>;
  const gatilho = ANTES.find((valor) => valor === bruto.gatilho && valor !== "nao_sei");
  const jeito = JEITOS.find((opcao) => opcao.valor === bruto.jeito)?.valor;
  const plano = typeof bruto.plano === "string" ? bruto.plano.replace(/\s+/g, " ").trim().slice(0, MAXIMO_PLANO_GATILHO) : "";
  const dificuldade = bruto.dificuldade;
  if (!gatilho || !jeito || !plano || typeof dificuldade !== "number" || !Number.isInteger(dificuldade) || dificuldade < 1 || dificuldade > 10) return null;
  return { gatilho, jeito, plano, dificuldade };
}

// "a", "a e b", "a, b e c".
export function juntar(itens: string[]) {
  return itens.length < 2 ? (itens[0] ?? "") : `${itens.slice(0, -1).join(", ")} e ${itens[itens.length - 1]}`;
}

// O rótulo de um chip no meio de uma frase.
export function noMeioDaFrase(rotulo: string) {
  return rotulo.charAt(0).toLocaleLowerCase("pt-BR") + rotulo.slice(1);
}

export const TEXTOS_MAPA_PRUMO = {
  ultimaVezTitulo: "Pense na última vez que você usou",
  perguntas: {
    onde: "Onde você estava?",
    com_quem: "Com quem?",
    antes: "O que você sentia logo antes?",
    resolveu: "O que o uso resolveu na hora?",
    pesou: "E no dia seguinte, o que pesou?",
  } as Record<CampoUltimaVez, string>,
  nadaPesou: "Nada pesou",
  // [PENDÊNCIA DO FUNDADOR: confirmar] A fila só traz o botão da última pergunta; este é o do Fôlego.
  continuar: "Continuar",
  verMapa: "Ver o meu mapa",
  mapaTitulo: "O seu mapa",
  vontades: ({ passou, total }: ResumoDeVontades) =>
    passou === total
      ? total === 1
        ? "Na vez em que você abriu o plano para a vontade, ela passou."
        : `Nas ${total} vezes em que você abriu o plano para a vontade, ela passou.`
      : `Das ${total} vezes em que você abriu o plano para a vontade, ela passou em ${passou}.`,
  antes: (itens: string[]) => `O que costuma vir antes: ${juntar(itens)}.`,
  resolve: (ganho: string) => `O que o uso resolve na hora: ${ganho}.`,
  cobra: (custos: string[]) => `O que ele tem cobrado: ${juntar(custos)}.`,
  dias: (comUso: number, semUso: number) =>
    `Nos últimos 14 dias, você registrou ${comUso} ${comUso === 1 ? "dia" : "dias"} com uso e ${semUso} sem. Dias sem registro não entram na conta.`,
  poucoRegistro:
    "Com mais alguns dias no diário, o mapa fica mais parecido com a sua rotina. Por enquanto, ele usa o que você contou no diagnóstico.",
  montarPlano: "Montar um plano para um gatilho",
  planoTitulo: "Um plano para um gatilho",
  qualPreparar: "Qual destes você quer preparar primeiro?",
  qualJeito: "Que jeito você quer tentar?",
  oQueFazer: "Da próxima vez que isso acontecer, o que você vai fazer?",
  sugestoesTitulo: "Ideias para começar. Toque em uma e ajuste do seu jeito.",
  // [PENDÊNCIA DO FUNDADOR: confirmar] Rótulo de dentro do campo: a pergunta não cabe nele no celular.
  campoPlano: "O meu plano",
  quaoDificil: "De 1 a 10, quão difícil parece?",
  maisFacil: "1 é bem fácil",
  maisDificil: "10 é bem difícil",
  puxado: "Parece puxado. Que tal um plano mais fácil? O melhor plano é o que cabe na sua semana.",
  salvar: "Salvar o meu plano",
  salvo: "Plano salvo. Ele aparece também no seu plano para a vontade.",
};
