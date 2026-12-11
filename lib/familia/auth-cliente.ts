"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Provedor } from "./config";
import { devAtivo, respostaDev } from "./dev";

// Cliente do Supabase Auth no navegador, só pro login do programa para familiares. Usa a chave
// anônima (pública). Não consulta tabela nenhuma: os dados passam pelos route handlers, que conferem
// o token. A sessão fica no aparelho (o familiar raramente precisa entrar de novo).

let cliente: SupabaseClient | null = null;

export function clienteAuth() {
  if (cliente) return cliente;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !chave) return null;
  cliente = createClient(url, chave, {
    auth: { flowType: "pkce", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: "margem-familia-auth" },
  });
  return cliente;
}

// Escopos mínimos: só nome e e-mail. Nada de amigos, contatos ou publicação.
const ESCOPOS: Record<Provedor, string> = {
  google: "openid email profile",
  apple: "name email",
  facebook: "email public_profile",
};

// Provedor tentado num vínculo de conta sem login: a volta (/familia/entrar/retorno) confere se deu certo.
export const CHAVE_VINCULANDO = "margem-familia-vinculando";

// Com a conta sem login aberta (quem preencheu os dados à mão), o Google ou o Facebook entra na mesma
// conta (linkIdentity) e nada do que foi salvo se perde. Sem sessão, é o login comum.
export async function entrarCom(provedor: Provedor, retorno = "/familia/entrar/retorno") {
  const auth = clienteAuth();
  if (!auth) return { ok: false as const };
  const options = { redirectTo: `${window.location.origin}${retorno}`, scopes: ESCOPOS[provedor] };
  if (await sessaoSemLogin()) {
    try {
      window.localStorage.setItem(CHAVE_VINCULANDO, provedor);
    } catch {}
    const { error } = await auth.auth.linkIdentity({ provider: provedor, options });
    return error ? { ok: false as const } : { ok: true as const };
  }
  const { error } = await auth.auth.signInWithOAuth({ provider: provedor, options });
  return error ? { ok: false as const } : { ok: true as const };
}

// Conta sem login (login anônimo do Supabase): quem não quis usar Google nem Facebook pra ver o
// resultado. Fica só neste aparelho até a pessoa entrar com um provedor, o que o checkout exige.
export async function entrarSemLogin() {
  const auth = clienteAuth();
  if (!auth) return false;
  const { error } = await auth.auth.signInAnonymously();
  return !error;
}

export async function sessaoSemLogin() {
  const auth = clienteAuth();
  const { data } = (await auth?.auth.getSession()) ?? { data: { session: null } };
  return data.session?.user.is_anonymous === true;
}

// Saída local, sem avisar o servidor: usada quando o vínculo esbarra numa conta que já existe.
export async function sairLocal() {
  await clienteAuth()?.auth.signOut({ scope: "local" });
}

export async function tokenAtual() {
  const auth = clienteAuth();
  if (!auth) return null;
  const { data } = await auth.auth.getSession();
  return data.session?.access_token ?? null;
}

export async function provedorAtual() {
  const auth = clienteAuth();
  const { data } = (await auth?.auth.getSession()) ?? { data: { session: null } };
  return (data.session?.user.app_metadata?.provider as string | undefined) ?? null;
}

// fetch com o token da pessoa. Sem sessão devolve null, e a tela manda pro login.
// No modo sem login (só localhost, lib/familia/dev.ts) responde de lá, sem token e sem banco.
export async function chamarApi(caminho: string, init?: RequestInit) {
  if (devAtivo()) return respostaDev(caminho, init);
  const token = await tokenAtual();
  if (!token) return null;
  return fetch(caminho, {
    ...init,
    headers: { ...(init?.headers ?? {}), Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  });
}
