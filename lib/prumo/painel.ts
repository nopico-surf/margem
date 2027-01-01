import { AVISO_TELEFONES } from "./telefones";
import { comFaltantes } from "./contagem";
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
// concluído, o fim. A liberação semanal é a do Fôlego (lib/familia/oferta.ts): o 2 chega 7 dias depois do
// começo do 1 (inicio), e cada seguinte 7 dias depois do anterior. A conta de teste abre todos.
export type ModuloDaSemana =
  | { tipo: "ler"; numero: number }
  | { tipo: "chega"; numero: number; data: string }
  | { tipo: "terminou" };

// Progresso por número do módulo: a data da conclusão, ou null.
export type Concluidos = Record<number, string | null | undefined>;

function chegou(numero: number, inicio: string | null, testador: boolean, agora: number) {
  return testador || moduloChegou(numero, inicio, agora);
}

export function moduloDaSemana(concluidos: Concluidos, inicio: string | null, testador: boolean, agora = Date.now()): ModuloDaSemana {
  if (concluidos[TOTAL_MODULOS_PRUMO]) return { tipo: "terminou" };
  for (let numero = 1; numero <= TOTAL_MODULOS_PRUMO; numero++) {
    if (concluidos[numero]) continue;
    if (chegou(numero, inicio, testador, agora)) return { tipo: "ler", numero };
    const data = dataDoModulo(numero, inicio);
    // Sem o módulo 1 começado não há data, e o 1 sempre chega: este caso não acontece.
    return data ? { tipo: "chega", numero, data: data.toISOString() } : { tipo: "ler", numero: 1 };
  }
  return { tipo: "terminou" };
}

// Redesenho do painel (etapa 1): as 8 semanas com estado, e os 4 passos de cada uma. A conclusão da semana é a do
// módulo (prumo_progresso); os passos ficam em prumo_passos, na conta da pessoa.
export const PASSOS_DA_SEMANA = [
  { numero: 1, nome: "Ler o texto", minutos: 8 },
  { numero: 2, nome: "Fazer exercícios", minutos: 5 },
  { numero: 3, nome: "Anotar meu dia", minutos: 2 },
  { numero: 4, nome: "Contar minha semana", minutos: 2 },
] as const;

export type EstadoDaSemana = "concluida" | "atual" | "disponivel" | "futura";

export type SemanaDoPrograma = {
  numero: number;
  estado: EstadoDaSemana;
  // Dá para abrir: o módulo chegou, está publicado (ou a conta é de teste) e a semana anterior está com os 4
  // passos feitos (regra única: liberacaoDaSemana, a mesma do servidor).
  abre: boolean;
  // Quando a semana libera (só para a futura, e só depois de o módulo 1 ter sido começado).
  data: string | null;
  // Semana que precisa terminar antes desta (sequência); senão null.
  liberaDepoisDe: number | null;
  // Passos feitos (1 a 4). O passo 1 vale também quando o módulo foi concluído.
  passosFeitos: number[];
  // Quando "Contar minha semana" abre, só enquanto a data é o que falta.
  contarEm: string | null;
  // Passos que ainda não abrem porque o anterior não foi feito ou a semana não acabou (vazio para a conta de teste).
  passosBloqueados: number[];
  // Como a semana aparece na tela: sempre a regra de cliente, mesmo na conta de teste (que abre tudo, mas precisa
  // ver o que o cliente vê). Para quem não é de teste é igual aos campos acima. Só as telas usam; o servidor, não.
  aparencia: {
    estado: EstadoDaSemana;
    fechada: boolean;
    data: string | null;
    liberaDepoisDe: number | null;
    passosBloqueados: number[];
  };
};

// Exercícios de cada semana com ao menos um feito, como a API do painel devolve.
export type ExerciciosDasSemanas = Record<number, { feitos: number; total: number } | undefined>;

// Passos de cada módulo, como a API devolve: número do módulo para a lista de passos feitos.
export type PassosFeitos = Record<number, number[] | undefined>;

// Passos feitos da semana, de 1 a 4, em ordem. O passo 1 vale também quando o módulo foi concluído.
export function passosFeitosDaSemana(numero: number, concluidos: Concluidos, passos: PassosFeitos): number[] {
  const feitos = new Set(passos[numero] ?? []);
  if (concluidos[numero]) feitos.add(1);
  return [...feitos].filter((passo) => passo >= 1 && passo <= PASSOS_DA_SEMANA.length).sort((a, b) => a - b);
}

