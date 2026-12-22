import { familiasDe, type Familia, type Respostas } from "./diagnostico";

// Famílias de substância do programa (fila docs/prumo/P2-P4-fila.md, P3-T05, item 3). O mapa das opções do
// diagnóstico para as famílias mora em lib/prumo/diagnostico.ts (familiaDe, P1b). `calmante` inclui GHB,
// barbitúricos, pregabalina e gabapentina (P1c-T07).
export const FAMILIAS_PRUMO: Familia[] = [
  "alcool",
  "calmante",
  "remedio_indefinido",
  "opioide",
  "estimulante",
  "empatogeno",
  "psicodelico",
  "dissociativo",
  "inalante",
  "nitrito",
  "nps",
  "maconha",
  "nicotina",
  "apostas",
  "outra",
];

// Quem recebe os avisos de tolerância e mistura (P3-T09, P3-T11 e os blocos dos módulos 1, 3, 4 e 8).
export const TOLERANCIA: Familia[] = ["opioide", "calmante", "remedio_indefinido", "nps", "outra"];

// Quem recebe a pergunta 5b do check-in (P3-T14). Inclui `opioide` porque a pergunta só leva a médico; o alerta
// de abstinência, que fala de convulsão, segue a regra da P1c-T07, sem `opioide`.
export const PERGUNTA_CORPO: Familia[] = ["alcool", "calmante", "remedio_indefinido", "opioide", "nps", "outra"];

// As famílias marcadas, na ordem. Sem diagnóstico, nenhuma.
export function familiasDasRespostas(respostas: Respostas | null | undefined): Familia[] {
  return respostas ? familiasDe(respostas) : [];
}
