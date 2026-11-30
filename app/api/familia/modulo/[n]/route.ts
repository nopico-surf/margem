import { naoAutorizado, usuarioDaRequisicao } from "@/lib/familia/auth-servidor";
import { acessoAoModulo } from "@/lib/familia/acesso-modulo";
import { MOSTRAR_REVISAO_CLINICA } from "@/lib/familia/config";
import { lerModulo, soTitulos } from "@/lib/familia/conteudo";

// Texto de um módulo do programa para familiares. É aqui que a compra e a liberação semanal valem de
// verdade: a página do módulo só manda os títulos no HTML, e o texto sai daqui depois da conferência.
type Contexto = { params: Promise<{ n: string }> };

export async function GET(request: Request, { params }: Contexto) {
  const { n } = await params;
  const modulo = await lerModulo(Number(n));
  if (!modulo || !modulo.publicado) return Response.json({ error: "modulo_invalido" }, { status: 404 });

  // Só no localhost, no modo sem login (lib/familia/dev.ts): sem token, sem banco. A decisão de travar
  // o módulo fica na tela, como antes. Em produção o cabeçalho é ignorado.
  if (process.env.NODE_ENV !== "production" && request.headers.get("x-familia-dev") === "1") {
    return Response.json({ modulo });
  }

  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return naoAutorizado();
  const acesso = await acessoAoModulo(sessao.supabase, sessao.user, modulo);
  if (!acesso.ok) return Response.json({ error: acesso.erro }, { status: 403 });
  // Módulo em revisão clínica (hoje desligada): nem quem tem acesso recebe o texto.
  if (modulo.numero !== 1 && !MOSTRAR_REVISAO_CLINICA) return Response.json({ modulo: soTitulos(modulo) });
  return Response.json({ modulo });
}
