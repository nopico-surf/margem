import { naoAutorizado, semLogin, usuarioDaRequisicao } from "@/lib/familia/auth-servidor";
import { acessoAoPrograma } from "@/lib/prumo/acesso";
import { respostasDoAparelho } from "@/lib/prumo/perfil";
import { decifrar } from "@/lib/prumo/respostas-cifradas";

// Devolve ao aparelho as respostas do diagnóstico que a pessoa fez em outro (cópia criptografada gravada junto
// do contato). Só para conta com login, e-mail confirmado e acesso ao programa: o e-mail do contato foi só
// digitado, então quem abre a cópia tem que provar que ele é seu.
export async function GET(request: Request) {
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return naoAutorizado();
  const { user, supabase } = sessao;
  const email = user.email?.trim().toLowerCase();
  if (semLogin(user) || !email || !user.email_confirmed_at) return Response.json({ error: "sem_login" }, { status: 403 });
  const acesso = await acessoAoPrograma(supabase, user);
  if (!acesso.ok) return Response.json({ error: acesso.erro }, { status: 403 });

  const { data, error } = await supabase
    .from("prumo_contatos")
    .select("respostas_cifradas")
    .eq("email", email)
    .not("respostas_cifradas", "is", null)
    .order("atualizado_em", { ascending: false })
    .limit(1);
  if (error) console.error("[prumo] buscar cópia das respostas falhou:", error.message);
  const cifrada = data?.[0]?.respostas_cifradas as string | undefined;
  return Response.json({ respostas: cifrada ? respostasDoAparelho(decifrar(cifrada)) : null }, { headers: { "Cache-Control": "no-store" } });
}
