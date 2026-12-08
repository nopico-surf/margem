// Só servidor. Os campos do check-in na conta (fila N13, T12). Tolerante: sem a migração 0060 aplicada, a
// leitura devolve tudo desligado e nada quebra.
//
// Duas fontes de cautela (fila N15, T01): caution_mode, que o check-in liga e desliga, e caution_diagnostico,
// que só muda quando o diagnóstico é refeito. `cautela` é a soma das duas e é o que as telas leem (blocos
// cautela=sim dos módulos). Para decidir se desliga o caution_mode, o check-in olha só `cautelaCheckin`.
//
// Risco de a pessoa se machucar (fila N15, T02): pessoa_autolesao_alerta e pessoa_autolesao_historico, que o
// diagnóstico e o check-in ligam. O alerta desliga só pelo check-in (T03); o histórico não desliga. Nunca
// confundir com self_harm_*, que é do familiar.
import type { SupabaseClient } from "@supabase/supabase-js";

export type FlagsDoCheckin = {
  cautela: boolean;
  cautelaCheckin: boolean;
  cautelaDiagnostico: boolean;
  selfHarmAlert: boolean;
  selfHarmHistory: boolean;
  pessoaAutolesaoAlerta: boolean;
  pessoaAutolesaoHistorico: boolean;
};

export const SEM_FLAGS: FlagsDoCheckin = {
  cautela: false,
  cautelaCheckin: false,
  cautelaDiagnostico: false,
  selfHarmAlert: false,
  selfHarmHistory: false,
  pessoaAutolesaoAlerta: false,
  pessoaAutolesaoHistorico: false,
};

export async function buscarFlagsDoCheckin(supabase: SupabaseClient, userId: string): Promise<FlagsDoCheckin> {
  const { data, error } = await supabase
    .from("familia_perfis")
    .select("caution_mode, caution_diagnostico, self_harm_alert, self_harm_history, pessoa_autolesao_alerta, pessoa_autolesao_historico")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) {
    console.error("[familia] ler flags do check-in falhou:", error.message);
    return SEM_FLAGS;
  }
  const cautelaCheckin = Boolean(data?.caution_mode);
  const cautelaDiagnostico = Boolean(data?.caution_diagnostico);
  return {
    cautela: cautelaCheckin || cautelaDiagnostico,
    cautelaCheckin,
    cautelaDiagnostico,
    selfHarmAlert: Boolean(data?.self_harm_alert),
    selfHarmHistory: Boolean(data?.self_harm_history),
    pessoaAutolesaoAlerta: Boolean(data?.pessoa_autolesao_alerta),
    pessoaAutolesaoHistorico: Boolean(data?.pessoa_autolesao_historico),
  };
}
