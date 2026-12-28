import { naoAutorizado, usuarioDaRequisicao } from "@/lib/familia/auth-servidor";
import { enviarEmailSimples } from "@/lib/familia/avisos";

// Primeira sessão paga do Fôlego com acompanhamento (fila N13, T07): a pessoa escolhe o psicólogo
// parceiro, a Margem e o profissional são avisados por e-mail e a pessoa combina direto com o profissional o
// horário. O e-mail do profissional nunca leva nome nem contato da pessoa.

type Apoio = { id: string; valor_sessao: number };

async function apoioDoAcompanhamento(supabase: NonNullable<Awaited<ReturnType<typeof usuarioDaRequisicao>>>["supabase"], userId: string): Promise<Apoio | null> {
  const { data, error } = await supabase
    .from("apoios")
    .select("id, valor_sessao")
    .eq("familia_user_id", userId)
    .eq("familia_plano", "acompanhamento")
    .eq("status", "pago")
    .order("ultimo_pagamento_em", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) console.error("[familia] buscar apoio da sessão falhou:", error.message);
  if (!data) return null;
  return { id: data.id as string, valor_sessao: Number(data.valor_sessao) };
}

function reais(valor: number) {
  return Number.isInteger(valor) ? String(valor) : valor.toFixed(2).replace(".", ",");
}

// A escolha atual, pro painel e pra confirmação do checkout.
export async function GET(request: Request) {
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return naoAutorizado();
  const { user, supabase } = sessao;
  const apoio = await apoioDoAcompanhamento(supabase, user.id);
  if (!apoio) return Response.json({ temDireito: false, escolha: null });
  const { data } = await supabase
    .from("familia_primeira_sessao")
    .select("profissional_id, realizada_em, profissionais_cadastrados ( nome, telefone )")
    .eq("apoio_id", apoio.id)
    .maybeSingle();
  if (!data) return Response.json({ temDireito: true, escolha: null });
  const profissional = data.profissionais_cadastrados as unknown as { nome: string; telefone: string | null } | { nome: string; telefone: string | null }[] | null;
  const contatoDele = Array.isArray(profissional) ? profissional[0] : profissional;
  return Response.json({ temDireito: true, escolha: { profissional_id: data.profissional_id, nome: contatoDele?.nome ?? "", telefone: contatoDele?.telefone ?? null, realizada: Boolean(data.realizada_em) } });
}

export async function POST(request: Request) {
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return naoAutorizado();
  const { user, supabase } = sessao;

  const corpo = (await request.json().catch(() => null)) as { profissional_id?: unknown } | null;
  const profissionalId = typeof corpo?.profissional_id === "string" ? corpo.profissional_id : "";
  if (!/^[0-9a-f-]{36}$/i.test(profissionalId)) return Response.json({ error: "profissional_invalido" }, { status: 400 });

  const apoio = await apoioDoAcompanhamento(supabase, user.id);
  if (!apoio) return Response.json({ error: "sem_sessao_paga" }, { status: 403 });

  const { data: profissional } = await supabase
    .from("profissionais_cadastrados")
    .select("id, nome, email, telefone, especialidade, ativo")
    .eq("id", profissionalId)
    .eq("especialidade", "psicologo")
    .eq("ativo", true)
    .maybeSingle();
  if (!profissional) return Response.json({ error: "profissional_invalido" }, { status: 400 });

  const { data: existente } = await supabase.from("familia_primeira_sessao").select("id, profissional_id, realizada_em").eq("apoio_id", apoio.id).maybeSingle();
  if (existente?.realizada_em) return Response.json({ error: "sessao_ja_realizada" }, { status: 409 });
  // Mesma escolha de novo não avisa de novo.
  if (existente?.profissional_id === profissional.id) return Response.json({ ok: true, profissional: { id: profissional.id, nome: profissional.nome, telefone: profissional.telefone } });

  const { error } = await supabase.from("familia_primeira_sessao").upsert(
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
    console.error("[familia] gravar primeira sessão falhou:", error.message);
    return Response.json({ error: "nao_gravou" }, { status: 500 });
  }

  const { data: contato } = await supabase.from("familia_perfis").select("nome, whatsapp").eq("user_id", user.id).maybeSingle();
  const primeiroNome = (contato?.nome as string | null | undefined)?.trim().split(/\s+/)[0] || "sem nome";
  const valor = reais(apoio.valor_sessao);

  const [paraMargem, paraProfissional] = await Promise.all([
    enviarEmailSimples(process.env.AVISOS_EMAIL_MARGEM, `Primeira sessão paga: ${profissional.nome}`, [
      `Uma pessoa do Fôlego escolheu ${profissional.nome} para a primeira sessão, que já está paga. Valor da sessão: R$ ${valor}. Primeiro nome: ${primeiroNome}. WhatsApp: ${(contato?.whatsapp as string | null | undefined) ?? "não informado"}. A pessoa combina o horário direto com o profissional.`,
    ]),
    enviarEmailSimples(profissional.email as string | null, "Você recebeu uma sessão paga pelo Fôlego", [
      `Uma pessoa do Fôlego, o programa da Margem para familiares, escolheu você para a primeira sessão. A sessão já está paga, no valor de R$ ${valor}, e o repasse é feito pela Margem. A pessoa vai falar com você no WhatsApp para combinar o horário.`,
    ]),
  ]);
  if (paraMargem || paraProfissional) {
    await supabase.from("familia_primeira_sessao").update({ avisado_em: new Date().toISOString() }).eq("apoio_id", apoio.id);
  }
  return Response.json({ ok: true, profissional: { id: profissional.id, nome: profissional.nome, telefone: profissional.telefone } });
}
