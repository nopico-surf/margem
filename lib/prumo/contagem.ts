// "Feito N, falta M" do Prumo (01/01/2027): quem fez parte de algo vê quanto já foi e quanto falta.
const falta = (faltam: number) => `${faltam === 1 ? "falta" : "faltam"} ${faltam}`;

// Acrescenta ", falta N" a um texto de contagem. Sem nada feito ou com tudo feito, fica como está.
export const comFaltantes = (texto: string, feitos: number, total: number) => (feitos > 0 && feitos < total ? `${texto}, ${falta(total - feitos)}` : texto);
