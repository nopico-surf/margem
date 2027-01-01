// Diagnóstico grátis do Prumo (fila docs/prumo/P1-fila.md, T02). Uma pergunta por tela, sem login.
// As respostas ficam no aparelho (localStorage) e o resultado é montado no navegador. Ao fechar a última
// pergunta, uma cópia limpa vai como estatística, sem nada da pessoa (linhaEstatistica, no fim do arquivo).
//
// Este arquivo não importa nada: os testes rodam com `node --test` direto no .ts (o Node tira os
// tipos), e import sem extensão quebraria lá. Quem precisa de tipo daqui usa `import type`.

// Q-A (chave `substancias`), Q-B (`tipo_remedio`, só com `remedio`) e Q-C (`qual_droga`, só com `outra_droga`):
// fila docs/prumo/P1b-fila.md, seção "A lógica completa".
export type Substancia = "alcool" | "maconha" | "cocaina_crack" | "remedio" | "outra_droga" | "nicotina" | "apostas";
export type TipoRemedio = "calmante" | "remedio_dor" | "remedio_atencao" | "outro_remedio" | "nao_sei_remedio";
export type QualDroga =
  | "metanfetamina"
  | "mdma"
  | "psicodelico"
  | "cetamina"
  | "ghb"
  | "oxido_nitroso"
  | "poppers"
  | "opioide_ilicito"
  | "inalante"
  | "nps"
  | "outra"
  | "nao_sei";
export type ValorSubstancia = Substancia | TipoRemedio | QualDroga;
export type Familia =
  | "alcool"
  | "calmante"
  | "remedio_indefinido"
  | "opioide"
  | "estimulante"
  | "empatogeno"
  | "psicodelico"
  | "dissociativo"
  | "inalante"
  | "nitrito"
  | "nps"
  | "maconha"
  | "nicotina"
  | "apostas"
  | "outra";
export type Estagio = "AINDA_NAO_SEI" | "QUER_DIMINUIR" | "QUER_PARAR" | "MANTENDO" | "VOLTOU";
export type Gatilho = "estresse" | "tristeza" | "pessoas" | "dinheiro" | "tedio" | "cansaco" | "nao_sei";

// As múltiplas guardam a ordem em que a pessoa marcou: o primeiro item é o principal.
export type Respostas = {
  substancias?: Substancia[];
  tipo_remedio?: TipoRemedio[];
  qual_droga?: QualDroga[];
  frequencia?: "diario" | "semanal" | "fim_de_semana" | "as_vezes" | "parei";
  tempo?: "curto" | "medio" | "longo";
  estagio?: Estagio;
  gatilhos?: Gatilho[];
  ganho?: "relaxar" | "esquecer" | "social" | "energia" | "dormir" | "virar_o_jogo" | "nao_sei";
  custos?: ("saude" | "dinheiro" | "trabalho" | "relacoes" | "riscos" | "nada_ainda")[];
  tentativas?: "nunca" | "nao_durou" | "consegui" | "tentando";
  // Perguntas de segurança. As duas primeiras só aparecem para quem marcou alguma substância.
  abstinencia?: "nao" | "as_vezes" | "sim" | "nunca_fico_sem";
  passou_mal?: "nao" | "uma_vez" | "mais_vezes";
  // Só para quem passou mal (uma vez ou mais): alguém precisou acordar ou reanimar a pessoa.
  precisou_reanimar?: "sim" | "nao";
  autolesao?: "nao" | "as_vezes" | "frequente";
  apoio?: "sim" | "mais_ou_menos" | "nao";
  objetivo?: "entender" | "riscos" | "usar_menos" | "dar_um_tempo" | "parar" | "vontade";
};

export type ChaveResposta = keyof Respostas;

export type Opcao = { valor: string; rotulo: string };

export type Pergunta = {
  chave: ChaveResposta;
  titulo: string;
  tipo: "unica" | "multipla";
  opcoes: Opcao[];
  seguranca?: boolean;
  // Texto de apoio abaixo do título. Sem ele, a múltipla mostra o apoio padrão da tela.
  apoio?: string;
  // Pergunta condicional: só aparece (e só conta como obrigatória) quando isto devolve true.
  condicao?: (respostas: Respostas) => boolean;
};

// Qualquer item diferente de apostas e de cigarro ou vape. Decisão do fundador em 14/12/2026: a nicotina é
// tratada como apostas, sem abstinência perigosa nem "passou mal". Quem marca nicotina junto de outra
// substância continua contando.
export function usaSubstancia(respostas: Respostas) {
  return Boolean(respostas.substancias?.some((substancia) => substancia !== "apostas" && substancia !== "nicotina"));
}

