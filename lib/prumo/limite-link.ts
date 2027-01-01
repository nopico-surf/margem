import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";

// Só servidor. Limite de pedidos de link de entrada do Prumo (P3-T03, POST /api/prumo/conta/link), contado por
// e-mail e por IP na tabela prumo_limite_link (migração 0076). A chave é o hash SHA-256: o e-mail nunca fica em
// claro, nem no banco nem no log. O limite que vale de verdade é o do Supabase (Auth > Rate Limits), porque o
// envio sai do navegador; este segura quem pede link em série pela tela.

const UMA_HORA_MS = 60 * 60 * 1000;

export function chaveDoLimite(tipo: "email" | "ip" | "pix-email" | "pix-ip" | "texto-ip" | "link-ip" | "gerar-pix-ip" | "cadastro-ip", valor: string) {
  return createHash("sha256").update(`${tipo}:${valor}`).digest("hex");
}

// O IP de quem pede, pelo cabeçalho da Vercel. Sem ele, conta só o e-mail.
export function ipDaRequisicao(request: Request) {
  const encaminhado = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return encaminhado || request.headers.get("x-real-ip")?.trim() || null;
}

// Devolve true quando o pedido pode seguir (e conta o pedido), false quando o e-mail ou o IP já pediram o limite
// na última hora. Se o banco falhar, deixa seguir: o limite do Supabase continua valendo, e a pessoa não fica sem
// entrar por uma falha nossa.
export async function dentroDoLimite(supabase: SupabaseClient, chaves: string[], limite: number, agora = new Date()) {
  const desde = new Date(agora.getTime() - UMA_HORA_MS).toISOString();
  const apagar = await supabase.from("prumo_limite_link").delete().lt("criado_em", desde);
  if (apagar.error) console.error("[prumo] limpar limite de link falhou:", apagar.error.code ?? apagar.error.message);

  for (const chave of chaves) {
    const { count, error } = await supabase
      .from("prumo_limite_link")
      .select("chave", { count: "exact", head: true })
      .eq("chave", chave)
      .gte("criado_em", desde);
    if (error) {
      console.error("[prumo] contar limite de link falhou:", error.code ?? error.message);
      return true;
    }
    if ((count ?? 0) >= limite) return false;
  }

  const criado_em = agora.toISOString();
  const { error } = await supabase.from("prumo_limite_link").insert(chaves.map((chave) => ({ chave, criado_em })));
  if (error) console.error("[prumo] gravar limite de link falhou:", error.code ?? error.message);
  return true;
}
