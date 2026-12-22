// Valores da consulta paga pelo link do profissional (/pagar/<slug>). Definidos aqui, no servidor e na
// tela, nunca vindos do navegador sem conferência.
//
// O paciente escolhe quanto paga dentro da faixa. Psiquiatra recebe 11/13 do valor (84,62%) e a Margem
// fica com 2/13 (15,38%, a manutenção da tecnologia): R$ 130 viram R$ 110,00 pro profissional e
// R$ 320 viram R$ 270,77, os números da mensagem enviada aos profissionais em 08/12/2026.
// Psicólogo: a Margem fica com 20%, fixo (decidido em 17/12/2026), e ele recebe 80%. A faixa é a que o
// site anuncia, de R$ 75 a R$ 250, na primeira sessão e nas seguintes (decidido em 22/12/2026).
//
// A regra vale pra toda consulta de paciente que chegou pela Margem, inclusive retornos. A faixa ainda
// é separada entre primeira e seguintes, caso um dia mudem. Especialidade com null não cobra pelo link.

export type Especialidade = "psicologo" | "psiquiatra" | "assistente_social";
export type Faixa = { minimo: number; maximo: number; opcoes: readonly number[] };

const PSICOLOGIA: Faixa = { minimo: 75, maximo: 250, opcoes: [75, 120, 160, 205, 250] };
const PSIQUIATRIA: Faixa = { minimo: 130, maximo: 320, opcoes: [130, 175, 225, 275, 320] };

const FAIXAS: Record<Especialidade, { primeira: Faixa; seguintes: Faixa } | null> = {
  psiquiatra: { primeira: PSIQUIATRIA, seguintes: PSIQUIATRIA },
  psicologo: { primeira: PSICOLOGIA, seguintes: PSICOLOGIA },
  assistente_social: null,
};

export function cobraPelaMargem(especialidade: Especialidade) {
  return FAIXAS[especialidade] !== null;
}

export function faixaDaConsulta(especialidade: Especialidade, primeira: boolean): Faixa | null {
  const faixas = FAIXAS[especialidade];
  if (!faixas) return null;
  return primeira ? faixas.primeira : faixas.seguintes;
}

// Reais inteiros, dentro da faixa.
export function valorValido(valor: unknown, faixa: Faixa): valor is number {
  return typeof valor === "number" && Number.isInteger(valor) && valor >= faixa.minimo && valor <= faixa.maximo;
}

// Parte do profissional, em centavos, arredondada ao centavo: 80% do valor pra psicólogo (a Margem fica
// com 20%, fixo) e 11/13 pros demais (psiquiatria).
export function repasseEmCentavos(valorCentavos: number, especialidade: Especialidade) {
  if (especialidade === "psicologo") return Math.round(valorCentavos * 0.8);
  return Math.round((valorCentavos * 11) / 13);
}
