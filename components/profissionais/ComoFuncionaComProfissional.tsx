import {
  faqPara,
  papelDoProfissional,
  passosComProfissional,
  tituloComoFuncionaCom,
  type Especialidade,
} from "@/lib/profissionais/como-funciona";
import { FaqProfissionais } from "./FaqProfissionais";
import { PassosDoAgendamento } from "./PassosDoAgendamento";

type Props = {
  nome: string;
  especialidade: Especialidade | "assistente_social";
  peloSite?: boolean;
};

// "Como funciona" e FAQ na página de cada profissional (blocos B1 e B2). A classe
// .profissionais-como-funciona é a mesma da seção da lista, pelas mesmas regras de layout; o id
// "como-funciona" fica só lá. Assistente social recebe só o FAQ: B1 e B2 falam de valor e de sessão.
export function ComoFuncionaComProfissional({ nome, especialidade, peloSite = false }: Props) {
  // "psiquiatra" cobre também os médicos com outro especialidade_rotulo.
  const variante: Especialidade | null = especialidade === "assistente_social" ? null : especialidade;

  return (
    <div className="profissionais-como-funciona">
      {variante && (
        <section className="familia-lp-secao">
          <h2 className="home-secao-titulo">{tituloComoFuncionaCom(nome)}</h2>
          <PassosDoAgendamento
            passos={passosComProfissional(nome, variante, peloSite ? "whatsapp" : undefined)}
            passosDoSite={peloSite ? passosComProfissional(nome, variante, "site") : undefined}
          />
          <p className="text-medium-regular">{papelDoProfissional(nome, variante)}</p>
        </section>
      )}
      <FaqProfissionais grupos={faqPara(variante, { semPagamento: true })} />
    </div>
  );
}
