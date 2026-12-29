// Só servidor. API de Conversões da Meta, no mesmo pixel do site (META_PIXEL_ID). Vai o nome do evento, o código do
// clique no anúncio, o identificador do navegador (cookie _fbp), o tipo de navegador (a Meta exige em evento de site)
// e, no pagamento, o valor. Nunca IP, resposta do diagnóstico, contato, sessão ou o endereço da tela: o endereço
// enviado é sempre a página inicial.

type EventoDaMeta = {
  evento: string;
  fbc: string;
  fbp?: string | null;
  navegador: string;
  // A Meta junta os repetidos do mesmo evento com o mesmo id.
  eventId?: string;
  // Valor em reais, nos eventos de pagamento.
  valor?: number;
};

export function metaLigada() {
  return Boolean(process.env.META_PIXEL_ID && process.env.META_CAPI_TOKEN);
}

export async function enviarEventoMeta({ evento, fbc, fbp, navegador, eventId, valor }: EventoDaMeta): Promise<boolean> {
  if (!metaLigada()) return false;
  const teste = process.env.META_TEST_EVENT_CODE;
  try {
    const resposta = await fetch(`https://graph.facebook.com/v23.0/${process.env.META_PIXEL_ID}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        access_token: process.env.META_CAPI_TOKEN,
        ...(teste ? { test_event_code: teste } : {}),
        data: [
          {
            event_name: evento,
            event_time: Math.floor(Date.now() / 1000),
            ...(eventId ? { event_id: eventId } : {}),
            action_source: "website",
            event_source_url: "https://www.somosmargem.com.br/",
            user_data: { fbc, ...(fbp ? { fbp } : {}), client_user_agent: navegador },
            ...(valor === undefined ? {} : { custom_data: { value: valor, currency: "BRL" } }),
          },
        ],
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!resposta.ok) console.error("meta_conversao_falhou", evento, resposta.status, await resposta.text());
    return resposta.ok;
  } catch (erro) {
    console.error("meta_conversao_falhou", evento, erro instanceof Error ? erro.message : erro);
    return false;
  }
}
