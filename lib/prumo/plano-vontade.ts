import { telefoneLimpo, type ContatoDoPlano } from "../familia/plano-seguranca";
import { mascararTelefone } from "../mascaras";
import type { Gatilho, Respostas } from "./diagnostico";
import { FRASES_PRONTAS_PRUMO } from "./frases";
import { AVISO_CVV, AVISO_TELEFONES } from "./telefones";
import { montarResultadoPrumo, type Blocos } from "./resultado";

// Plano para a vontade forte (fila docs/prumo/P2-P4-fila.md, P3-T10). Regras puras, sem banco e sem tela, para o
// teste rodar direto no Node (scripts/prumo-vontade.test.mjs). É a ferramenta do pior momento: sempre liberada,
// fora da trava semanal, desde o primeiro dia de acesso.
//
// O resultado já entrega o plano de graça (lib/prumo/resultado.ts, `plano`). No programa ele vira um plano
// editável, salvo na conta (prumo_plano_vontade) e também neste aparelho (CHAVE_PLANO_VONTADE_PRUMO), para a
// forma "agora" abrir sem rede. Nada daqui vai para o Mixpanel.

export type PlanoVontade = {
  quando: string;
  na_hora: string[];
  contatos: ContatoDoPlano[];
  motivo: string;
  frase: string;
  // O que ela escolheu dentro de cada passo da Margem, pelo bloco (NA_HORA_*).
  escolhas: Record<string, string[]>;
};

export type Desfecho = "passou" | "ainda_nao" | "usei";

// O plano do gatilho (P3-T08), se existir, aparece na forma "agora" logo depois da lista.
export type GatilhoDoPlano = { titulo: string; plano: string };

export const MAXIMO_CONTATOS = 2;
// Até 5 passos no plano (redesenho do painel, etapa 3). Na hora da vontade a pessoa vê 3 por vez e pode ver os outros.
export const MAXIMO_NA_HORA = 5;
export const PASSOS_POR_VEZ = 3;
export const MAXIMO_TEXTO_PLANO = 280;

export const DESFECHOS: Desfecho[] = ["passou", "ainda_nao", "usei"];

// Os itens NA_HORA_* do resultado (content/prumo/resultado-blocos.md), na ordem do arquivo.
export const BLOCOS_NA_HORA = [
  "NA_HORA_ESPERAR",
  "NA_HORA_MOTIVO",
  "NA_HORA_ESTRESSE",
  "NA_HORA_TRISTEZA",
  "NA_HORA_PESSOAS",
  "NA_HORA_DINHEIRO",
  "NA_HORA_TEDIO",
  "NA_HORA_CANSACO",
  "NA_HORA_NAO_SEI",
];

// Passos soltos que eram sugeridos até 01/01/2027 e viraram opções dos passos abaixo. Quem já salvou um continua
// vendo, como sugestão da Margem.
export const PASSOS_ANTIGOS = ["Comer alguma coisa", "Tomar um banho", "Sair do lugar onde estou", "Ligar para alguém"];

// No resultado não há campo para o motivo, e o bloco manda anotar no celular. No plano o campo existe, então o passo
// perde essa parte (01/01/2027). Planos já salvos com a frase antiga são trocados na leitura.
const MOTIVO_NO_RESULTADO = "Lembre do seu motivo. Vale deixar escrito no celular, com as suas palavras, o que você quer proteger.";
export const MOTIVO_NO_PLANO = "Lembre do seu motivo para parar ou diminuir.";
const passoDoPlano = (passo: string) => (passo === MOTIVO_NO_RESULTADO ? MOTIVO_NO_PLANO : passo);

export function opcoesNaHora(blocos: Blocos) {
  const doResultado = BLOCOS_NA_HORA.map((id) => passoDoPlano((blocos.get(id) ?? []).join(" "))).filter(Boolean);
  return doResultado;
}

// Os passos da Margem em que a pessoa muda só o miolo: título fixo e curto, opções para tocar e o campo para a dela.
// `acao`: o botão do passo enquanto nada foi escolhido. Preenchido, o botão é "Editar".
export type PassoComOpcoes = { titulo: string; acao: string; pergunta: string; apoio?: string; opcoes: string[]; outra: string };

const FAZER = { pergunta: "O que você vai fazer? Toque ou escreva.", outra: "Outra coisa" };

