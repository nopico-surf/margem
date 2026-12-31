"use client";

import type { ComponentType } from "react";
import { usePathname } from "next/navigation";
import { ContatoLink } from "@/components/ui/ContatoLink";
import { IconeWhatsappMenu, IconeInstagramMenu, IconeEmailMenu, IconeFacebookMenu } from "@/components/icons";
import { CONTATOS, LINK_GRUPO_FACEBOOK, LINK_GRUPO_WHATSAPP, type TipoContato } from "@/lib/contatos";
import { track } from "@/lib/mixpanel";

const ICONES: Record<TipoContato, ComponentType<{ className?: string }>> = {
  whatsapp: IconeWhatsappMenu,
  instagram: IconeInstagramMenu,
  email: IconeEmailMenu,
};

// Figma: menu, "Contatos e redes". O grupo fica entre o Instagram e o e-mail.
export function MenuContatos({ comGrupo = false }: { comGrupo?: boolean }) {
  const noFolego = usePathname()?.startsWith("/familia") ?? false;
  const evento = noFolego ? "grupo_facebook_clicado" : "grupo_whatsapp_clicado";

  function aoClicarNoGrupo() {
    track(evento, { origem: "menu" });
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: evento, origem: "menu" });
  }

  const itens = CONTATOS.map((contato) => {
    const Icone = ICONES[contato.tipo];
    return (
      <ContatoLink
        key={contato.tipo}
        href={contato.href}
        texto={contato.texto}
        externo={contato.externo}
        icone={<Icone />}
        onClick={() => track("contato_site_clicado", { origem: "menu", tipo_contato: contato.tipo })}
      />
    );
  });

  if (comGrupo) {
    itens.splice(
      itens.findIndex((item) => item.key === "email"),
      0,
      <ContatoLink
        key="grupo"
        href={noFolego ? LINK_GRUPO_FACEBOOK : LINK_GRUPO_WHATSAPP}
        texto={noFolego ? "Grupo para bater papo" : "Grupo de apoio"}
        externo
        icone={noFolego ? <IconeFacebookMenu /> : <IconeWhatsappMenu />}
        onClick={aoClicarNoGrupo}
      />,
    );
  }

  return <div className="side-menu-contacts">{itens}</div>;
}
