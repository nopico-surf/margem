import { ID_VISITANTE } from "./entrada";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { PRUMO_GRATUITO } from "./config";
import { ehTestador } from "./testadores";

// Só servidor. Quem pode usar o programa: enquanto o Prumo é gratuito (PRUMO_GRATUITO), toda conta com login que deixou
// nome, e-mail e WhatsApp, mesmo a que já tinha
// o acesso liberado; a linha em prumo_acessos nasce na primeira visita, com origem "gratuidade". Conta de teste
// (PRUMO_TESTADORES) e profissional da Margem entram sem linha e sem contato. Plano da vontade e "Se escorregar"
// passam `crise`: quem já tem o acesso não perde os dois por falta de contato. Toda rota de app/api/prumo/programa/* chama isto antes de ler ou gravar.
export type AcessoAoPrograma = { ok: true; testador: boolean } | { ok: false; erro: "sem_acesso" | "sem_contato" | "sem_login" | "sem_perfil" };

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

// Nome, e-mail e WhatsApp deixados no cadastro (ou no diagnóstico). Pelo e-mail, só se o do login foi confirmado.
// `null` quando a leitura falha e nada foi achado.
async function temContato(supabase: SupabaseClient, user: User) {
  const email = user.email_confirmed_at ? user.email?.trim().toLowerCase() : null;
  let falhou = false;
  for (const [coluna, valor] of [["user_id", user.id], ["email", email]] as const) {
    if (!valor) continue;
    const { data, error } = await supabase.from("prumo_contatos").select("user_id").eq(coluna, valor).limit(1);
    if (error) console.error("[prumo] checar contato falhou:", error.message);
    if (error) falhou = true;
    if (data?.length) return true;
  }
  return falhou ? null : false;
}

export async function acessoAoPrograma(supabase: SupabaseClient, user: User, { crise = false } = {}): Promise<AcessoAoPrograma> {
  // Sem conta, só nas leituras: vê tudo aberto, sem dado nenhum.
  if (user.id === ID_VISITANTE) return { ok: true, testador: true };
  // Conta sem login nunca entra no programa nem é testadora: o e-mail dela foi só digitado.
  if (user.is_anonymous) return { ok: false, erro: "sem_login" };
  if (ehTestador(user.email)) return { ok: true, testador: true };
  if (await ehProfissionalDaMargem(supabase, user)) return { ok: true, testador: false };
  const { data, error } = await supabase.from("prumo_acessos").select("user_id").eq("user_id", user.id).maybeSingle();
  if (error) console.error("[prumo] acessoAoPrograma falhou:", error.message);
  // Falha na leitura do contato não derruba quem já tinha o acesso.
  if (data) return crise || (await temContato(supabase, user)) !== false ? { ok: true, testador: false } : { ok: false, erro: "sem_contato" };
  if (error || !PRUMO_GRATUITO) return { ok: false, erro: "sem_acesso" };
  if (!(await temContato(supabase, user))) return { ok: false, erro: "sem_contato" };
  const { error: erroGravar } = await supabase
    .from("prumo_acessos")
    .upsert({ user_id: user.id, origem: "gratuidade" }, { onConflict: "user_id", ignoreDuplicates: true });
  if (erroGravar) {
    console.error("[prumo] liberar acesso gratuito falhou:", erroGravar.message);
    return { ok: false, erro: "sem_acesso" };
  }
  return { ok: true, testador: false };
}