export const PASSOS_COM_OPCOES: Record<string, PassoComOpcoes> = {
  NA_HORA_ESTRESSE: {
    ...FAZER,
    titulo: "Faça alguma coisa com o corpo por 5 minutos",
    acao: "Escolher atividade",
    apoio: "Para respirar devagar, conte até 4 para puxar o ar e até 6 para soltar.",
    opcoes: ["Respirar devagar", "Andar um pouco"],
  },
  NA_HORA_DINHEIRO: { ...FAZER, titulo: "Deixe menos dinheiro à mão nos dias de risco", acao: "Escolher o que fazer", opcoes: ["Tirar o cartão da carteira", "Deixar o dinheiro numa conta fora do celular"] },
  NA_HORA_TEDIO: { ...FAZER, titulo: "Se a vontade de usar ou apostar vier no tempo livre", acao: "Escolher atividade", opcoes: ["Dar uma volta", "Ligar para alguém", "Ver um episódio", "Cozinhar"] },
  NA_HORA_CANSACO: {
    ...FAZER,
    titulo: "Cuide do que o corpo está pedindo",
    acao: "Escolher o cuidado",
    apoio: "Se a dor ou a falta de sono são frequentes, vale falar com um médico.",
    opcoes: ["Comer alguma coisa", "Tomar água", "Deitar mais cedo"],
  },
  NA_HORA_NAO_SEI: { ...FAZER, titulo: "Troque de lugar por alguns minutos", acao: "Escolher para onde", opcoes: ["Sair do cômodo", "Ir até a rua", "Tomar um banho"] },
  NA_HORA_PESSOAS: {
    titulo: "O que responder quando chamarem para usar ou apostar",
    acao: "Escolher resposta",
    pergunta: "O que você vai responder? Toque ou escreva a sua.",
    outra: "Outra resposta",
    apoio: "Se continuarem insistindo, vale ir embora.",
    // As respostas prontas da ferramenta "Frases para dizer não", sem a que é um pedido de ajuda.
    opcoes: FRASES_PRONTAS_PRUMO.filter((frase) => !frase.pedido && ["F1", "F2", "F3", "F5"].includes(frase.id)).map((frase) => frase.texto),
  },
};

export const PASSO_DE_ESPERA = {
  titulo: "Espere 15 minutos antes de decidir",
  apoio: "A vontade vem em ondas: sobe, chega no pico e costuma passar em menos de uma hora, mesmo quando parece que não vai passar.",
};

export function blocoDoPasso(passo: string, opcoes: string[]) {
  const indice = opcoes.indexOf(passo);
  return indice >= 0 && indice < BLOCOS_NA_HORA.length ? BLOCOS_NA_HORA[indice] : "";
}

// O título que aparece na tela: curto nos passos da Margem que têm título próprio, o texto salvo nos demais.
export function tituloDoPasso(passo: string, opcoes: string[]) {
  const bloco = blocoDoPasso(passo, opcoes);
  if (bloco === "NA_HORA_ESPERAR") return PASSO_DE_ESPERA.titulo;
  return PASSOS_COM_OPCOES[bloco]?.titulo ?? passo;
}

export const ehSugestao = (passo: string, opcoes: string[]) => opcoes.includes(passo) || PASSOS_ANTIGOS.includes(passo);

// O que está sendo escolhido num passo: as opções tocadas e o que a pessoa escreveu.
export type Rascunho = { marcadas: string[]; outra: string };

export function separarEscolhas(escolhidas: string[] | undefined, opcoes: string[]): Rascunho {
  const todas = escolhidas ?? [];
  return { marcadas: todas.filter((item) => opcoes.includes(item)), outra: todas.find((item) => !opcoes.includes(item)) ?? "" };
}

export const juntarEscolhas = ({ marcadas, outra }: Rascunho) => [...marcadas, ...(outra.trim() ? [outra.trim()] : [])];

// O que cada passo do plano é. Os planos salvos guardam só o texto (na_hora: string[]), então o tipo vem de qual
// bloco NA_HORA_* o texto é (a posição dele em `opcoes`, que segue BLOCOS_NA_HORA). Texto que a pessoa escreveu
// ou que não casa com nenhum bloco é "texto". Assim os planos já salvos continuam valendo.
export type TipoPasso = "motivo" | "contatos" | "frase" | "espera" | "escolha" | "texto";
// `gatilho`: passo de uma situação, em que o plano que a pessoa montou para ela aparece junto.
export type PassoClassificado = { tipo: TipoPasso; bloco?: string; gatilho?: Gatilho };

