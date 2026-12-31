import { usuarioDaRequisicao } from "@/lib/familia/auth-servidor";
import { ID_VISITANTE } from "./entrada";

// Só servidor. Quem não tem conta vê o programa como ele é (31/12/2026): só nas leituras (GET sem token), o
// pedido anda com uma pessoa de mentira e um banco vazio, que não lê nem grava nada de verdade. Gravar continua
// exigindo login (401), e a tela leva para o cadastro.

type Sessao = NonNullable<Awaited<ReturnType<typeof usuarioDaRequisicao>>>;

// Qualquer consulta devolve vazio. O perfil vem em branco, como o de quem acabou de entrar.
function bancoVazio(): Sessao["supabase"] {
  const agora = new Date().toISOString();
  const consulta = (tabela: string): unknown => {
    const perfil =
      tabela === "prumo_perfis"
        ? { consentimento_dados_em: agora, consentimento_ia: false, respostas: null, inicio_em: agora, meta: null, autolesao_alerta: false, abstinencia_alerta: false }
        : null;
    const elo: unknown = new Proxy(function () {}, {
      get(_, nome) {
        if (nome === "then") return (resolver: (valor: unknown) => unknown) => Promise.resolve({ data: [], error: null, count: 0 }).then(resolver);
        if (nome === "maybeSingle" || nome === "single") return async () => ({ data: perfil, error: null });
        return () => elo;
      },
    });
    return elo;
  };
  return { from: consulta, rpc: () => consulta("") } as unknown as Sessao["supabase"];
}

export async function usuarioDoPrograma(request: Request): Promise<Sessao | null> {
  if (request.method === "GET" && !request.headers.get("authorization")) {
    return { user: { id: ID_VISITANTE, is_anonymous: false } as Sessao["user"], supabase: bancoVazio() };
  }
  return usuarioDaRequisicao(request);
}
