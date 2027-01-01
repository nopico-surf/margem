import { AVISO_TELEFONES } from "./telefones";
import type { Familia, Gatilho } from "./diagnostico";
import { ANTES } from "./diario";
import { TOLERANCIA } from "./familias";

// "Se escorregar" do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T11). Regras puras e textos, sem banco e sem tela,
// para o teste rodar direto no Node (scripts/prumo-escorregar.test.mjs). Fluxo de segurança e de culpa, nível 1:
// sempre liberado, fora da trava semanal, desde o primeiro dia de acesso. Sem texto livre, sem cor de erro e
// nada de "recaída" na tela. Nada daqui vai para o Mixpanel, só o prumo_escorregada_aberta com a origem.

export type EstadoEscorregada = "bem" | "passou_mal" | "autolesao";
export type CombinadoEscorregada = "menos" | "manter";
export type OrigemEscorregada = "painel" | "plano" | "modulo";

export const ESTADOS_ESCORREGADA: EstadoEscorregada[] = ["bem", "passou_mal", "autolesao"];
export const COMBINADOS_ESCORREGADA: CombinadoEscorregada[] = ["menos", "manter"];

// "Prefiro não contar agora" no passo 4: grava a escorregada sem os gatilhos.
export const PREFIRO_NAO_CONTAR = "prefiro_nao_contar";

// ?origem=plano vem do "Acabei usando" do plano para a vontade; ?origem=painel, do link do painel. Os módulos
// (1 com ?versao=curta, 4 e a ação `escorregar`) não levam origem: o contrato da P2 só aceita esses dois links.
export function origemDaEscorregada(parametros: { get: (nome: string) => string | null }): OrigemEscorregada {
  const origem = parametros.get("origem");
  return origem === "plano" || origem === "painel" ? origem : "modulo";
}

// A versão curta (módulo 1) tem só os passos 1 a 3.
export function versaoCurta(parametros: { get: (nome: string) => string | null }) {
  return parametros.get("versao") === "curta";
}

// Passo 2 na versão de apostas: pela família principal (a primeira marcada), como a pergunta de quantidade do
// diário. Aviso de tolerância do passo 3: qualquer família do grupo TOLERANCIA marcada, em qualquer posição.
export function avisosDaEscorregada(familias: Familia[]) {
  return {
    apostas: familias[0] === "apostas",
    tolerancia: familias.some((familia) => TOLERANCIA.includes(familia)),
  };
}

export function sanitizarEstado(valor: unknown): EstadoEscorregada | null {
  return ESTADOS_ESCORREGADA.includes(valor as EstadoEscorregada) ? (valor as EstadoEscorregada) : null;
}

export function sanitizarCombinado(valor: unknown): CombinadoEscorregada | null {
  return COMBINADOS_ESCORREGADA.includes(valor as CombinadoEscorregada) ? (valor as CombinadoEscorregada) : null;
}

// Os gatilhos do passo 4: só valores de `gatilhos` do diagnóstico, sem repetir. Lista vazia é "Prefiro não contar".
export function sanitizarAntes(valor: unknown): Gatilho[] {
  const lista = Array.isArray(valor) ? valor : [];
  return ANTES.filter((gatilho) => lista.includes(gatilho));
}

// O que o alerta do perfil ganha com o estado do passo 1. "Estou bem" não muda nada.
export function alertasDoEstado(estado: EstadoEscorregada) {
  if (estado === "passou_mal") return { passou_mal_alerta: true };
  if (estado === "autolesao") return { autolesao_alerta: true, autolesao_historico: true };
  return null;
}

export const ID_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const TEXTOS_ESCORREGAR_PRUMO = {
  // Passo 1.
  comoEsta: "Antes de tudo: como você está agora?",
  estados: {
    bem: "Estou bem",
    passou_mal: "Estou passando mal",
    autolesao: "Estou pensando em me machucar",
  } as Record<EstadoEscorregada, string>,
  // "Estou passando mal", nível 1.
  passouMal:
    "Ligue 192 agora se houver dificuldade para respirar, desmaio, convulsão, dor no peito ou confusão forte. Enquanto a ajuda não chega, não fique sem ninguém por perto.",
  ligar192: "Ligar 192",
  verOQueFazer: "Ver o que fazer",
  continuarMelhor: "Continuar, já melhorei",
  // "Estou pensando em me machucar", nível 1. O fluxo para aqui.
  autolesao:
    `Que bom que você contou. Você não precisa atravessar isso sem ninguém. ${AVISO_TELEFONES}`,
  ligar188: "Ligar 188",
  verPsicologo: "Ver psicólogos parceiros",
  // Passo 2.
  acontece:
    "Usar quando não queria acontece com muita gente que está mudando. Isso não apaga o que você já fez.",
  aconteceApostas:
    "Voltar a apostar acontece com muita gente que está mudando. O mais perigoso agora é tentar recuperar o que perdeu: isso costuma aumentar a perda. Uma escorregada não apaga o que você já fez.",
  // O botão do passo 2 tem o mesmo texto do link do "Estou passando mal".
  // Passo 3.
  tresCoisas: "Três coisas para agora: pare por aqui, saia do lugar onde está, se der, e fale com alguém.",
  abrirPlano: "Abrir plano para vontade",
  // Do "Se eu escorregar" e do "Meus motivos", com as palavras da própria pessoa.
  ondeIr: "Lugar para ir:",
  mensagem: "Mensagem que vai no WhatsApp:",
  forca: "O que te ajuda:",
  editar: "Editar",
  montarPlano: "Montar meu plano",
  editarPlano: "Editar meu plano",
  // Aviso de tolerância do passo 3, nível 1.
  tolerancia:
    "Se você tinha ficado dias sem usar, o corpo perdeu a tolerância. A quantidade de antes pode ser demais: não use mais hoje, não fique sem ninguém por perto e ligue 192 se houver sonolência forte ou respiração lenta.",
  // [PENDÊNCIA DO FUNDADOR: confirmar] A fila não traz o botão do passo 3 para o 4; é o "Continuar" do Fôlego.
  continuar: "Continuar",
  // [PENDÊNCIA DO FUNDADOR: confirmar] Fim da versão curta (módulo 1): a fila não traz; é o "Voltar ao módulo" do Fôlego, com o
  // nome que o programa usa.
  voltarAoModulo: "Voltar à semana",
  // Passo 4 (opcional).
  contarAntes: "O que estava acontecendo antes? Ajuda a montar o seu mapa.",
  prefiroNaoContar: "Prefiro não contar agora",
  // Passo 5 (opcional, só com combinado nesta semana).
  combinado: "Quer mudar o combinado desta semana?",
  combinados: { menos: "Mudar meu combinado", manter: "Manter como está" } as Record<CombinadoEscorregada, string>,
  // Passo 6.
  conversar: "Se quiser conversar com alguém sobre isso, os [psicólogos parceiros](#profissionais:psicologo) da Margem atendem online, no valor social.",
  voltarAoPainel: "Voltar ao início",
  concluir: "Concluir",
  // Aba de concluído do passo 6, só quando gravou de verdade.
  salvo: { titulo: "Ficou salvo", apoio: "Você pode rever quando quiser no Mapa do meu uso, em Ferramentas." },
};
