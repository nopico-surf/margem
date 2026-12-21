import { avisarLeiturasDaSemana, listarContatoHumano } from "@/lib/prumo/avisos";

// Aviso da leitura da semana e lista do contato humano breve (fila docs/prumo/P2-P4-fila.md, P3-T15). A Vercel
// chama todo dia às 12h15 UTC, com Authorization: Bearer CRON_SECRET. Desligado por AVISOS_EMAIL_ATIVO e
// AVISOS_WHATSAPP_ATIVO; a lista também por PRUMO_CONTATO_HUMANO_LIGADO.
export const maxDuration = 120;

export async function GET(request: Request) {
  const segredo = process.env.CRON_SECRET;
  if (!segredo || request.headers.get("authorization") !== `Bearer ${segredo}`) {
    return Response.json({ error: "nao_autorizado" }, { status: 401 });
  }
  const leituras = await avisarLeiturasDaSemana();
  const contatos = await listarContatoHumano();
  return Response.json({ ok: true, ...leituras, contatos });
}