export function semanaCompleta(feitos: number[]) {
  return PASSOS_DA_SEMANA.every((passo) => feitos.includes(passo.numero));
}

// O passo P só abre com o P-1 feito. O 1 sempre abre, e o 3 ("Anotar meu dia") também: o registro vale no dia em
// que a coisa acontece e não usa nada dos passos anteriores (01/01/2027).
export function passoLiberado(feitos: number[], passo: number, comecouEm?: string | null, agora = Date.now()) {
  if (passo <= 1 || passo === 3) return true;
  if (!feitos.includes(passo - 1)) return false;
  // Contar a semana só 7 dias depois de ela ser começada (01/01/2027). Sem o parâmetro, não confere a data.
  if (passo !== 4 || comecouEm === undefined) return true;
  const data = contarSemanaEm(comecouEm);
  return data !== null && data.getTime() <= agora;
}

// Quando dá para contar a semana: 7 dias depois do começo dela (o mesmo intervalo entre as semanas).
export function contarSemanaEm(comecouEm: string | null): Date | null {
  return comecouEm ? dataDoModulo(2, comecouEm) : null;
}

// Começo de cada semana já começada: número do módulo para a data.
export type Iniciados = Record<number, string | undefined>;

export type MotivoDaSemanaFechada = "data" | "nao_publicada" | "sequencia";

// Única regra de liberação da semana, para a tela e para o servidor. A conta de teste abre todas. As demais precisam
// de: o módulo ter chegado (data), estar publicado e, da semana 2 em diante, a semana anterior estar com os 4
// passos feitos. `publicado` indefinido não confere a publicação (ferramentas dos módulos).
export function liberacaoDaSemana(
  numero: number,
  publicado: boolean | undefined,
  concluidos: Concluidos,
  passos: PassosFeitos,
  inicio: string | null,
  testador: boolean,
  agora = Date.now(),
): { abre: boolean; motivo: MotivoDaSemanaFechada | null } {
  if (testador) return { abre: true, motivo: null };
  // A sequência vem primeiro: quem ainda não terminou a semana anterior espera por ela, com ou sem data.
  if (numero > 1 && !semanaCompleta(passosFeitosDaSemana(numero - 1, concluidos, passos))) return { abre: false, motivo: "sequencia" };
  if (!chegou(numero, inicio, false, agora)) return { abre: false, motivo: "data" };
  if (publicado === false) return { abre: false, motivo: "nao_publicada" };
  return { abre: true, motivo: null };
}

export function semanasDoPrograma(
  publicados: Record<number, boolean>,
  concluidos: Concluidos,
  passos: PassosFeitos,
  inicio: string | null,
  testador: boolean,
  agora = Date.now(),
  iniciados?: Iniciados,
): SemanaDoPrograma[] {
  const semanas: SemanaDoPrograma[] = [];
  // A semana de hoje é a primeira sem os 4 passos feitos.
  let vez: number | null = null;
  for (let numero = 1; numero <= TOTAL_MODULOS_PRUMO && vez === null; numero++) {
    if (!semanaCompleta(passosFeitosDaSemana(numero, concluidos, passos))) vez = numero;
  }
  for (let numero = 1; numero <= TOTAL_MODULOS_PRUMO; numero++) {
    const feitos = passosFeitosDaSemana(numero, concluidos, passos);
    const chegouAgora = chegou(numero, inicio, testador, agora);
    const { abre, motivo } = liberacaoDaSemana(numero, publicados[numero] === true, concluidos, passos, inicio, testador, agora);
    const estado: EstadoDaSemana = semanaCompleta(feitos) ? "concluida" : !chegouAgora ? "futura" : vez === numero ? "atual" : "disponivel";
    const data = estado === "futura" ? dataDoModulo(numero, inicio) : null;
    const comoCliente = liberacaoDaSemana(numero, publicados[numero] === true, concluidos, passos, inicio, false, agora);
    const chegouComoCliente = chegou(numero, inicio, false, agora);
    const estadoComoCliente: EstadoDaSemana = semanaCompleta(feitos) ? "concluida" : !chegouComoCliente ? "futura" : vez === numero ? "atual" : "disponivel";
    const dataComoCliente = estadoComoCliente === "futura" ? dataDoModulo(numero, inicio) : null;
    const comecouEm = iniciados ? (iniciados[numero] ?? null) : undefined;
    const abreContar = comecouEm ? contarSemanaEm(comecouEm) : null;
    const fechados = PASSOS_DA_SEMANA.filter((passo) => !passoLiberado(feitos, passo.numero, comecouEm, agora)).map((passo) => passo.numero);
    semanas.push({
      numero,
      estado,
      abre,
      data: data ? data.toISOString() : null,
      liberaDepoisDe: motivo === "sequencia" ? numero - 1 : null,
      passosFeitos: feitos,
      contarEm: abreContar && abreContar.getTime() > agora && feitos.includes(3) && !feitos.includes(4) ? abreContar.toISOString() : null,
      passosBloqueados: testador ? [] : fechados,
      aparencia: {
        estado: estadoComoCliente,
        fechada: !comoCliente.abre,
        data: dataComoCliente ? dataComoCliente.toISOString() : null,
        liberaDepoisDe: comoCliente.motivo === "sequencia" ? numero - 1 : null,
        passosBloqueados: fechados,
      },
    });
  }
  return semanas;
}

