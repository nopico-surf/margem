"use client";

import type { ComponentType } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { ContatoLink } from "@/components/ui/ContatoLink";
import { IconeWhatsappRodape, IconeInstagramRodape, IconeEmailRodape, IconeInstagramBotao, IconeWhatsappBotao, LogoMargem } from "@/components/icons";
import { CONTATOS, LINK_GRUPO_WHATSAPP, type TipoContato } from "@/lib/contatos";
import { track } from "@/lib/mixpanel";
import { HREF_LP_PRUMO, PRUMO_NO_AR } from "@/lib/prumo/config";

const ICONES: Record<TipoContato, ComponentType<{ className?: string }>> = {
  whatsapp: IconeWhatsappRodape,
  instagram: IconeInstagramRodape,
  email: IconeEmailRodape,
};

// O Instagram tem card próprio no rodapé, então não repete na lista de contatos.
const CONTATOS_RODAPE = CONTATOS.filter((contato) => contato.tipo !== "instagram");
const LINK_INSTAGRAM = CONTATOS.find((contato) => contato.tipo === "instagram")!.href;
const SIZES_FOTO = "(min-width: 86rem) 25vw, (min-width: 48em) 50vw, 100vw";

// Figma: componente `rodape` (Margem System, 670:1425: mobile, desk1 e desk 2). Contatos e redes,
// card do Instagram e card do grupo do WhatsApp. O título do Instagram troca no corte do desk 2
// (86rem), como no Figma. Decidido com o usuário: o Instagram não aparece na lista de contatos e o
// card do grupo usa o texto novo em todas as larguras.
//
// `compacto`: só logo e contatos, sem os dois cards (Figma: rodapé das telas de pagamento do
// profissional, 1534:28280, onde os cards estão escondidos).
export function Footer({ compacto = false }: { compacto?: boolean }) {
  function aoClicarNoGrupo() {
    track("grupo_whatsapp_clicado", { origem: "rodape" });
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: "grupo_whatsapp_clicado", origem: "rodape" });
  }

  function aoClicarNoInstagram() {
    track("grupo_instagram_clicado", { origem: "rodape" });
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: "grupo_instagram_clicado", origem: "rodape" });
  }

  return (
    <footer className="app-footer" {...(compacto ? { "data-compacto": "true" } : {})}>
      <div className="app-footer-contatos">
        <LogoMargem className="app-footer-logo" />
        <div className="app-footer-secoes">
          <div className="app-footer-redes app-footer-secao-contatos">
            <p className="app-footer-title">{compacto ? "Fale com a Margem" : "Contatos"}</p>
            <div className="app-footer-list">
              {CONTATOS_RODAPE.map((contato) => {
                const Icone = ICONES[contato.tipo];
                return (
                  <ContatoLink
                    key={contato.tipo}
                    className="app-footer-item"
                    href={contato.href}
                    texto={contato.texto}
                    externo={contato.externo}
                    icone={<Icone />}
                    onClick={() => track("contato_site_clicado", { origem: "rodape", tipo_contato: contato.tipo })}
                  />
                );
              })}
            </div>
          </div>
          {!compacto && (
            <nav className="app-footer-redes app-footer-secao-atendimento" aria-labelledby="app-footer-atendimento-titulo">
              <p className="app-footer-title" id="app-footer-atendimento-titulo">Atendimento</p>
              <div className="app-footer-conteudo">
                <a className="app-footer-item" href="/profissionais">
                  <span>Psicólogos</span>
                </a>
                <a className="app-footer-item" href="/profissionais/psiquiatras">
                  <span>Psiquiatras</span>
                </a>
              </div>
            </nav>
          )}
          {!compacto && (
            <nav className="app-footer-redes app-footer-secao-redes" aria-labelledby="app-footer-redes-titulo">
              <p className="app-footer-title" id="app-footer-redes-titulo">Redes de apoio</p>
              <div className="app-footer-conteudo">
                <a className="app-footer-item" href="/redes-de-apoio?tipo=publicas">
                  <span>Públicas</span>
                </a>
                <a className="app-footer-item" href="/redes-de-apoio?tipo=independentes">
                  <span>Independentes</span>
                </a>
              </div>
            </nav>
          )}
          {!compacto && (
            <nav className="app-footer-redes app-footer-secao-conteudo" aria-labelledby="app-footer-conteudo-titulo">
              <p className="app-footer-title" id="app-footer-conteudo-titulo">Outros links</p>
              <div className="app-footer-conteudo">
                <a className="app-footer-item" href="/blog">
                  <span>Blog</span>
                </a>
                <a className="app-footer-item" href="/mochila/cenarios">
                  <span>Mochila do rolê</span>
                </a>
                {PRUMO_NO_AR && (
                  <a className="app-footer-item" href={HREF_LP_PRUMO}>
                    <span>Prumo</span>
                  </a>
                )}
                <a className="app-footer-item" href="/quem-somos">
                  <span>Quem somos</span>
                </a>
              </div>
            </nav>
          )}
        </div>
      </div>

      {!compacto && (
        <>
          <section className="app-footer-card" aria-labelledby="app-footer-instagram-titulo">
            <div className="app-footer-card-texto">
              <div className="app-footer-card-cabecalho">
                <h2 id="app-footer-instagram-titulo">
                  A Margem no seu dia a dia
                </h2>
                <p>Posts sobre álcool, outras drogas e saúde mental, sem julgamento</p>
              </div>
              <Button tamanho="small" href={LINK_INSTAGRAM} alvoExterno onClick={aoClicarNoInstagram}>
                <IconeInstagramBotao />
                Seguir no Instagram
              </Button>
            </div>
            <div className="app-footer-card-foto">
              <Image src="/assets/grupo-conteudo-instagram.webp" alt="Duas pessoas sentadas na calçada à noite olham juntas o celular e sorriem" fill sizes={SIZES_FOTO} />
            </div>
          </section>

          <section className="app-footer-card" aria-labelledby="app-footer-card-titulo">
            <div className="app-footer-card-texto">
              <div className="app-footer-card-cabecalho">
                <h2 id="app-footer-card-titulo">Grupo de apoio no WhatsApp</h2>
                <p>Dicas sobre álcool, outras drogas e apostas duas vezes por semana. Às quartas, às 20h, o grupo abre por 30 minutos para conversa</p>
              </div>
              <Button tamanho="small" href={LINK_GRUPO_WHATSAPP} alvoExterno onClick={aoClicarNoGrupo}>
                <IconeWhatsappBotao />
                Participar no WhatsApp
              </Button>
            </div>
            <div className="app-footer-card-foto">
              <Image src="/assets/grupo-conversa-parque.webp" alt="Quatro pessoas conversam e riem em pé num parque" fill sizes={SIZES_FOTO} />
            </div>
          </section>
        </>
      )}
    </footer>
  );
}
