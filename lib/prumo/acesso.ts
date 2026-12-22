import type { SupabaseClient, User } from "@supabase/supabase-js";
import { ehTestador } from "./testadores";

// Só servidor. Quem pode usar o programa: conta com login que tem acesso liberado (linha em prumo_acessos) ou
// é conta de teste (PRUMO_TESTADORES). Toda rota de app/api/prumo/programa/* chama isto antes de ler ou gravar.
export type AcessoAoPrograma = { ok: true; testador: boolean } | { ok: false; erro: "sem_acesso" | "sem_login" | "sem_perfil" };

// Psicólogos e psiquiatras ativos da Margem fazem o programa sem compra. Só vale com o e-mail do login confirmado,
// senão qualquer pessoa criaria conta com o e-mail de um profissional.
async function ehProfissionalDaMargem(supabase: SupabaseClient, user: User) {
  const email = user.email?.trim().toLowerCase();
  if (!email || !user.email_confirmed_at) return false;
  const { data, error } = await supabase
    .from("profissionais_cadastrados")
    .select("id")
    .ilike("email", email.replace(/[\\%_]/g, "\\$&"))
    .in("especialidade", ["psicologo", "psiquiatra"])
    .eq("ativo", true)
    .limit(1);
  if (error) console.error("[prumo] checar profissional falhou:", error.message);
  return (data?.length ?? 0) > 0;
}

export async function acessoAoPrograma(supabase: SupabaseClient, user: User): Promise<AcessoAoPrograma> {
  // Conta sem login nunca entra no programa nem é testadora: o e-mail dela foi só digitado.
  if (user.is_anonymous) return { ok: false, erro: "sem_login" };
  if (ehTestador(user.email)) return { ok: true, testador: true };
  if (await ehProfissionalDaMargem(supabase, user)) return { ok: true, testador: false };
  const { data, error } = await supabase.from("prumo_acessos").select("user_id").eq("user_id", user.id).maybeSingle();
  if (error) console.error("[prumo] acessoAoPrograma falhou:", error.message);
  return data ? { ok: true, testador: false } : { ok: false, erro: "sem_acesso" };
}