// Destino de um passo da semana, direto, sem tela no meio. Os passos 1 e 2 abrem o módulo (o 2, no passo do
// exercício); o 3 abre o diário e o 4, o check-in, com a semana no endereço para a tela marcar o passo ao concluir.
export function destinoDoPasso(semana: number, passo: number) {
  if (passo === 3) return `${HREFS_PAINEL_PRUMO.diario}?semana=${semana}`;
  if (passo === 4) return `${HREFS_PAINEL_PRUMO.checkin}?semana=${semana}`;
  if (passo === 2) return `${HREFS_PAINEL_PRUMO.modulo(semana)}?passo=exercicio`;
  return HREFS_PAINEL_PRUMO.modulo(semana);
}

// Para onde vai a seta do header dentro de /prumo/programa: sempre a etapa anterior, pela rota. O passo N do
// módulo volta ao N-1 (a lista de passos aberta volta ao passo), o passo da semana volta à semana, a semana volta
// à lista das 8 semanas e as demais telas, ao painel. O painel não tem destino (`null`): a seta leva à LP.
export function destinoDoVoltar(rota: string, busca: URLSearchParams): string | null {
  const caminho = rota.replace(/\/+$/, "");
  const modulo = /^\/prumo\/programa\/modulo\/(\d+)$/.exec(caminho);
  if (modulo) {
    const numero = Number(modulo[1]);
    const passo = Number(busca.get("passo"));
    if (Number.isInteger(passo) && passo >= 1) {
      if (busca.get("lista") === "1") return `${HREFS_PAINEL_PRUMO.modulo(numero)}?passo=${passo}`;
      if (passo > 1) return `${HREFS_PAINEL_PRUMO.modulo(numero)}?passo=${passo - 1}`;
    }
    return HREFS_PAINEL_PRUMO.semana(numero);
  }
  if (/^\/prumo\/programa\/semana\/\d+$/.test(caminho)) return HREFS_PAINEL_PRUMO.semanas;
  const daSemana = Number(busca.get("semana"));
  if ((caminho === HREFS_PAINEL_PRUMO.diario || caminho === HREFS_PAINEL_PRUMO.checkin) && Number.isInteger(daSemana) && daSemana >= 1) {
    return HREFS_PAINEL_PRUMO.semana(daSemana);
  }
  if (caminho === "/prumo/programa") return null;
  return "/prumo/programa";
}

export function publicadosDosModulos(modulos: { numero: number; publicado: boolean }[]) {
  return Object.fromEntries(modulos.map((modulo) => [modulo.numero, modulo.publicado])) as Record<number, boolean>;
}

// O primeiro passo ainda não feito da semana, ou null quando os 4 estão feitos.
export function proximoPasso(passosFeitos: number[]): number | null {
  const passo = PASSOS_DA_SEMANA.find((item) => !passosFeitos.includes(item.numero));
  return passo ? passo.numero : null;
}