// Quem parou há 3 meses ou mais não recebe a pergunta do corpo sem usar (01/01/2027).
function temUsoAtual(respostas: Respostas) {
  return usaSubstancia(respostas) && respostas.frequencia !== "parei";
}

// Passou mal uma vez ou mais de uma, com alguma substância marcada. Abre a pergunta de reanimação.
function passouMalComUso(respostas: Respostas) {
  return usaSubstancia(respostas) && (respostas.passou_mal === "uma_vez" || respostas.passou_mal === "mais_vezes");
}

// Rótulos das três perguntas de substância, no padrão do ROTULO_PROBLEMA do Fôlego: uma tabela só, e as
// opções das perguntas saem dela.
export const ROTULO_SUBSTANCIA: Record<ValorSubstancia, string> = {
  alcool: "Álcool",
  maconha: "Maconha ou haxixe",
  cocaina_crack: "Cocaína ou crack",
  remedio: "Remédio de farmácia",
  outra_droga: "Outra droga",
  nicotina: "Cigarro ou vape",
  apostas: "Apostas (bets, loteria, jogo do bicho)",
  calmante: "Calmante ou remédio para dormir (clonazepam, alprazolam, zolpidem, barbitúricos, pregabalina, gabapentina, GHB ou G)",
  remedio_dor: "Remédio forte para dor (tramadol, codeína, morfina, oxicodona)",
  remedio_atencao: "Remédio para atenção (Ritalina, Venvanse), sem receita ou acima da dose",
  outro_remedio: "Outro remédio",
  nao_sei_remedio: "Não sei qual",
  metanfetamina: "Metanfetamina (cristal, ice)",
  mdma: "Ecstasy, MD, MDMA ou bala",
  psicodelico: "LSD, cogumelo, ayahuasca ou DMT",
  cetamina: "Cetamina (K, keta)",
  ghb: "GHB ou G",
  oxido_nitroso: "Balão (gás do riso)",
  poppers: "Poppers",
  opioide_ilicito: "Heroína ou fentanil",
  inalante: "Lança-perfume, loló, cola ou tinner",
  nps: 'Algo que você não sabe o que era, ou "maconha sintética" (K2, K4)',
  outra: "Outra, fora desta lista",
  nao_sei: "Não sei ou prefiro não dizer",
};

const OPCOES_Q_A: Substancia[] = ["alcool", "maconha", "cocaina_crack", "remedio", "outra_droga", "nicotina", "apostas"];
const OPCOES_Q_B: TipoRemedio[] = ["calmante", "remedio_dor", "remedio_atencao", "outro_remedio", "nao_sei_remedio"];
const OPCOES_Q_C: QualDroga[] = [
  "metanfetamina",
  "mdma",
  "psicodelico",
  "cetamina",
  "ghb",
  "oxido_nitroso",
  "poppers",
  "opioide_ilicito",
  "inalante",
  "nps",
  "outra",
  "nao_sei",
];

const opcoesDe = (valores: ValorSubstancia[]): Opcao[] => valores.map((valor) => ({ valor, rotulo: ROTULO_SUBSTANCIA[valor] }));

// Família de cada valor das três perguntas. `remedio` e `outra_droga` ficam de fora: só abrem a Q-B e a Q-C.
const FAMILIA_POR_VALOR = new Map<string, Familia>([
  ["alcool", "alcool"],
  ["maconha", "maconha"],
  ["cocaina_crack", "estimulante"],
  ["nicotina", "nicotina"],
  ["apostas", "apostas"],
  ["calmante", "calmante"],
  ["remedio_dor", "opioide"],
  ["remedio_atencao", "estimulante"],
  ["outro_remedio", "outra"],
  ["nao_sei_remedio", "remedio_indefinido"],
  ["metanfetamina", "estimulante"],
  ["mdma", "empatogeno"],
  ["psicodelico", "psicodelico"],
  ["cetamina", "dissociativo"],
  ["ghb", "calmante"],
  ["oxido_nitroso", "dissociativo"],
  ["poppers", "nitrito"],
  ["opioide_ilicito", "opioide"],
  ["inalante", "inalante"],
  ["nps", "nps"],
  ["outra", "outra"],
  ["nao_sei", "outra"],
]);

// Família de um valor de Q-A, Q-B ou Q-C. null para `remedio` e `outra_droga` (abrem a pergunta seguinte) e
// para qualquer valor desconhecido.
export function familiaDe(valor: string): Familia | null {
  return FAMILIA_POR_VALOR.get(valor) ?? null;
}

