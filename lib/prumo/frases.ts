// Frases para dizer não do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T12, item 4), salvas em prumo_frases como no
// Fôlego. Sem import de runtime. A frase nunca vai para a IA nem para o Mixpanel.
//
// prumo_frases é cópia de familia_frase_reescrita (frase de antes e frase nova). No Prumo não há reescrita:
// frase_antes_id é o id da frase pronta (F1 a F6, dentro do check F1 a F10 da 0076) ou vazio para a frase da
// própria pessoa, e frase_antes_texto e frase_nova guardam a mesma frase.

export type FrasePronta = { id: string; texto: string; pedido?: boolean };

// nivel-1 Frases da fila P3-T12, item 4. A última é a de pedir apoio.
export const FRASES_PRONTAS_PRUMO: FrasePronta[] = [
  { id: "F1", texto: "Hoje não, valeu." },
  { id: "F2", texto: "Tô dando um tempo. Vou de água." },
  { id: "F3", texto: "Não vou, mas fico mais um pouco com vocês." },
  { id: "F4", texto: "Já falei que não. Bora mudar de assunto?" },
  { id: "F5", texto: "Não tô apostando mais. Me chama para outra coisa." },
  { id: "F6", texto: "Tô tentando diminuir. Se eu recusar, me ajuda não insistindo?", pedido: true },
];

export const MAXIMO_FRASE_PRUMO = 280;
export const LIMITE_DE_FRASES_PRUMO = 30;
// O item "Guardar as suas frases" do módulo 5 pede as duas frases que mais combinaram: conclui na segunda salva.
export const FRASES_PARA_CONCLUIR_PRUMO = 2;

export type FraseSalvaPrumo = { id: string; frase_antes_id: string | null; frase_nova: string; criada_em: string };

// Pronta (pelo id) ou da própria pessoa (texto até 280). Devolve a linha a gravar, ou null.
export function sanitizarFrasePrumo(entrada: unknown) {
  if (!entrada || typeof entrada !== "object") return null;
  const { id, texto } = entrada as { id?: unknown; texto?: unknown };
  if (id !== undefined && id !== null) {
    const pronta = FRASES_PRONTAS_PRUMO.find((frase) => frase.id === id);
    if (!pronta) return null;
    return { frase_antes_id: pronta.id, frase_antes_texto: pronta.texto, frase_nova: pronta.texto };
  }
  if (typeof texto !== "string") return null;
  const limpo = texto.replace(/\s+/g, " ").trim();
  if (!limpo || limpo.length > MAXIMO_FRASE_PRUMO) return null;
  return { frase_antes_id: null, frase_antes_texto: limpo, frase_nova: limpo };
}

// Textos da tela. Os da fila: titulo, salvar, campo e pedido. Os outros são os do Fôlego (lib/familia/frases.ts).
export const TEXTOS_FRASES_PRUMO = {
  titulo: "Frases para dizer não",
  salvar: "Salvar esta frase",
  campo: "Escrever a minha frase",
  pedido: "Para pedir apoio:",
  minhas: "Minhas frases",
  copiar: "Copiar",
  copiado: "Copiado",
  dica: "Toque nas que combinam com você.",
  guardar: "Guardar as frases escolhidas",
  guardada: "Guardada",
};