const GATILHO_DO_BLOCO: Record<string, Gatilho> = {
  NA_HORA_ESTRESSE: "estresse",
  NA_HORA_DINHEIRO: "dinheiro",
  NA_HORA_TEDIO: "tedio",
  NA_HORA_CANSACO: "cansaco",
  // NA_HORA_NAO_SEI fica de fora: a ação já está inteira na frase, e o mapa não faz plano para "Não sei dizer".
};

export function tipoDoPasso(passo: string, opcoes: string[]): PassoClassificado {
  const bloco = blocoDoPasso(passo, opcoes);
  if (bloco === "NA_HORA_ESPERAR") return { tipo: "espera" };
  if (bloco === "NA_HORA_MOTIVO") return { tipo: "motivo" };
  if (bloco === "NA_HORA_TRISTEZA") return { tipo: "contatos" };
  if (PASSOS_COM_OPCOES[bloco]) return { tipo: "escolha", bloco, gatilho: GATILHO_DO_BLOCO[bloco] };
  return { tipo: "texto" };
}

// A sequência da hora da vontade, igual na crise e na edição (01/01/2027): os passos do plano e, depois, o que a
// pessoa preenche e nenhum passo mostra, cada um como um passo. A frase e quem chamar entram sempre; o motivo, só
// se já foi escrito. `indice` é a posição em na_hora, e null nesses passos fixos. Eles não contam no limite de 5.
export type PassoDaHora = PassoClassificado & { indice: number | null };

export function passosDaHora(plano: PlanoVontade, opcoes: string[]): PassoDaHora[] {
  const doPlano: PassoDaHora[] = plano.na_hora.map((passo, indice) => ({ ...tipoDoPasso(passo, opcoes), indice }));
  const fixos: TipoPasso[] = [...(plano.motivo ? ["motivo" as const] : []), "frase", "contatos"];
  return [...doPlano, ...fixos.filter((tipo) => !doPlano.some((passo) => passo.tipo === tipo)).map((tipo) => ({ tipo, indice: null }))];
}

function textoCurto(valor: unknown, maximo: number) {
  return typeof valor === "string" ? valor.replace(/\s+/g, " ").trim().slice(0, maximo) : "";
}

// O plano a partir do resultado: o mesmo `quando`, `naHora` e `frase` que a pessoa viu ao fechar o diagnóstico.
// Sem a pergunta "Quando a vontade costuma aparecer?", o campo fica vazio: sem resposta não é resposta.
export function planoInicial(respostas: Respostas | null | undefined, blocos: Blocos): PlanoVontade {
  const { plano } = montarResultadoPrumo(respostas ?? {}, blocos);
  const quando = respondeuQuando(respostas) ? plano.quando : "";
  return sanitizarPlano({ quando, na_hora: plano.naHora, contatos: [], motivo: "", frase: plano.frase });
}

export const respondeuQuando = (respostas: Respostas | null | undefined) => Boolean(respostas?.gatilhos?.length);

// Plano salvo antes de 01/01/2027 por quem não respondeu traz a frase automática de "não sei": sai na leitura.
export function semFraseInventada(plano: PlanoVontade, respostas: Respostas | null | undefined, blocos: Blocos): PlanoVontade {
  if (respondeuQuando(respostas) || plano.quando !== textoCurto((blocos.get("QUANDO_NAO_SEI") ?? []).join(" "), MAXIMO_TEXTO_PLANO)) return plano;
  return { ...plano, quando: "" };
}

