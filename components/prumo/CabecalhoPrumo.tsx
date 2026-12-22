"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { SideMenu } from "@/components/layout/SideMenu";
import { Button } from "@/components/ui/Button";
import { temEtapaAnterior } from "@/lib/familia/useEtapaNaUrl";
import { clienteAuth } from "@/lib/prumo/auth-cliente";
import { HREF_LP_PRUMO, HREF_PAINEL_PRUMO } from "@/lib/prumo/config";
import { destinoDoVoltar } from "@/lib/prumo/painel";
import { voltarPrumo } from "@/lib/prumo/voltar";

// Cabeçalho de todas as telas do /prumo: o header padrão da Margem, sem os links de Psicólogos e
// Psiquiatras, só o menu ao lado. É o CabecalhoFamilia sem o que é
// só do Fôlego, e usa as mesmas classes (.familia-cabecalho, .familia-conteudo, .familia-voltar).
// Só na LP: "Entrar" para quem ainda não está logado e "Oi [primeiro nome], acessar" para quem está.
// Sessão sem login (anônima, de quem só fez o diagnóstico) conta como não logado. Até a sessão ser
// lida, o espaço fica vazio, para o botão não trocar de texto na frente da pessoa.
type EstadoDoAcesso = { carregando: true } | { carregando: false; nome: string | null; logado: boolean };

function useAcessoNaLp(ativo: boolean): EstadoDoAcesso {
  const [estado, setEstado] = useState<EstadoDoAcesso>({ carregando: true });
  useEffect(() => {
    if (!ativo) return;
    let vivo = true;
    (async () => {
      const { data } = (await clienteAuth()?.auth.getSession()) ?? { data: { session: null } };
      const usuario = data.session?.user;
      if (!vivo) return;
      if (!usuario || usuario.is_anonymous === true) return setEstado({ carregando: false, logado: false, nome: null });
      const completo = (usuario.user_metadata?.full_name ?? usuario.user_metadata?.name) as string | undefined;
      setEstado({ carregando: false, logado: true, nome: completo?.trim().split(/\s+/)[0] || null });
    })();
    return () => {
      vivo = false;
    };
  }, [ativo]);
  return estado;
}

export function CabecalhoPrumo() {
  const rota = usePathname();
  const router = useRouter();
  const [menuAberto, setMenuAberto] = useState(false);
  const naLp = rota === HREF_LP_PRUMO;
  const acesso = useAcessoNaLp(naLp);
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
        antesDoMenu={
          naLp && !acesso.carregando ? (
            acesso.logado ? (
              <Button variante="transparent" tamanho="x-small" semPadding href={HREF_PAINEL_PRUMO}>
                {acesso.nome ? `Oi ${acesso.nome}, acessar` : "Acessar"}
              </Button>
            ) : (
              <Button variante="transparent" tamanho="x-small" semPadding href="/prumo/conta">
                Entrar
              </Button>
            )
          ) : undefined
        }
      />
      <SideMenu open={menuAberto} onClose={() => setMenuAberto(false)} rota={rota} soContatos={noCheckout} />
    </div>
  );
}
