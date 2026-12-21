import { telefoneLimpo, type ContatoDoPlano } from "../familia/plano-seguranca";
import type { Gatilho, Respostas } from "./diagnostico";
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

// Opções a mais do campo "O que fazer nos primeiros 15 minutos".
export const OPCOES_NA_HORA_EXTRA = ["Comer alguma coisa", "Tomar um banho", "Sair do lugar onde estou", "Ligar para alguém"];

export function opcoesNaHora(blocos: Blocos) {
  const doResultado = BLOCOS_NA_HORA.map((id) => (blocos.get(id) ?? []).join(" ")).filter(Boolean);
  return [...doResultado, ...OPCOES_NA_HORA_EXTRA];
}

// O que cada passo do plano é. Os planos salvos guardam só o texto (na_hora: string[]), então o tipo vem de qual
// bloco NA_HORA_* o texto é (a posição dele em `opcoes`, que segue BLOCOS_NA_HORA). Texto que a pessoa escreveu
// ou que não casa com nenhum bloco é "texto". Assim os planos já salvos continuam valendo.
export type TipoPasso = "motivo" | "contatos" | "frase" | "gatilho" | "texto";
export type PassoClassificado = { tipo: TipoPasso; gatilho?: Gatilho };

const GATILHO_DO_BLOCO: Record<string, Gatilho> = {
  NA_HORA_ESTRESSE: "estresse",
  NA_HORA_DINHEIRO: "dinheiro",
  NA_HORA_TEDIO: "tedio",
  NA_HORA_CANSACO: "cansaco",
  NA_HORA_NAO_SEI: "nao_sei",
};

export function tipoDoPasso(passo: string, opcoes: string[]): PassoClassificado {
  const indice = opcoes.indexOf(passo);
  const bloco = indice >= 0 && indice < BLOCOS_NA_HORA.length ? BLOCOS_NA_HORA[indice] : "";
  if (bloco === "NA_HORA_MOTIVO") return { tipo: "motivo" };
  if (bloco === "NA_HORA_TRISTEZA") return { tipo: "contatos" };
  if (bloco === "NA_HORA_PESSOAS") return { tipo: "frase" };
  if (GATILHO_DO_BLOCO[bloco]) return { tipo: "gatilho", gatilho: GATILHO_DO_BLOCO[bloco] };
  return { tipo: "texto" };
}

function textoCurto(valor: unknown, maximo: number) {
  return typeof valor === "string" ? valor.replace(/\s+/g, " ").trim().slice(0, maximo) : "";
}

// O plano a partir do resultado: o mesmo `quando`, `naHora` e `frase` que a pessoa viu ao fechar o diagnóstico.
// Sem diagnóstico, as regras do resultado com respostas vazias (gatilho "não sei", estágio "ainda não sei").
export function planoInicial(respostas: Respostas | null | undefined, blocos: Blocos): PlanoVontade {
  const { plano } = montarResultadoPrumo(respostas ?? {}, blocos);
  return sanitizarPlano({ quando: plano.quando, na_hora: plano.naHora, contatos: [], motivo: "", frase: plano.frase });
}

// Confere o que chega do navegador antes de gravar: só as chaves conhecidas, com tamanho máximo.
export function sanitizarPlano(entrada: unknown): PlanoVontade {
  const bruto = (entrada && typeof entrada === "object" ? entrada : {}) as Record<string, unknown>;
  const naHora = Array.isArray(bruto.na_hora)
    ? [...new Set(bruto.na_hora.map((item) => textoCurto(item, MAXIMO_TEXTO_PLANO)).filter(Boolean))].slice(0, MAXIMO_NA_HORA)
    : [];
  const contatos = Array.isArray(bruto.contatos)
    ? bruto.contatos
        .map((item): ContatoDoPlano => {
          const contato = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
          return { nome: textoCurto(contato.nome, 60), telefone: telefoneLimpo(contato.telefone) };
        })
        .filter((contato) => contato.nome || contato.telefone)
        .slice(0, MAXIMO_CONTATOS)
    : [];
  return {
    quando: textoCurto(bruto.quando, MAXIMO_TEXTO_PLANO),
    na_hora: naHora,
    contatos,
    motivo: textoCurto(bruto.motivo, MAXIMO_TEXTO_PLANO),
    frase: textoCurto(bruto.frase, MAXIMO_TEXTO_PLANO),
  };
}

