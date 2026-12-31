// Conversão da Meta pelo nosso servidor, para as telas onde o GTM não carrega (diagnóstico e resultado do
// Prumo, e o que se abre navegando a partir delas). Só vai quem veio de anúncio, e só o nome do evento e o
// código do clique. Onde o GTM está carregado, quem mede é o pixel: aqui não sai nada, pra não contar duas vezes.

export const EVENTOS_META = [
  "prumo_canal_whatsapp",
  "agendar",
  "agendar_botao_whatsapp",
  "agendar_botao_site",
  "agendar_whatsapp",
] as const;
export type EventoMeta = (typeof EVENTOS_META)[number];

// "fb.1.<quando>.<fbclid>", o formato do cookie _fbc da Meta.
export const FBC_VALIDO = /^fb\.\d\.\d{10,13}\.[\w-]{10,500}$/;

const CHAVE = "margem-anuncio";
const VALIDADE_MS = 7 * 24 * 60 * 60 * 1000; // janela de atribuição de clique da Meta

export function guardarCliqueDoAnuncio() {
  const fbclid = new URLSearchParams(window.location.search).get("fbclid");
  if (!fbclid) return;
  try {
    // Atualizar a página com o mesmo endereço não muda a data do clique.
    if (window.localStorage.getItem(CHAVE)?.endsWith(`.${fbclid}`)) return;
    window.localStorage.setItem(CHAVE, `fb.1.${Date.now()}.${fbclid}`);
  } catch {}
}

// Quem desligou a medição (?sem_medicao=1) ou pede no navegador para não ser rastreado não é avisado à Meta.
export function permiteAvisarMeta() {
  const navegador = window.navigator as Navigator & { globalPrivacyControl?: boolean };
  if (navegador.globalPrivacyControl === true || navegador.doNotTrack === "1") return false;
  try {
    return window.localStorage.getItem("margem-sem-medicao") !== "1";
  } catch {
    return true;
  }
}

export function cliqueDoAnuncio(): string | null {
  let salvo: string | null = null;
  try {
    salvo = window.localStorage.getItem(CHAVE);
  } catch {}
  // Quem passou antes por uma página com o pixel tem o mesmo código no cookie _fbc.
  const fbc = salvo ?? document.cookie.match(/(?:^|; )_fbc=([^;]+)/)?.[1] ?? null;
  if (!fbc || !FBC_VALIDO.test(fbc)) return null;
  return Date.now() - Number(fbc.split(".")[2]) <= VALIDADE_MS ? fbc : null;
}

export function avisarMeta(evento: EventoMeta) {
  if (document.querySelector('script[src*="googletagmanager.com/gtm.js"]')) return;
  const fbc = permiteAvisarMeta() ? cliqueDoAnuncio() : null;
  if (!fbc) return;
  // keepalive: o clique abre o WhatsApp e a aba pode ir pro fundo antes da resposta.
  fetch("/api/meta/conversao", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ evento, fbc }),
    keepalive: true,
  }).catch(() => {});
}

// Toque em agendar, nos dois botões. `agendar` é o que a campanha otimiza; `agendar_botao_*` mostra qual botão
// foi. `agendar_whatsapp` continua saindo no WhatsApp pra não parar o que já usa ele. Sem dado nenhum junto.
export function avisarAgendamento(botao: "whatsapp" | "site") {
  const eventos: EventoMeta[] = ["agendar", `agendar_botao_${botao}`];
  if (botao === "whatsapp") eventos.push("agendar_whatsapp");
  window.dataLayer = window.dataLayer || [];
  for (const evento of eventos) {
    window.dataLayer.push({ event: evento });
    avisarMeta(evento);
  }
}
