// De qual anúncio a pessoa veio (utm_* e fbclid). Fica no aparelho desde a chegada e vai para o nosso banco junto
// do contato e do pedido do Prumo. Os identificadores da Meta (fbc e fbp) só saem daqui para quem veio de anúncio e
// não desligou a medição.

import { cliqueDoAnuncio, guardarCliqueDoAnuncio, permiteAvisarMeta } from "@/lib/meta-conversao";

const CHAVE = "margem-origem";
const VALIDADE_MS = 30 * 24 * 60 * 60 * 1000;

export const CHAVES_DE_ORIGEM = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "fbclid"] as const;
export type Origem = Partial<Record<(typeof CHAVES_DE_ORIGEM)[number], string>>;

// Chamada em toda página (components/MixpanelPageView). Uma chegada nova com parâmetros substitui a anterior.
export function guardarOrigem() {
  guardarCliqueDoAnuncio();
  const parametros = new URLSearchParams(window.location.search);
  const origem: Origem = {};
  for (const chave of CHAVES_DE_ORIGEM) {
    const valor = parametros.get(chave);
    if (valor) origem[chave] = valor.slice(0, 500);
  }
  if (Object.keys(origem).length === 0) return;
  try {
    window.localStorage.setItem(CHAVE, JSON.stringify({ origem, em: Date.now() }));
  } catch {}
}

function lerOrigem(): Origem | null {
  try {
    const salvo = JSON.parse(window.localStorage.getItem(CHAVE) ?? "null") as { origem?: Origem; em?: number } | null;
    return salvo?.origem && Date.now() - Number(salvo.em) <= VALIDADE_MS ? salvo.origem : null;
  } catch {
    return null;
  }
}

// O que o contato e o Pix do Prumo mandam para o nosso servidor.
export function dadosDoAnuncio() {
  const fbc = permiteAvisarMeta() ? cliqueDoAnuncio() : null;
  const fbp = document.cookie.match(/(?:^|; )_fbp=([^;]+)/)?.[1] ?? null;
  return { origem: lerOrigem(), meta: fbc ? { fbc, fbp } : null };
}
