import { fazerRepasse } from "@/lib/consulta/repasse";
import { buscarRepassesParaTentar, contarRepassesTravados } from "@/lib/consulta/registro";
import { tokenConfere } from "@/lib/token-confere";

// Tenta de novo os repasses pendentes ou que falharam (ex.: subconta que ainda não tinha os documentos
// aprovados quando o Pix caiu). A Vercel chama todo dia, com Authorization: Bearer CRON_SECRET.
// Os que ficaram em enviando (resposta incerta do Asaas) nunca são tentados de novo aqui: só contados,
// pra alguém conferir no painel do Asaas (docs/apoio-operacao.md).
export const maxDuration = 120;

export async function GET(request: Request) {
  const segredo = process.env.CRON_SECRET;
  if (!segredo || !tokenConfere(request.headers.get("authorization"), `Bearer ${segredo}`)) {
    return Response.json({ error: "nao_autorizado" }, { status: 401 });
  }
  const ids = await buscarRepassesParaTentar();
  const resumo = { feito: 0, conta_propria: 0, falhou: 0, incerto: 0, ignorado: 0 };
  for (const id of ids) resumo[await fazerRepasse(id)] += 1;
  const travados = await contarRepassesTravados();
  if (travados > 0) console.error(`[consulta] ${travados} repasse(s) em enviando há mais de 1 hora: conferir no Asaas`);
  return Response.json({ ok: true, ...resumo, travados });
}
