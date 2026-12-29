"use client";

import { useState } from "react";
import { CardHomeHeader } from "@/components/app/CardHomeHeader";
import { ActionRow } from "@/components/conversa/ActionRow";
import { FiltroEspecialidade, type OpcaoDoFiltro } from "@/components/conversa/FiltroEspecialidade";
import {
  faqPara,
  papelDoProfissional,
  passosComProfissional,
  tituloComoFuncionaCom,
  type CaminhoDoAgendamento,
  type Especialidade,
} from "@/lib/profissionais/como-funciona";
import { FaqProfissionais } from "./FaqProfissionais";
import { ICONES_DOS_PASSOS } from "./SecaoComoFunciona";

const CAMINHOS: OpcaoDoFiltro<CaminhoDoAgendamento>[] = [
  { valor: "site", rotulo: "Agendar pelo site" },
  { valor: "whatsapp", rotulo: "Agendar por WhatsApp" },
];

// Os ícones acompanham o assunto do passo: no caminho do site o pagamento vem antes do WhatsApp.
const [ICONE_HORARIOS, ICONE_WHATSAPP, ICONE_CONVERSA, ICONE_VALOR] = ICONES_DOS_PASSOS;
const ICONES_DO_SITE = [ICONE_HORARIOS, ICONE_VALOR, ICONE_WHATSAPP, ICONE_CONVERSA];

// Recebe só o que usa, e não o cadastro inteiro: é componente de cliente.
type Props = {
  nome: string;
  especialidade: Especialidade | "assistente_social";
  peloSite?: boolean;
};

// "Como funciona" e FAQ na página de cada profissional (blocos B1 e B2). A classe
// .profissionais-como-funciona é a mesma da seção da lista, pelas mesmas regras de layout; o id
// "como-funciona" fica só lá. Assistente social recebe só o FAQ: B1 e B2 falam de valor e de sessão.
export function ComoFuncionaComProfissional({ nome, especialidade, peloSite = false }: Props) {
  const [caminho, setCaminho] = useState<CaminhoDoAgendamento>("site");
  // "psiquiatra" cobre também os médicos com outro especialidade_rotulo.
  const variante: Especialidade | null = especialidade === "assistente_social" ? null : especialidade;
  const escolhido = peloSite ? caminho : undefined;
  const icones = escolhido === "site" ? ICONES_DO_SITE : ICONES_DOS_PASSOS;

  return (
    <div className="profissionais-como-funciona">
      {variante && (
        <section className="familia-lp-secao">
          <h2 className="home-secao-titulo">{tituloComoFuncionaCom(nome)}</h2>
          {peloSite && <FiltroEspecialidade opcoes={CAMINHOS} selecionada={caminho} onChange={setCaminho} />}
          <ActionRow className="pathway-list">
            {passosComProfissional(nome, variante, escolhido).map((passo, indice) => (
              <CardHomeHeader
                key={passo.titulo}
                titulo={passo.titulo}
                descricao={passo.texto}
                icone={icones[indice]}
                acao={null}
              />
            ))}
          </ActionRow>
          <p className="text-medium-regular">{papelDoProfissional(nome, variante)}</p>
        </section>
      )}
      <FaqProfissionais grupos={faqPara(variante, { semPagamento: true })} />
    </div>
  );
}
