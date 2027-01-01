// Só servidor. A leitura que /admin/prumo e /admin/pessoas dividem. Nunca ler respostas aqui.
import type { SupabaseClient } from "@supabase/supabase-js";
import { todas } from "@/lib/pacientes/todas";
import type { DadosPrumoAdmin } from "./admin";

const lista = (valor: string | undefined) => (valor ?? "").split(",").filter(Boolean);

export async function lerDadosPrumo(supabase: SupabaseClient): Promise<DadosPrumoAdmin> {
  const [contatos, perfis, progresso, pacientes, profissionais] = await Promise.all([
    todas<{ nome: string; email: string; whatsapp: string; criado_em: string; origem: Record<string, string> | null; entrada: string | null }>(
      "contatos do Prumo",
      (de, ate) =>
        supabase.from("prumo_contatos").select("nome, email, whatsapp, criado_em, origem, entrada").order("criado_em").order("user_id").range(de, ate),
    ),
    todas<{ user_id: string; nome: string | null; email: string | null; whatsapp: string | null; criado_em: string }>("perfis do Prumo", (de, ate) =>
      supabase.from("prumo_perfis").select("user_id, nome, email, whatsapp, criado_em").order("criado_em").order("user_id").range(de, ate),
    ),
    todas<{ user_id: string; modulo: number; concluido_em: string | null }>("progresso do Prumo", (de, ate) =>
      supabase.from("prumo_progresso").select("user_id, modulo, concluido_em").order("user_id").order("modulo").range(de, ate),
    ),
    todas<{
      nome: string;
      email: string | null;
      whatsapp: string;
      criado_em: string;
      primeiro_pagamento_em: string | null;
      procura: string | null;
      profissional_id: string | null;
    }>("pacientes", (de, ate) =>
      supabase
        .from("pacientes")
        .select("nome, email, whatsapp, criado_em, primeiro_pagamento_em, procura, profissional_id")
        .is("arquivado_em", null)
        .order("id")
        .range(de, ate),
    ),
    todas<{ id: string; email: string | null; especialidade: string }>("profissionais", (de, ate) =>
      supabase.from("profissionais_cadastrados").select("id, email, especialidade").order("id").range(de, ate),
    ),
  ]);
  const especialidades = new Map(profissionais.map((linha) => [linha.id, linha.especialidade]));

  return {
    contatos: contatos.map(({ criado_em, ...linha }) => ({ ...linha, criadoEm: criado_em })),
    perfis: perfis.map((linha) => ({ userId: linha.user_id, nome: linha.nome, email: linha.email, whatsapp: linha.whatsapp, criadoEm: linha.criado_em })),
    progresso: progresso.map((linha) => ({ userId: linha.user_id, modulo: linha.modulo, concluidoEm: linha.concluido_em })),
    pacientes: pacientes.map((linha) => ({
      nome: linha.nome,
      email: linha.email,
      whatsapp: linha.whatsapp,
      criadoEm: linha.criado_em,
      primeiroPagamentoEm: linha.primeiro_pagamento_em,
      procura: linha.procura,
      especialidade: linha.profissional_id ? (especialidades.get(linha.profissional_id) ?? null) : null,
    })),
    foraDaConta: [
      ...lista(process.env.ADMIN_EMAILS),
      ...lista(process.env.PRUMO_TESTADORES),
      ...profissionais.flatMap((linha) => (linha.email ? [linha.email] : [])),
    ],
  };
}
