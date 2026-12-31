"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { PainelInferior } from "@/components/ui/PainelInferior";
import { ESPERA_DO_PAINEL_MS, conceder, jaConsentiu, jaRecusou, recusar } from "@/lib/consentimento";
import { gravarTela, track } from "@/lib/mixpanel";
import { trackPrumo } from "@/lib/prumo/eventos";
import { destinoDoLink, nomeDoBotao } from "@/lib/prumo/toques";
import { ROTA_SEM_GRAVACAO } from "@/lib/sem-medicao";

const TOCAVEL = 'a[href], button, [role="radio"], [role="checkbox"], [role="switch"]';

// Na /inicio e na /conversa o painel é da própria tela, que também o reabre quando a pessoa tenta conversar.
// Na /privacidade a pessoa está lendo o que o painel resume.
const SEM_PAINEL = /^\/(inicio|conversa|privacidade)(\/|$)/;

// No site todo, menos no Fôlego e nas telas de pagamento, admin e profissional (ROTA_SEM_GRAVACAO): o painel
// "Dados e cookies" para quem ainda não respondeu e a gravação da tela, que é condição de uso e só é avisada na
// /privacidade. No /prumo, registra também cada botão ou link tocado.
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
      if (!/^\/prumo(\/|$)/.test(window.location.pathname)) return;
      const alvo = evento.target instanceof Element ? evento.target.closest<HTMLElement>(TOCAVEL) : null;
      if (!alvo) return;
      const href = alvo.getAttribute("href");
      let botao = nomeDoBotao(alvo.getAttribute("aria-label") ?? alvo.textContent ?? "");
      // Link sem nome na lista vai pelo destino, sem dizer qual profissional.
      if (botao === "outro" && href) botao = destinoDoLink(href, window.location.origin).replace(/^\/profissionais\/.+/, "/profissionais");
      trackPrumo("prumo_toque", { tela: window.location.pathname, botao: botao.slice(0, 80) });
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
