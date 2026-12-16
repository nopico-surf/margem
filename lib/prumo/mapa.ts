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

export const JEITOS: Array<{ valor: Jeito; rotulo: string }> = [
  { valor: "evitar", rotulo: "Evitar" },
  { valor: "ambiente", rotulo: "Mudar o ambiente" },
  { valor: "outra_coisa", rotulo: "Fazer outra coisa" },
];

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
  // [PENDÊNCIA DO FUNDADOR: confirmar] Rótulo de dentro do campo: a pergunta não cabe nele no celular.
  campoPlano: "O meu plano",
  quaoDificil: "De 1 a 10, quão difícil parece?",
  puxado: "Parece puxado. Que tal um plano mais fácil? O melhor plano é o que cabe na sua semana.",
  salvar: "Salvar o meu plano",
  salvo: "Plano salvo. Ele aparece também no seu plano para a vontade.",
};
