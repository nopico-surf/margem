import { naoAutorizado } from "@/lib/familia/auth-servidor";
import { usuarioDoPrograma } from "@/lib/prumo/visitante";
import { acessoAoPrograma } from "@/lib/prumo/acesso";
import { sanitizarRespostas } from "@/lib/prumo/diagnostico";
import { familiasDasRespostas } from "@/lib/prumo/familias";
import { conferirFerramenta, marcarItensPorAcao } from "@/lib/prumo/ferramentas-servidor";
import { metaDoPrograma } from "@/lib/prumo/painel";

// Meta do programa do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T05 e P3-T07): a mesma rota para o
// ":::escolha id=meta" do módulo 1 e para a tela de meta. POST { meta } com um dos 4 valores.
// GET (tela de meta): a meta atual ou a sugestão do diagnóstico, e o alerta de abstinência.
export async function GET(request: Request) {
  const conferido = await conferirFerramenta(request);
  if ("erro" in conferido) return conferido.erro;
  const { perfil } = conferido;
  return Response.json(
    {
      meta: metaDoPrograma(perfil.meta, perfil.respostas ? sanitizarRespostas(perfil.respostas) : null),
      abstinenciaAlerta: perfil.abstinencia_alerta === true,
      familias: familiasDasRespostas(perfil.respostas ? sanitizarRespostas(perfil.respostas) : null),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const sessao = await usuarioDoPrograma(request);
  if (!sessao) return naoAutorizado();
  const { user, supabase } = sessao;
  const acesso = await acessoAoPrograma(supabase, user);
  if (!acesso.ok) return Response.json({ error: acesso.erro }, { status: 403 });

  const corpo = (await request.json().catch(() => null)) as { meta?: unknown } | null;
  // Sem respostas, metaDoPrograma só devolve os 4 valores conhecidos.
  const meta = metaDoPrograma(corpo?.meta, null);
  if (!meta) return Response.json({ error: "meta_invalida" }, { status: 400 });

  const { data, error } = await supabase
    .from("prumo_perfis")
    .update({ meta, meta_em: new Date().toISOString() })
    .eq("user_id", user.id)
    .select("user_id");
  if (error) {
    console.error("[prumo] gravar meta falhou:", error.message);
    return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
  }
  if (!data?.length) return Response.json({ error: "sem_perfil" }, { status: 403 });
  await marcarItensPorAcao(supabase, user.id, ["meta_programa"]);
  return Response.json({ ok: true });
}
