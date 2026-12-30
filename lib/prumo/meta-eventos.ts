// Só servidor. Os três eventos da campanha do Prumo: Lead (contato do diagnóstico aceito), InitiateCheckout (Pix
// gerado) e Purchase (pagamento confirmado pelo Asaas). Saem só do servidor, porque essas telas não carregam o GTM (o pixel delas só conta PageView),
// e só para quem veio de anúncio. Nenhum leva resposta, meta, opção escolhida ou dado pessoal.
// Cada um sai uma vez: a coluna meta_*_em é marcada antes do envio, só se ainda estiver vazia.

import { createHash } from "node:crypto";
import { FBC_VALIDO } from "@/lib/meta-conversao";
import { enviarEventoMeta, metaLigada } from "@/lib/meta-servidor";
import { getServerClient } from "@/lib/supabase";

const FBP_VALIDO = /^fb\.\d\.\d{10,13}\.\d{1,30}$/;
const CHAVES_DE_ORIGEM = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "fbclid"];

export type Anuncio = {
  origem: Record<string, string> | null;
  meta: { fbc: string; fbp: string | null; navegador: string } | null;
};

// Confere o que o navegador mandou (lib/origem-anuncio.ts) antes de gravar ou enviar.
export function lerAnuncio(corpo: unknown, navegador: string | null): Anuncio {
  const { origem, meta } = (corpo ?? {}) as { origem?: Record<string, unknown> | null; meta?: { fbc?: unknown; fbp?: unknown } | null };
  const limpa: Record<string, string> = {};
  for (const chave of CHAVES_DE_ORIGEM) {
    const valor = origem?.[chave];
    if (typeof valor === "string" && valor) limpa[chave] = valor.slice(0, 500);
  }
  const fbc = typeof meta?.fbc === "string" && FBC_VALIDO.test(meta.fbc) ? meta.fbc : null;
  const fbp = typeof meta?.fbp === "string" && FBP_VALIDO.test(meta.fbp) ? meta.fbp : null;
  return {
    origem: Object.keys(limpa).length > 0 ? limpa : null,
    meta: fbc ? { fbc, fbp, navegador: (navegador ?? "").slice(0, 500) } : null,
  };
}

// Marca e envia. Se o envio falhar, desmarca, para uma próxima tentativa poder mandar.
async function enviarUmaVez(
  tabela: "prumo_contatos" | "apoios",
  chave: "user_id" | "id",
  id: string,
  coluna: "meta_lead_em" | "meta_checkout_em" | "meta_compra_em",
  enviar: () => Promise<boolean>,
) {
  const supabase = getServerClient();
  if (!supabase) return;
  const { data, error } = await supabase
    .from(tabela)
    .update({ [coluna]: new Date().toISOString() })
    .eq(chave, id)
    .is(coluna, null)
    .select(chave);
  if (error) console.error("[prumo] marcar evento da Meta falhou:", coluna, error.message);
  if (error || !data?.length) return;
  if (!(await enviar())) await supabase.from(tabela).update({ [coluna]: null }).eq(chave, id);
}

export async function avisarLead(userId: string, { meta }: Anuncio) {
  if (!meta || !metaLigada()) return;
  // O id da conta não sai do nosso banco: vai só um código derivado dele, sempre o mesmo para a mesma pessoa.
  const eventId = `prumo-lead-${createHash("sha256").update(userId).digest("hex").slice(0, 32)}`;
  await enviarUmaVez("prumo_contatos", "user_id", userId, "meta_lead_em", () => enviarEventoMeta({ evento: "Lead", eventId, ...meta }));
}

// Grava no pedido de onde a pessoa veio. Falha aqui não impede o Pix.
export async function guardarAnuncioNoPedido(apoioId: string, { origem, meta }: Anuncio) {
  const supabase = getServerClient();
  if (!supabase || (!origem && !meta)) return;
  const { error } = await supabase
    .from("apoios")
    .update({ origem, meta_fbc: meta?.fbc ?? null, meta_fbp: meta?.fbp ?? null, meta_navegador: meta?.navegador ?? null })
    .eq("id", apoioId);
  if (error) console.error("[prumo] gravar origem no pedido falhou:", error.message);
}

async function anuncioDoPedido(apoioId: string): Promise<Anuncio["meta"]> {
  const supabase = getServerClient();
  if (!supabase) return null;
  const { data, error } = await supabase.from("apoios").select("meta_fbc, meta_fbp, meta_navegador").eq("id", apoioId).maybeSingle();
  if (error) console.error("[prumo] buscar origem do pedido falhou:", error.message);
  if (!data?.meta_fbc) return null;
  return { fbc: data.meta_fbc as string, fbp: (data.meta_fbp as string | null) ?? null, navegador: (data.meta_navegador as string | null) ?? "" };
}

export async function avisarPixGerado(apoioId: string, valor: number) {
  if (!metaLigada()) return;
  const meta = await anuncioDoPedido(apoioId);
  if (!meta) return;
  await enviarUmaVez("apoios", "id", apoioId, "meta_checkout_em", () =>
    enviarEventoMeta({ evento: "InitiateCheckout", eventId: `prumo-pix-${apoioId}`, valor, ...meta }),
  );
}

export async function avisarCompraPaga(apoioId: string, valorPago: number) {
  if (!metaLigada()) return;
  const meta = await anuncioDoPedido(apoioId);
  if (!meta) return;
  await enviarUmaVez("apoios", "id", apoioId, "meta_compra_em", () =>
    enviarEventoMeta({ evento: "Purchase", eventId: `prumo-compra-${apoioId}`, valor: valorPago, ...meta }),
  );
}
