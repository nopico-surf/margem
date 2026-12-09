import type { SupabaseClient, User } from "@supabase/supabase-js";
import { buscarPerfil } from "./dados";
import { ehTestador } from "./testadores";

// Quem pode usar as ferramentas do painel (problema, rede de apoio, escala e meta): acesso liberado
// (compra) ou conta de teste (FAMILIA_TESTADORES). Mesma regra de lib/familia/acesso-modulo.ts, vale no
// servidor para quem digita a URL direto. Devolve a resposta 403 quando não pode, e null quando pode.
export async function barrarSemAcessoAFerramentas(supabase: SupabaseClient, user: User): Promise<Response | null> {
  const perfil = await buscarPerfil(supabase, user.id);
  // Conta sem login nunca é testadora: o e-mail dela foi só digitado.
  if (!user.is_anonymous && ehTestador(user.email ?? perfil?.email)) return null;
  if (perfil?.acesso_liberado_em) return null;
  return Response.json({ error: "sem_acesso" }, { status: 403 });
}
