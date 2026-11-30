import { naoAutorizado, usuarioDaRequisicao } from "@/lib/familia/auth-servidor";

// Interruptores de aviso em Configurações e privacidade (fila N13, T10). Os avisos em si são da T06.
// Em modo segurança, o WhatsApp fica desligado e travado.
export async function GET(request: Request) {
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return naoAutorizado();
  const { data, error } = await sessao.supabase
    .from("familia_perfis")
    .select("avisos_email, avisos_whatsapp, whatsapp, safety_mode, acesso_liberado_em")
    .eq("user_id", sessao.user.id)
    .maybeSingle();
  if (error) console.error("[familia] ler avisos falhou:", error.message);
  if (!data) return Response.json({ error: "sem_perfil" }, { status: 404 });
  const digitos = (data.whatsapp as string | null)?.replace(/\D/g, "") ?? "";
  return Response.json({
    email: Boolean(data.avisos_email),
    whatsapp: data.safety_mode ? false : Boolean(data.avisos_whatsapp),
    whatsappFim: digitos.slice(-4) || null,
    travadoWhatsapp: Boolean(data.safety_mode),
    acessoLiberadoEm: (data.acesso_liberado_em as string | null) ?? null,
  });
}

export async function PUT(request: Request) {
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return naoAutorizado();
  const corpo = (await request.json().catch(() => null)) as { canal?: unknown; ligado?: unknown } | null;
  if ((corpo?.canal !== "email" && corpo?.canal !== "whatsapp") || typeof corpo.ligado !== "boolean") {
    return Response.json({ error: "pedido_invalido" }, { status: 400 });
  }
  if (corpo.canal === "whatsapp" && corpo.ligado) {
    const { data } = await sessao.supabase.from("familia_perfis").select("safety_mode").eq("user_id", sessao.user.id).maybeSingle();
    if (data?.safety_mode) return Response.json({ error: "travado_modo_seguranca" }, { status: 403 });
  }
  const coluna = corpo.canal === "email" ? "avisos_email" : "avisos_whatsapp";
  const { error } = await sessao.supabase.from("familia_perfis").update({ [coluna]: corpo.ligado }).eq("user_id", sessao.user.id);
  if (error) {
    console.error("[familia] gravar aviso falhou:", error.message);
    return Response.json({ error: "nao_gravou" }, { status: 500 });
  }
  return Response.json({ ok: true });
}
