import type { SupabaseClient, User } from "@supabase/supabase-js";
import { ehTestador } from "./testadores";

// Só servidor. Quem pode usar o programa: conta com login que tem acesso liberado (linha em prumo_acessos) ou
// é conta de teste (PRUMO_TESTADORES). Toda rota de app/api/prumo/programa/* chama isto antes de ler ou gravar.
export type AcessoAoPrograma = { ok: true; testador: boolean } | { ok: false; erro: "sem_acesso" | "sem_login" | "sem_perfil" };

export async function acessoAoPrograma(supabase: SupabaseClient, user: User): Promise<AcessoAoPrograma> {
  // Conta sem login nunca entra no programa nem é testadora: o e-mail dela foi só digitado.
  if (user.is_anonymous) return { ok: false, erro: "sem_login" };
  if (ehTestador(user.email)) return { ok: true, testador: true };
  const { data, error } = await supabase.from("prumo_acessos").select("user_id").eq("user_id", user.id).maybeSingle();
  if (error) console.error("[prumo] acessoAoPrograma falhou:", error.message);
  return data ? { ok: true, testador: false } : { ok: false, erro: "sem_acesso" };
}
