import { naoAutorizado, usuarioDaRequisicao } from "@/lib/familia/auth-servidor";
import { emailValido } from "@/lib/familia/dados";
import { normalizarWhatsapp } from "@/lib/familia/whatsapp";
import { ehEntradaPrumo } from "@/lib/prumo/entrada";
import { avisarLead, lerAnuncio } from "@/lib/prumo/meta-eventos";
import { respostasDoAparelho } from "@/lib/prumo/perfil";
import { cifrar } from "@/lib/prumo/respostas-cifradas";
import { after } from "next/server";

// Contato de quem fez o diagnóstico ou vai começar o Prumo, para o acesso e para falar sobre o programa (tabela prumo_contatos, migração 0073;
// fila docs/prumo/P1b-fila.md, T01). Nome, e-mail e WhatsApp. As respostas do diagnóstico só entram criptografadas,
// para a pessoa não responder de novo em outro aparelho (31/12/2026). A estatística continua em outra rota, sem
// sessão (/api/prumo/estatistica). Mesmo caminho do Fôlego: a sessão
// vem do Supabase Auth (conta anônima ou Google/Facebook) e o servidor grava com a service role. Uma linha por
// conta: mandar de novo atualiza.
export async function POST(request: Request) {
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return naoAutorizado();
  const { user, supabase } = sessao;

  const corpo = (await request.json().catch(() => null)) as { nome?: unknown; email?: unknown; whatsapp?: unknown; origem?: unknown; meta?: unknown; respostas?: unknown; entrada?: unknown } | null;
  const nome = typeof corpo?.nome === "string" ? corpo.nome.trim().replace(/\s+/g, " ").slice(0, 100) : "";
  const email = emailValido(corpo?.email) ? corpo.email.trim().toLowerCase() : null;
  const whatsapp = normalizarWhatsapp(corpo?.whatsapp);

  if (!nome) return Response.json({ error: "nome_invalido" }, { status: 400 });
  if (!email) return Response.json({ error: "email_invalido" }, { status: 400 });
  if (!whatsapp) return Response.json({ error: "whatsapp_invalido" }, { status: 400 });

  // A origem do anúncio só entra quando existe, para um reenvio sem ela não apagar a primeira.
  const anuncio = lerAnuncio(corpo, request.headers.get("user-agent"));
  // Diagnóstico incompleto não vira cópia, e um reenvio sem respostas não apaga a anterior.
  const respostas = respostasDoAparelho(corpo?.respostas);
  const cifradas = respostas ? cifrar(respostas) : null;
  const { error } = await supabase
    .from("prumo_contatos")
    .upsert(
      { user_id: user.id, nome, email, whatsapp, atualizado_em: new Date().toISOString(), ...(anuncio.origem ? { origem: anuncio.origem } : {}), ...(cifradas ? { respostas_cifradas: cifradas } : {}) },
      { onConflict: "user_id" },
    );
  if (error) {
    console.error("[prumo] gravar contato falhou:", error.message);
    return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
  }
  // O botão de onde veio: fica o primeiro, um reenvio não troca.
  if (ehEntradaPrumo(corpo?.entrada)) {
    const { error: erroEntrada } = await supabase.from("prumo_contatos").update({ entrada: corpo.entrada }).eq("user_id", user.id).is("entrada", null);
    if (erroEntrada) console.error("[prumo] gravar entrada falhou:", erroEntrada.message);
  }
  after(() => avisarLead(user.id, anuncio));
  return Response.json({ ok: true });
}
