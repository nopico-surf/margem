"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { SideMenu } from "@/components/layout/SideMenu";
import { temEtapaAnterior } from "@/lib/familia/useEtapaNaUrl";
import { HREF_LP_PRUMO, HREF_PAINEL_PRUMO } from "@/lib/prumo/config";
import { destinoDoVoltar } from "@/lib/prumo/painel";
import { voltarPrumo } from "@/lib/prumo/voltar";

// Cabeçalho de todas as telas do /prumo: o header padrão da Margem, sem os links de Psicólogos e
// Psiquiatras, só o menu ao lado. É o CabecalhoFamilia sem o que é
// só do Fôlego, e usa as mesmas classes (.familia-cabecalho, .familia-conteudo, .familia-voltar).
export function CabecalhoPrumo() {
  const rota = usePathname();
  const router = useRouter();
  const [menuAberto, setMenuAberto] = useState(false);
  // Dentro do programa, o logo leva pro painel.
  // No checkout o menu fica só com os contatos, como nas telas de pagamento do /pagar.
  const noCheckout = rota === "/prumo/checkout";
  const noPrograma = rota === HREF_PAINEL_PRUMO || rota?.startsWith(`${HREF_PAINEL_PRUMO}/`);

  // Na LP não tem seta. Nas outras telas, nunca router.back() direto: quem chegou por link direto
  // sairia do site.
  const voltar =
    rota === HREF_LP_PRUMO
      ? undefined
      : () => {
          // Etapa empilhada por uma tela de várias etapas (lib/familia/useEtapaNaUrl.ts): volta uma etapa.
          if (temEtapaAnterior()) return window.history.back();
          // Dentro do programa, o destino de reserva sai da rota (destinoDoVoltar). O passo N do módulo volta ao
          // N-1 e a lista aberta volta ao passo: trocam o endereço sem empilhar (o módulo lê o passo do endereço).
          if (noPrograma) {
            const destino = destinoDoVoltar(rota ?? HREF_PAINEL_PRUMO, new URLSearchParams(window.location.search));
            if (destino !== null && destino.split("?")[0] === rota) return window.history.replaceState(null, "", destino);
            // Senão, a regra única (lib/prumo/voltar.ts): a tela de onde a pessoa veio, ou a reserva.
            return voltarPrumo(router.push, destino ?? HREF_LP_PRUMO);
          }
          // Fora do programa (diagnóstico, resultado, checkout): o Next guarda montadas, com display: none, as
          // páginas visitadas antes: a setinha de uma delas não vale. A da tela atual pode estar escondida pelo
          // CSS, por isso o teste é o estilo inline.
          const daTela = [...document.querySelectorAll<HTMLButtonElement>(".familia-conteudo .familia-voltar")].find(
            (setinha) => !setinha.closest('[style*="display: none"]'),
          );
          if (daTela) daTela.click();
          else voltarPrumo(router.push, HREF_LP_PRUMO);
        };

  return (
    <div className="familia-cabecalho">
      <Header
        onOpenMenu={() => setMenuAberto(true)}
        hrefDoLogo={noPrograma ? HREF_PAINEL_PRUMO : HREF_LP_PRUMO}
        mostrarProfissionais={false}
        onVoltar={voltar}
      />
      <SideMenu open={menuAberto} onClose={() => setMenuAberto(false)} rota={rota} soContatos={noCheckout} />
    </div>
  );
}
