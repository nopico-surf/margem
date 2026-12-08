// Check-in semanal (briefing M8b; fila N13, T12). Dentro do app, sem e-mail e sem notificação: o card no
// painel é o lembrete. Texto livre e respostas nunca vão pra IA nem pro Mixpanel. O escore do PHQ-4 existe só
// por dentro, para escolher a devolutiva: nunca aparece número, "leve", "moderado", "grave", "ansiedade" nem
// "depressão". Texto de segurança: nível 1 em docs/revisao-conteudo.md.
//
// Perguntas sobre a casa (fila N15, T03): uma tela com 4 perguntas obrigatórias, logo antes da pergunta de
// segurança do próprio familiar (que fica igual). Vão em familia_checkins.respostas (casa_*), nunca pra IA nem
// pro Mixpanel. Os estados que elas ligam saem de mudancasDoCheckin, abaixo.

export const DIAS_ENTRE_CHECKINS = 7;
export const TOTAL_PASSOS_CHECKIN = 6;

export type Seguranca = "nao" | "sim_passou" | "sim_voltou";

export const OPCOES_SEGURANCA: Array<{ id: Seguranca; rotulo: string }> = [
  { id: "nao", rotulo: "Não" },
  { id: "sim_passou", rotulo: "Sim, e passaram rápido" },
  { id: "sim_voltou", rotulo: "Sim, e voltaram várias vezes" },
];

export const OPCOES_PHQ = [
  { valor: 0, rotulo: "Nenhuma vez" },
  { valor: 1, rotulo: "Vários dias" },
  { valor: 2, rotulo: "Mais da metade dos dias" },
  { valor: 3, rotulo: "Quase todos os dias" },
] as const;

// Sem gênero marcado (fila N13, T12, correção 1).
export const ITENS_PHQ = [
  "Nervosismo, ansiedade ou tensão",
  "Não conseguir parar ou controlar as preocupações",
  "Humor para baixo, desânimo ou falta de esperança",
  "Pouco interesse ou prazer em fazer as coisas",
] as const;

