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
  "vontade_agora",
  "ficha_motivos",
  "ficha_decisao",
  "ficha_dia_bom",
  "ficha_pedido",
  "ficha_escorregar",
  "ficha_ambiente",
  "ficha_saude",
  "ficha_dividas",
  "ficha_continuidade",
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
  vontade_agora: "/prumo/programa/vontade",
  // Fichas de lib/prumo/fichas.ts.
  ficha_motivos: "/prumo/programa/ficha?id=motivos",
  ficha_decisao: "/prumo/programa/ficha?id=decisao",
  ficha_dia_bom: "/prumo/programa/ficha?id=dia_bom",
  ficha_pedido: "/prumo/programa/ficha?id=pedido",
  ficha_escorregar: "/prumo/programa/ficha?id=escorregar",
  ficha_ambiente: "/prumo/programa/ficha?id=ambiente",
  ficha_saude: "/prumo/programa/ficha?id=saude",
  ficha_dividas: "/prumo/programa/ficha?id=dividas",
  ficha_continuidade: "/prumo/programa/ficha?id=continuidade",
};

export function hrefTreinoPrumo(cenario: string, modulo: number) {
  return `/prumo/programa/treino/${cenario}?modulo=${modulo}`;
}

// A fila não traz o rótulo dos botões: cada um sai de um texto que já existe (painel, módulos da P2 ou Fôlego).
// [PENDÊNCIA DO FUNDADOR: confirmar]
export const ROTULO_ACAO_PRUMO: Record<string, string> = {
  marcar: "Marcar como feito",
  escala: "Dar notas",
  refazer_escala: "Refazer notas",
  meta_programa: "Trocar meta",
  meta_pequena: "Escolher um cuidado",
  diario: "Anotar meu dia",
  ultima_vez: "Responder 5 perguntas",
  mapa: "Ver meu mapa",
  plano_gatilho: "Escolher uma situação",
  plano_vontade: "Abrir plano para vontade",
  combinado: "Fazer meu combinado",
  frases: "Ver minhas frases",
  problema: "Resolver um problema",
  pensamento: "Responder ao pensamento",
  gosta: "Fazer minha lista",
  rede: "Escolher meu apoio",
  escorregar: "Ver o que fazer",
  servicos: "Ver contatos de ajuda",
  vontade_agora: "Abrir a Vontade",
  ficha_motivos: "Escrever meus motivos",
  ficha_decisao: "Escrever a minha",
  ficha_dia_bom: "Planejar o dia",
  ficha_pedido: "Escrever o pedido",
  ficha_escorregar: "Montar plano",
  ficha_ambiente: "Arrumar o ambiente",
  ficha_saude: "Preencher a ficha",
  ficha_dividas: "Listar as dívidas",
  ficha_continuidade: "Montar meu plano",
};

// Textos da tela. Os de cabeçalho e rodapé são os do módulo do Fôlego (a fila pede a cópia enxuta); os do fim
// do módulo, do resumo e da régua vêm da fila ou do mesmo lugar.
export const TEXTOS_MODULO_PRUMO = {
  rotulo: (numero: number) => `Semana ${numero}`,
  regua: "O que você pode sentir nesta semana",
  concluidoEm: (dia: string) => `Concluído em ${dia}`,
  voltar: "Voltar ao início",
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
