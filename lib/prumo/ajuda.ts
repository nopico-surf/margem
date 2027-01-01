// Contatos da página "Precisa de ajuda agora?" do Prumo (fila docs/prumo/P1-fila.md, T05).
// As ações do CVV repetem as de CONTATOS_EMERGENCIA (components/familia/ContatosEmergencia.tsx): aquele
// arquivo é de cliente, e a página, que é de servidor, não consegue ler a lista dele. Só o tipo vem de lá.
import type { Contato } from "@/components/familia/ContatosEmergencia";

// O carrossel do fim da /prumo/ajuda-agora, para os links "médico" do texto descerem até ele.
export const ID_PROFISSIONAIS_AJUDA = "prumo-profissionais-ajuda";
import type { Familia } from "./diagnostico";

// Os dois textos acrescentados à página (fila docs/prumo/P1b-fila.md, T08), palavra por palavra. Cada um é um
// cartão, partido em dois parágrafos de no máximo 3 frases: o que se vê e o que fazer.
export const TEXTOS_EMERGENCIA_PRUMO: string[][] = [
  [
    "Overdose de opioide ou de GHB, ou mistura de álcool, calmante, opioide, cetamina e inalante. Respiração muito lenta ou com pausas, pessoa que não acorda quando chamam, lábios ou pontas dos dedos arroxeados, ronco estranho.",
    "Ligue 192. Deite a pessoa de lado, solte a roupa do pescoço e fique junto até a ajuda chegar. Não dê nada para comer nem beber.",
  ],
  [
    "Estimulante, MDMA e inalante. Dor no peito, falta de ar, convulsão, pele muito quente com confusão, ou desconfiança forte que não passa.",
    "Ligue 192 ou vá a uma UPA. Se foi inalante, diga isso para quem atender, porque muda o atendimento. Pensamento de se machucar: 188, a qualquer hora, de graça.",
  ],
];

// Quais cartões por substância da página abrem para quem marcou cada família (só `import type`, o teste roda no
// Node). Os que não casam ficam num dropdown fechado no fim. `emergencia` indexa TEXTOS_EMERGENCIA_PRUMO.
export type CartaoDeAjudaPrumo = { id: "parar" | "overdose" | "estimulante"; familias: Familia[]; emergencia?: number };

export const CARTOES_DE_AJUDA_PRUMO: CartaoDeAjudaPrumo[] = [
  { id: "parar", familias: ["alcool", "calmante", "remedio_indefinido", "opioide"] },
  { id: "overdose", familias: ["opioide", "alcool", "calmante", "remedio_indefinido", "dissociativo", "inalante"], emergencia: 0 },
  { id: "estimulante", familias: ["estimulante", "empatogeno", "inalante"], emergencia: 1 },
];

// Sem diagnóstico (nenhuma família), tudo vai para o dropdown.
export function separarCartoesDeAjuda(familias: Familia[]) {
  const abertos: CartaoDeAjudaPrumo[] = [];
  const outros: CartaoDeAjudaPrumo[] = [];
  for (const cartao of CARTOES_DE_AJUDA_PRUMO) {
    (cartao.familias.some((familia) => familias.includes(familia)) ? abertos : outros).push(cartao);
  }
  return { abertos, outros };
}

const UNIDADES = "Ver unidades próximas";

export const CONTATOS_PRUMO: Contato[] = [
  {
    numero: "192",
    nome: "SAMU",
    descricao: [
      "Intoxicação, overdose ou outra emergência médica. Ligue se houver dificuldade para respirar, desmaio, convulsão, dor no peito, confusão forte ou agitação extrema.",
      "Enquanto a ajuda não chega: não deixe a pessoa sem companhia, se houver muita sonolência deite a pessoa de lado e não dê nada para comer ou beber.",
    ],
    acoes: [{ kind: "phone", label: "Telefone", value: "192" }],
  },
  {
    numero: "188",
    nome: "CVV",
    descricao: ["Para conversar quando estiver difícil, a qualquer hora e de graça. Também se você estiver pensando em se machucar."],
    acoes: [
      { kind: "phone", label: "Telefone", value: "188" },
      { kind: "chat", label: "Chat", value: "https://cvv.org.br/chat/" },
      { kind: "email", label: "E-mail", value: "https://cvv.org.br/e-mail/" },
      { kind: "nearby", label: UNIDADES, value: "https://www.google.com/maps/search/?api=1&query=CVV" },
      { kind: "site", label: "Site", value: "https://www.cvv.org.br/" },
    ],
  },
  {
    numero: "",
    nome: "CAPS AD",
    descricao: ["Serviço público do SUS para quem quer cuidar da relação com álcool e outras drogas, sem custo. Em muitas cidades, dá para chegar sem agendar."],
    acoes: [{ kind: "nearby", label: UNIDADES, value: "https://www.google.com/maps/search/?api=1&query=CAPS%20AD" }],
  },
  {
    numero: "",
    nome: "UBS",
    descricao: ["A unidade de saúde do seu bairro, sem custo. Dá para pedir uma consulta e, se precisar, encaminhamento."],
    acoes: [{ kind: "nearby", label: UNIDADES, value: "https://www.google.com/maps/search/?api=1&query=UBS" }],
  },
];