export const TEXTOS_CHECKIN = {
  painelTitulo: "Seu check-in da semana",
  painelApoio: "2 minutos",
  painelBotao: "Fazer meu check-in",
  passo: (n: number) => `Passo ${n} de ${TOTAL_PASSOS_CHECKIN}`,
  continuar: "Continuar",
  pular: "Pular esta pergunta",

  metaDias: (feitos: number, planejados: number) => `Nesta semana você marcou ${feitos} de ${planejados} dias da sua meta.`,
  metaZero: "Nesta semana você não marcou nenhum dia da sua meta, e isso acontece. A semana nova começa agora.",
  metaDeLado: "Nesta semana a meta ficou de lado, e isso acontece.",

  valorizarPergunta: "Você conseguiu valorizar um momento bom nesta semana?",
  valorizarReacao: "Como {{apelido}} reagiu?",
  reacoes: [
    { id: "gostou", rotulo: "Gostou" },
    { id: "nem_percebeu", rotulo: "Nem percebeu" },
    { id: "estranhou", rotulo: "Estranhou" },
    { id: "reagiu_mal", rotulo: "Reagiu mal" },
  ],
  estranhou: "É comum estranhar no começo. Continue, sem exagero.",
  reagiuMal: "Às vezes a pessoa desconfia da mudança. Vale manter, com naturalidade. Se a reação te deixou com medo, veja o seu plano de segurança.",
  simAinda: [
    { id: "sim", rotulo: "Sim" },
    { id: "ainda_nao", rotulo: "Ainda não" },
  ],

  adiarPergunta: "Precisou adiar algum programa nesta semana?",
  adiarOpcoes: [
    { id: "nao_precisou", rotulo: "Não precisou" },
    { id: "tranquilo", rotulo: "Sim, e foi tranquilo" },
    { id: "tenso", rotulo: "Sim, e ficou tenso" },
  ],
  tensoDevolutiva: "Que bom que você contou. Se o clima ficou tenso, deixe essa parte de lado por enquanto e veja o seu plano de segurança.",
  verPlano: "Ver meu plano de segurança",

  convitePergunta: "Você chegou a fazer o convite?",
  conviteOpcoes: [
    { id: "sim", rotulo: "Sim" },
    { id: "pensar", rotulo: "Vou pensar" },
    { id: "nao", rotulo: "Não" },
    { id: "ainda_nao", rotulo: "Ainda não convidei" },
  ],

  devolverPergunta: "Você conseguiu devolver {{item}}?",
  devolverOpcoes: [
    { id: "sim", rotulo: "Sim" },
    { id: "em_parte", rotulo: "Em parte" },
    { id: "ainda_nao", rotulo: "Ainda não" },
  ],
  devolverComoFoi: "Como foi?",
  devolverComo: [
    { id: "tranquilo", rotulo: "Tranquilo" },
    { id: "reclamacao", rotulo: "Teve reclamação" },
    { id: "tenso", rotulo: "Ficou tenso" },
  ],

  problemaPergunta: "Como foi? O que você ajustaria?",
  problemaRotulo: "Sua resposta",

  phqTitulo: "Como você está",
  phqAbertura:
    "Estas 4 perguntas são as mesmas que muitos serviços de saúde usam para entender como alguém está se sentindo. Elas não dão diagnóstico, e o que você responder aqui não diz que você tem ou não tem alguma coisa. Servem para o programa saber como falar com você nesta semana, e para você acompanhar como está se sentindo ao longo do tempo. Quem pode dizer o que está acontecendo é um profissional, numa conversa.",
  phqEnunciado: "Nas últimas 2 semanas, com que frequência você teve estes incômodos?",

  // Fila N15, T03: a tela "Em casa, nesta semana" e o cartão que abre a devolutiva quando ela liga o safety_mode.
  casaTitulo: "Em casa, nesta semana",
  casaSegurancaTitulo: "A sua segurança vem primeiro",
  casaSegurancaTexto1:
    "Você contou que nesta semana houve agressão ou medo de agressão em casa. Por enquanto, os módulos que mexem na rotina da casa ficam fechados, e o plano de segurança fica no topo do painel.",
  casaSegurancaTexto2: "Se você estiver em perigo agora, ligue 190.",
  verPsicologo: "Ver psicólogo parceiro",

  segurancaTitulo: "Uma pergunta importante",
  segurancaPergunta: "Nesta semana, você teve pensamentos de se machucar ou de não querer mais viver?",

  cvvTitulo: "Que bom que você contou",
  cvvTexto1: "Pensamentos assim pesam, e você não precisa passar por isso sem ajuda.",
  cvvTexto2: "Para conversar com alguém agora, ligue 188. O CVV atende de graça, a qualquer hora, e também pelo chat em cvv.org.br.",
  cvvTexto3: "Se você estiver em perigo agora, ligue 192.",
  cvvVoltaram: "Quando esses pensamentos voltam muitas vezes, procure um atendimento nesta semana. O CAPS e a UBS da sua cidade atendem pelo SUS, de graça.",
  cvvServicos: "Ver serviços perto de mim",
  ligar188: "Ligar 188",
  ligar192: "Ligar 192",
  cvvCarrossel: "Ou converse com um psicólogo parceiro da Margem",

  painelAlertaTitulo: "Se precisar conversar agora",
  painelAlertaTexto: "O CVV atende de graça, a qualquer hora, pelo 188.",
  painelAlertaBotao: "Ligar 188",
};

// ===== Perguntas sobre a casa (fila N15, T03) =====
export type RespostasCasa = {
  casa_agressao: "nao" | "sim";
  casa_medo: "nao" | "as_vezes" | "sim";
  casa_ameacas: "nao" | "sim";
  casa_pessoa_autolesao: "nao" | "sim";
};

