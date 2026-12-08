import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { Modulo } from "./conteudo";
import { buscarPerfil } from "./dados";
import { moduloChegou } from "./oferta";
import { ehTestador } from "./testadores";

// Quem pode ler o texto de um módulo: acesso liberado (compra), semana do módulo já chegada e, em modo
// segurança, só os módulos que não são bloqueados. As contas de teste (FAMILIA_TESTADORES) abrem todos.
// A regra vive aqui, no servidor, e vale pra rota do módulo e pra rota do áudio.
export type AcessoAoModulo = { ok: true; testador: boolean; safetyMode: boolean } | { ok: false; erro: "sem_acesso" | "modulo_nao_chegou" | "modulo_bloqueado" };

export async function acessoAoModulo(supabase: SupabaseClient, user: User, modulo: Modulo): Promise<AcessoAoModulo> {
  const perfil = await buscarPerfil(supabase, user.id);
  const safetyMode = Boolean(perfil?.safety_mode);
  // Conta sem login nunca é testadora: o e-mail dela foi só digitado.
  if (!user.is_anonymous && ehTestador(user.email ?? perfil?.email)) return { ok: true, testador: true, safetyMode };
  if (!perfil?.acesso_liberado_em) return { ok: false, erro: "sem_acesso" };
  const { data: progresso } = await supabase.from("familia_progresso").select("concluido_em").eq("user_id", user.id).eq("modulo", 1).maybeSingle();
  if (!moduloChegou(modulo.numero, (progresso?.concluido_em as string | null) ?? null)) return { ok: false, erro: "modulo_nao_chegou" };
  if (safetyMode && modulo.bloqueadoEmModoSeguranca) return { ok: false, erro: "modulo_bloqueado" };
  return { ok: true, testador: false, safetyMode };
}
