// Plano de segurança (fila N13, T09). Para quando há medo de violência em casa. Pensamento de se
// machucar tem outro caminho, o do CVV (T12). Texto de segurança: nível 1 em docs/revisao-conteudo.md.
//
// Privacidade: quem tem medo dentro de casa pode ter o celular olhado. O plano fica na conta, nunca em
// localStorage; sem conta, o que a pessoa preenche fica só em sessionStorage; o conteúdo nunca vai para o
// Mixpanel (só o evento plano_seguranca_salvo, sem dados).

export type Criancas = "combinado" | "vou_combinar" | "sem_criancas";
export type ContatoDoPlano = { nome: string; telefone: string };

export type DadosPlano = {
  sinais: string[];
  sinal_outro: string;
  lugar_fora: string;
  lugar_dentro: string;
  contatos: ContatoDoPlano[];
  palavra: string;
  prontos: string[];
  criancas: Criancas | null;
};

export const SINAIS = [
  { id: "uso_maior", rotulo: "Uso maior que o de costume" },
  { id: "voz_alta", rotulo: "Voz alta e xingamentos" },
  { id: "ameacas", rotulo: "Ameaças" },
  { id: "objetos", rotulo: "Quebrar ou jogar objetos" },
  { id: "dinheiro", rotulo: "Exigir dinheiro" },
  { id: "madrugada", rotulo: "Chegar de madrugada sob efeito" },
  { id: "outro", rotulo: "Outro" },
] as const;

export const ITENS_PRONTOS = [
  { id: "documentos", rotulo: "Documentos: RG, CPF e cartão do SUS" },
  { id: "celular", rotulo: "Celular carregado e um carregador" },
  { id: "chave", rotulo: "Uma chave reserva de casa" },
  { id: "dinheiro", rotulo: "Um pouco de dinheiro" },
  { id: "remedios", rotulo: "Remédios de uso contínuo" },
  { id: "criancas", rotulo: "Documentos e remédios das crianças, se houver" },
] as const;

export const OPCOES_CRIANCAS: Array<{ id: Criancas; rotulo: string }> = [
  { id: "combinado", rotulo: "Já combinei" },
  { id: "vou_combinar", rotulo: "Ainda vou combinar" },
  { id: "sem_criancas", rotulo: "Não tenho criança em casa" },
];

export const NUMEROS_DE_EMERGENCIA = [
  { numero: "190", nome: "Polícia Militar", texto: "Se você estiver em perigo agora." },
  { numero: "180", nome: "Central de Atendimento à Mulher", texto: "Para violência contra a mulher. 24 horas, de graça, sem precisar se identificar." },
  { numero: "100", nome: "Disque Direitos Humanos", texto: "Para violência contra criança, adolescente, pessoa idosa ou com deficiência. 24 horas, de graça." },
  { numero: "192", nome: "SAMU", texto: "Se alguém estiver passando mal ou ferido." },
  { numero: "188", nome: "CVV", texto: "Para conversar com alguém agora, a qualquer hora." },
] as const;

export const MAXIMO_CONTATOS = 2;
export const PASSOS_DO_PLANO = 5;