const NAO = { id: "nao", rotulo: "Não" } as const;
const SIM = { id: "sim", rotulo: "Sim" } as const;

// Na ordem da tela. {{apelido}} sai daqui como variável: quem mostra aplica aplicarApelido.
export const PERGUNTAS_CASA: ReadonlyArray<{ id: keyof RespostasCasa; pergunta: string; opcoes: ReadonlyArray<{ id: string; rotulo: string }> }> = [
  { id: "casa_agressao", pergunta: "Nesta semana, houve agressão física em casa?", opcoes: [NAO, SIM] },
  { id: "casa_medo", pergunta: "Você sentiu medo de que {{apelido}} machucasse você ou alguém da casa?", opcoes: [NAO, { id: "as_vezes", rotulo: "Às vezes" }, SIM] },
  { id: "casa_ameacas", pergunta: "Houve ameaças ou objetos quebrados?", opcoes: [NAO, SIM] },
  { id: "casa_pessoa_autolesao", pergunta: "{{apelido}} falou em se machucar ou em não querer viver?", opcoes: [NAO, SIM] },
];

// As 4 são obrigatórias: sem alguma, ou com valor fora das opções, devolve nulo.
export function sanitizarCasa(entrada: unknown): RespostasCasa | null {
  if (!entrada || typeof entrada !== "object") return null;
  const bruto = entrada as Record<string, unknown>;
  const saida: Partial<Record<keyof RespostasCasa, string>> = {};
  for (const pergunta of PERGUNTAS_CASA) {
    const valor = bruto[pergunta.id];
    if (typeof valor !== "string" || !pergunta.opcoes.some((opcao) => opcao.id === valor)) return null;
    saida[pergunta.id] = valor;
  }
  return saida as RespostasCasa;
}

// Agressão física ou medo "Sim": liga o safety_mode, que não desliga pelo check-in.
export function casaLigaSafety(respostas: Partial<RespostasCasa> | null | undefined) {
  return respostas?.casa_agressao === "sim" || respostas?.casa_medo === "sim";
}

// ===== Devolutiva comum, em 3 frases (T12, correção 6) =====
export type EntradaDevolutiva = {
  feitos: number | null;
  planejados: number | null;
  valorizou: boolean;
  convidou: boolean;
  devolveu: boolean;
  anotouDiario: boolean;
  proximoModulo: { numero: number; titulo: string } | null;
  fimDoPrograma: boolean;
};

export function devolutiva(entrada: EntradaDevolutiva): string[] {
  const frases: string[] = [];
  if (entrada.planejados !== null && entrada.planejados > 0) {
    frases.push(entrada.feitos && entrada.feitos > 0 ? TEXTOS_CHECKIN.metaDias(entrada.feitos, entrada.planejados) : TEXTOS_CHECKIN.metaDeLado);
  }
  frases.push(
    entrada.valorizou
      ? "Valorizar um momento bom de {{apelido}} é um passo que muita gente demora a dar."
      : entrada.convidou
        ? "Fazer o convite já é uma conquista, qualquer que tenha sido a resposta."
        : entrada.devolveu
          ? "Deixar de resolver por {{apelido}} pede coragem, e você fez."
          : entrada.anotouDiario
            ? "Anotar os momentos difíceis ajuda a enxergar o que se repete."
            : "Responder este check-in já é um jeito de cuidar de você.",
  );
  if (entrada.proximoModulo) frases.push(`Na semana que vem chega o módulo ${entrada.proximoModulo.numero}: ${entrada.proximoModulo.titulo}.`);
  else if (entrada.fimDoPrograma) frases.push("Você chegou ao fim das 8 semanas, e o que você construiu continua aqui.");
  return frases;
}

// Linhas a mais pelo PHQ-4, nunca com número nem rótulo. `faixa` vem do escore, por dentro.
export type FaixaPhq = "comum" | "cuidar_de_si" | "conversar" | "conversar_ja";

