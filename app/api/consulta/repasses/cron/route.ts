import { fazerRepasse } from "@/lib/consulta/repasse";
import { buscarRepassesParaTentar } from "@/lib/consulta/registro";

// Tenta de novo os repasses pendentes ou que falharam (ex.: subconta que ainda não tinha os documentos
// aprovados quando o Pix caiu). A Vercel chama todo dia, com Authorization: Bearer CRON_SECRET.
export const maxDuration = 120;

export async function GET(request: Request) {
  const segredo = process.env.CRON_SECRET;
  if (!segredo || request.headers.get("authorization") !== `Bearer ${segredo}`) {
    return Response.json({ error: "nao_autorizado" }, { status: 401 });
  }
  const ids = await buscarRepassesParaTentar();
  const resumo = { feito: 0, falhou: 0, ignorado: 0 };
  for (const id of ids) resumo[await fazerRepasse(id)] += 1;
  return Response.json({ ok: true, ...resumo });
}
