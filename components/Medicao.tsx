"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { PainelInferior } from "@/components/ui/PainelInferior";
import { ESPERA_DO_PAINEL_MS, conceder, jaConsentiu, jaRecusou, recusar } from "@/lib/consentimento";
import { gravarTela, track } from "@/lib/mixpanel";
import { trackPrumo } from "@/lib/prumo/eventos";
import { destinoDoLink, nomeDoBotao } from "@/lib/prumo/toques";
import { ROTA_SEM_GRAVACAO } from "@/lib/sem-medicao";

const TOCAVEL = 'a[href], button, summary, [role="radio"], [role="checkbox"], [role="switch"]';

// Na /inicio e na /conversa o painel é da própria tela, que também o reabre quando a pessoa tenta conversar.
// Na /privacidade a pessoa está lendo o que o painel resume.
const SEM_PAINEL = /^\/(inicio|conversa|privacidade)(\/|$)/;

// No site todo, menos no Fôlego e nas telas de pagamento, admin e profissional (ROTA_SEM_GRAVACAO): o painel
// "Dados e cookies" para quem ainda não respondeu e a gravação da tela, que é condição de uso e só é avisada na
// /privacidade. No /prumo, registra também cada botão ou link tocado; no resto do site, cada link.
export function Medicao() {
  const rota = usePathname();
  const router = useRouter();
  const [visivel, setVisivel] = useState(false);
  const medida = !ROTA_SEM_GRAVACAO.test(rota);

  useEffect(() => {
    const espera = setTimeout(() => {
      if (!jaConsentiu() && !jaRecusou()) setVisivel(true);
    }, ESPERA_DO_PAINEL_MS);
    return () => clearTimeout(espera);
  }, [rota]);

  useEffect(() => {
    gravarTela(medida);
  }, [medida]);

  useEffect(() => {
    const aoTocar = (evento: MouseEvent) => {
      if (!/^\/prumo(\/|$)/.test(window.location.pathname)) return linkTocado(evento);
      const alvo = evento.target instanceof Element ? evento.target.closest<HTMLElement>(TOCAVEL) : null;
      if (!alvo) return;
      const href = alvo.getAttribute("href");
      let botao = nomeDoBotao(alvo.getAttribute("aria-label") ?? alvo.textContent ?? "");
      // Link sem nome na lista vai pelo destino, sem dizer qual profissional.
      if (botao === "outro" && href) botao = destinoDoLink(href, window.location.origin).replace(/^\/profissionais\/.+/, "/profissionais");
      trackPrumo("prumo_toque", { tela: window.location.pathname, botao: botao.slice(0, 80) });
    };
    // Fora do Prumo, só link: a rota, o destino e um nome da lista. O Fôlego fica como está, e o que está em
    // /conversa (o endereço leva o card) não entra.
    const linkTocado = (evento: MouseEvent) => {
      const rota = window.location.pathname;
      if (/^\/(familia|conversa|ui)(\/|$)/.test(rota)) return;
      const alvo = evento.target instanceof Element ? evento.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!alvo) return;
      const href = alvo.getAttribute("href") ?? "";
      const destino = destinoDoLink(href, window.location.origin);
      if (destino.startsWith("/conversa")) return;
      const emergencia = href.match(/^tel:(188|192)$/)?.[1];
      const botao = emergencia ? `Ligar ${emergencia}` : nomeDoBotao(alvo.getAttribute("aria-label") ?? alvo.textContent ?? "");
      track("link_tocado", { rota, destino, botao });
    };
    document.addEventListener("click", aoTocar, true);
    return () => document.removeEventListener("click", aoTocar, true);
  }, []);

  if (!medida || SEM_PAINEL.test(rota)) return null;

  const contexto = { rota, gatilho: "abertura" as const };

  return (
    <PainelInferior
      variante="cookies"
      visivel={visivel}
      onAceitar={() => {
        conceder(contexto);
        setVisivel(false);
      }}
      onRecusar={() => {
        recusar(contexto);
        setVisivel(false);
      }}
      onVerDados={() => {
        track("politica_dados_aberta", { origem: "painel" });
        router.push("/privacidade");
      }}
    />
  );
}
