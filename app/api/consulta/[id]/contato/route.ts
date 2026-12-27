import { NextResponse } from "next/server";
import { buscarContatoDoPagamento } from "@/lib/consulta/registro";

// O WhatsApp do profissional, só pra quem tem o id de um pagamento já confirmado (agendamento pelo
// site, /agendar/<slug>). O id é um UUID aleatório que só quem gerou o Pix conhece. Pagamento não pago ou
// estornado responde igual a inexistente. O telefone nunca vai por outro caminho: não está na lista de
// colunas públicas (lib/supabase.ts).

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SEM_CACHE = { "Cache-Control": "no-store" };

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profissionalId = new URL(request.url).searchParams.get("profissional") ?? "";
  const contato = UUID.test(id) && UUID.test(profissionalId) ? await buscarContatoDoPagamento(id, profissionalId) : null;
  if (!contato) return NextResponse.json({ error: "nao_encontrado" }, { status: 404, headers: SEM_CACHE });
  return NextResponse.json(contato, { headers: SEM_CACHE });
}
