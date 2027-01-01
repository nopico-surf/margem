// Lê uma consulta inteira do Supabase, que devolve no máximo 1000 linhas por pedido.
// Número errado em silêncio é pior que a tela de erro: qualquer falha sobe.
const LOTE = 1000;

export async function todas<Linha>(
  onde: string,
  pedir: (de: number, ate: number) => PromiseLike<{ data: unknown[] | null; error: { message: string } | null }>,
): Promise<Linha[]> {
  const linhas: Linha[] = [];
  for (let de = 0; ; de += LOTE) {
    const { data, error } = await pedir(de, de + LOTE - 1);
    if (error) throw new Error(`[admin] ${onde}: ${error.message}`);
    linhas.push(...((data ?? []) as Linha[]));
    if (!data || data.length < LOTE) return linhas;
  }
}
