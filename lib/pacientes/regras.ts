// Regras do controle de pacientes (fila docs/pacientes/P1-fila.md, seção "Regras de status").
//
// As listas espelham os enums da migração supabase/migrations/0066_pacientes.sql, e prazoDias é igual à
// função SQL prazo_dias(especialidade) usada pela rotina diária. Trocar um prazo aqui e lá juntos: o
// teste scripts/pacientes-regras.test.mjs compara os dois.
//
// Tipos gerados do Supabase: gerar de novo depois que a 0066 for aplicada (item 8 da T02).

import type { Especialidade } from "../consulta/valores";

// Dias sem pagamento até a rotina passar ativo para inativo. Contam a partir do último pagamento ou do
// fim da pausa, o que for mais recente.
export const PRAZO_DIAS: Readonly<Record<Especialidade, number>> = {
  psicologo: 30,
  assistente_social: 30,
  psiquiatra: 90,
};

export function prazoDias(especialidade: Especialidade): number {
  return PRAZO_DIAS[especialidade];
}

export const STATUS_PACIENTE = [
  "contato",
  "encaminhado",
  "aguardando_pagamento",
  "ativo",
  "inativo",
  "pausa",
  "alta",
  "encerrou",
  "nao_fechou",
] as const;
export type StatusPaciente = (typeof STATUS_PACIENTE)[number];

// rede_publica é contado à parte nos painéis: encaminhar para a rede pública é resultado, não perda.
export const MOTIVOS_NAO_FECHOU = ["preco", "horario", "sumiu", "outro_servico", "rede_publica", "outro"] as const;
export type MotivoNaoFechou = (typeof MOTIVOS_NAO_FECHOU)[number];

export const ORIGENS_PACIENTE = ["whatsapp_margem", "link_direto"] as const;
export type OrigemPaciente = (typeof ORIGENS_PACIENTE)[number];

export const QUEM_MUDOU = ["sistema", "profissional", "admin"] as const;
export type QuemMudou = (typeof QUEM_MUDOU)[number];

// Valores aceitos pelo check da coluna pacientes.procura.
export const PROCURAS = ["psicologia", "psiquiatria", "nao_sabe"] as const;
export type Procura = (typeof PROCURAS)[number];

// Iguais aos limites da migração: check da observação e janela da pausa em mudar_status_paciente.
export const OBSERVACAO_MAX = 280;
export const PAUSA_MAX_DIAS = 90;

// Os mesmos valores dos checks da migração 0070.
export const MOTIVOS_TERAPIA = ["alcool", "outras_drogas", "apostas", "proximo_de_quem_usa", "outros"] as const;
export type MotivoTerapia = (typeof MOTIVOS_TERAPIA)[number];
export const RECORRENCIAS = ["semanal", "quinzenal", "mensal", "sem_frequencia"] as const;
export type Recorrencia = (typeof RECORRENCIAS)[number];
