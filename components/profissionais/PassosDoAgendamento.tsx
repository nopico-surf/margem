"use client";

import { useState, type ReactNode } from "react";
import { CardHomeHeader } from "@/components/app/CardHomeHeader";
import { ActionRow } from "@/components/conversa/ActionRow";
import { FiltroEspecialidade, type OpcaoDoFiltro } from "@/components/conversa/FiltroEspecialidade";
import { IconeAgendarWhatsapp } from "@/components/icons";
import { GlifoFactCheck, GlifoForum, GlifoPsychology } from "@/components/icons/glifos";
import type { CaminhoDoAgendamento, ItemTexto } from "@/lib/profissionais/como-funciona";

const CAMINHOS: OpcaoDoFiltro<CaminhoDoAgendamento>[] = [
  { valor: "site", rotulo: "Agendar pelo site" },
  { valor: "whatsapp", rotulo: "Agendar por WhatsApp" },
];

// Mesma cor dos ícones dos cards de caminho da home. O do WhatsApp não recebe cor por propriedade: a
// dele vem do CSS (.profissionais-como-funciona .pathway-icon).
const COR_DO_ICONE = "var(--colors-brand-primary-700)";

const ICONE_ESCOLHA = (
  <GlifoPsychology key="escolher" className="pathway-icon familia-icone-compensado" size={28} color={COR_DO_ICONE} />
);
const ICONE_WHATSAPP = <IconeAgendarWhatsapp key="whatsapp" className="pathway-icon" size={28} />;
const ICONE_CONVERSA = <GlifoForum key="sessao" className="pathway-icon" size={28} color={COR_DO_ICONE} />;
const ICONE_VALOR = <GlifoFactCheck key="valor" className="pathway-icon" size={28} color={COR_DO_ICONE} />;

// Os ícones acompanham o assunto do passo: no caminho do site o pagamento vem antes do WhatsApp.
const ICONES_POR_WHATSAPP: ReactNode[] = [ICONE_ESCOLHA, ICONE_WHATSAPP, ICONE_CONVERSA, ICONE_VALOR];
const ICONES_DO_SITE: ReactNode[] = [ICONE_ESCOLHA, ICONE_VALOR, ICONE_WHATSAPP, ICONE_CONVERSA];

type Props = {
  passos: ItemTexto[];
  // Só quando há agendamento pelo site: aparece o seletor, aberto nesse caminho.
  passosDoSite?: ItemTexto[];
};

// Passos de "Como funciona", usados na lista (/profissionais) e na página de cada profissional.
export function PassosDoAgendamento({ passos, passosDoSite }: Props) {
  const [caminho, setCaminho] = useState<CaminhoDoAgendamento>("site");
  const peloSite = passosDoSite !== undefined && caminho === "site";
  const icones = peloSite ? ICONES_DO_SITE : ICONES_POR_WHATSAPP;

  return (
    <>
      {passosDoSite && <FiltroEspecialidade opcoes={CAMINHOS} selecionada={caminho} onChange={setCaminho} />}
      <ActionRow className="pathway-list">
        {(peloSite ? passosDoSite : passos).map((passo, indice) => (
          <CardHomeHeader
            key={passo.titulo}
            titulo={passo.titulo}
            descricao={passo.texto}
            icone={icones[indice]}
            acao={null}
          />
        ))}
      </ActionRow>
    </>
  );
}
