// Tela do módulo do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T05). Ações, destinos e textos, sem import de
// runtime, para o teste do contrato (scripts/prumo-modulos.test.mjs) rodar direto no Node.

// Lista fechada das ações de um ":::exercicio" (item 7): qualquer outra quebra o teste.
export const ACOES_PRUMO = [
  "marcar",
  "profissional",
  "simulador",
  "escala",
  "refazer_escala",
  "meta_programa",
  "meta_pequena",
  "diario",
  "ultima_vez",
  "mapa",
  "plano_gatilho",
  "plano_vontade",
  "combinado",
  "frases",
  "problema",
  "pensamento",
  "gosta",
  "rede",
  "escorregar",
  "servicos",
] as const;

// Contam o item como feito ao clicar. As outras marcam quando a ferramenta salva.
export const ACAO_MARCA_PRUMO = ["marcar", "profissional"];

// Destinos (item 7). `marcar` e `profissional` não têm: o ExercicioSemana já trata. As telas que ainda não
// existem chegam nas tarefas P3-T06 a P3-T13. `simulador` sai de hrefTreinoPrumo.
export const HREF_ACAO_PRUMO: Record<string, string> = {
  escala: "/prumo/programa/escala?origem=modulo1",
  refazer_escala: "/prumo/programa/escala?origem=modulo7",
  meta_programa: "/prumo/programa/meta",
  meta_pequena: "/prumo/programa/escala?etapa=criar",
  diario: "/prumo/programa/diario",
  ultima_vez: "/prumo/programa/mapa?etapa=ultima-vez",
  mapa: "/prumo/programa/mapa",
  plano_gatilho: "/prumo/programa/mapa?etapa=plano",
  // origem=modulo: só para o prumo_plano_aberto (P3-T10).
  plano_vontade: "/prumo/programa/vontade?forma=editar&origem=modulo",
  combinado: "/prumo/programa/combinado",
  frases: "/prumo/programa/frases",
  problema: "/prumo/programa/problema",
  pensamento: "/prumo/programa/problema?etapa=pensamento",
  gosta: "/prumo/programa/gosta",
  rede: "/prumo/programa/rede",
  escorregar: "/prumo/programa/escorregar",
  servicos: "/prumo/ajuda-agora",
};

export function hrefTreinoPrumo(cenario: string, modulo: number) {
  return `/prumo/programa/treino/${cenario}?modulo=${modulo}`;
}

// A fila não traz o rótulo dos botões: cada um sai de um texto que já existe (painel, módulos da P2 ou Fôlego).
// [PENDÊNCIA DO FUNDADOR: confirmar]
export const ROTULO_ACAO_PRUMO: Record<string, string> = {
  marcar: "Marcar como concluído",
  escala: "Dar notas e criar minha meta",
  refazer_escala: "Dar notas de novo e comparar",
  meta_programa: "Trocar a minha meta",
  meta_pequena: "Criar minha meta",
  diario: "Registrar o dia",
  ultima_vez: "Pensar na última vez",
  mapa: "Ver meu mapa do uso",
  plano_gatilho: "Montar um plano para um gatilho",
  plano_vontade: "Abrir meu plano para a vontade",
  combinado: "Combinar um teste",
  frases: "Ver minhas frases",
  problema: "Resolver um problema",
  pensamento: "Responder a um pensamento",
  gosta: "Ver o que me faz bem",
  rede: "Escolher meu apoio",
  escorregar: "Ver o que fazer se escorregar",
  servicos: "Ver serviços perto de mim",
};

// Textos da tela. Os de cabeçalho e rodapé são os do módulo do Fôlego (a fila pede a cópia enxuta); os do fim
// do módulo, do resumo e da régua vêm da fila ou do mesmo lugar.
export const TEXTOS_MODULO_PRUMO = {
  rotulo: (numero: number) => `Módulo ${numero}`,
  leitura: (minutos: number) => ` · ${minutos} min de leitura`,
  regua: "O que costuma acontecer nesta semana",
  concluir: (numero: number) => `Concluir o módulo ${numero}`,
  concluidoEm: (dia: string) => `Concluído em ${dia}`,
  voltar: "Voltar ao painel",
  profissionais: "Profissionais que podem atender você",
  // Resumo do módulo 8. Rótulos da meta: os da tela de meta (P3-T07).
  meta: (rotulo: string) => `Sua meta: ${rotulo}`,
  rotulosDaMeta: {
    entender: "Entender melhor o meu uso",
    menos_risco: "Usar com menos risco",
    diminuir: "Usar menos",
    parar: "Dar um tempo ou parar",
  } as Record<string, string>,
};
