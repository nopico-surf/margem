import { CardHomeHeader } from "@/components/app/CardHomeHeader";
import { ActionRow } from "@/components/conversa/ActionRow";
import { Button } from "@/components/ui/Button";
import {
  LINK_COMO_FUNCIONA,
  papelDoProfissional,
  passosComProfissional,
  tituloComoFuncionaCom,
  type Especialidade,
} from "@/lib/profissionais/como-funciona";
import type { ProfissionalCadastrado } from "@/lib/supabase";
import { FaqProfissionais } from "./FaqProfissionais";
import { ICONES_DOS_PASSOS } from "./SecaoComoFunciona";

// "Como funciona" e FAQ na página de cada profissional (blocos B1 e B2). Componente de servidor. A classe
// .profissionais-como-funciona é a mesma da seção da lista, pelas mesmas regras de layout; o id
// "como-funciona" fica só lá. Assistente social recebe só o FAQ: B1 e B2 falam de valor e de sessão.
export function ComoFuncionaComProfissional({ profissional }: { profissional: ProfissionalCadastrado }) {
  const { nome, especialidade } = profissional;
  // "psiquiatra" cobre também os médicos com outro especialidade_rotulo.
  const variante: Especialidade | null = especialidade === "assistente_social" ? null : especialidade;

  return (
    <div className="profissionais-como-funciona">
      {variante && (
        <section className="familia-lp-secao">
          <h2 className="home-secao-titulo">{tituloComoFuncionaCom(nome)}</h2>
          <ActionRow className="pathway-list">
            {passosComProfissional(nome, variante).map((passo, indice) => (
              <CardHomeHeader
                key={passo.titulo}
                titulo={passo.titulo}
                descricao={passo.texto}
                icone={ICONES_DOS_PASSOS[indice]}
                acao={null}
              />
            ))}
          </ActionRow>
          <p className="text-medium-regular">{papelDoProfissional(nome, variante)}</p>
          <div className="familia-exercicio-acoes">
            <Button variante="transparent" href={LINK_COMO_FUNCIONA.href}>
              {LINK_COMO_FUNCIONA.rotulo}
            </Button>
          </div>
        </section>
      )}
      <FaqProfissionais />
    </div>
  );
}
