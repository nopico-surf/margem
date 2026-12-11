"use server";

// Server Action da tela /profissional/pacientes (fila docs/pacientes/P1-fila.md, T09). Confere a sessão de
// novo com exigirProfissional: a action pode ser chamada por POST direto. Mora debaixo de /profissional
// porque o cookie da sessão só vai para esse caminho, e usa o cliente da sessão (sem service role).

import { refresh } from "next/cache";
import { diaDeSaoPaulo, type DadosExtras } from "@/lib/pacientes/admin";
import { mudarStatusPeloProfissional, salvarCadastroPeloProfissional, type StatusDoProfissional } from "@/lib/pacientes/profissional";
import { exigirProfissional } from "@/lib/pacientes/sessao";

export async function mudarStatus(pacienteId: string, status: StatusDoProfissional, pausaAte: string): Promise<boolean> {
  const { supabase } = await exigirProfissional();
  const mudou = await mudarStatusPeloProfissional(supabase, pacienteId, status, pausaAte, diaDeSaoPaulo(new Date()));
  // Mesmo na falha: o que está na tela pode estar velho.
  refresh();
  return mudou;
}

export async function salvarCadastro(pacienteId: string, extras: DadosExtras): Promise<boolean> {
  const { supabase } = await exigirProfissional();
  const salvou = await salvarCadastroPeloProfissional(supabase, pacienteId, extras);
  refresh();
  return salvou;
}
