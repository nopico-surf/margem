import { normalizarEmail } from "@/lib/pacientes/acesso";
import { LIMITE_LINKS_POR_HORA_PRUMO } from "@/lib/prumo/config";
import { chaveDoLimite, dentroDoLimite, ipDaRequisicao } from "@/lib/prumo/limite-link";
import { getServerClient } from "@/lib/supabase";

// Pedido do link de entrada por e-mail do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T03). Só aplica o limite: o
// envio sai do navegador, pelo cliente do Prumo (signInWithOtp ou updateUser), para o verificador do PKCE ficar
// no aparelho e o link só abrir nele. Qualquer e-mail pode criar conta, então a rota não consulta conta nenhuma e
// responde igual para e-mail com e sem conta. Nada de e-mail em log.
const SEM_CACHE = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };

export async function POST(request: Request) {
  const corpo = (await request.json().catch(() => null)) as { email?: unknown } | null;
  const email = normalizarEmail(corpo?.email);
  if (!email) return Response.json({ ok: false, erro: "email_invalido" }, { status: 400, headers: SEM_CACHE });

  const supabase = getServerClient();
  if (!supabase) {
    console.error("[prumo] link de entrada sem banco configurado");
    return Response.json({ ok: true }, { headers: SEM_CACHE });
  }

  const ip = ipDaRequisicao(request);
  const chaves = [chaveDoLimite("email", email), ...(ip ? [chaveDoLimite("ip", ip)] : [])];
  if (!(await dentroDoLimite(supabase, chaves, LIMITE_LINKS_POR_HORA_PRUMO))) {
    return Response.json({ ok: false, erro: "limite" }, { status: 429, headers: SEM_CACHE });
  }
  return Response.json({ ok: true }, { headers: SEM_CACHE });
}
