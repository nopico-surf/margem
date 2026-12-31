// Login com Google do Prumo voltando direto para o nosso site: assim a tela do Google mostra somosmargem.com.br,
// e não o endereço do Supabase. O Google devolve um id_token no fragmento da URL, e o Supabase confere esse token.
// Os endereços de retorno precisam estar cadastrados no Google Cloud; fora das origens abaixo, vale o login antigo
// (auth-cliente.ts). O Fôlego segue no login antigo.

import type { SupabaseClient } from "@supabase/supabase-js";

// Identificador público (vai no endereço da tela do Google). É o mesmo cadastrado no Supabase.
const CLIENT_ID = "350041496011-i664fkb16m54thm3b7t5oqhn7rt8caiv.apps.googleusercontent.com";
const ORIGENS = ["https://www.somosmargem.com.br", "https://localhost:3000"];
const CHAVE = "margem-prumo-google";

export const usaGoogleDireto = () => ORIGENS.includes(window.location.origin);

const aleatorio = () => Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, "0")).join("");

async function sha256(texto: string) {
  const resumo = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto));
  return Array.from(new Uint8Array(resumo), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function irParaGoogle(retorno: string) {
  const nonce = aleatorio();
  const state = aleatorio();
  try {
    window.localStorage.setItem(CHAVE, JSON.stringify({ nonce, state }));
  } catch {
    return false;
  }
  const parametros = new URLSearchParams({
    client_id: CLIENT_ID,
    redirect_uri: retorno,
    response_type: "id_token",
    scope: "openid email profile",
    nonce: await sha256(nonce),
    state,
  });
  window.location.assign(`https://accounts.google.com/o/oauth2/v2/auth?${parametros}`);
  return true;
}

export type FimGoogle = "nada" | "entrou" | "cancelou" | "falhou";

async function concluir(auth: SupabaseClient): Promise<FimGoogle> {
  const volta = new URLSearchParams(window.location.hash.slice(1));
  const token = volta.get("id_token");
  const erro = volta.get("error");
  if (!token && !erro) return "nada";
  let guardado: { nonce?: string; state?: string } = {};
  try {
    guardado = JSON.parse(window.localStorage.getItem(CHAVE) ?? "{}");
  } catch {}
  // Sem o state que saiu deste aparelho, o fragmento não é de um login nosso (ou não é do Google).
  if (!guardado.state || volta.get("state") !== guardado.state) return "nada";
  // O token sai do endereço antes de qualquer outra coisa, para não ficar no histórico.
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
  try {
    window.localStorage.removeItem(CHAVE);
  } catch {}
  if (!token) return erro === "access_denied" ? "cancelou" : "falhou";

  const credencial = { provider: "google" as const, token, nonce: guardado.nonce };
  const { data } = await auth.auth.getSession();
  // Conta sem login aberta (quem preencheu à mão): o Google entra na mesma conta.
  if (data.session?.user.is_anonymous === true) {
    const { error } = await auth.auth.linkIdentity(credencial);
    if (!error) return "entrou";
    if (error.code !== "identity_already_exists") return "falhou";
    // O Google já tem conta na Margem: sai da conta sem login e entra na que existe.
    await auth.auth.signOut({ scope: "local" });
  }
  const { error } = await auth.auth.signInWithIdToken(credencial);
  return error ? "falhou" : "entrou";
}

// Uma vez por carregamento: quem chamar de novo recebe o mesmo resultado, sem passar na frente do login.
let emAndamento: Promise<FimGoogle> | null = null;

export function concluirGoogle(auth: SupabaseClient | null) {
  if (!auth) return Promise.resolve<FimGoogle>("nada");
  if (!emAndamento) {
    emAndamento = concluir(auth)
      .catch(() => "falhou" as const)
      .then((fim) => {
        if (fim === "nada") emAndamento = null;
        return fim;
      });
  }
  return emAndamento;
}
