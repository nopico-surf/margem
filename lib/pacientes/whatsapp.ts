// WhatsApp do paciente no formato gravado em pacientes.whatsapp (fila docs/pacientes/P1-fila.md, T03):
// só dígitos, 55 na frente, 12 ou 13 dígitos no total (55 + DDD + 8 ou 9 dígitos), igual ao check da
// migração 0066. Usado na página /pagar/<slug>, pra mostrar o erro ao sair do campo, e na rota do Pix.
//
// Sem import nenhum: roda no navegador, no servidor e nos testes (scripts/pacientes-identificar.test.mjs).
//
// Com 10 ou 11 dígitos o número veio sem o 55 (DDD + número) e ganha o 55. Com 12 ou 13 só vale se já
// começar com 55. "(11) 98765-4321" e "+55 11 98765-4321" viram "5511987654321". O DDD 55 (RS) não
// confunde: "55 99123-4567" tem 11 dígitos e ganha o 55 do país.
export function normalizarWhatsapp(valor: unknown): string | null {
  if (typeof valor !== "string" || /^\s*\+(?!55)/.test(valor)) return null;
  const digitos = valor.replace(/\D/g, "");
  if (digitos.startsWith("0")) return null;
  if (digitos.length === 10 || digitos.length === 11) return `55${digitos}`;
  if ((digitos.length === 12 || digitos.length === 13) && digitos.startsWith("55")) return digitos;
  return null;
}
