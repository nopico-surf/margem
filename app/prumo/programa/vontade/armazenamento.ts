import { chamarApi } from "@/lib/prumo/auth-cliente";
import { CHAVE_PLANO_VONTADE_PRUMO, lerGuardado, type GuardadoNoAparelho } from "@/lib/prumo/plano-vontade";

// O que as duas formas do plano para a vontade (crise e edição) dividem: a rota, a cópia no aparelho e a chamada
// que não quebra sem rede.
export const ROTA_VONTADE = "/api/prumo/programa/vontade";

export function lerDoAparelho() {
  try {
    return lerGuardado(window.localStorage.getItem(CHAVE_PLANO_VONTADE_PRUMO));
  } catch {
    return null;
  }
}

export function guardarNoAparelho(dados: GuardadoNoAparelho) {
  try {
    window.localStorage.setItem(CHAVE_PLANO_VONTADE_PRUMO, JSON.stringify(dados));
  } catch {}
}

// fetch com o token; sem rede, "sem_rede" (o fetch lança), para a tela seguir com o que está no aparelho.
export async function chamar(caminho: string, init?: RequestInit) {
  try {
    return await chamarApi(caminho, init);
  } catch {
    return "sem_rede" as const;
  }
}
