import { temEtapaAnterior } from "@/lib/familia/useEtapaNaUrl";

// Regra da seta de voltar, a mesma no cabeçalho e nas telas. A seta só volta, nunca abre tela nova para a frente.
// 1. Tela de várias etapas com etapa anterior empilhada: volta uma etapa (lib/familia/useEtapaNaUrl.ts).
// 2. Senão, se a tela anterior do histórico é outra tela do site: volta pra ela, de onde a pessoa veio.
// 3. Senão (link direto, recarga, navegador sem Navigation API): a tela de cima, no lugar da atual. Com
//    replace, o voltar do celular não devolve pra tela que a pessoa acabou de deixar.
// Nunca router.back() solto: quem chegou por link direto sairia do site.

type Entrada = { url: string | null };
type Navegacao = { currentEntry: { index: number } | null; entries: () => Entrada[] };
type Roteador = { replace: (destino: string) => void };

// Telas de entrada e de login: voltar pra elas depois de entrar só reabre o que já foi feito.
const NAO_VOLTA_PARA = ["/prumo/conta", "/prumo/entrar/retorno", "/familia/entrar"];

function temTelaAnterior() {
  const navegacao = (window as Window & { navigation?: Navegacao }).navigation;
  if (!navegacao?.currentEntry) return false;
  const anterior = navegacao.entries()[navegacao.currentEntry.index - 1];
  if (!anterior?.url) return false;
  try {
    const url = new URL(anterior.url);
    if (url.origin !== window.location.origin) return false;
    if (url.pathname === window.location.pathname) return false;
    // Só dentro do mesmo programa: quem abre a privacidade a partir do login precisa voltar pra ele.
    return !NAO_VOLTA_PARA.some((rota) => url.pathname.startsWith(rota) && window.location.pathname.startsWith(`/${rota.split("/")[1]}/`));
  } catch {
    return false;
  }
}

export function voltarTela(router: Roteador, reserva: string) {
  if (temEtapaAnterior() || temTelaAnterior()) return window.history.back();
  router.replace(reserva);
}