export function faixaDoPhq(phq: number[] | null): FaixaPhq {
  if (!phq || phq.length !== 4) return "comum";
  const total = phq.reduce((soma, valor) => soma + valor, 0);
  if (total >= 9) return "conversar_ja";
  if (total >= 6) return "conversar";
  if (total >= 3) return "cuidar_de_si";
  return "comum";
}

export const TEXTO_POR_FAIXA: Record<FaixaPhq, string | null> = {
  comum: null,
  cuidar_de_si: "Nesta semana, separe um tempo só seu, mesmo que curto.",
  conversar: "Pelo que você contou, este pode ser um bom momento para conversar com um psicólogo. Não precisa esperar piorar.",
  conversar_ja:
    "Pelo que você contou, esta semana pesou muito. Conversar com um psicólogo pode ajudar, e quanto antes, melhor. Se preferir o SUS, o CAPS e a UBS da sua cidade atendem de graça.",
};

// ===== Validação (servidor) =====
export type RespostasCheckin = {
  valorizar?: { fez: "sim" | "ainda_nao"; reacao?: string };
  adiar?: "nao_precisou" | "tranquilo" | "tenso";
  convite?: "sim" | "pensar" | "nao" | "ainda_nao";
  devolver?: { feito: "sim" | "em_parte" | "ainda_nao"; como?: string };
  problema?: { id: string; avaliacao: string };
} & Partial<RespostasCasa>;

const REACOES = TEXTOS_CHECKIN.reacoes.map((reacao) => reacao.id);
const COMO = TEXTOS_CHECKIN.devolverComo.map((opcao) => opcao.id);

export function sanitizarRespostasCheckin(entrada: unknown): RespostasCheckin {
  const saida: RespostasCheckin = {};
  if (!entrada || typeof entrada !== "object") return saida;
  const bruto = entrada as Record<string, unknown>;
  const valorizar = bruto.valorizar as { fez?: unknown; reacao?: unknown } | undefined;
  if (valorizar && (valorizar.fez === "sim" || valorizar.fez === "ainda_nao")) {
    saida.valorizar = { fez: valorizar.fez };
    if (valorizar.fez === "sim" && typeof valorizar.reacao === "string" && REACOES.includes(valorizar.reacao)) saida.valorizar.reacao = valorizar.reacao;
  }
  if (bruto.adiar === "nao_precisou" || bruto.adiar === "tranquilo" || bruto.adiar === "tenso") saida.adiar = bruto.adiar;
  if (bruto.convite === "sim" || bruto.convite === "pensar" || bruto.convite === "nao" || bruto.convite === "ainda_nao") saida.convite = bruto.convite;
  const devolver = bruto.devolver as { feito?: unknown; como?: unknown } | undefined;
  if (devolver && (devolver.feito === "sim" || devolver.feito === "em_parte" || devolver.feito === "ainda_nao")) {
    saida.devolver = { feito: devolver.feito };
    if (devolver.feito !== "ainda_nao" && typeof devolver.como === "string" && COMO.includes(devolver.como)) saida.devolver.como = devolver.como;
  }
  const problema = bruto.problema as { id?: unknown; avaliacao?: unknown } | undefined;
  if (problema && typeof problema.id === "string" && /^[0-9a-f-]{36}$/i.test(problema.id) && typeof problema.avaliacao === "string") {
    const avaliacao = problema.avaliacao.replace(/\s+/g, " ").trim().slice(0, 300);
    if (avaliacao) saida.problema = { id: problema.id, avaliacao };
  }
  return saida;
}

export function sanitizarPhq(entrada: unknown): number[] | null {
  if (!Array.isArray(entrada) || entrada.length !== 4) return null;
  const valores = entrada.map((valor) => (typeof valor === "number" && Number.isInteger(valor) && valor >= 0 && valor <= 3 ? valor : null));
  return valores.every((valor): valor is number => valor !== null) ? valores : null;
}

