"use client";

import { track } from "@/lib/mixpanel";

// Eventos do programa (fila P3, T01): lista fechada de nomes e de propriedades. Nenhum evento leva substância,
// meta, quantidade, resposta de segurança ou texto. Evento novo entra aqui primeiro.
type EventosPrumo = {
  prumo_painel_visto: Record<string, never>;
  prumo_modulo_aberto: { modulo: number };
  prumo_modulo_concluido: { modulo: number };
  prumo_diario_registrado: Record<string, never>;
  prumo_plano_aberto: { origem: "painel" | "modulo" };
  prumo_escorregada_aberta: { origem: "painel" | "plano" | "modulo" };
  prumo_checkin_concluido: Record<string, never>;
  prumo_treino_iniciado: Record<string, never>;
  prumo_treino_concluido: Record<string, never>;
  prumo_aceite_concluido: { ia: boolean; comunicacoes: boolean };
  prumo_conta_apagada: Record<string, never>;
  prumo_dados_baixados: Record<string, never>;
  // Checkout (P4-T02): só a etapa e o plano, nunca valor, nome ou CPF.
  prumo_checkout_etapa: { etapa: EtapaCheckoutPrumo; plano: "programa" | "acompanhamento" };
  prumo_compra_concluida: { plano: "programa" | "acompanhamento" };
  // Primeira sessão paga (P4-T03): só que o psicólogo foi escolhido, sem quem.
  prumo_sessao_escolhida: Record<string, never>;
  // Funil público (diagnóstico, contato, resultado). Nenhum evento leva resposta: a posição da pergunta é só o número da tela.
  prumo_diagnostico_iniciado: Record<string, never>;
  prumo_diagnostico_concluido: Record<string, never>;
  prumo_pergunta_vista: { posicao: number };
  prumo_contato_enviado: Record<string, never>;
  prumo_login_solicitado: { provedor: "google" | "facebook" | "apple" };
  prumo_resultado_visto: Record<string, never>;
  prumo_plano_copiado: Record<string, never>;
  prumo_respostas_apagadas: Record<string, never>;
  // Todo botão ou link tocado: a rota e um nome da lista de lib/prumo/gravacao.ts (ou o destino do link).
  prumo_toque: { tela: string; botao: string };
  prumo_gravacao_escolhida: { aceitou: boolean };
};

export const ETAPAS_CHECKOUT_PRUMO = ["plano", "valor", "sessao", "resumo", "dados", "pix", "expirado", "confirmado"] as const;
export type EtapaCheckoutPrumo = (typeof ETAPAS_CHECKOUT_PRUMO)[number];

export type NomeEventoPrumo = keyof EventosPrumo;

type Regras = Record<string, (valor: unknown) => boolean>;

const numeroDeModulo = (valor: unknown) => typeof valor === "number" && Number.isInteger(valor) && valor >= 1 && valor <= 8;
const umDe = (...opcoes: string[]) => (valor: unknown) => typeof valor === "string" && opcoes.includes(valor);
const rotaDoPrumo = (valor: unknown) => typeof valor === "string" && /^\/prumo(\/[a-z0-9-]+)*\/?$/.test(valor);
const simOuNao = (valor: unknown) => typeof valor === "boolean";

const PERMITIDOS: Record<NomeEventoPrumo, Regras> = {
  prumo_painel_visto: {},
  prumo_modulo_aberto: { modulo: numeroDeModulo },
  prumo_modulo_concluido: { modulo: numeroDeModulo },
  prumo_diario_registrado: {},
  prumo_plano_aberto: { origem: umDe("painel", "modulo") },
  prumo_escorregada_aberta: { origem: umDe("painel", "plano", "modulo") },
  prumo_checkin_concluido: {},
  prumo_treino_iniciado: {},
  prumo_treino_concluido: {},
  prumo_aceite_concluido: { ia: simOuNao, comunicacoes: simOuNao },
  prumo_conta_apagada: {},
  prumo_dados_baixados: {},
  prumo_checkout_etapa: { etapa: umDe(...ETAPAS_CHECKOUT_PRUMO), plano: umDe("programa", "acompanhamento") },
  prumo_compra_concluida: { plano: umDe("programa", "acompanhamento") },
  prumo_sessao_escolhida: {},
  prumo_diagnostico_iniciado: {},
  prumo_diagnostico_concluido: {},
  prumo_pergunta_vista: { posicao: (valor) => typeof valor === "number" && Number.isInteger(valor) && valor >= 1 && valor <= 40 },
  prumo_contato_enviado: {},
  prumo_login_solicitado: { provedor: umDe("google", "facebook", "apple") },
  prumo_resultado_visto: {},
  prumo_plano_copiado: {},
  prumo_respostas_apagadas: {},
  prumo_toque: { tela: rotaDoPrumo, botao: (valor) => typeof valor === "string" && valor.length <= 80 },
  prumo_gravacao_escolhida: { aceitou: simOuNao },
};

// Fora da lista (nome, propriedade ou valor), nada é enviado e a função devolve false.
export function trackPrumo<N extends NomeEventoPrumo>(nome: N, props?: EventosPrumo[N]) {
  if (!Object.hasOwn(PERMITIDOS, nome)) return false;
  const regras = PERMITIDOS[nome];
  const entradas = Object.entries((props ?? {}) as Record<string, unknown>);
  if (!entradas.every(([chave, valor]) => Object.hasOwn(regras, chave) && regras[chave](valor))) return false;
  track(nome, entradas.length ? (Object.fromEntries(entradas) as Record<string, string | number | boolean>) : undefined);
  return true;
}