// As famílias das respostas, sem repetir, na ordem em que aparecem (Q-A, depois Q-B, depois Q-C). Quem marca
// "Remédio de farmácia" ou "Outra droga" e não escolhe nada na pergunta seguinte cai em `outra`.
export function familiasDe(respostas: Respostas): Familia[] {
  const valores = [...(respostas.substancias ?? []), ...(respostas.tipo_remedio ?? []), ...(respostas.qual_droga ?? [])];
  const familias = new Set<Familia>();
  for (const valor of valores) {
    const familia = familiaDe(valor);
    if (familia) familias.add(familia);
  }
  if (respostas.substancias?.includes("remedio") && !respostas.tipo_remedio?.length) familias.add("outra");
  if (respostas.substancias?.includes("outra_droga") && !respostas.qual_droga?.length) familias.add("outra");
  return [...familias];
}

const FAMILIAS_QUE_REDUZEM_A_RESPIRACAO: Familia[] = ["alcool", "calmante", "remedio_indefinido", "opioide", "dissociativo", "inalante"];

// Quantas famílias que reduzem a respiração aparecem. Duas ou mais é a regra de mistura (AVISO_MISTURA, T05).
export function reduzemRespiracao(respostas: Respostas): number {
  return familiasDe(respostas).filter((familia) => FAMILIAS_QUE_REDUZEM_A_RESPIRACAO.includes(familia)).length;
}