export function segurancaValida(valor: unknown): valor is Seguranca {
  return valor === "nao" || valor === "sim_passou" || valor === "sim_voltou";
}

// Quando o check-in fica pendente: 7 dias depois do último respondido ou, sem nenhum, 7 dias depois de a
// pessoa começar o programa (o acesso liberado). Sem data de início, não há pendência.
export function checkinPendente(inicioEm: string | null, ultimoEm: string | null, agora = Date.now()) {
  const base = ultimoEm ?? inicioEm;
  if (!base) return false;
  const tempo = new Date(base).getTime();
  return Number.isFinite(tempo) && agora - tempo >= DIAS_ENTRE_CHECKINS * 24 * 60 * 60 * 1000;
}

export function ficouTenso(respostas: RespostasCheckin | null | undefined) {
  return respostas?.adiar === "tenso";
}

// Os sinais que ligam o caution_mode: "Sim, e ficou tenso" na pergunta de adiar e, nas perguntas da casa
// (fila N15, T03), medo "Às vezes" ou ameaças "Sim".
export function sinalDeCautela(respostas: RespostasCheckin | null | undefined) {
  return ficouTenso(respostas) || respostas?.casa_medo === "as_vezes" || respostas?.casa_ameacas === "sim";
}

// Os modos que o check-in liga e desliga em familia_perfis. `anterior` são as respostas do check-in antes deste,
// se houver; `flags`, os modos como estão antes deste check-in (buscarFlagsDoCheckin). Pura, para os testes.
//  - self_harm_* (do familiar): qualquer "Sim" na pergunta de segurança liga o alerta; "Não" desliga.
//    "Sim, e voltaram várias vezes" liga o histórico, que não desliga sozinho.
//  - safety_mode: liga com agressão física ou medo "Sim". Nunca desliga aqui (só por profissional,
//    [PENDÊNCIA DO FUNDADOR] da fila N15).
//  - caution_mode: liga com qualquer sinalDeCautela e desliga depois de 2 check-ins seguidos sem nenhum deles.
//    Olha só o caution_mode (cautelaCheckin), nunca a cautela somada: a do diagnóstico (caution_diagnostico)
//    não desliga com check-in.
//  - pessoa_autolesao_* (da pessoa, nunca self_harm_*): "Sim" liga o alerta e o histórico; "Não" desliga o
//    alerta e mantém o histórico.
export type FlagsAntesDoCheckin = { cautelaCheckin: boolean; selfHarmAlert: boolean; pessoaAutolesaoAlerta: boolean };

export function mudancasDoCheckin(
  respostas: RespostasCheckin,
  seguranca: Seguranca,
  anterior: RespostasCheckin | null,
  flags: FlagsAntesDoCheckin,
  agora = new Date().toISOString(),
): Record<string, unknown> {
  const mudancas: Record<string, unknown> = {};

  if (seguranca === "nao") {
    if (flags.selfHarmAlert) mudancas.self_harm_alert = false;
  } else {
    mudancas.self_harm_alert = true;
    mudancas.self_harm_alerta_em = agora;
    if (seguranca === "sim_voltou") mudancas.self_harm_history = true;
  }

  if (casaLigaSafety(respostas)) mudancas.safety_mode = true;

  if (sinalDeCautela(respostas)) mudancas.caution_mode = true;
  else if (flags.cautelaCheckin && !sinalDeCautela(anterior)) mudancas.caution_mode = false;

  if (respostas.casa_pessoa_autolesao === "sim") {
    mudancas.pessoa_autolesao_alerta = true;
    mudancas.pessoa_autolesao_alerta_em = agora;
    mudancas.pessoa_autolesao_historico = true;
  } else if (respostas.casa_pessoa_autolesao === "nao" && flags.pessoaAutolesaoAlerta) {
    mudancas.pessoa_autolesao_alerta = false;
  }

  return mudancas;
}
