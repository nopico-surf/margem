// Só servidor. Os campos do check-in na conta (fila N13, T12). Tolerante: sem a migração 0060 aplicada, a
// leitura devolve tudo desligado e nada quebra.
import type { SupabaseClient } from "@supabase/supabase-js";

export type FlagsDoCheckin = { cautela: boolean; selfHarmAlert: boolean; selfHarmHistory: boolean };

export const SEM_FLAGS: FlagsDoCheckin = { cautela: false, selfHarmAlert: false, selfHarmHistory: false };

export async function buscarFlagsDoCheckin(supabase: SupabaseClient, userId: string): Promise<FlagsDoCheckin> {
  const { data, error } = await supabase.from("familia_perfis").select("caution_mode, self_harm_alert, self_harm_history").eq("user_id", userId).maybeSingle();
  if (error) {
    console.error("[familia] ler flags do check-in falhou:", error.message);
    return SEM_FLAGS;
  }
  return {
    cautela: Boolean(data?.caution_mode),
    selfHarmAlert: Boolean(data?.self_harm_alert),
    selfHarmHistory: Boolean(data?.self_harm_history),
  };
}