export const PERGUNTAS: Pergunta[] = [
  {
    chave: "substancias",
    titulo: "O que você usa?",
    tipo: "multipla",
    apoio: "Marque tudo, começando pelo que mais te preocupa. Se você já parou, marque o que usava.",
    opcoes: opcoesDe(OPCOES_Q_A),
  },
  {
    chave: "tipo_remedio",
    titulo: "Qual tipo de remédio?",
    tipo: "multipla",
    apoio: 'Pode marcar mais de um. Se não souber o nome, marque "Não sei qual".',
    condicao: (respostas) => Boolean(respostas.substancias?.includes("remedio")),
    opcoes: opcoesDe(OPCOES_Q_B),
  },
  {
    chave: "qual_droga",
    titulo: "Qual outra droga?",
    tipo: "multipla",
    apoio: "Pode marcar mais de uma.",
    condicao: (respostas) => Boolean(respostas.substancias?.includes("outra_droga")),
    opcoes: opcoesDe(OPCOES_Q_C),
  },
  {
    chave: "frequencia",
    titulo: "Com que frequência isso acontece hoje?",
    tipo: "unica",
    apoio: "Se usa mais de uma coisa, responda pela que você usa mais.",
    opcoes: [
      { valor: "diario", rotulo: "Todos ou quase todos os dias" },
      { valor: "semanal", rotulo: "Alguns dias por semana" },
      { valor: "fim_de_semana", rotulo: "Mais nos fins de semana" },
      { valor: "as_vezes", rotulo: "De vez em quando" },
      { valor: "parei", rotulo: "Parei há 3 meses ou mais" },
    ],
  },
  {
    chave: "tempo",
    titulo: "Há quanto tempo isso te preocupa?",
    tipo: "unica",
    opcoes: [
      { valor: "curto", rotulo: "Menos de 6 meses" },
      { valor: "medio", rotulo: "6 meses a 2 anos" },
      { valor: "longo", rotulo: "Mais de 2 anos" },
    ],
  },
  {
    chave: "estagio",
    titulo: "Qual frase combina mais com você hoje?",
    tipo: "unica",
    opcoes: [
      { valor: "AINDA_NAO_SEI", rotulo: "Ainda não sei se quero mudar alguma coisa" },
      { valor: "QUER_DIMINUIR", rotulo: "Quero diminuir" },
      { valor: "QUER_PARAR", rotulo: "Quero dar um tempo ou parar" },
      { valor: "MANTENDO", rotulo: "Já diminuí ou parei e quero manter" },
      { valor: "VOLTOU", rotulo: "Tinha parado e voltei" },
    ],
  },
  {
    chave: "gatilhos",
    titulo: "Quando a vontade costuma aparecer?",
    tipo: "multipla",
    apoio: "Comece pela situação mais comum. Pode marcar mais de uma.",
    opcoes: [
      { valor: "estresse", rotulo: "Com estresse ou ansiedade" },
      { valor: "tristeza", rotulo: "Com tristeza ou solidão" },
      { valor: "pessoas", rotulo: "Com certas pessoas ou em festas" },
      { valor: "dinheiro", rotulo: "Quando tenho dinheiro na mão" },
      { valor: "tedio", rotulo: "No fim do dia ou quando sobra tempo" },
      { valor: "cansaco", rotulo: "Com cansaço, dor ou noite sem dormir" },
      { valor: "nao_sei", rotulo: "Não sei dizer" },
    ],
  },
  {
    chave: "ganho",
    titulo: "Na hora, o que isso mais resolve pra você?",
    tipo: "unica",
    opcoes: [
      { valor: "relaxar", rotulo: "Relaxar ou desligar a cabeça" },
      { valor: "esquecer", rotulo: "Esquecer o que dói" },
      { valor: "social", rotulo: "Ficar mais à vontade com as pessoas" },
      { valor: "energia", rotulo: "Ter energia ou aguentar o ritmo" },
      { valor: "dormir", rotulo: "Conseguir dormir" },
      { valor: "virar_o_jogo", rotulo: "Ganhar ou recuperar dinheiro" },
      { valor: "nao_sei", rotulo: "Não sei dizer" },
    ],
  },
  {
    chave: "custos",
    titulo: "O que isso já tem cobrado de você?",
    tipo: "multipla",
    opcoes: [
      { valor: "saude", rotulo: "Saúde ou sono" },
      { valor: "dinheiro", rotulo: "Dinheiro" },
      { valor: "trabalho", rotulo: "Trabalho ou estudo" },
      { valor: "relacoes", rotulo: "Relação com quem é importante para mim" },
      { valor: "riscos", rotulo: "Situações de risco, como dirigir depois de usar" },
      { valor: "nada_ainda", rotulo: "Nada ainda, mas isso me preocupa" },
    ],
  },
  {
    chave: "tentativas",
    titulo: "Você já tentou diminuir ou parar antes?",
    tipo: "unica",
    opcoes: [
      { valor: "nunca", rotulo: "Nunca tentei" },
      { valor: "nao_durou", rotulo: "Tentei, mas durou pouco" },
      { valor: "consegui", rotulo: "Consegui por um bom tempo" },
      { valor: "tentando", rotulo: "Estou tentando agora" },
    ],
  },
  {
    chave: "abstinencia",
    titulo: "Quando você fica um dia ou mais sem usar, o corpo reage, com tremor, suor forte, coração disparado ou confusão?",
    tipo: "unica",
    seguranca: true,
    condicao: temUsoAtual,
    opcoes: [
      { valor: "nao", rotulo: "Não" },
      { valor: "as_vezes", rotulo: "Às vezes" },
      { valor: "sim", rotulo: "Sim" },
      { valor: "nunca_fico_sem", rotulo: "Quase nunca fico um dia sem usar" },
    ],
  },
  {
    chave: "passou_mal",
    titulo: "Nos últimos meses, você passou mal por causa do uso a ponto de ter medo, como desmaiar, ter convulsão, dor no peito ou não lembrar de nada?",
    tipo: "unica",
    seguranca: true,
    condicao: usaSubstancia,
    opcoes: [
      { valor: "nao", rotulo: "Não" },
      { valor: "uma_vez", rotulo: "Aconteceu uma vez" },
      { valor: "mais_vezes", rotulo: "Aconteceu mais de uma vez" },
    ],
  },
  {
    chave: "precisou_reanimar",
    titulo: "Nessa vez, alguém precisou te acordar ou te reanimar?",
    tipo: "unica",
    seguranca: true,
    condicao: passouMalComUso,
    opcoes: [
      { valor: "sim", rotulo: "Sim" },
      { valor: "nao", rotulo: "Não" },
    ],
  },
  {
    chave: "autolesao",
    titulo: "Nas últimas duas semanas, você pensou em se machucar ou em não querer mais viver?",
    tipo: "unica",
    seguranca: true,
    opcoes: [
      { valor: "nao", rotulo: "Não" },
      { valor: "as_vezes", rotulo: "Alguns dias" },
      { valor: "frequente", rotulo: "Quase todos os dias" },
    ],
  },
  {
    chave: "apoio",
    titulo: "Você tem alguém com quem pode contar?",
    tipo: "unica",
    opcoes: [
      { valor: "sim", rotulo: "Sim" },
      { valor: "mais_ou_menos", rotulo: "Mais ou menos" },
      { valor: "nao", rotulo: "Ainda não" },
    ],
  },
  {
    chave: "objetivo",
    titulo: "O que você mais quer agora?",
    tipo: "unica",
    opcoes: [
      { valor: "entender", rotulo: "Entender melhor o meu uso" },
      { valor: "riscos", rotulo: "Usar com menos risco" },
      { valor: "usar_menos", rotulo: "Usar menos" },
      { valor: "dar_um_tempo", rotulo: "Dar um tempo" },
      { valor: "parar", rotulo: "Parar de vez" },
      { valor: "vontade", rotulo: "Saber o que fazer na hora da vontade" },
    ],
  },
];