// Confere o que chega do navegador antes de gravar: só as chaves conhecidas, com tamanho máximo.
export function sanitizarPlano(entrada: unknown): PlanoVontade {
  const bruto = (entrada && typeof entrada === "object" ? entrada : {}) as Record<string, unknown>;
  const naHora = Array.isArray(bruto.na_hora)
    ? [...new Set(bruto.na_hora.map((item) => passoDoPlano(textoCurto(item, MAXIMO_TEXTO_PLANO))).filter(Boolean))].slice(0, MAXIMO_NA_HORA)
    : [];
  const contatos = Array.isArray(bruto.contatos)
    ? bruto.contatos
        .map((item): ContatoDoPlano => {
          const contato = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
          const telefone = telefoneLimpo(contato.telefone);
          return { nome: textoCurto(contato.nome, 60), telefone: telefone.startsWith("+55") ? mascararTelefone(telefone) : telefone };
        })
        .filter((contato) => contato.nome || contato.telefone)
        .slice(0, MAXIMO_CONTATOS)
    : [];
  const marcado = (bruto.escolhas && typeof bruto.escolhas === "object" ? bruto.escolhas : {}) as Record<string, unknown>;
  const escolhas = Object.fromEntries(
    Object.keys(PASSOS_COM_OPCOES).flatMap((bloco) => {
      const itens = Array.isArray(marcado[bloco]) ? (marcado[bloco] as unknown[]) : [];
      const limpos = [...new Set(itens.map((item) => textoCurto(item, MAXIMO_TEXTO_PLANO)).filter(Boolean))].slice(0, 6);
      return limpos.length ? [[bloco, limpos]] : [];
    }),
  );
  return {
    escolhas,
    quando: textoCurto(bruto.quando, MAXIMO_TEXTO_PLANO),
    na_hora: naHora,
    contatos,
    motivo: textoCurto(bruto.motivo, MAXIMO_TEXTO_PLANO),
    frase: textoCurto(bruto.frase, MAXIMO_TEXTO_PLANO),
  };
}

// Quem está no plano só com o nome.
export const semNumero = (contatos: ContatoDoPlano[]) => contatos.filter((contato) => contato.nome && !contato.telefone);

// Os textos que a pessoa escreve, para a conferência de termos de risco (lib/prumo/risco.ts).
export function textosLivres(plano: PlanoVontade, opcoes: string[]) {
  const escritas = Object.entries(plano.escolhas ?? {}).flatMap(([bloco, itens]) => itens.filter((item) => !PASSOS_COM_OPCOES[bloco]?.opcoes.includes(item)));
  return [plano.quando, plano.motivo, plano.frase, ...plano.na_hora.filter((item) => !ehSugestao(item, opcoes)), ...escritas].filter(Boolean);
}

// Um desfecho do "Passou?". Sem rede, ele fica no aparelho com a hora em que foi tocado e vai na próxima abertura;
// por isso a hora vem do navegador, aceita só nos últimos 30 dias e nunca no futuro (com 5 minutos de folga).
const TRINTA_DIAS = 30 * 24 * 60 * 60 * 1000;
const FOLGA = 5 * 60 * 1000;

export function sanitizarDesfecho(entrada: unknown, agora = Date.now()): { desfecho: Desfecho; quando: string } | null {
  const bruto = (entrada && typeof entrada === "object" ? entrada : {}) as Record<string, unknown>;
  if (!DESFECHOS.includes(bruto.desfecho as Desfecho)) return null;
  const tempo = typeof bruto.quando === "string" ? new Date(bruto.quando).getTime() : NaN;
  const quando = Number.isFinite(tempo) && tempo <= agora + FOLGA && tempo >= agora - TRINTA_DIAS ? tempo : agora;
  return { desfecho: bruto.desfecho as Desfecho, quando: new Date(quando).toISOString() };
}

const comMinuscula = (inicio: string, rotulo: string) => {
  const limpo = rotulo.trim();
  return limpo ? `${inicio} ${limpo.charAt(0).toLocaleLowerCase("pt-BR")}${limpo.slice(1)}` : "";
};

// O título do plano da situação na forma "agora": "Plano para: {situação}", com o rótulo dos exercícios
// (rotuloDaSituacao, lib/prumo/diario.ts) em minúscula.
export function tituloDoGatilho(rotulo: string) {
  return comMinuscula("Plano para:", rotulo);
}

// O título de antes de 23/12/2026, com o rótulo do diagnóstico. Pode estar guardado no aparelho, e a tela compara
// pelo título: por isso ele segue valendo na leitura.
export function tituloAntigoDoGatilho(rotuloDoDiagnostico: string) {
  return comMinuscula("Se for", rotuloDoDiagnostico);
}

// O que fica neste aparelho (localStorage): o último plano lido ou salvo e os desfechos que ainda não foram.
// A chave é apagada ao apagar a conta, em "Apagar deste aparelho" e quando outra conta entra.
export const CHAVE_PLANO_VONTADE_PRUMO = "margem-prumo-plano";

