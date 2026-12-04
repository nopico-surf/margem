import { Suspense, type ReactNode } from "react";
import { ProfissionaisCliente } from "./ProfissionaisCliente";
import { ProfissionaisCarregando } from "./ProfissionaisCarregando";
import { buscarTodosProfissionaisAtivos } from "@/lib/supabase";
import { anoAtualCacheado } from "@/lib/ano-atual";
import { SecaoComoFunciona } from "@/components/profissionais/SecaoComoFunciona";
import type { Especialidade } from "@/components/conversa/FiltroEspecialidade";

// A lista vem do cache (lib/supabase.ts) e entra no shell, então os cards já chegam no prefetch do menu.
// A especialidade nasce da rota: /profissionais (Psicólogos) ou /profissionais/psiquiatras.
// O ?especialidade= da URL é lido no cliente depois da hidratação (ProfissionaisCliente), sem
// useSearchParams: o hook jogava a lista inteira pro navegador e o HTML ficava só com o skeleton.
// Uma seção por aba, as duas prontas do servidor: o filtro troca no cliente sem recarregar.
const SECOES: Record<Especialidade, ReactNode> = {
  psicologo: <SecaoComoFunciona especialidade="psicologo" />,
  psiquiatra: <SecaoComoFunciona especialidade="psiquiatra" />,
};

async function ProfissionaisConteudo({ especialidadeInicial }: { especialidadeInicial: Especialidade }) {
  const [profissionais, anoAtual] = await Promise.all([buscarTodosProfissionaisAtivos(), anoAtualCacheado()]);
  return (
    <ProfissionaisCliente profissionais={profissionais} especialidadeInicial={especialidadeInicial} anoAtual={anoAtual} secoes={SECOES} />
  );
}

export function ProfissionaisPagina({ especialidadeInicial }: { especialidadeInicial: Especialidade }) {
  return (
    <Suspense
      fallback={
        <ProfissionaisCarregando especialidadeInicial={especialidadeInicial}>
          {SECOES[especialidadeInicial]}
        </ProfissionaisCarregando>
      }
    >
      <ProfissionaisConteudo especialidadeInicial={especialidadeInicial} />
    </Suspense>
  );
}
