import { normalizarWhatsapp } from "../familia/whatsapp";
import { TEXTO_CONSENTIMENTO_COMUNICACOES_PRUMO, TEXTO_CONSENTIMENTO_IA_PRUMO } from "./config";
import type { MetaPrumo } from "./painel";

// Configurações do programa do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T16). Regras puras, sem banco e sem
// tela, para o teste rodar direto no Node (scripts/prumo-configuracoes.test.mjs). Os textos ficam aqui.

// Os rótulos da tela de meta (P3-T07).
export const ROTULOS_META_PRUMO: Record<MetaPrumo, string> = {
  entender: "Entender melhor o meu uso",
  menos_risco: "Usar com menos risco",
  diminuir: "Usar menos",
  parar: "Dar um tempo ou parar",
};

// Notas e campo do número: os mesmos textos da primeira entrada (P3-T03), que também usa estes.
export const TEXTOS_AVISOS_PRUMO = {
  whatsappNota: "A mensagem aparece na tela bloqueada. Se mais alguém olha o seu celular, melhor deixar desligado.",
  discretoNota: "Quem olhar as abas do navegador não vê o nome Prumo. Vale só neste aparelho.",
  whatsappExemplo: "(11) 91234-5678",
  whatsappErro: "Confira o número, com DDD e 9 dígitos. Exemplo: (11) 91234-5678",
};

export const TEXTOS_CONFIG_PRUMO = {
  // [PENDÊNCIA DO FUNDADOR: confirmar] A fila não traz o título da tela: é o nome do link do painel.
  titulo: "Configurações",
  trocarMeta: "Trocar meta",
  discreto: 'Trocar o nome da aba por "Anotações"',
  avisosEmail: "Avisar por e-mail quando abrir uma semana nova",
  avisosWhatsapp: "Avisar também pelo WhatsApp",
  ia: "Usar inteligência artificial no treino de conversa",
  comunicacoes: "Receber novidades da Margem por e-mail",
  contatoHumano: "Receber a mensagem da equipe nas semanas 1 e 3",
  grupoMeta: "Minha meta",
  grupoAvisos: "Avisos",
  grupoDados: "Meus dados",
  baixar: "Baixar meus dados",
  baixarExplicacao: "Um arquivo com tudo o que você respondeu e anotou no Prumo.",
  erroSalvar: "Não deu para salvar agora. Tente de novo.",
  erroBaixar: "Não deu para baixar agora. Tente de novo.",
  apagar: "Apagar minha conta",
  // Explicações provisórias: falta o texto final (docs/textos/fluxo-gemini.md).
  sair: "Sair da conta",
  sairExplicacao: "O seu plano para a hora da vontade e as respostas do diagnóstico continuam neste aparelho. Quem usar o aparelho pode ver.",
  apagarAqui: "Apagar deste aparelho",
  apagarAquiExplicacao: "Apaga daqui o seu plano para a hora da vontade e as respostas do diagnóstico. A cópia na sua conta não é apagada.",
  apagadoAqui: "Apagado deste aparelho.",
};

export const TEXTOS_APAGAR_PRUMO = {
  titulo: "Apagar a sua conta do Prumo",
  texto:
    "Tudo o que você guardou no Prumo vai ser apagado: diagnóstico, diário, planos, combinados, check-ins e anotações. Não tem como desfazer. Se você comprou o programa, o acesso se perde e não volta com uma conta nova. O registro do pagamento fica, sem ligação com você.",
  botao: "Apagar para sempre",
  desistir: "Voltar às configurações",
  erro: "Não deu para apagar agora. Tente de novo.",
  depoisTitulo: "Sua conta do Prumo foi apagada.",
  depoisTexto: "Se quiser voltar um dia, o diagnóstico grátis continua aberto.",
  inicio: "Voltar ao site",
};

export type Preferencia = "ia" | "comunicacoes" | "avisos_email" | "avisos_whatsapp" | "contato_humano";

export type Mudanca =
  | { ok: true; dados: Record<string, unknown>; precisaDeNumero: boolean }
  | { ok: false; erro: "preferencia_invalida" | "whatsapp_invalido" };

