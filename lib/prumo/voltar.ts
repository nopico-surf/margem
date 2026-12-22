import { temEtapaAnterior } from "@/lib/familia/useEtapaNaUrl";

// Regra única da setinha de voltar do /prumo, a mesma no header e nas setinhas das telas:
// 1. Tela de várias etapas com etapa anterior empilhada: volta uma etapa (lib/familia/useEtapaNaUrl.ts).
// 2. Senão, se a tela anterior do histórico é outra tela do /prumo: volta pra ela, de onde a pessoa veio.
// 3. Senão (link direto, recarga, navegador sem Navigation API): o destino de reserva da tela.
// Nunca router.back() solto: quem chegou por link direto sairia do site.

type Entrada = { url: string | null };
type Navegacao = { currentEntry: { index: number } | null; entries: () => Entrada[] };

// Telas de entrada e de login: voltar pra elas depois de entrar só reabre o que já foi feito.
const NAO_VOLTA_PARA = ["/prumo/conta", "/prumo/entrar/retorno"];

function telaAnteriorDoPrumo() {
  const navegacao = (window as Window & { navigation?: Navegacao }).navigation;
  if (!navegacao?.currentEntry) return false;
  const anterior = navegacao.entries()[navegacao.currentEntry.index - 1];
  if (!anterior?.url) return false;
  try {
    const url = new URL(anterior.url);
    if (url.origin !== window.location.origin) return false;
    if (!(url.pathname === "/prumo" || url.pathname.startsWith("/prumo/"))) return false;
    if (url.pathname === window.location.pathname) return false;
    return !NAO_VOLTA_PARA.some((rota) => url.pathname === rota || url.pathname.startsWith(`${rota}/`));
  } catch {
    return false;
  }
}

export function voltarPrumo(irPara: (destino: string) => void, reserva: string) {
  if (temEtapaAnterior() || telaAnteriorDoPrumo()) return window.history.back();
  irPara(reserva);
}
