import { naoAutorizado, usuarioDaRequisicao } from "@/lib/familia/auth-servidor";
import { emailValido } from "@/lib/familia/dados";
import { normalizarWhatsapp } from "@/lib/familia/whatsapp";
import { avisarLead, lerAnuncio } from "@/lib/prumo/meta-eventos";
import { after } from "next/server";

// Contato de quem fez o diagnóstico do Prumo, para avisar das vagas (tabela prumo_contatos, migração 0073;
// fila docs/prumo/P1b-fila.md, T01). Nome, e-mail e WhatsApp, nenhuma resposta do diagnóstico: as respostas
// vão em outro clique e por outra rota, sem sessão (/api/prumo/estatistica). Mesmo caminho do Fôlego: a sessão
// vem do Supabase Auth (conta anônima ou Google/Facebook) e o servidor grava com a service role. Uma linha por
// conta: mandar de novo atualiza.
export async function POST(request: Request) {
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return naoAutorizado();
  const { user, supabase } = sessao;

  const corpo = (await request.json().catch(() => null)) as { nome?: unknown; email?: unknown; whatsapp?: unknown; origem?: unknown; meta?: unknown } | null;
  const nome = typeof corpo?.nome === "string" ? corpo.nome.trim().replace(/\s+/g, " ").slice(0, 100) : "";
  const email = emailValido(corpo?.email) ? corpo.email.trim().toLowerCase() : null;
  const whatsapp = normalizarWhatsapp(corpo?.whatsapp);

  if (!nome) return Response.json({ error: "nome_invalido" }, { status: 400 });
  if (!email) return Response.json({ error: "email_invalido" }, { status: 400 });
  if (!whatsapp) return Response.json({ error: "whatsapp_invalido" }, { status: 400 });

  // A origem do anúncio só entra quando existe, para um reenvio sem ela não apagar a primeira.
  const anuncio = lerAnuncio(corpo, request.headers.get("user-agent"));
  const { error } = await supabase
    .from("prumo_contatos")
    .upsert(
      { user_id: user.id, nome, email, whatsapp, atualizado_em: new Date().toISOString(), ...(anuncio.origem ? { origem: anuncio.origem } : {}) },
      { onConflict: "user_id" },
    );
  if (error) {
    console.error("[prumo] gravar contato falhou:", error.message);
    return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
  }
  after(() => avisarLead(user.id, anuncio));
  return Response.json({ ok: true });
}