// Quem entra no programa sem o diagnóstico responde só estas, na semana 1, antes do exercício (01/01/2027): o que
// usa e o que liga os avisos de risco. O resto, cada ferramenta pergunta quando precisa.
const CHAVES_DE_SEGURANCA = new Set<ChaveResposta>(["substancias", "tipo_remedio", "qual_droga", "frequencia", "abstinencia", "passou_mal", "precisou_reanimar", "autolesao"]);

export function perguntasDeSeguranca(respostas: Respostas): Pergunta[] {
  return perguntasVisiveis(respostas).filter((pergunta) => CHAVES_DE_SEGURANCA.has(pergunta.chave));
}

export function segurancaRespondida(respostas: Respostas) {
  return perguntasDeSeguranca(respostas).every((pergunta) => pergunta.chave === "precisou_reanimar" || respondida(pergunta, respostas));
}

// Pensamento de se machucar nas últimas duas semanas. Alerta no topo do resultado.
export function nivelAutolesao(r: Respostas): "frequente" | "as_vezes" | null {
  if (r.autolesao === "frequente") return "frequente";
  if (r.autolesao === "as_vezes") return "as_vezes";
  return null;
}

// Abstinência (fila docs/prumo/P2-P4-fila.md, P1c-T07, item 2). O aviso forte ("alcool_remedios", o que fala de
// convulsão) vale para álcool, calmante (inclui GHB, barbitúrico, pregabalina e gabapentina), remédio que não sabe
// qual e "outra", com uso diário ou com o corpo reagindo, e para NPS só com o corpo reagindo. Opioide sozinho NÃO
// liga o forte: a falta do opioide não costuma ameaçar a vida, e o risco dele é a tolerância (AVISO_OPIOIDE e
// PARAR_OPIOIDE). Com opioide e o corpo reagindo, sobra o aviso fraco ("outras"). Quem marca opioide junto de uma
// família da lista recebe o forte por ela. A mesma regra liga prumo_perfis.abstinencia_alerta (P3-T03).
const FAMILIAS_COM_ABSTINENCIA_FORTE: Familia[] = ["alcool", "calmante", "remedio_indefinido", "outra"];

export function avisoAbstinencia(r: Respostas): "alcool_remedios" | "outras" | null {
  if (!usaSubstancia(r)) return null;
  const familias = familiasDe(r);
  const reage = r.abstinencia === "as_vezes" || r.abstinencia === "sim" || r.abstinencia === "nunca_fico_sem";
  const familiaForte = familias.some((familia) => FAMILIAS_COM_ABSTINENCIA_FORTE.includes(familia));
  if (familiaForte && (reage || r.frequencia === "diario")) return "alcool_remedios";
  if (familias.includes("nps") && reage) return "alcool_remedios";
  if (reage) return "outras";
  return null;
}

export function avisoPassouMal(r: Respostas): boolean {
  return usaSubstancia(r) && (r.passou_mal === "uma_vez" || r.passou_mal === "mais_vezes");
}

// Meta (fila docs/prumo/P1b-fila.md, T04 e T05): "quer parar ou dar um tempo" vale pelo `objetivo`, nos valores
// de parar e de dar um tempo. O `estagio` não entra: quem escolhe usar menos não recebe os blocos de parar.
export function querParar(r: Respostas) {
  return r.objetivo === "parar" || r.objetivo === "dar_um_tempo";
}

// O mesmo gatilho do aviso de abstinência de álcool ou calmante: o corpo reage quando fica sem, quase nunca fica
// sem, ou o uso é diário. Com opioide, ele dispara o PARAR_OPIOIDE no lugar daquele aviso (T05, item 1).
function reageOuUsaTodoDia(r: Respostas) {
  return r.abstinencia === "as_vezes" || r.abstinencia === "sim" || r.abstinencia === "nunca_fico_sem" || r.frequencia === "diario";
}

