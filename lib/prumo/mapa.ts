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

// Sugestões concretas por gatilho, mostradas como chips na etapa do texto. Vêm de estratégias descritas na
// prevenção de recaída em TCC: adiar e deixar a onda passar (urge surfing, atrasar 10 a 15 minutos), sair do
// ambiente, trocar o comportamento, planos "se... então..." (intenções de implementação), cuidar de fome, cansaço,
// solidão e raiva (HALT) e contato social. Cada lista mistura sair do lugar (1), fazer outra coisa (2) e ficar longe
// (1), sem a pessoa escolher uma categoria antes (pesquisa de 01/01/2027). Curtas, em primeira pessoa, sem prometer
// resultado.
export const SUGESTOES_PLANO: Record<Exclude<Gatilho, "nao_sei">, string[]> = {
  estresse: [
    "Se a tensão subir, saio do lugar e dou uma volta de 10 minutos.",
    "Respiro devagar: puxo o ar contando 4 e solto contando 6, por 5 minutos.",
    "Conto para alguém o que me estressou, só para tirar da cabeça.",
    "Nos dias de muita pressão, não passo no lugar onde costumo comprar.",
  ],
  tristeza: [
    "Se a tristeza vier em casa, vou para um lugar com gente, como uma padaria ou a casa de alguém.",
    "Mando um oi para alguém e deixo a conversa rolar, sem falar do uso.",
    "Ligo para o 188 (CVV) se estiver pesado demais, a qualquer hora.",
    "Nos dias mais pesados, não deixo o que costumo usar por perto.",
  ],
  pessoas: [
    "Se oferecerem, digo 'hoje não' e vou para outro canto.",
    "Se oferecerem, digo a frase que deixei pronta e mudo de assunto.",
    "Mando mensagem para alguém de fora e espero 15 minutos.",
    "Por enquanto, não vou a lugar onde todo mundo vai usar.",
  ],
  dinheiro: [
    "Se estiver com dinheiro na mão, vou direto para casa e pago o que preciso primeiro.",
    "Quando o dinheiro entrar, separo o das contas antes de qualquer outra coisa.",
    "Ligo para alguém de confiança e conto que o dinheiro entrou, antes de decidir.",
    "Deixo o cartão e o dinheiro de reserva em casa nos dias de risco.",
  ],
  tedio: [
    "Quando sobrar tempo, saio de casa e vou a algum lugar, mesmo perto.",
    "Cozinho alguma coisa de que eu gosto.",
    "Ligo para um amigo ou parente.",
    "Encho o fim do dia com um compromisso fixo, como treino, curso ou encontro com alguém.",
  ],
  cansaco: [
    "Deito em um lugar quieto e escuro por 20 minutos, mesmo sem dormir.",
    "Como alguma coisa e tomo um copo de água antes de qualquer decisão.",
    "Faço uma pausa de 10 minutos com os olhos fechados e respiro devagar.",
    "Vou deitar mais cedo nos dias em que dormi mal.",
  ],
};

// As sugestões para o gatilho. Sem gatilho, nenhuma.
export function sugestoesDoPlano(gatilho: Gatilho | null): string[] {
  return gatilho && gatilho !== "nao_sei" ? SUGESTOES_PLANO[gatilho] : [];
}

// Os gatilhos que dá para preparar: os do mapa ou, sem nenhum, todos menos "Não sei dizer".
export function gatilhosDoPlano(mapa: Mapa): Gatilho[] {
  return mapa.antecedentes.length ? mapa.antecedentes : ANTES.filter((gatilho) => gatilho !== "nao_sei");
}

export type PlanoGatilho = { gatilho: Gatilho; plano: string; dificuldade: number };

// O plano só vale completo. `gatilho` é o id do diagnóstico: o plano para a vontade escreve "Plano para:" mais
// o rótulo dele em minúscula (tituloDoGatilho, lib/prumo/plano-vontade.ts).
export function sanitizarPlanoGatilho(entrada: unknown): PlanoGatilho | null {
  if (!entrada || typeof entrada !== "object") return null;
  const bruto = entrada as Record<string, unknown>;
  const gatilho = ANTES.find((valor) => valor === bruto.gatilho && valor !== "nao_sei");
  const plano = typeof bruto.plano === "string" ? bruto.plano.replace(/\s+/g, " ").trim().slice(0, MAXIMO_PLANO_GATILHO) : "";
  const dificuldade = bruto.dificuldade;
  if (!gatilho || !plano || typeof dificuldade !== "number" || !Number.isInteger(dificuldade) || dificuldade < 1 || dificuldade > 10) return null;
  return { gatilho, plano, dificuldade };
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
    com_quem: "Com quem você estava?",
    antes: "O que estava acontecendo antes?",
    resolveu: "Na hora, usar ajudou em quê?",
    pesou: "No dia seguinte, o que ficou ruim?",
  } as Record<CampoUltimaVez, string>,
  nadaPesou: "Nada ficou ruim",
  // [PENDÊNCIA DO FUNDADOR: confirmar] A fila só traz o botão da última pergunta; este é o do Fôlego.
  continuar: "Continuar",
  verMapa: "Ver mapa",
  mapaTitulo: "Mapa do seu uso",
  vontades: ({ passou, total }: ResumoDeVontades) =>
    passou === total
      ? total === 1
        ? "Na vez em que você abriu o plano para a vontade, ela passou."
        : `Nas ${total} vezes em que você abriu o plano para a vontade, ela passou.`
      : `Das ${total} vezes em que você abriu o plano para a vontade, ela passou em ${passou}.`,
  antes: (itens: string[]) => `O que costuma vir antes: ${juntar(itens)}.`,
  resolve: (ganho: string) => `O que o uso resolve na hora: ${ganho}.`,
  cobra: (custos: string[]) => `O que o uso tem custado: ${juntar(custos)}.`,
  dias: (comUso: number, semUso: number) =>
    `Nos últimos 14 dias, você registrou ${comUso} ${comUso === 1 ? "dia" : "dias"} com uso e ${semUso} sem. Dias sem registro não entram na conta.`,
  poucoRegistro:
    "Por enquanto, o mapa usa o que você respondeu até aqui. Com mais dias no diário, ele fica mais parecido com a sua rotina.",
  montarPlano: "Montar um plano",
  planoTitulo: "Plano para a próxima vez",
  qualPreparar: "Para qual situação você quer um plano?",
  oQueFazer: "Da próxima vez que isso acontecer, o que você vai fazer?",
  sugestoesTitulo: "Toque numa ideia ou escreva a sua.",
  // [PENDÊNCIA DO FUNDADOR: confirmar] Rótulo de dentro do campo: a pergunta não cabe nele no celular.
  campoPlano: "O que eu vou fazer",
  quaoDificil: "De 1 a 10, o quanto parece difícil?",
  maisFacil: "1 é bem fácil",
  maisDificil: "10 é bem difícil",
  puxado: "Parece difícil demais. Que tal voltar e escolher algo mais fácil?",
  salvar: "Salvar plano",
  salvo: "Plano salvo. Ele vai aparecer na aba Vontade.",
  voltarInicio: "Voltar ao início",
};
