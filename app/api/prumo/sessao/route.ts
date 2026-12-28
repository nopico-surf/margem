import { naoAutorizado, semLogin, usuarioDaRequisicao } from "@/lib/familia/auth-servidor";
import { enviarEmailSimples } from "@/lib/familia/avisos";
import { apoioDaSessaoDoPrumo } from "@/lib/prumo/compra-servidor";
import { emailParaMargem, emailParaProfissional } from "@/lib/prumo/sessao";

// Primeira sessão paga do Prumo com acompanhamento (fila docs/prumo/P2-P4-fila.md, P4-T03). Cópia de
// app/api/familia/sessao/route.ts: a pessoa escolhe o psicólogo parceiro, a Margem e o profissional são avisados
// por e-mail e a pessoa combina direto com o profissional o horário. Nenhum e-mail cita o programa, uso ou diagnóstico, e o
// do profissional nunca leva nome nem contato da pessoa. Só tabela prumo_* e apoios (compra do tipo acompanhamento
// paga, apoios.prumo_user_id).

// A escolha atual, pro painel e pra tela da sessão.
export async function GET(request: Request) {
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return naoAutorizado();
  const { user, supabase } = sessao;
  if (semLogin(user)) return Response.json({ temDireito: false, escolha: null });
  const apoio = await apoioDaSessaoDoPrumo(supabase, user.id);
  if (!apoio) return Response.json({ temDireito: false, escolha: null });
  // Os alertas de segurança do diagnóstico: a tela da sessão mostra o aviso de nível 1 (item 6 da fila).
  const { data: perfil } = await supabase.from("prumo_perfis").select("autolesao_alerta, abstinencia_alerta").eq("user_id", user.id).maybeSingle();
  const alerta = perfil?.autolesao_alerta === true || perfil?.abstinencia_alerta === true;
  const { data } = await supabase
    .from("prumo_primeira_sessao")
    .select("profissional_id, realizada_em, profissionais_cadastrados ( nome, telefone )")
    .eq("apoio_id", apoio.id)
    .maybeSingle();
  if (!data) return Response.json({ temDireito: true, alerta, escolha: null });
  const profissional = data.profissionais_cadastrados as unknown as { nome: string; telefone: string | null } | { nome: string; telefone: string | null }[] | null;
  const contatoDele = Array.isArray(profissional) ? profissional[0] : profissional;
  return Response.json({ temDireito: true, alerta, escolha: { profissional_id: data.profissional_id, nome: contatoDele?.nome ?? "", telefone: contatoDele?.telefone ?? null, realizada: Boolean(data.realizada_em) } });
}

export async function POST(request: Request) {
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return naoAutorizado();
  const { user, supabase } = sessao;
  if (semLogin(user)) return Response.json({ error: "sem_sessao_paga" }, { status: 403 });

  const corpo = (await request.json().catch(() => null)) as { profissional_id?: unknown } | null;
  const profissionalId = typeof corpo?.profissional_id === "string" ? corpo.profissional_id : "";
  if (!/^[0-9a-f-]{36}$/i.test(profissionalId)) return Response.json({ error: "profissional_invalido" }, { status: 400 });

  const apoio = await apoioDaSessaoDoPrumo(supabase, user.id);
  if (!apoio) return Response.json({ error: "sem_sessao_paga" }, { status: 403 });

  const { data: profissional } = await supabase
    .from("profissionais_cadastrados")
    .select("id, nome, email, telefone, especialidade, ativo")
    .eq("id", profissionalId)
    .eq("especialidade", "psicologo")
    .eq("ativo", true)
    .maybeSingle();
  if (!profissional) return Response.json({ error: "profissional_invalido" }, { status: 400 });

  const { data: existente } = await supabase.from("prumo_primeira_sessao").select("id, profissional_id, realizada_em").eq("apoio_id", apoio.id).maybeSingle();
  if (existente?.realizada_em) return Response.json({ error: "sessao_ja_realizada" }, { status: 409 });
  // Mesma escolha de novo não avisa de novo.
  if (existente?.profissional_id === profissional.id) return Response.json({ ok: true, profissional: { id: profissional.id, nome: profissional.nome, telefone: profissional.telefone } });

  const { error } = await supabase.from("prumo_primeira_sessao").upsert(
    {
      apoio_id: apoio.id,
      user_id: user.id,
      profissional_id: profissional.id,
      valor_sessao: apoio.valor_sessao,
      escolhido_em: new Date().toISOString(),
      avisado_em: null,
    },
    { onConflict: "apoio_id" },
  );
  if (error) {
    console.error("[prumo] gravar primeira sessão falhou:", error.message);
    return Response.json({ error: "nao_gravou" }, { status: 500 });
  }

  const { data: contato } = await supabase.from("prumo_perfis").select("nome, whatsapp").eq("user_id", user.id).maybeSingle();
  const primeiroNome = (contato?.nome as string | null | undefined)?.trim().split(/\s+/)[0] || "sem nome";
  const paraMargem = emailParaMargem({
    profissional: profissional.nome as string,
    valor: apoio.valor_sessao,
    primeiroNome,
    whatsapp: (contato?.whatsapp as string | null | undefined) ?? "não informado",
  });
  const paraProfissional = emailParaProfissional({ valor: apoio.valor_sessao });

  const [enviouMargem, enviouProfissional] = await Promise.all([
    enviarEmailSimples(process.env.AVISOS_EMAIL_MARGEM, paraMargem.assunto, paraMargem.paragrafos),
    enviarEmailSimples(profissional.email as string | null, paraProfissional.assunto, paraProfissional.paragrafos),
  ]);
  if (enviouMargem || enviouProfissional) {
    await supabase.from("prumo_primeira_sessao").update({ avisado_em: new Date().toISOString() }).eq("apoio_id", apoio.id);
  }
  return Response.json({ ok: true, profissional: { id: profissional.id, nome: profissional.nome, telefone: profissional.telefone } });
}