// O que uma mudança nas configurações grava em prumo_perfis. Ligar um consentimento grava o texto aceito e a
// data; desligar grava só false, na hora. precisaDeNumero: ligar o WhatsApp sem mandar número só vale se o
// perfil já tem um.
export function mudancaDaPreferencia(corpo: unknown, agora: string, contatoHumanoLigado: boolean): Mudanca {
  const { campo, ligado, whatsapp } = (corpo && typeof corpo === "object" ? corpo : {}) as Record<string, unknown>;
  const invalida = { ok: false as const, erro: "preferencia_invalida" as const };
  if (typeof ligado !== "boolean") return invalida;
  const mudanca = (dados: Record<string, unknown>, precisaDeNumero = false) => ({ ok: true as const, dados, precisaDeNumero });

  switch (campo) {
    case "ia":
      return mudanca(ligado ? { consentimento_ia: true, consentimento_ia_em: agora, consentimento_ia_texto: TEXTO_CONSENTIMENTO_IA_PRUMO } : { consentimento_ia: false });
    case "comunicacoes":
      return mudanca(
        ligado
          ? { consentimento_comunicacoes: true, consentimento_comunicacoes_em: agora, consentimento_comunicacoes_texto: TEXTO_CONSENTIMENTO_COMUNICACOES_PRUMO }
          : { consentimento_comunicacoes: false },
      );
    case "avisos_email":
      return mudanca({ avisos_email: ligado });
    case "avisos_whatsapp": {
      if (!ligado || whatsapp === undefined) return mudanca({ avisos_whatsapp: ligado }, ligado);
      const numero = normalizarWhatsapp(whatsapp);
      return numero ? mudanca({ avisos_whatsapp: true, whatsapp: numero }) : { ok: false, erro: "whatsapp_invalido" };
    }
    case "contato_humano":
      // Com a constante desligada o interruptor não existe: só desligar é aceito.
      if (ligado && !contatoHumanoLigado) return invalida;
      return mudanca(ligado ? { contato_humano: true, contato_humano_em: agora } : { contato_humano: false });
    default:
      return invalida;
  }
}

// "Baixar meus dados": toda tabela prumo_* com user_id, com as colunas que dão uma ordem fixa para ler em
// páginas. Tabela nova com user_id entra aqui (o teste confere com as migrações). prumo_estatisticas e
// prumo_limite_link ficam de fora porque não têm ligação com a conta, e a tabela da 0072, porque saiu de uso
// (nenhum código a cita; apagar_programa continua apagando as linhas dela).
export const TABELAS_DA_CONTA_PRUMO: Array<[tabela: string, ordem: string[]]> = [
  ["prumo_perfis", ["user_id"]],
  ["prumo_acessos", ["user_id"]],
  ["prumo_contatos", ["user_id"]],
  ["prumo_progresso", ["modulo"]],
  // Passos de cada semana (0078).
  ["prumo_passos", ["modulo", "passo"]],
  ["prumo_exercicios", ["modulo", "item"]],
  ["prumo_diario", ["dia"]],
  ["prumo_vontades", ["quando", "id"]],
  ["prumo_plano_vontade", ["user_id"]],
  ["prumo_plano_gatilho", ["user_id"]],
  ["prumo_combinado", ["semana_inicio"]],
  ["prumo_escorregadas", ["quando", "id"]],
  ["prumo_checkins", ["criado_em", "id"]],
  ["prumo_escala_vida", ["criado_em", "id"]],
  ["prumo_meta_semana", ["criado_em", "id"]],
  ["prumo_frases", ["criada_em", "id"]],
  ["prumo_simulacoes", ["criado_em", "id"]],
  ["prumo_problemas", ["criado_em", "id"]],
  ["prumo_lista_gosta", ["user_id"]],
  ["prumo_rede", ["user_id"]],
  ["prumo_avisos", ["tipo", "referencia", "canal"]],
  // Rascunho das telas em passos (0080).
  ["prumo_rascunhos", ["tela"]],
  // Fichas (0082).
  ["prumo_fichas", ["ficha"]],
  // Primeira sessão paga (0077, P4-T03).
  ["prumo_primeira_sessao", ["escolhido_em", "id"]],
];
