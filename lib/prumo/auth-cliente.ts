"use client";

import { HREF_CADASTRO_PRUMO, hrefComecar, lerEntradaPrumo } from "./entrada";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Provedor } from "@/lib/familia/config";
import { conferirDonoDoAparelho } from "./aparelho";
import { irParaGoogle, usaGoogleDireto } from "./google-direto";

// Sessão própria do Prumo: quem entra no Fôlego neste aparelho não fica com a sessão do Prumo, e o contrário
// também. Mesmo projeto do Supabase: quem entra com a mesma conta Google nos dois tem o mesmo user_id, por isso
// apagar é por programa (P1c-T03).
//
// Cópia do auth-cliente do Fôlego, pasta lib/familia (o Prumo não refatora o Fôlego) com três diferenças: a storageKey, a chave
// do vínculo e o retorno padrão do login. Cliente do Supabase Auth no navegador com a chave anônima (pública).
// Não consulta tabela nenhuma: os dados passam pelos route handlers, que conferem o token.

let cliente: SupabaseClient | null = null;

export function clienteAuth() {
  if (cliente) return cliente;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !chave) return null;
  cliente = createClient(url, chave, {
    auth: { flowType: "pkce", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: "margem-prumo-auth" },
  });
  cliente.auth.onAuthStateChange((_evento, sessao) => {
    if (sessao && sessao.user.is_anonymous !== true) conferirDonoDoAparelho(sessao.user.id);
  });
  return cliente;
}

// Escopos mínimos: só nome e e-mail. Nada de amigos, contatos ou publicação.
const ESCOPOS: Record<Provedor, string> = {
  google: "openid email profile",
  apple: "name email",
  facebook: "email public_profile",
};

// Provedor tentado num vínculo de conta sem login: a volta (/prumo/entrar/retorno) confere se deu certo.
export const CHAVE_VINCULANDO = "margem-prumo-vinculando";

// Com a conta sem login aberta (quem preencheu os dados à mão), o Google ou o Facebook entra na mesma
// conta (linkIdentity) e nada do que foi salvo se perde. Sem sessão, é o login comum.
export async function entrarCom(provedor: Provedor, retorno = "/prumo/entrar/retorno") {
  const auth = clienteAuth();
  if (!auth) return { ok: false as const };
  // O Google volta para o nosso site (google-direto.ts), e a tela de retorno entra ou vincula.
  if (provedor === "google" && usaGoogleDireto()) {
    const foi = await irParaGoogle(`${window.location.origin}${retorno}`);
    return foi ? { ok: true as const } : { ok: false as const };
  }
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
// resultado. Fica neste aparelho até a pessoa entrar com um provedor.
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

// Há sessão do Prumo (de login ou sem login) neste aparelho? A do Fôlego não conta.
export async function temSessaoPrumo() {
  const auth = clienteAuth();
  if (!auth) return false;
  const { data } = await auth.auth.getSession();
  return Boolean(data.session);
}

// Gravações que a tela faz sozinha, e as das ferramentas de crise: sem conta, não gravam e não tiram a pessoa dali.
function ficaNaTela(caminho: string, corpo: unknown) {
  return /\/(rascunho|vontade|escorregar)(\?|$)/.test(caminho) || String(corpo ?? "").includes('"acao":"iniciar"');
}

// Sem conta a pessoa vê o programa como ele é. Quando tenta usar (gravar), vai para o cadastro.
function semConta(caminho: string, init?: RequestInit) {
  if (!init?.method || init.method === "GET") return fetch(caminho, init);
  if (ficaNaTela(caminho, init.body)) return Promise.resolve(null);
  // Quem já veio de um botão continua com o nome dele; sem nenhum, entra como "previa".
  window.location.assign(lerEntradaPrumo() ? HREF_CADASTRO_PRUMO : hrefComecar("previa"));
  // A tela espera enquanto o navegador troca de página, sem mostrar "não salvou".
  return new Promise<Response | null>(() => {});
}

// fetch com o token da pessoa. Sem sessão devolve null, e a tela manda pro login.
// O modo sem login do Fôlego (lib/familia/dev.ts) não vale aqui: o Prumo não tem rotas simuladas, e com o modo
// ligado no navegador as telas ficavam no esqueleto para sempre.
export async function chamarApi(caminho: string, init?: RequestInit) {
  if (caminho.startsWith("/api/prumo/programa/")) {
    const { data } = (await clienteAuth()?.auth.getSession()) ?? { data: { session: null } };
    if (!data.session || data.session.user.is_anonymous === true) return semConta(caminho, init);
  }
  const token = await tokenAtual();
  if (!token) return null;
  return fetch(caminho, {
    ...init,
    headers: { ...(init?.headers ?? {}), Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  });
}