// Os textos que a pessoa escreve, para a conferência de termos de risco (lib/prumo/risco.ts).
export function textosLivres(plano: PlanoVontade, opcoes: string[]) {
  return [plano.quando, plano.motivo, plano.frase, ...plano.na_hora.filter((item) => !opcoes.includes(item))].filter(Boolean);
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

// O título do plano do gatilho na forma "agora": "Se for {gatilho}". O gatilho é o id do diagnóstico (rótulo
// em minúscula) ou o texto que a P3-T08 gravar.
export function tituloDoGatilho(rotulo: string) {
  const limpo = rotulo.trim();
  return limpo ? `Se for ${limpo.charAt(0).toLocaleLowerCase("pt-BR")}${limpo.slice(1)}` : "";
}

// O que fica neste aparelho (localStorage): o último plano lido ou salvo e os desfechos que ainda não foram.
// A chave é apagada ao apagar a conta e ao sair (P3-T16).
export const CHAVE_PLANO_VONTADE_PRUMO = "margem-prumo-plano";

export type GuardadoNoAparelho = {
  plano: PlanoVontade;
  gatilho: GatilhoDoPlano | null;
  opcoes: string[];
  // "O que me faz bem" (até 2 itens), para mostrar na crise sem depender da rede.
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
      opcoes: Array.isArray(lido.opcoes) ? lido.opcoes.filter((item): item is string => typeof item === "string") : [],
      gosta: Array.isArray(lido.gosta) ? lido.gosta.flatMap((item) => (typeof item === "string" && item.trim() ? [textoCurto(item, 80)] : [])).slice(0, 2) : [],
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
  agoraTitulo: "Agora, a vontade",
  agoraLinha1:
    "A vontade vem em ondas: sobe, chega no pico e costuma passar em menos de uma hora. Você não precisa decidir nada nos próximos 15 minutos.",
  motivo: "O seu motivo:",
  ligarPara: (nome: string) => `Ligar para ${nome}`,
  mensagemPara: (nome: string) => `Mandar mensagem para ${nome}`,
  passouPergunta: "Passou?",
  desfechos: { passou: "Passou", ainda_nao: "Ainda não", usei: "Acabei usando" } as Record<Desfecho, string>,
  depoisPassou: "Você atravessou. Isso também entra no seu mapa.",
  depoisAindaNao:
    "Tudo bem. Faça mais um item da lista ou fale com alguém agora. Se estiver difícil demais, ligue 188 para conversar, a qualquer hora e de graça.",
  ligar188: "Ligar para o 188",
  ligar192: "Ligar para o 192",
  verDeNovo: "Ver o plano de novo",
  editar: "Editar o meu plano",
  // Forma "editar".
  quandoRotulo: "Quando a vontade costuma vir",
  quandoAjuda: "Vem preenchido do seu diagnóstico. Ajuste com as suas palavras.",
  naHoraRotulo: "O que fazer nos primeiros 15 minutos",
  naHoraAjuda: "Escolha até 5, ou escreva os seus.",
  // [PENDÊNCIA DO FUNDADOR: confirmar] Rótulo do campo para escrever um item próprio: a fila não traz; sai da ajuda
  // do campo ("ou escreva os seus").
  naHoraEscrever: "Ou escreva o seu",
  contatosRotulo: "Quem chamar (até 2)",
  contatosAjuda: "Nome e telefone de quem pode te ouvir nessa hora. Fica só na sua conta.",
  motivoRotulo: "O seu motivo",
  motivoAjuda: "O que você quer proteger, com as suas palavras.",
  fraseRotulo: "A frase para dizer a si",
  fraseAjuda: "Vem preenchida do seu resultado.",
  salvar: "Salvar o meu plano",
  salvo: "Plano salvo. Ele abre em um toque no topo do painel.",
  // Redesenho do painel, etapa 3 (textos do protótipo docs/prumo/prototipo-painel.html, ainda provisórios).
  criseTitulo: "Estou com vontade agora",
  criseApoio:
    "A vontade forte costuma passar em cerca de 20 minutos. Vamos atravessar juntos, um passo por vez.",
  comecar: "Começar pelo meu plano",
  criseEmergencia: "Se a vida estiver em risco, o SAMU atende no 192. O CVV atende no 188, a qualquer hora.",
  proximoPasso: "Seguir para o próximo passo",
  irParaOFim: "Seguir para o fim",
  verMaisPassos: (quantos: number) => `Ver mais passos do meu plano (${quantos})`,
  // [O que me faz bem] Os itens que a pessoa escreveu na lista, lembrados na crise e depois de escorregar.
  gostaLembrete: (itens: string[]) => `Algo que você disse que te faz bem: ${itens.join(" e ")}.`,
  // Espera de 15 minutos (módulo 3): só uma contagem na tela, sem aviso nem notificação.
  esperar: "Esperar 15 minutos",
  esperando: (restante: string) => `Faltam ${restante}. Você não precisa decidir nada agora.`,
  pararEspera: "Parar a contagem",
  passaram15: "Passaram 15 minutos. Como está a vontade agora?",
  comoFoi: "Como foi?",
  comoFoiApoio: "Sem certo ou errado. Isso só ajuda o seu plano a ficar melhor.",
  comoFoiOpcoes: { passou: "A vontade passou", ainda_nao: "Ainda estou com vontade", usei: "Acabei usando" } as Record<Desfecho, string>,
  voltar: "Voltar",
  editarPasso: "Editar este passo",
  falhaAoSalvar: "Não deu para salvar agora. Tente de novo.",
  // Edição do plano.
  planoTitulo: "Meu plano para a vontade",
  planoApoio: "É isto que aparece nos primeiros 15 minutos da vontade. Escolha até 5, entre as sugestões ou os seus.",
  passosDoPlano: "Passos, na ordem em que aparecem",
  sugestaoDaMargem: "Sugestão da Margem",
  escritoPorVoce: "Escrito por você",
  sugestoesTitulo: (escolhidos: number) => `Sugestões para você (${escolhidos} de ${MAXIMO_NA_HORA} escolhidos)`,
  adicionar: "Adicionar",
  verMaisSugestoes: "Ver mais sugestões",
  escreverOMeu: "Escrever o meu passo",
  planoCheio: `Você já escolheu ${MAXIMO_NA_HORA} passos. Para trocar um, toque nele e tire do plano. As sugestões voltam a aparecer.`,
  verComoFica: "Ver como fica na hora da vontade",
  passoSalvo: "Passo salvo",
  planoSalvoCurto: "Salvo",
  passoTirado: "Passo tirado do plano",
  passoPergunta: "O que ajuda você nesse passo?",
  passoDica: "Frases curtas funcionam melhor na hora da vontade.",
  salvarPasso: "Salvar este passo",
  cancelar: "Cancelar a mudança",
  tirarDoPlano: "Tirar este passo do plano",
  voltarAoPlano: "Voltar ao plano",
  outrosCampos: "Outras partes do plano",
  ainda_nao_escrito: "Ainda não escrito",
  cadastrar: "Escrever agora",
  // Passos que mostram o que a pessoa já cadastrou.
  suaFrase: "A sua frase",
  seuPlanoDoGatilho: "O seu plano para este gatilho",
  sugestaoEditada: "Sugestão da Margem, que você já ajustou",
  cadastrarMotivo: "Escrever o meu motivo",
  cadastrarContatos: "Escolher quem chamar",
  cadastrarFrase: "Escrever a minha frase",
  cadastrarGatilho: "Montar o plano para este gatilho",
  quemChamar: "Quem você escolheu para chamar",
};