// Selo do diário, o único passo que vale a pena continuar depois de feito. Os dois dias vêm como "AAAA-MM-DD"
// no horário de Brasília. Sem contar dias seguidos e sem apontar dia vazio.
export function seloDoRegistro(ultimoDia: string | null | undefined, hoje: string): string | null {
  if (!ultimoDia) return null;
  const passados = Math.round((Date.parse(hoje) - Date.parse(ultimoDia)) / (24 * 60 * 60 * 1000));
  const quando = passados <= 0 ? "hoje" : passados === 1 ? "ontem" : `${ultimoDia.slice(8, 10)}/${ultimoDia.slice(5, 7)}`;
  return `Último registro: ${quando}`;
}

// "04/01", no horário de Brasília.
export function diaEMes(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "America/Sao_Paulo" });
}

// Cartão 9: as ferramentas, cada uma liberada quando chega o módulo dela (rotas da P3-T05, item 7).
export const FERRAMENTAS_PRUMO = [
  { id: "mapa", modulo: 2, rotulo: "Ver meu mapa", href: "/prumo/programa/mapa" },
  { id: "frases", modulo: 5, rotulo: "Ver minhas frases", href: "/prumo/programa/frases" },
  { id: "problema", modulo: 6, rotulo: "Resolver um problema", href: "/prumo/programa/problema" },
  { id: "gosta", modulo: 2, rotulo: "Ver minha lista", href: "/prumo/programa/gosta" },
  { id: "rede", modulo: 7, rotulo: "Ver minha rede", href: "/prumo/programa/rede" },
] as const;

