import { NextResponse } from "next/server";
import { EVENTOS_META, FBC_VALIDO, type EventoMeta } from "@/lib/meta-conversao";

// API de Conversões da Meta. Vai só o nome do evento, o código do clique no anúncio e o navegador
// (exigido pela Meta em evento de site). Nunca IP, resposta do diagnóstico, contato, sessão ou o endereço
// da tela: o endereço enviado é sempre a página inicial.
export async function POST(request: Request) {
  const pixel = process.env.META_PIXEL_ID;
  const token = process.env.META_CAPI_TOKEN;
  const corpo = await request.json().catch(() => null);
  const evento = corpo?.evento as EventoMeta;
  const fbc = corpo?.fbc;

  if (!EVENTOS_META.includes(evento) || typeof fbc !== "string" || !FBC_VALIDO.test(fbc)) {
    return NextResponse.json({ error: "pedido_invalido" }, { status: 400 });
  }
  if (!pixel || !token) return new NextResponse(null, { status: 204 });

  const teste = process.env.META_TEST_EVENT_CODE;
  try {
    const resposta = await fetch(`https://graph.facebook.com/v23.0/${pixel}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        access_token: token,
        ...(teste ? { test_event_code: teste } : {}),
        data: [
          {
            event_name: evento,
            event_time: Math.floor(Date.now() / 1000),
            action_source: "website",
            event_source_url: "https://www.somosmargem.com.br/",
            user_data: { fbc, client_user_agent: request.headers.get("user-agent") ?? "" },
          },
        ],
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!resposta.ok) console.error("meta_conversao_falhou", resposta.status, await resposta.text());
  } catch (erro) {
    console.error("meta_conversao_falhou", erro instanceof Error ? erro.message : erro);
  }
  return new NextResponse(null, { status: 204 });
}
