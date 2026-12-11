import { naoAutorizado, usuarioDaRequisicao } from "@/lib/familia/auth-servidor";
import { emailValido } from "@/lib/familia/dados";
import { normalizarWhatsapp } from "@/lib/familia/whatsapp";
import { diagnosticoCompleto, sanitizarRespostas } from "@/lib/prumo/diagnostico";

// Contato e respostas de quem fez o diagnóstico do Prumo (tabela prumo_diagnosticos, migração 0072).
// Mesmo caminho do Fôlego: a sessão vem do Supabase Auth (conta anônima ou Google/Facebook) e o servidor
// grava com a service role. Uma linha por pessoa: refazer o diagnóstico atualiza.
export async function POST(request: Request) {
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return naoAutorizado();
  const { user, supabase } = sessao;

  const corpo = (await request.json().catch(() => null)) as { nome?: unknown; email?: unknown; whatsapp?: unknown; respostas?: unknown } | null;
  const nome = typeof corpo?.nome === "string" ? corpo.nome.trim().replace(/\s+/g, " ").slice(0, 100) : "";
  const email = emailValido(corpo?.email) ? corpo.email.trim().toLowerCase() : null;
  const whatsapp = normalizarWhatsapp(corpo?.whatsapp);
  const respostas = sanitizarRespostas(corpo?.respostas);

  if (!nome) return Response.json({ error: "nome_invalido" }, { status: 400 });
  if (!email) return Response.json({ error: "email_invalido" }, { status: 400 });
  if (!whatsapp) return Response.json({ error: "whatsapp_invalido" }, { status: 400 });
  if (!diagnosticoCompleto(respostas)) return Response.json({ error: "diagnostico_incompleto" }, { status: 400 });

  const { error } = await supabase
    .from("prumo_diagnosticos")
    .upsert({ user_id: user.id, nome, email, whatsapp, respostas, atualizado_em: new Date().toISOString() }, { onConflict: "user_id" });
  if (error) {
    console.error("[prumo] gravar diagnóstico falhou:", error.message);
    return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
  }
  return Response.json({ ok: true });
}
