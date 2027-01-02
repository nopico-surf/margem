// A regra de telefone da Margem (01/01/2027): no banco o número fica sempre com o código do país (+5511912345678);
// na tela aparece com a máscara de lib/mascaras.ts. Número de fora do Brasil guarda o próprio código. Vale para o
// site e o Prumo; o Fôlego segue com lib/familia/whatsapp.ts até ser mexido.
import { normalizarWhatsapp, telefoneValido } from "./familia/whatsapp";

const DE_FORA = /^\s*\+(?!55)/;

// O que vai para o banco. Incompleto fica como foi digitado, para a pessoa corrigir; 188, 192 e 0800 não têm país.
export function telefoneParaGravar(valor: string) {
  const limpo = valor.trim();
  if (!limpo || !telefoneValido(limpo)) return limpo;
  const digitos = limpo.replace(/\D/g, "");
  if (DE_FORA.test(limpo)) return `+${digitos}`;
  if (digitos.length <= 3 || digitos.startsWith("0")) return digitos;
  return `+55${digitos.length > 11 ? digitos.slice(2) : digitos}`;
}

// Celular brasileiro já no formato do banco, ou null. Número de fora não vira um brasileiro de outra pessoa.
export function celularBrasileiro(valor: unknown) {
  return typeof valor === "string" && !DE_FORA.test(valor) ? normalizarWhatsapp(valor) : null;
}

// 188, 192 e 0800 ligam, mas não abrem conversa no WhatsApp.
export function temWhatsapp(telefone: string) {
  const digitos = telefone.replace(/\D/g, "");
  return digitos.length >= 8 && !digitos.startsWith("0");
}
