import { dataDoModulo, moduloChegou } from "@/lib/familia/oferta";
import type { Respostas } from "./diagnostico";

// Painel do programa do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T04). Regras puras, sem banco e sem tela, para
// o teste rodar direto no Node (scripts/prumo-painel.test.mjs). Os textos de tela ficam aqui, exatamente como na
// fila. Sem sequência de dias, sem contagem de dias sem usar, sem porcentagem de conclusão.

export const TOTAL_MODULOS_PRUMO = 8;

// Os cartões, na ordem de cima para baixo. Só aparece o que tem estado.
export type CartaoDoPainel =
  | "autolesao"
  | "abstinencia"
  | "vontade"
  | "escorregar"
  | "sessao"
  | "checkin"
  | "modulo"
  | "combinado"
  | "meta"
  | "registro"
  | "ferramentas"
  | "profissionais";

export type MetaPrumo = "entender" | "menos_risco" | "diminuir" | "parar";

export type EstadoDoPainel = {
  autolesaoAlerta: boolean;
  abstinenciaAlerta: boolean;
  // A meta do programa (a escolhida ou, antes da escolha, a sugestão do diagnóstico).
  meta: MetaPrumo | null;
  checkinPendente: boolean;
  // Há combinado (módulo 4) para a semana de hoje.
  combinadoDaSemana: boolean;
  // P3-T09, item 5: há combinado de uma semana anterior (o cartão oferece só o "Rever meu combinado").
  combinadoAnterior?: boolean;
  // Há meta pequena ativa (módulo 1).
  metaDaSemana: boolean;
  modulo1Concluido: boolean;
  // Quantas ferramentas já foram liberadas.
  ferramentas: number;
  // P4-T03: sessão paga com psicólogo ainda sem psicólogo escolhido.
  sessaoPendente?: boolean;
};

export function cartoesDoPainel(estado: EstadoDoPainel): CartaoDoPainel[] {
  const cartoes: CartaoDoPainel[] = [];
  if (estado.autolesaoAlerta) cartoes.push("autolesao");
  if (estado.abstinenciaAlerta && (estado.meta === "diminuir" || estado.meta === "parar")) cartoes.push("abstinencia");
  // O plano para a vontade e o "Se escorregar" ficam sempre, desde o primeiro dia, fora da trava semanal.
  cartoes.push("vontade", "escorregar");
  if (estado.sessaoPendente) cartoes.push("sessao");
  if (estado.checkinPendente) cartoes.push("checkin");
  cartoes.push("modulo");
  if (estado.combinadoDaSemana || estado.combinadoAnterior) cartoes.push("combinado");
  if (estado.metaDaSemana) cartoes.push("meta");
  if (estado.modulo1Concluido) cartoes.push("registro");
  if (estado.ferramentas > 0) cartoes.push("ferramentas");
  cartoes.push("profissionais");
  return cartoes;
}

// Meta do programa (P3-T05, item 4): a de prumo_perfis.meta e, antes de a pessoa escolher, a sugestão do
// diagnóstico.
const META_DO_OBJETIVO: Record<NonNullable<Respostas["objetivo"]>, MetaPrumo> = {
  entender: "entender",
  vontade: "entender",
  riscos: "menos_risco",
  usar_menos: "diminuir",
  dar_um_tempo: "parar",
  parar: "parar",
};

const METAS: MetaPrumo[] = ["entender", "menos_risco", "diminuir", "parar"];

export function metaDoPrograma(meta: unknown, respostas: Respostas | null | undefined): MetaPrumo | null {
  if (typeof meta === "string" && (METAS as string[]).includes(meta)) return meta as MetaPrumo;
  const objetivo = respostas?.objetivo;
  return objetivo && Object.hasOwn(META_DO_OBJETIVO, objetivo) ? META_DO_OBJETIVO[objetivo] : null;
}

// Cartão 6. Com o módulo disponível e não concluído, ele; com o próximo ainda não chegado, a data; depois do 8
// concluído, o fim. A liberação semanal é a do Fôlego (lib/familia/oferta.ts): o 2 chega 7 dias depois da
// conclusão do 1, e cada seguinte 7 dias depois do anterior. A conta de teste abre todos.
export type ModuloDaSemana =
  | { tipo: "ler"; numero: number }
  | { tipo: "chega"; numero: number; data: string }
  | { tipo: "terminou" };

// Progresso por número do módulo: a data da conclusão, ou null.
export type Concluidos = Record<number, string | null | undefined>;

function chegou(numero: number, concluidos: Concluidos, testador: boolean, agora: number) {
  return testador || moduloChegou(numero, concluidos[1] ?? null, agora);
}

export function moduloDaSemana(concluidos: Concluidos, testador: boolean, agora = Date.now()): ModuloDaSemana {
  if (concluidos[TOTAL_MODULOS_PRUMO]) return { tipo: "terminou" };
  for (let numero = 1; numero <= TOTAL_MODULOS_PRUMO; numero++) {
    if (concluidos[numero]) continue;
    if (chegou(numero, concluidos, testador, agora)) return { tipo: "ler", numero };
    const data = dataDoModulo(numero, concluidos[1] ?? null);
    // Sem o módulo 1 concluído não há data, e o 1 sempre chega: este caso não acontece.
    return data ? { tipo: "chega", numero, data: data.toISOString() } : { tipo: "ler", numero: 1 };
  }
  return { tipo: "terminou" };
}