export type GuardadoNoAparelho = {
  plano: PlanoVontade;
  gatilho: GatilhoDoPlano | null;
  // A pessoa respondeu quando a vontade aparece: só então a tela diz que o campo veio das respostas dela.
  respondeuQuando?: boolean;
  opcoes: string[];
  // De "Meus motivos": o que o uso tira e o que fica melhor usando menos.
  motivos?: { tira: string; melhor: string };
  // Pensamento respondido, decisão que leva ao uso e plano do dia bom.
  preparou?: { rotulo: string; texto: string }[];
  // Frases para dizer não que ela já salvou: viram opções do passo da recusa.
  frases?: string[];
  // "O que me faz bem" (até 6 itens), para mostrar na crise sem depender da rede.
  gosta?: string[];
  pendentes: Array<{ desfecho: Desfecho; quando: string }>;
};

export function lerGuardado(bruto: string | null): GuardadoNoAparelho | null {
  if (!bruto) return null;
  try {
    const lido = JSON.parse(bruto) as Record<string, unknown>;
    if (!lido || typeof lido !== "object" || !lido.plano) return null;
    const gatilho = lido.gatilho as Record<string, unknown> | null;
    return {
      plano: sanitizarPlano(lido.plano),
      gatilho:
        gatilho && typeof gatilho.titulo === "string" && typeof gatilho.plano === "string" && gatilho.plano
          ? { titulo: textoCurto(gatilho.titulo, 200), plano: textoCurto(gatilho.plano, MAXIMO_TEXTO_PLANO) }
          : null,
      respondeuQuando: lido.respondeuQuando === true,
      motivos: { tira: textoCurto((lido.motivos as Record<string, unknown> | undefined)?.tira, MAXIMO_TEXTO_PLANO), melhor: textoCurto((lido.motivos as Record<string, unknown> | undefined)?.melhor, MAXIMO_TEXTO_PLANO) },
      preparou: Array.isArray(lido.preparou)
        ? lido.preparou.flatMap((item: { rotulo?: unknown; texto?: unknown } | null) =>
            typeof item?.rotulo === "string" && typeof item.texto === "string" ? [{ rotulo: textoCurto(item.rotulo, 80), texto: textoCurto(item.texto, 600) }] : [],
          )
        : [],
      opcoes: Array.isArray(lido.opcoes) ? lido.opcoes.filter((item): item is string => typeof item === "string").map(passoDoPlano) : [],
      frases: Array.isArray(lido.frases) ? lido.frases.flatMap((item) => (typeof item === "string" && item.trim() ? [textoCurto(item, MAXIMO_TEXTO_PLANO)] : [])).slice(0, 3) : [],
      gosta: Array.isArray(lido.gosta) ? lido.gosta.flatMap((item) => (typeof item === "string" && item.trim() ? [textoCurto(item, 80)] : [])).slice(0, 6) : [],
      pendentes: Array.isArray(lido.pendentes)
        ? lido.pendentes.flatMap((item) => {
            const desfecho = sanitizarDesfecho(item);
            return desfecho ? [desfecho] : [];
          })
        : [],
    };
  } catch {
    return null;
  }
}