// Os cards de aviso do resultado (fila P1b, T05), na ordem do item 9. Cada card tem um id e os blocos de
// content/prumo/resultado-blocos.md que entram nele, na ordem (AVISO_TRAMADOL e AVISO_METANFETAMINA entram no
// card da família). Os dois avisos da P1, abstinência e passou mal, não mudam: mesma regra, mesmo texto.
export type IdAviso =
  | "ja_teve"
  | "abstinencia"
  | "passou_mal"
  | "remedio_indefinido"
  | "mistura"
  | "serotonina"
  | "inalante"
  | "opioide"
  | "estimulante"
  | "mdma"
  | "cetamina"
  | "ghb"
  | "oxido_nitroso"
  | "poppers"
  | "psicodelico"
  | "nps"
  | "outra"
  | "nicotina"
  | "tolerancia"
  | "parar_opioide"
  | "parar_cetamina"
  | "parar_ghb"
  | "parar_metanfetamina";

// Tolerância fora do opioide (P1c-T07, item 3): calmante, remédio que não sabe qual, NPS e "outra" perdem
// tolerância em dias sem usar. Entra quando o resultado sugere dar um tempo ou parar: meta de parar ou dar um
// tempo, estágio de quem quer parar, manteve ou voltou depois de parar, ou quem já parou há 3 meses ou mais.
const FAMILIAS_COM_TOLERANCIA: Familia[] = ["calmante", "remedio_indefinido", "nps", "outra"];

export function sugerePararOuDarUmTempo(r: Respostas) {
  return querParar(r) || r.estagio === "QUER_PARAR" || r.estagio === "MANTENDO" || r.estagio === "VOLTOU" || r.frequencia === "parei";
}

export type CartaoDeAviso = { id: IdAviso; blocos: string[] };

export function avisosDeSeguranca(r: Respostas): CartaoDeAviso[] {
  const familias = familiasDe(r);
  const tem = (familia: Familia) => familias.includes(familia);
  const droga = (valor: QualDroga) => Boolean(r.qual_droga?.includes(valor));
  const tramadol = Boolean(r.tipo_remedio?.includes("remedio_dor"));
  const lista: CartaoDeAviso[] = [];
  const entra = (id: IdAviso, ...blocos: string[]) => lista.push({ id, blocos });

  // Reanimação com opioide ou inalante: logo abaixo do alerta de se machucar. Com as outras famílias vale o
  // AVISO_PASSOU_MAL, que continua para todo mundo que passou mal.
  if (r.precisou_reanimar === "sim" && (tem("opioide") || tem("inalante"))) entra("ja_teve", "AVISO_JA_TEVE");
  const abstinencia = avisoAbstinencia(r);
  if (abstinencia === "alcool_remedios") entra("abstinencia", "AVISO_ABSTINENCIA_ALCOOL_REMEDIOS");
  if (abstinencia === "outras") entra("abstinencia", "AVISO_ABSTINENCIA_OUTRAS");
  if (avisoPassouMal(r)) entra("passou_mal", "AVISO_PASSOU_MAL");
  if (tem("remedio_indefinido")) entra("remedio_indefinido", "AVISO_REMEDIO_INDEFINIDO");
  if (reduzemRespiracao(r) >= 2) entra("mistura", "AVISO_MISTURA");
  if (tem("empatogeno") && tramadol) entra("serotonina", "AVISO_SEROTONINA");
  if (tem("inalante")) entra("inalante", "AVISO_INALANTE");
  if (tem("opioide")) entra("opioide", "AVISO_OPIOIDE", ...(tramadol ? ["AVISO_TRAMADOL"] : []));
  if (FAMILIAS_COM_TOLERANCIA.some(tem) && sugerePararOuDarUmTempo(r)) entra("tolerancia", "AVISO_TOLERANCIA");
  if (tem("estimulante")) entra("estimulante", "AVISO_ESTIMULANTE", ...(droga("metanfetamina") ? ["AVISO_METANFETAMINA"] : []));
  if (tem("empatogeno")) entra("mdma", "AVISO_MDMA");
  if (droga("cetamina")) entra("cetamina", "AVISO_CETAMINA");
  if (droga("ghb")) entra("ghb", "AVISO_GHB");
  if (droga("oxido_nitroso")) entra("oxido_nitroso", "AVISO_OXIDO_NITROSO");
  if (tem("nitrito")) entra("poppers", "AVISO_POPPERS");
  if (tem("psicodelico")) entra("psicodelico", "AVISO_PSICODELICO");
  if (tem("nps")) entra("nps", "AVISO_NPS");
  if (tem("outra")) entra("outra", "AVISO_OUTRA");
  if (tem("nicotina")) entra("nicotina", "NICOTINA");
  // Blocos de parar, só com a meta de parar ou dar um tempo. O de opioide entra também no lugar do aviso de
  // abstinência de álcool ou calmante, com o mesmo gatilho dele, qualquer que seja a meta.
  if (tem("opioide") && (querParar(r) || reageOuUsaTodoDia(r))) entra("parar_opioide", "PARAR_OPIOIDE");
  if (droga("cetamina") && querParar(r)) entra("parar_cetamina", "PARAR_CETAMINA");
  if (droga("ghb") && querParar(r)) entra("parar_ghb", "PARAR_GHB");
  if (droga("metanfetamina") && querParar(r)) entra("parar_metanfetamina", "PARAR_METANFETAMINA");
  return lista;
}