// Com `passos`, vale também a sequência (a semana anterior com os 4 passos feitos), como no servidor.
export function ferramentasLiberadas(concluidos: Concluidos, inicio: string | null, testador: boolean, agora = Date.now(), passos?: PassosFeitos) {
  return FERRAMENTAS_PRUMO.filter((ferramenta) =>
    passos ? liberacaoDaSemana(ferramenta.modulo, undefined, concluidos, passos, inicio, testador, agora).abre : chegou(ferramenta.modulo, inicio, testador, agora),
  );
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
    `Você contou que pensou em se machucar ou em não querer mais viver. Não precisa passar por isso sem apoio. ${AVISO_TELEFONES}`,
  ligar188: "Ligar 188",
  verPsicologo: "Ver psicólogos parceiros",
  // Cartão 2 (o texto vem do AVISO_ABSTINENCIA_ALCOOL_REMEDIOS do resultado).
  verPsiquiatra: "Ver psiquiatras parceiros",
  // Cartões 3 e 4.
  vontade: "Abrir plano para vontade",
  escorregar: "Ver o que fazer",
  // Cartão da primeira sessão paga (P4-T03).
  sessaoTitulo: "A sua primeira sessão já está paga",
  sessaoBotao: "Escolher psicólogo",
  // Cartão 5.
  checkinTitulo: "Seu check-in da semana",
  checkinApoio: "2 minutos",
  checkinBotao: "Fazer meu check-in",
  // Cartão 6.
  leitura: (minutos: number) => `Leitura de ${minutos} minutos`,
  lerModulo: (numero: number) => `Ler módulo ${numero}`,
  moduloChega: (numero: number, dia: string) => `A semana ${numero} abre em ${dia}.`,
  terminou: "Você terminou as 8 semanas. Dá para rever tudo quando quiser. Mesmo depois de terminar o programa, e mesmo quando estiver tudo bem, vale a pena abrir as ferramentas no mínimo uma vez por semana ou quando precisar. Isso ajuda a manter o cuidado no dia a dia. O acesso fica liberado para sempre.",
  // Cartão 7.
  combinadoTitulo: "Seu combinado desta semana",
  combinadoBotao: "Rever meu combinado",
  // Cartão da meta pequena, com os textos do cartão do Fôlego.
  metaTitulo: "Cuidado da semana",
  metaDica: "Toque no dia para marcar que você fez.",
  metaBotao: "Editar cuidado",
  // Cartão 8.
  registroTitulo: "Como foi hoje?",
  // Cartão 9 (nome do cartão na fila).
  ferramentasTitulo: "Suas ferramentas",
  // Cartão 10.
  profissionaisTitulo: "Se quiser alguém junto",
  // Volta depois de 14 dias.
  deVolta: "Que bom ter você aqui de novo. Dá para seguir de onde parou.",
  // Redesenho do painel (textos do protótipo docs/prumo/prototipo-painel.html, ainda provisórios).
  semana: (numero: number) => `Semana ${numero}`,
  semanaDe8: (numero: number) => `Semana ${numero} de ${TOTAL_MODULOS_PRUMO}`,
  proximoPasso: (minutos: number) => `Próximo passo, uns ${minutos} minutos`,
  continuar: "Continuar",
  verAs8Semanas: "Ver as 8 semanas",
  tudoFeito: (data: string | null) => (data ? `Você fez os 4 passos desta semana. A próxima abre em ${data}.` : "Você fez os 4 passos desta semana."),
  reverSemana: (numero: number) => `Rever semana ${numero}`,
  esteSemana: "Esta semana",
  passosTitulo: "O que fazer esta semana",
  programaTitulo: "Suas 8 semanas",
  programaIntro: "A próxima semana abre a cada 7 dias, contando do dia em que você começou. Para abrir, termine os 4 passos da atual. As que já abriram, dá para rever.",
  hojeTitulo: "Hoje",
  apoioFutura: "Ainda não abriu. Enquanto isso, dá para rever as anteriores.",
  concluida: "Concluída",
  naoIniciado: "Toque para começar",
  exerciciosFeitos: (feitos: number, total: number) => comFaltantes(`${feitos} de ${total} ${total === 1 ? "feito" : "feitos"}`, feitos, total),
  passosFeitos: (feitos: number) => comFaltantes(`${feitos} de ${PASSOS_DA_SEMANA.length} passos feitos`, feitos, PASSOS_DA_SEMANA.length),
  semanasFeitas: (feitas: number) => comFaltantes(`${feitas} de ${TOTAL_MODULOS_PRUMO} semanas feitas`, feitas, TOTAL_MODULOS_PRUMO),
  disponivel: "Aberta",
  emBreve: "Ainda não abriu",
  liberaEm: (data: string) => `Abre em ${data}`,
  contarAbreEm: (data: string) => `Contar minha semana abre em ${data}.`,
  liberaDepois: (numero: number) => `Abre quando você terminar a semana ${numero}`,
  passoBloqueado: "Abre depois do passo anterior",
  passosDaSemana: "O que fazer na semana",
  passoFeito: "Feito. Dá para rever.",
  proximaSemana: "Ver próxima semana",
  proximaLibera: (numero: number, data: string) => `A semana ${numero} abre em ${data}.`,
  proximaLiberaDepois: (numero: number, depoisDe: number) => `A semana ${numero} abre quando você terminar a semana ${depoisDe}.`,
  passoAnterior: "Passo anterior",
  concluirEIr: "Concluir e seguir",
  concluirSemana: "Concluir a semana",
  voltarAoPrograma: "Voltar às 8 semanas",
  voltarASemana: (_numero: number) => "Voltar à semana",
  falhaAoSalvar: "Não deu para salvar agora. Tente de novo.",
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
  semanas: "/prumo/programa/semanas",
  semana: (numero: number) => `/prumo/programa/semana/${numero}`,
  // Só para os links antigos: a rota redireciona para destinoDoPasso. As telas usam destinoDoPasso.
  passo: (semana: number, passo: number) => `/prumo/programa/semana/${semana}/passo/${passo}`,
  diario: "/prumo/programa/diario",
  combinado: "/prumo/programa/combinado",
  sessao: "/prumo/programa/sessao",
  meta: "/prumo/programa/meta",
  cuidado: "/prumo/programa/escala?etapa=editar",
  configuracoes: "/prumo/programa/configuracoes",
  ajudaAgora: "/prumo/ajuda-agora",
};

// Ferramentas com selo "Não iniciado" no hub (21/12/2026). Uma ferramenta conta como iniciada quando a pessoa
// já gravou algo nela: plano da vontade com algum campo preenchido, plano do gatilho, combinado, meta escolhida
// (a sugestão do diagnóstico não conta), frases, rede, lista do que faz bem, problema resolvido, um registro no
// diário e um check-in. "Ver o que fazer" é só consulta e não entra: nunca ganha selo. `null` na entrada é
// "a leitura falhou": a chave sai do resultado e a tela não mostra selo, para não afirmar o que não sabe.
export type FerramentaComSelo = "vontade" | "mapa" | "combinado" | "meta" | "frases" | "diario" | "checkin" | "rede" | "gosta" | "problema" | "pensamento" | "cuidado" | FichaNoPainel;
export type FichaNoPainel = "motivos" | "decisao" | "dia_bom" | "pedido" | "escorregar" | "ambiente" | "saude" | "dividas" | "continuidade";
export const FICHAS_NO_PAINEL: FichaNoPainel[] = ["motivos", "decisao", "dia_bom", "pedido", "escorregar", "ambiente", "saude", "dividas", "continuidade"];
export type FerramentasIniciadas = Partial<Record<FerramentaComSelo, boolean>>;