// Cartão 9: as ferramentas, cada uma liberada quando chega o módulo dela (rotas da P3-T05, item 7).
export const FERRAMENTAS_PRUMO = [
  { id: "mapa", modulo: 2, rotulo: "Ver meu mapa do uso", href: "/prumo/programa/mapa" },
  { id: "frases", modulo: 5, rotulo: "Ver minhas frases", href: "/prumo/programa/frases" },
  { id: "problema", modulo: 6, rotulo: "Resolver um problema", href: "/prumo/programa/problema" },
  { id: "gosta", modulo: 2, rotulo: "Ver o que me faz bem", href: "/prumo/programa/gosta" },
  { id: "rede", modulo: 7, rotulo: "Ver minha rede de apoio", href: "/prumo/programa/rede" },
] as const;

export function ferramentasLiberadas(concluidos: Concluidos, testador: boolean, agora = Date.now()) {
  return FERRAMENTAS_PRUMO.filter((ferramenta) => chegou(ferramenta.modulo, concluidos, testador, agora));
}

// "22 de dezembro", no horário de Brasília (o {dia de mês} da fila).
export function diaDeMes(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR", { day: "numeric", month: "long", timeZone: "America/Sao_Paulo" });
}

// Volta depois de 14 dias ou mais sem abrir o painel. A última abertura fica neste aparelho (só a data).
export const CHAVE_PAINEL_VISTO_PRUMO = "margem-prumo-painel-visto";
export const DIAS_PARA_BOAS_VINDAS_DE_VOLTA = 14;

export function voltouDepoisDeTempo(ultimaVisita: string | null, agora = Date.now()) {
  if (!ultimaVisita) return false;
  const tempo = new Date(ultimaVisita).getTime();
  return Number.isFinite(tempo) && agora - tempo >= DIAS_PARA_BOAS_VINDAS_DE_VOLTA * 24 * 60 * 60 * 1000;
}

export const TEXTOS_PAINEL_PRUMO = {
  // Cartão 1, nível 1.
  autolesaoTitulo: "Se estiver difícil agora",
  autolesaoTexto:
    "Você contou que pensou em se machucar ou em não querer mais viver. Você não precisa atravessar isso sem ninguém: ligue 188 para conversar, a qualquer hora e de graça, ou 192 se estiver em perigo agora.",
  ligar188: "Ligar para o 188",
  verPsicologo: "Ver psicólogo parceiro",
  // Cartão 2 (o texto vem do AVISO_ABSTINENCIA_ALCOOL_REMEDIOS do resultado).
  verPsiquiatra: "Ver psiquiatra parceiro",
  // Cartões 3 e 4.
  vontade: "Abrir meu plano para a vontade",
  escorregar: "Usei fora do que combinei",
  // Cartão da primeira sessão paga (P4-T03).
  sessaoTitulo: "A sua primeira sessão já está paga.",
  sessaoBotao: "Escolher o psicólogo",
  // Cartão 5.
  checkinTitulo: "Seu check-in da semana",
  checkinApoio: "2 minutos",
  checkinBotao: "Fazer meu check-in",
  // Cartão 6.
  leitura: (minutos: number) => `Leitura de ${minutos} minutos`,
  lerModulo: (numero: number) => `Ler o módulo ${numero}`,
  moduloChega: (numero: number, dia: string) => `O módulo ${numero} chega em ${dia}.`,
  terminou: "Você terminou as 8 semanas. Tudo continua aqui para rever quando quiser.",
  // Cartão 7.
  combinadoTitulo: "Seu combinado desta semana",
  combinadoBotao: "Rever meu combinado",
  // Cartão da meta pequena, com os textos do cartão do Fôlego.
  metaTitulo: "Sua meta",
  metaDica: "Toque no dia para marcar que você cumpriu a meta.",
  metaBotao: "Ver e editar minha meta",
  // Cartão 8.
  registroTitulo: "Como foi hoje?",
  // Cartão 9 (nome do cartão na fila).
  ferramentasTitulo: "Suas ferramentas",
  // Cartão 10.
  profissionaisTitulo: "Se quiser alguém junto",
  // Volta depois de 14 dias.
  deVolta: "Que bom ter você aqui de novo. Dá para seguir de onde parou.",
  // Rodapé.
  configuracoes: "Configurações",
  ajudaAgora: "Precisa de ajuda agora?",
};

// Destinos (telas das P3-T06 a P3-T16, que entram depois desta).
export const HREFS_PAINEL_PRUMO = {
  vontade: "/prumo/programa/vontade",
  // O botão do cartão 3: a origem vai no prumo_plano_aberto (P3-T10).
  vontadeDoPainel: "/prumo/programa/vontade?origem=painel",
  escorregar: "/prumo/programa/escorregar",
  // O link do cartão 4: a origem vai no prumo_escorregada_aberta (P3-T11).
  escorregarDoPainel: "/prumo/programa/escorregar?origem=painel",
  checkin: "/prumo/programa/checkin",
  modulo: (numero: number) => `/prumo/programa/modulo/${numero}`,
  combinado: "/prumo/programa/combinado",
  sessao: "/prumo/programa/sessao",
  meta: "/prumo/programa/escala?etapa=editar",
  configuracoes: "/prumo/programa/configuracoes",
  ajudaAgora: "/prumo/ajuda-agora",
};
