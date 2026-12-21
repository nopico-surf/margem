import { naoAutorizado, usuarioDaRequisicao } from "@/lib/familia/auth-servidor";
import { moduloChegou } from "@/lib/familia/oferta";
import { acessoAoPrograma } from "./acesso";
import { lerModulo } from "./conteudo";

// Só servidor. O que as rotas das ferramentas do programa têm em comum (app/api/prumo/programa/*).

type Supabase = NonNullable<Awaited<ReturnType<typeof usuarioDaRequisicao>>>["supabase"];

// Ferramenta fora da trava semanal: confere o acesso e o aceite, nunca a semana.
// Respostas: 401 sem sessão; 403 com o erro do acesso ou "sem_perfil".
export async function conferirFerramenta(request: Request) {
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return { erro: naoAutorizado() };
  const { user, supabase } = sessao;
  const acesso = await acessoAoPrograma(supabase, user);
  if (!acesso.ok) return { erro: Response.json({ error: acesso.erro }, { status: 403 }) };
  const { data: perfil, error } = await supabase
    .from("prumo_perfis")
    .select("consentimento_dados_em, respostas, meta, abstinencia_alerta")
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) {
    console.error("[prumo] ferramenta: buscar perfil falhou:", error.message);
    return { erro: Response.json({ error: "falha_ao_ler" }, { status: 500 }) };
  }
  if (!perfil?.consentimento_dados_em) return { erro: Response.json({ error: "sem_perfil" }, { status: 403 }) };
  return { user, supabase, perfil };
}

// Ferramenta de um módulo (treino e frases do módulo 5, P3-T12): além do acesso e do aceite, o módulo tem de ter
// chegado, pela mesma regra da rota do módulo (conta de teste abre todos). Respostas como as de conferirFerramenta,
// mais 403 "modulo_nao_chegou".
export async function conferirFerramentaDoModulo(request: Request, numero: number) {
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return { erro: naoAutorizado() };
  const { user, supabase } = sessao;
  const acesso = await acessoAoPrograma(supabase, user);
  if (!acesso.ok) return { erro: Response.json({ error: acesso.erro }, { status: 403 }) };
  const [perfil, progresso] = await Promise.all([
    supabase.from("prumo_perfis").select("consentimento_dados_em, consentimento_ia, respostas, meta, abstinencia_alerta").eq("user_id", user.id).maybeSingle(),
    supabase.from("prumo_progresso").select("concluido_em").eq("user_id", user.id).eq("modulo", 1).maybeSingle(),
  ]);
  if (perfil.error || progresso.error) {
    console.error("[prumo] ferramenta do módulo: ler perfil ou progresso falhou:", perfil.error?.message ?? progresso.error?.message);
    return { erro: Response.json({ error: "falha_ao_ler" }, { status: 500 }) };
  }
  if (!perfil.data?.consentimento_dados_em) return { erro: Response.json({ error: "sem_perfil" }, { status: 403 }) };
  if (!acesso.testador && !moduloChegou(numero, (progresso.data?.concluido_em as string | null | undefined) ?? null)) {
    return { erro: Response.json({ error: "modulo_nao_chegou" }, { status: 403 }) };
  }
  return { user, supabase, perfil: perfil.data };
}

// Marca os itens ":::exercicio" com uma das ações, nos módulos já começados, lidos do markdown para seguir o
// conteúdo da P2 sem lista à mão. A primeira data é a que vale.
export async function marcarItensPorAcao(supabase: Supabase, userId: string, acoes: string[]) {
  const { data, error } = await supabase.from("prumo_progresso").select("modulo").eq("user_id", userId);
  if (error) return console.error("[prumo] marcar itens: ler progresso falhou:", error.message);
  const linhas: Array<{ user_id: string; modulo: number; item: string }> = [];
  for (const { modulo: numero } of data ?? []) {
    const modulo = await lerModulo(Number(numero));
    for (const bloco of modulo?.blocos ?? []) {
      if (bloco.tipo === "exercicio" && bloco.id && bloco.acoes.some((acao) => acoes.includes(acao))) linhas.push({ user_id: userId, modulo: Number(numero), item: bloco.id });
    }
  }
  if (!linhas.length) return;
  const { error: erroItens } = await supabase.from("prumo_exercicios").upsert(linhas, { onConflict: "user_id,modulo,item", ignoreDuplicates: true });
  if (erroItens) console.error("[prumo] marcar itens falhou:", erroItens.message);
}
