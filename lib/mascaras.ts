// Máscaras dos campos (CLAUDE.md, seção 7: todo campo de preenchimento tem máscara). Funções puras,
// montadas enquanto a pessoa digita; quem lê o valor continua tirando o que não é dígito. O WhatsApp
// dos cadastros tem a dele em lib/familia/whatsapp.ts.

// (11) 91234-5678 ou (11) 3456-7890. Número de até 3 dígitos (188, 192), 0800 e número de fora do
// Brasil ficam como foram digitados.
export function mascararTelefone(texto: string) {
  if (/^\s*\+(?!55)/.test(texto)) return texto.replace(/[^\d+ ]/g, "");
  let d = texto.replace(/\D/g, "");
  if (d.startsWith("0")) return d.slice(0, 11);
  if (d.length > 11 && d.startsWith("55")) d = d.slice(2);
  d = d.slice(0, 11);
  if (d.length <= 3) return d;
  const resto = d.slice(2);
  const corte = resto.length > 8 ? 5 : 4;
  const fim = resto.slice(corte);
  return `(${d.slice(0, 2)}) ${resto.slice(0, corte)}${fim ? `-${fim}` : ""}`;
}

// 000.000.000-00 até 11 dígitos; daí em diante é CNPJ, 00.000.000/0000-00.
export function mascararCpfCnpj(texto: string) {
  const d = texto.replace(/\D/g, "").slice(0, 14);
  if (d.length <= 11) return d.replace(/^(\d{3})(\d)/, "$1.$2").replace(/^(\d{3}\.\d{3})(\d)/, "$1.$2").replace(/(\.\d{3})(\d{1,2})$/, "$1-$2");
  return d.replace(/^(\d{2})(\d{3})(\d{3})(\d{1,4})(\d{0,2})$/, (_, a, b, c, e, f) => `${a}.${b}.${c}/${e}${f ? `-${f}` : ""}`);
}

// R$ 1.500 ou R$ 150,50: os centavos só aparecem depois que a pessoa digita a vírgula.
export function mascararReais(texto: string) {
  const [inteiro, ...depois] = texto.replace(/[^\d,]/g, "").split(",");
  if (!inteiro && depois.length === 0) return "";
  const milhares = (inteiro || "0").slice(0, 6).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `R$ ${milhares}${depois.length ? `,${depois.join("").slice(0, 2)}` : ""}`;
}
