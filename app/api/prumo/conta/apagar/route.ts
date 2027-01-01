import { naoAutorizado, usuarioDaRequisicao } from "@/lib/familia/auth-servidor";

// Apagar a conta do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T16), com a mesma lógica da rota do Fôlego (P1c-T03):
// apagar_programa apaga as linhas prumo_* da conta e diz se o Fôlego ainda tem dados. Se tiver, o usuário fica
// no Auth; se não, sai do Auth. Não depende de ter acesso ao programa: apagar os próprios dados é direito de
// quem tem a conta. Erro na função: nada é apagado. Nada de dado pessoal no log.
export async function POST(request: Request) {
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return naoAutorizado();
  const email = sessao.user.email_confirmed_at ? sessao.user.email?.trim().toLowerCase() : null;
  // As anotações de campanha (0091) são pelo WhatsApp: os números saem antes de o contato ser apagado.
  const pessoas = new Set<string>(email ? [email] : []);
  if (email) {
    for (const tabela of ["prumo_contatos", "prumo_perfis"]) {
      const { data, error } = await sessao.supabase.from(tabela).select("whatsapp").eq("email", email);
      if (error) {
        console.error("[prumo] apagar conta: ler WhatsApp falhou:", error.message);
        return Response.json({ error: "nao_apagou" }, { status: 500 });
      }
      for (const linha of (data ?? []) as Array<{ whatsapp: string | null }>) {
        const numero = linha.whatsapp?.replace(/\D/g, "");
        if (numero) pessoas.add(numero);
      }
    }
  }
  const { data: outroTemDados, error: erroPrograma } = await sessao.supabase.rpc("apagar_programa", {
    p_user: sessao.user.id,
    p_programa: "prumo",
  });
  if (erroPrograma || typeof outroTemDados !== "boolean") {
    console.error("[prumo] apagar conta falhou:", erroPrograma?.message ?? "resposta fora do formato");
    return Response.json({ error: "nao_apagou" }, { status: 500 });
  }
  // O contato feito antes do login fica em outra conta (anônima): sai pelo e-mail que o login confirmou.
  if (email) {
    const { error: erroContato } = await sessao.supabase.from("prumo_contatos").delete().eq("email", email);
    if (erroContato) {
      console.error("[prumo] apagar contato por e-mail falhou:", erroContato.message);
      return Response.json({ error: "nao_apagou" }, { status: 500 });
    }
  }
  for (const pessoa of pessoas) {
    const { error: erroCampanha } = await sessao.supabase.from("campanha_contatos").delete().eq("pessoa", pessoa);
    if (erroCampanha) {
      console.error("[prumo] apagar anotações de campanha falhou:", erroCampanha.message);
      return Response.json({ error: "nao_apagou" }, { status: 500 });
    }
  }
  if (outroTemDados) return Response.json({ ok: true });
  const { error } = await sessao.supabase.auth.admin.deleteUser(sessao.user.id);
  if (error) {
    console.error("[prumo] apagar conta falhou:", error.message);
    return Response.json({ error: "nao_apagou" }, { status: 500 });
  }
  return Response.json({ ok: true });
}