type Linha = Record<string, unknown> | null | undefined;
// `em` é a data da última gravação, para o selo "Feito hoje / ontem / dia X".
export type LeiturasDasFerramentas = Record<FerramentaComSelo, { falhou: boolean; dado: Linha | boolean; em?: string | null }>;

// Ação de um ":::exercicio" para a ferramenta que ela abre (01/01/2027): "Toque para começar" só nas da semana.
const FERRAMENTA_DA_ACAO: Record<string, FerramentaComSelo> = {
  escala: "cuidado", refazer_escala: "cuidado", meta_pequena: "cuidado", meta_programa: "meta",
  diario: "diario", combinado: "combinado", frases: "frases", problema: "problema", pensamento: "pensamento",
  gosta: "gosta", rede: "rede", ultima_vez: "mapa", mapa: "mapa", plano_gatilho: "mapa", escorregar: "escorregar",
  ...Object.fromEntries(FICHAS_NO_PAINEL.map((ficha) => [`ficha_${ficha}`, ficha])),
};

export function ferramentasDasAcoes(acoes: string[]): FerramentaComSelo[] {
  return [...new Set(acoes.flatMap((acao) => FERRAMENTA_DA_ACAO[acao] ?? []))];
}

// "Feito hoje", "Feito ontem" ou "Feito dia 28/12", pelo dia de Brasília.
export function seloDeFeito(iso: string | null | undefined, hoje: string): string | null {
  if (!iso) return null;
  const dia = new Date(iso).toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
  const passados = Math.round((Date.parse(hoje) - Date.parse(dia)) / (24 * 60 * 60 * 1000));
  return passados <= 0 ? "Feito hoje" : passados === 1 ? "Feito ontem" : `Feito dia ${dia.slice(8, 10)}/${dia.slice(5, 7)}`;
}

// A data de cada ferramenta já usada. Leitura que falhou ou ferramenta vazia não entra.
export function ferramentasFeitasEm(leituras: LeiturasDasFerramentas): Partial<Record<FerramentaComSelo, string>> {
  const iniciadas = ferramentasIniciadas(leituras);
  return Object.fromEntries((Object.keys(iniciadas) as FerramentaComSelo[]).flatMap((chave) => (iniciadas[chave] && leituras[chave].em ? [[chave, leituras[chave].em]] : [])));
}

// A semana mais adiantada que já abriu: é dela o convite.
export function semanaDoConvite(concluidos: Concluidos, passos: PassosFeitos, inicio: string | null): number {
  let semana = 1;
  while (semana < TOTAL_MODULOS_PRUMO && liberacaoDaSemana(semana + 1, undefined, concluidos, passos, inicio, false).abre) semana++;
  return semana;
}

const preenchido = (valor: unknown) => (typeof valor === "string" ? valor.trim().length > 0 : Array.isArray(valor) ? valor.length > 0 : false);

export function ferramentasIniciadas(leituras: LeiturasDasFerramentas): FerramentasIniciadas {
  const iniciada = (chave: FerramentaComSelo): boolean => {
    const dado = leituras[chave].dado;
    if (typeof dado === "boolean") return dado;
    if (!dado) return false;
    if (chave === "vontade") return ["quando", "na_hora", "contatos", "motivo", "frase"].some((campo) => preenchido(dado[campo]));
    if (chave === "mapa") return preenchido(dado.gatilho) || preenchido(dado.plano);
    if (chave === "rede") return ["nomes", "mensagens", "grupos"].some((campo) => preenchido(dado[campo]));
    if (chave === "gosta") return preenchido(dado.itens);
    return true;
  };
  const saida: FerramentasIniciadas = {};
  for (const chave of Object.keys(leituras) as FerramentaComSelo[]) {
    if (!leituras[chave].falhou) saida[chave] = iniciada(chave);
  }
  return saida;
}
