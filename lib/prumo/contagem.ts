// "Feito N, falta M" do Prumo (01/01/2027): quem fez parte de algo vê quanto já foi e quanto falta.
const falta = (faltam: number) => `${faltam === 1 ? "falta" : "faltam"} ${faltam}`;

// Acrescenta ", falta N" a um texto de contagem. Sem nada feito ou com tudo feito, fica como está.
export const comFaltantes = (texto: string, feitos: number, total: number) => (feitos > 0 && feitos < total ? `${texto}, ${falta(total - feitos)}` : texto);

// Telas de uma etapa por vez. `atual` é a posição na tela, então o que já passou é `atual - 1`.
// "pulavel" é a tela com "Pular": não dá para dizer que a pessoa respondeu o que ela pulou, só que a pergunta já foi.
export type UnidadeDaContagem = "pergunta" | "pulavel" | "passo";

export function contagemDaPosicao(unidade: UnidadeDaContagem, atual: number, total: number) {
  const feitos = Math.max(atual - 1, 0);
  const faltam = total - feitos;
  const um = unidade === "passo" ? "passo" : "pergunta";
  const nome = (n: number) => (n === 1 ? um : `${um}s`);
  if (unidade === "pulavel" && feitos) return `${feitos} ${nome(feitos)} já ${feitos === 1 ? "foi" : "foram"}, ${falta(faltam)}`;
  if (!feitos) return `${faltam === 1 ? "Falta" : "Faltam"} ${faltam} ${nome(faltam)}`;
  const inicio = unidade === "pergunta" ? `Você respondeu ${feitos} ${nome(feitos)}` : `Você fez ${feitos} ${nome(feitos)}`;
  return `${inicio}, ${falta(faltam)}`;
}
