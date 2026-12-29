import { NextResponse } from "next/server";
import { EVENTOS_META, FBC_VALIDO, type EventoMeta } from "@/lib/meta-conversao";
import { enviarEventoMeta } from "@/lib/meta-servidor";

// Toques no WhatsApp nas telas sem GTM. O que vai para a Meta está em lib/meta-servidor.ts.
export async function POST(request: Request) {
  const corpo = await request.json().catch(() => null);
  const evento = corpo?.evento as EventoMeta;
  const fbc = corpo?.fbc;

  if (!EVENTOS_META.includes(evento) || typeof fbc !== "string" || !FBC_VALIDO.test(fbc)) {
    return NextResponse.json({ error: "pedido_invalido" }, { status: 400 });
  }
  await enviarEventoMeta({ evento, fbc, navegador: request.headers.get("user-agent") ?? "" });
  return new NextResponse(null, { status: 204 });
}