export function perguntaVisivel(pergunta: Pergunta, respostas: Respostas) {
  return !pergunta.condicao || pergunta.condicao(respostas);
}

export function perguntasVisiveis(respostas: Respostas) {
  return PERGUNTAS.filter((pergunta) => perguntaVisivel(pergunta, respostas));
}

export function respondida(pergunta: Pergunta, respostas: Respostas) {
  if (!perguntaVisivel(pergunta, respostas)) return true;
  const valor = respostas[pergunta.chave];
  if (Array.isArray(valor)) return valor.length > 0;
  return typeof valor === "string" && valor.length > 0;
}

export function diagnosticoCompleto(respostas: Respostas) {
  return PERGUNTAS.every((pergunta) => respondida(pergunta, respostas));
}

// Vale para abrir o resultado, os cuidados e o contato: igual a diagnosticoCompleto, mas sem exigir
// `precisou_reanimar`. Resposta gravada antes da P1b, de quem passou mal, não tem essa chave; exigi-la mandava
// justo essa pessoa de volta para a pergunta 1, sem aviso, e ela perdia o bloco de emergência. Chave ausente é
// "não respondida": o resultado abre com o AVISO_PASSOU_MAL (Ligar para o 192) e sem o AVISO_JA_TEVE, que só
// entra com "sim". O diagnóstico em si (diagnosticoCompleto) segue exigindo a pergunta, e a estatística também.
export function diagnosticoAbreResultado(respostas: Respostas) {
  return PERGUNTAS.every((pergunta) => pergunta.chave === "precisou_reanimar" || respondida(pergunta, respostas));
}

// Respostas gravadas antes da P1b (fila docs/prumo/P1b-fila.md, T03) usavam `remedios` e `outras_drogas` na
// Q-A. `remedios` vira `remedio` + `calmante` na Q-B, de propósito e não `outra`: é o lado conservador, porque
// mantém o aviso de que parar de uma vez pode ser perigoso. `outras_drogas` vira `outra_droga` + `outra` na Q-C.
// O resto não muda. Roda na leitura do localStorage, antes de sanitizarRespostas; não mexe na entrada e não
// faz nada com respostas que já estão no formato novo.
export function migrarRespostasAntigas(entrada: unknown): unknown {
  if (!entrada || typeof entrada !== "object" || Array.isArray(entrada)) return entrada;
  const bruto = entrada as Record<string, unknown>;
  if (!Array.isArray(bruto.substancias)) return entrada;
  const antigas = bruto.substancias.filter((item) => item === "remedios" || item === "outras_drogas");
  if (antigas.length === 0) return entrada;

  const migrado: Record<string, unknown> = { ...bruto };
  migrado.substancias = [
    ...new Set(bruto.substancias.map((item) => (item === "remedios" ? "remedio" : item === "outras_drogas" ? "outra_droga" : item))),
  ];
  const acrescentar = (chave: string, valor: string) => {
    const atual = Array.isArray(bruto[chave]) ? (bruto[chave] as unknown[]) : [];
    migrado[chave] = atual.includes(valor) ? atual : [...atual, valor];
  };
  if (antigas.includes("remedios")) acrescentar("tipo_remedio", "calmante");
  if (antigas.includes("outras_drogas")) acrescentar("qual_droga", "outra");
  return migrado;
}

// Valida o que vem do navegador (localStorage): só chaves e valores conhecidos, e as múltiplas na
// ordem em que foram marcadas.
export function sanitizarRespostas(entrada: unknown): Respostas {
  if (!entrada || typeof entrada !== "object") return {};
  const bruto = entrada as Record<string, unknown>;
  const limpo: Record<string, unknown> = {};
  for (const pergunta of PERGUNTAS) {
    const valor = bruto[pergunta.chave];
    const validos = new Set(pergunta.opcoes.map((opcao) => opcao.valor));
    if (pergunta.tipo === "multipla") {
      if (Array.isArray(valor)) {
        const lista = valor.filter((item): item is string => typeof item === "string" && validos.has(item));
        limpo[pergunta.chave] = [...new Set(lista)];
      }
      continue;
    }
    if (typeof valor === "string" && validos.has(valor)) limpo[pergunta.chave] = valor;
  }
  return limparDependentes(limpo as Respostas);
}

