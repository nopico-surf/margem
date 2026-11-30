import { avisarModulosDaSemana } from "@/lib/familia/avisos";

// Aviso do módulo da semana (fila N13, T06). A Vercel chama todo dia às 12h UTC (9h de Brasília),
// com Authorization: Bearer CRON_SECRET. Desligado por AVISOS_EMAIL_ATIVO e AVISOS_WHATSAPP_ATIVO.
export const maxDuration = 120;

export async function GET(request: Request) {
  const segredo = process.env.CRON_SECRET;
  if (!segredo || request.headers.get("authorization") !== `Bearer ${segredo}`) {
    return Response.json({ error: "nao_autorizado" }, { status: 401 });
  }
  const resumo = await avisarModulosDaSemana();
  return Response.json({ ok: true, ...resumo });
}