export const TEXTOS_PLANO = {
  tituloAbertura: "Seu plano de segurança",
  abertura: "Um plano simples, feito com calma, ajuda a agir rápido se o clima ficar perigoso em casa. São 5 passos curtos, e nenhum é obrigatório.",
  avisoPrivacidade: 'O plano fica guardado na sua conta, e não no celular. Se alguém costuma mexer no seu celular, evite tirar print dele e use o botão "Sair rápido" sempre que precisar.',
  comecar: "Começar meu plano",
  passo: (n: number) => `Passo ${n} de ${PASSOS_DO_PLANO}`,
  continuar: "Continuar",

  p1Titulo: "Os sinais de que o clima está mudando",
  p1Pergunta: "Pense nas vezes em que a situação ficou perigosa, ou quase. O que costuma acontecer antes?",
  p1Apoio: "Perceber esses sinais cedo dá tempo de sair antes de a situação piorar.",
  p1OutroRotulo: "Outro sinal",

  p2Titulo: "Para onde ir",
  p2ForaRotulo: "Se precisar sair de casa às pressas, para onde você vai?",
  p2ForaExemplo: "Ex.: a casa de uma vizinha, de alguém da família, uma farmácia 24 horas",
  p2DentroRotulo: "E dentro de casa, qual é o lugar mais seguro?",
  p2DentroApoio: "De preferência um cômodo com saída para fora e sem objetos que machucam. Evite a cozinha e o banheiro.",

  p3Titulo: "Quem chamar na hora",
  p3Texto: "Escolha uma pessoa de confiança que possa ajudar rápido, de dia ou de noite.",
  p3Nome: "Nome ou apelido",
  p3Telefone: "Telefone",
  p3Mais: "Incluir mais uma pessoa",
  p3PalavraRotulo: "Uma palavra combinada",
  p3PalavraApoio: "Combine com essa pessoa uma palavra ou frase que, se você mandar, quer dizer: preciso de ajuda agora, chame a polícia.",

  p4Titulo: "O que deixar pronto",
  p4Texto: "Deixe num lugar fácil de pegar, ou com a pessoa de confiança. Toque no que já está pronto.",

  p5Titulo: "Crianças e números de emergência",
  p5CriancasTitulo: "Se houver criança em casa",
  p5CriancasTexto: "Ensine a criança a ligar 190 e a dizer o endereço. Combine um lugar seguro para onde ela vai se o clima ficar perigoso.",
  p5NumerosTitulo: "Números para deixar salvos",
  ligar: "Ligar",
  salvar: "Salvar meu plano",

  semContaTexto: "Para guardar o plano, entre na sua conta. Assim ele fica guardado com segurança, e não no celular.",
  semContaBotao: "Entrar para guardar meu plano",
  semContaVer: "Ver meu plano sem guardar",
  semContaAviso: "Este plano some quando você fechar a página.",

  salvoConfirmacao: "Plano guardado. Você pode mudar quando quiser.",
  salvoTitulo: "Seu plano de segurança",
  perigoAgora: "Se você estiver em perigo agora, ligue 190.",
  secSinais: "Os sinais",
  secParaOndeIr: "Para onde ir",
  secForaDeCasa: "Fora de casa",
  secDentroDeCasa: "Dentro de casa",
  secQuemChamar: "Quem chamar",
  ligarPara: (nome: string) => `Ligar para ${nome}`,
  secPalavra: "Palavra combinada",
  secPronto: "O que já está pronto",
  secFalta: "Ainda falta",
  secNumeros: "Números de emergência",
  editar: "Editar meu plano",
  verContatos: "Ver os contatos de emergência",

  // Card no topo de /familia/seguranca e botão do painel em modo segurança.
  cardTitulo: "Seu plano de segurança",
  cardSemPlano: "Em 5 passos curtos, você deixa pronto o que fazer se o clima ficar perigoso.",
  cardSemPlanoBotao: "Fazer meu plano de segurança",
  cardComPlano: "Seu plano está guardado.",
  cardComPlanoBotao: "Ver meu plano de segurança",
};

export function planoVazio(): DadosPlano {
  return { sinais: [], sinal_outro: "", lugar_fora: "", lugar_dentro: "", contatos: [], palavra: "", prontos: [], criancas: null };
}

function textoCurto(valor: unknown, maximo: number) {
  return typeof valor === "string" ? valor.replace(/\s+/g, " ").trim().slice(0, maximo) : "";
}

function listaDeIds(valor: unknown, permitidos: readonly string[]) {
  if (!Array.isArray(valor)) return [];
  return [...new Set(valor.filter((item): item is string => typeof item === "string" && permitidos.includes(item)))];
}

// Só o telefone: dígitos, mais, parênteses, hífen e espaço.
export function telefoneLimpo(valor: unknown) {
  return typeof valor === "string" ? valor.replace(/[^\d+()\- ]/g, "").trim().slice(0, 20) : "";
}

// Confere o que chega do navegador antes de gravar: só chaves e valores conhecidos, com tamanho máximo.
export function sanitizarPlano(entrada: unknown): DadosPlano {
  const base = planoVazio();
  if (!entrada || typeof entrada !== "object") return base;
  const bruto = entrada as Record<string, unknown>;
  const contatos = Array.isArray(bruto.contatos)
    ? bruto.contatos
        .slice(0, MAXIMO_CONTATOS)
        .map((item): ContatoDoPlano => {
          const contato = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
          return { nome: textoCurto(contato.nome, 60), telefone: telefoneLimpo(contato.telefone) };
        })
        .filter((contato) => contato.nome || contato.telefone)
    : [];
  const criancas = OPCOES_CRIANCAS.find((opcao) => opcao.id === bruto.criancas)?.id ?? null;
  return {
    sinais: listaDeIds(bruto.sinais, SINAIS.map((sinal) => sinal.id)),
    sinal_outro: textoCurto(bruto.sinal_outro, 80),
    lugar_fora: textoCurto(bruto.lugar_fora, 200),
    lugar_dentro: textoCurto(bruto.lugar_dentro, 200),
    contatos,
    palavra: textoCurto(bruto.palavra, 100),
    prontos: listaDeIds(bruto.prontos, ITENS_PRONTOS.map((item) => item.id)),
    criancas,
  };
}

export function hrefTelefone(telefone: string) {
  const digitos = telefone.replace(/[^\d+]/g, "");
  return `tel:${digitos}`;
}

// Abre a conversa no WhatsApp. Número com 10 ou 11 dígitos sem "+" ganha o 55 do Brasil; os demais seguem como estão.
export function hrefWhatsappContato(telefone: string) {
  const digitos = telefone.replace(/\D/g, "");
  const semPais = !telefone.trim().startsWith("+") && (digitos.length === 10 || digitos.length === 11);
  const completo = semPais ? `55${digitos}` : digitos;
  return `https://wa.me/${completo}`;
}

// Chave do rascunho, só na aba (some ao fechar). Nunca localStorage.
export const CHAVE_RASCUNHO_PLANO = "familia-plano-seguranca-rascunho";
