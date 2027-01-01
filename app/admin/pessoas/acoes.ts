"use server";

// Server Actions da /admin/pessoas. Cada uma confere o admin de novo: a action pode ser chamada por POST
// direto. Nada de nome ou WhatsApp em log.

import { refresh } from "next/cache";
import { ORIGENS, PUBLICOS, type MudancaDeContato, type Origem, type Publico } from "@/lib/prumo/admin";
import { diaDeSaoPaulo } from "@/lib/pacientes/admin";
import { OBSERVACAO_MAX } from "@/lib/pacientes/regras";
import { exigirAdmin } from "@/lib/pacientes/sessao";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function criarCampanha(nome: string, publico: Publico, origem: Origem) {
  const { supabase } = await exigirAdmin();
  const limpo = typeof nome === "string" ? nome.trim().slice(0, 80) : "";
  if (!limpo || !PUBLICOS.some((p) => p.valor === publico) || !ORIGENS.some((o) => o.valor === origem)) return { ok: false };
  const { data, error } = await supabase.from("campanhas").insert({ nome: limpo, publico, origem }).select("id").single();
  if (error) {
    console.error("[admin] criar campanha falhou:", error.message);
    return { ok: false };
  }
  refresh();
  return { ok: true, id: data.id as string };
}

export async function salvarContato(campanhaId: string, pessoa: string, mudanca: MudancaDeContato) {
  const { supabase } = await exigirAdmin();
  if (typeof campanhaId !== "string" || !UUID.test(campanhaId) || typeof pessoa !== "string" || !pessoa || pessoa.length > 200) {
    return { ok: false };
  }
  // Só vai pro banco o que mudou: o upsert não mexe nas outras colunas.
  const linha: Record<string, unknown> = { campanha_id: campanhaId, pessoa: pessoa.toLowerCase() };
  if (typeof mudanca?.contatado === "boolean") linha.contatado_em = mudanca.contatado ? diaDeSaoPaulo(new Date()) : null;
  if (typeof mudanca?.aceitou === "boolean") linha.aceitou = mudanca.aceitou;
  if (typeof mudanca?.anotacao === "string") linha.anotacao = mudanca.anotacao.trim().slice(0, OBSERVACAO_MAX) || null;
  const { error } = await supabase.from("campanha_contatos").upsert(linha, { onConflict: "campanha_id,pessoa" });
  if (error) console.error("[admin] salvar contato falhou:", error.message);
  refresh();
  return { ok: !error };
}