export const TEXTOS_VONTADE_PRUMO = {
  // Forma "agora".
  motivo: "O seu motivo:",
  // O nome vai acima dos botões, nunca dentro deles (01/01/2027).
  ligar: "Ligar",
  mandarWhatsapp: "Mandar WhatsApp",
  depoisPassou: "Que bom que passou. Essa vez entra no seu mapa.",
  depoisAindaNao:
    `Tudo bem. Faça mais um item da lista ou fale com alguém agora. ${AVISO_CVV}`,
  ligar188: "Ligar 188",
  ligar192: "Ligar 192",
  verDeNovo: "Repetir os passos",
  editar: "Editar plano",
  // Forma "editar".
  quandoRotulo: "Quando a vontade costuma vir?",
  quandoAjuda: "Já veio com o que você respondeu no início. Mude se quiser.",
  contatosRotulo: "Quem você pode chamar? (até 2 pessoas)",
  contatosAjuda: "Nome e telefone de quem pode te ouvir nessa hora. Fica guardado na sua conta e neste aparelho.",
  motivoRotulo: "Por que você quer segurar a vontade?",
  motivoAjuda: "Toque num exemplo ou escreva o seu.",
  motivoExemplos: ["Minha filha", "Meu emprego", "Dormir bem"],
  fraseRotulo: "Uma frase para dizer a você",
  fraseAjuda: "Já veio uma pronta. Troque pela sua, se quiser.",
  // Redesenho do painel, etapa 3 (textos do protótipo docs/prumo/prototipo-painel.html, ainda provisórios).
  criseTitulo: "Estou com vontade agora",
  criseApoio: "A vontade forte costuma passar em menos de uma hora. Faça um passo de cada vez.",
  comecar: "Ver primeiro passo",
  criseEmergencia: AVISO_TELEFONES,
  proximoPasso: "Próximo passo",
  irParaOFim: "Terminar os passos",
  // [O que me faz bem] Os itens que a pessoa escreveu na lista, lembrados na crise e depois de escorregar.
  gostaLembrete: (itens: string[]) => `Você contou que isto te faz bem: ${itens.length > 1 ? `${itens.slice(0, -1).join(", ")} e ${itens[itens.length - 1]}` : itens[0]}.`,
  // Espera de 15 minutos (módulo 3): só uma contagem na tela, sem aviso nem notificação.
  esperar: "Esperar 15 minutos",
  esperando: (restante: string) => `Faltam ${restante}. Você não precisa decidir nada agora.`,
  pararEspera: "Parar a contagem",
  passaram15: "Passaram 15 minutos.",
  comoFoi: "Como está a vontade agora?",
  comoFoiApoio: "Não tem certo ou errado. A resposta entra no seu mapa.",
  comoFoiOpcoes: { passou: "A vontade passou", ainda_nao: "Ainda estou com vontade", usei: "Acabei usando" } as Record<Desfecho, string>,
  voltar: "Voltar",
  telefoneInvalido: "Confira o número. Falta o DDD ou algum dígito.",
  falhaAoSalvar: "Não deu para salvar agora. Tente de novo.",
  // Edição do plano.
  planoTitulo: "Meu plano para a vontade",
  planoApoio: "Na hora da vontade, estes passos aparecem um por vez.",
  passosDoPlano: "Seus passos, nesta ordem",
  sugestaoDaMargem: "Sugestão da Margem",
  escritoPorVoce: "Escrito por você",
  sugestoesTitulo: (escolhidos: number) => `Sugestões para você (${escolhidos} de ${MAXIMO_NA_HORA} escolhidos)`,
  adicionar: "Adicionar",
  incluirPessoa: "Adicionar pessoa",
  verMaisSugestoes: "Ver mais sugestões",
  escreverOMeu: "Escrever meu passo",
  planoCheio: `Você já tem ${MAXIMO_NA_HORA} passos. Para trocar, toque em um deles e tire do plano.`,
  verComoFica: "Ver como fica",
  salvarPlano: "Salvar plano",
  adicionarPasso: "Adicionar passo",
  passoSalvo: "Passo salvo",
  passoAdicionado: "Passo adicionado",
  pessoasAdicionadas: (quantas: number) => (quantas > 1 ? "Pessoas adicionadas" : "Pessoa adicionada"),
  planoSalvoCurto: "Salvo",
  passoTirado: "Passo tirado do plano",
  passoPergunta: "O que você vai fazer neste passo?",
  passoDica: "Escreva curto.",
  passoExemplos: ["Tomar um banho"],
  salvarPasso: "Salvar passo",
  // O botão de salvar das outras partes do plano.
  salvarCampo: { quando: "Salvar resposta", motivo: "Salvar motivo", contatos: "Salvar pessoas", frase: "Salvar frase" },
  cancelar: "Cancelar",
  tirarDoPlano: "Tirar do plano",
  voltarAoPlano: "Voltar ao plano",
  ainda_nao_escrito: "Ainda em branco",
  cadastrar: "Preencher",
  // Passos que mostram o que a pessoa já cadastrou.
  seuMotivo: "Lembre por que você quer segurar",
  suaFrase: "Diga para você",
  seuPlanoDoGatilho: "O que você planejou fazer",
  sugestaoEditada: "Sugestão da Margem",
  cadastrarMotivo: "Escrever motivo",
  cadastrarContatos: "Escolher quem chamar",
  cadastrarFrase: "Escrever frase",
  cadastrarGatilho: "Montar plano",
  quemChamar: "Quem você pode chamar agora",
  quemDoPlano: "Quem chamar",
  mudarNoPlano: "Para mudar quem chamar, toque em Vontade, na barra de baixo, e depois em Editar plano.",
  escolherNoPlano: "Você ainda não escolheu ninguém. Para escolher quem chamar, toque em Vontade, na barra de baixo, e depois em Editar plano.",
  // Uma lista só de pessoas: a do plano. Sem número, o nome não vira botão, e a tela avisa.
  semNumero: (nome: string) => `Falta o número de ${nome}. Sem ele, não dá para ligar nem mandar mensagem por aqui.`,
};
