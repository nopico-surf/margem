// Diagnóstico grátis do Prumo (fila docs/prumo/P1-fila.md, T02). Uma pergunta por tela, sem login.
// As respostas ficam no aparelho (localStorage) e o resultado é montado no navegador. Ao fechar a última
// pergunta, uma cópia limpa vai como estatística, sem nada da pessoa (linhaEstatistica, no fim do arquivo).
//
// Este arquivo não importa nada: os testes rodam com `node --test` direto no .ts (o Node tira os
// tipos), e import sem extensão quebraria lá. Quem precisa de tipo daqui usa `import type`.

export type Substancia = "alcool" | "maconha" | "cocaina_crack" | "remedios" | "outras_drogas" | "apostas";
export type Estagio = "AINDA_NAO_SEI" | "QUER_DIMINUIR" | "QUER_PARAR" | "MANTENDO" | "VOLTOU";
export type Gatilho = "estresse" | "tristeza" | "pessoas" | "dinheiro" | "tedio" | "cansaco" | "nao_sei";

// As múltiplas guardam a ordem em que a pessoa marcou: o primeiro item é o principal.
export type Respostas = {
  substancias?: Substancia[];
  frequencia?: "diario" | "semanal" | "fim_de_semana" | "as_vezes";
  tempo?: "curto" | "medio" | "longo";
  estagio?: Estagio;
  gatilhos?: Gatilho[];
  ganho?: "relaxar" | "esquecer" | "social" | "energia" | "dormir" | "virar_o_jogo" | "nao_sei";
  custos?: ("saude" | "dinheiro" | "trabalho" | "relacoes" | "riscos" | "nada_ainda")[];
  tentativas?: "nunca" | "nao_durou" | "consegui" | "tentando";
  // Perguntas de segurança. As duas primeiras só aparecem para quem marcou alguma substância.
  abstinencia?: "nao" | "as_vezes" | "sim" | "nunca_fico_sem";
  passou_mal?: "nao" | "uma_vez" | "mais_vezes";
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
  // Pergunta condicional: só aparece (e só conta como obrigatória) quando isto devolve true.
  condicao?: (respostas: Respostas) => boolean;
};

// Qualquer item diferente de apostas.
export function usaSubstancia(respostas: Respostas) {
  return Boolean(respostas.substancias?.some((substancia) => substancia !== "apostas"));
}

export const PERGUNTAS: Pergunta[] = [
  {
    chave: "substancias",
    titulo: "O que você quer cuidar hoje?",
    tipo: "multipla",
    opcoes: [
      { valor: "alcool", rotulo: "Álcool" },
      { valor: "maconha", rotulo: "Maconha" },
      { valor: "cocaina_crack", rotulo: "Cocaína ou crack" },
      { valor: "remedios", rotulo: "Calmantes, remédios para dormir ou para dor" },
      { valor: "outras_drogas", rotulo: "Outras drogas" },
      { valor: "apostas", rotulo: "Apostas / bets" },
    ],
  },
  {
    chave: "frequencia",
    titulo: "Com que frequência isso acontece hoje?",
    tipo: "unica",
    opcoes: [
      { valor: "diario", rotulo: "Todos ou quase todos os dias" },
      { valor: "semanal", rotulo: "Alguns dias por semana" },
      { valor: "fim_de_semana", rotulo: "Mais nos fins de semana" },
      { valor: "as_vezes", rotulo: "De vez em quando" },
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
    titulo: "Hoje, sobre isso, você…",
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
    opcoes: [
      { valor: "estresse", rotulo: "Com estresse ou ansiedade" },
      { valor: "tristeza", rotulo: "Com tristeza ou solidão" },
      { valor: "pessoas", rotulo: "Com certas pessoas ou em festas" },
      { valor: "dinheiro", rotulo: "Quando tenho dinheiro na mão" },
      { valor: "tedio", rotulo: "No fim do dia ou quando sobra tempo" },
      { valor: "cansaco", rotulo: "Com cansaço, dor ou sem dormir" },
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
      { valor: "virar_o_jogo", rotulo: "A esperança de virar o jogo" },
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
      { valor: "relacoes", rotulo: "Relações com quem eu gosto" },
      { valor: "riscos", rotulo: "Situações de risco, como dirigir depois de usar" },
      { valor: "nada_ainda", rotulo: "Nada ainda, mas me preocupa" },
    ],
  },
  {
    chave: "tentativas",
    titulo: "Você já tentou diminuir ou parar antes?",
    tipo: "unica",
    opcoes: [
      { valor: "nunca", rotulo: "Nunca tentei" },
      { valor: "nao_durou", rotulo: "Tentei, mas não durou" },
      { valor: "consegui", rotulo: "Consegui por um tempo" },
      { valor: "tentando", rotulo: "Estou tentando agora" },
    ],
  },
  {
    chave: "abstinencia",
    titulo: "Quando você fica um dia ou mais sem usar, o corpo reage, com tremor, suor forte, coração disparado ou confusão?",
    tipo: "unica",
    seguranca: true,
    condicao: usaSubstancia,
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
    titulo: "Tem alguém com quem você pode contar nisso?",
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
      { valor: "vontade", rotulo: "Saber o que fazer quando a vontade aperta" },
    ],
  },
];

// Pensamento de se machucar nas últimas duas semanas. Alerta no topo do resultado.
export function nivelAutolesao(r: Respostas): "frequente" | "as_vezes" | null {
  if (r.autolesao === "frequente") return "frequente";
  if (r.autolesao === "as_vezes") return "as_vezes";
  return null;
}

// Abstinência. Com álcool ou remédios, parar de uma vez pode ser perigoso: vale também para quem usa
// todos os dias, mesmo sem relatar sintoma (mesmo critério do AVISO_ALCOOL_DIARIO do Fôlego).
export function avisoAbstinencia(r: Respostas): "alcool_remedios" | "outras" | null {
  if (!usaSubstancia(r)) return null;
  const alcoolOuRemedio = Boolean(r.substancias?.some((s) => s === "alcool" || s === "remedios"));
  const reage = r.abstinencia === "as_vezes" || r.abstinencia === "sim" || r.abstinencia === "nunca_fico_sem";
  if (alcoolOuRemedio && (reage || r.frequencia === "diario")) return "alcool_remedios";
  if (reage) return "outras";
  return null;
}

export function avisoPassouMal(r: Respostas): boolean {
  return usaSubstancia(r) && (r.passou_mal === "uma_vez" || r.passou_mal === "mais_vezes");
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
  const resultado = limpo as Respostas;
  if (!usaSubstancia(resultado)) {
    delete resultado.abstinencia;
    delete resultado.passou_mal;
  }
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