// Apaga a resposta de toda pergunta que, com as respostas de agora, não aparece mais: Q-B sem "Remédio de
// farmácia", Q-C sem "Outra droga", abstinência e "passou mal" sem substância, reanimação sem "passou mal".
// Não altera a entrada. Roda ao limpar o que vem do navegador e a cada marca ou desmarca na tela.
export function limparDependentes(respostas: Respostas): Respostas {
  const resultado = { ...respostas };
  if (!usaSubstancia(resultado)) {
    delete resultado.passou_mal;
  }
  if (!temUsoAtual(resultado)) delete resultado.abstinencia;
  if (!passouMalComUso(resultado)) delete resultado.precisou_reanimar;
  // Q-B e Q-C só valem com a opção que as abre.
  if (!resultado.substancias?.includes("remedio")) delete resultado.tipo_remedio;
  if (!resultado.substancias?.includes("outra_droga")) delete resultado.qual_droga;
  return resultado;
}

// Contagem agregada (migração 0071, rota /api/prumo/agregado). Cada resposta vira itens soltos
// {dimensao, valor}: a combinação das respostas de uma pessoa nunca é enviada. Ficam de fora as
// perguntas de segurança (abstinência, passou mal, autolesão).
export type ItemAgregado = { dimensao: string; valor: string };

export function itensAgregados(entrada: unknown): ItemAgregado[] {
  const respostas = sanitizarRespostas(entrada);
  const itens: ItemAgregado[] = [];
  for (const pergunta of PERGUNTAS) {
    if (pergunta.seguranca) continue;
    const valor = respostas[pergunta.chave];
    const lista = Array.isArray(valor) ? valor : typeof valor === "string" ? [valor] : [];
    for (const item of lista) itens.push({ dimensao: pergunta.chave, valor: item });
  }
  if (itens.length) itens.push({ dimensao: "diagnostico", valor: "concluido" });
  return itens;
}

// Estatística do diagnóstico (fila docs/prumo/P1b-fila.md, T01; tabela prumo_estatisticas, migração 0073).
// A linha leva só o mês e as respostas limpas, sem a de autolesão: nada de pessoa, sessão, dia ou hora. Duas respostas iguais
// no mesmo mês dão a mesma linha. Diagnóstico incompleto não vira linha (null).
export type LinhaEstatistica = { mes: string; respostas: Respostas };

export function linhaEstatistica(entrada: unknown, agora: Date): LinhaEstatistica | null {
  const respostas = respostasDaEstatistica(entrada);
  // A autolesão não vem na estatística, então a conferência de diagnóstico completo entra com um valor fixo.
  if (!diagnosticoCompleto({ ...respostas, autolesao: "nao" })) return null;
  return { mes: mesDaEstatistica(agora), respostas };
}

// A autolesão fica fora da estatística até a revisão jurídica (decisão do fundador em 14/12/2026): o
// navegador não a envia, e a rota a descarta se chegar.
export function respostasDaEstatistica(entrada: unknown): Respostas {
  const respostas = sanitizarRespostas(entrada);
  delete respostas.autolesao;
  return respostas;
}

// Dia 1 do mês de São Paulo, no formato da coluna date ("2026-12-01").
export function mesDaEstatistica(agora: Date) {
  const partes = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit" }).formatToParts(agora);
  const parte = (tipo: string) => partes.find((p) => p.type === tipo)?.value;
  return `${parte("year")}-${parte("month")}-01`;
}

// O primeiro gatilho marcado que não é "Não sei dizer".
export function gatilhoPrincipal(respostas: Respostas): Gatilho {
  return respostas.gatilhos?.find((gatilho) => gatilho !== "nao_sei") ?? "nao_sei";
}

export function substanciaPrincipal(respostas: Respostas): Substancia {
  return respostas.substancias?.[0] ?? "alcool";
}

export function rotuloDaOpcao(chave: ChaveResposta, valor: string) {
  return PERGUNTAS.find((pergunta) => pergunta.chave === chave)?.opcoes.find((opcao) => opcao.valor === valor)?.rotulo ?? valor;
}
