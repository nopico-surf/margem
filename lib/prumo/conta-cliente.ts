"use client";

import { chamarApi, clienteAuth, CHAVE_VINCULANDO, entrarCom, sairLocal, sessaoSemLogin } from "./auth-cliente";
import { COOKIE_TESTE_PRUMO, HREF_PAINEL_PRUMO } from "./config";
import { HREF_CADASTRO_PRUMO } from "./entrada";
import { concluirGoogle } from "./google-direto";
import { voltaValida } from "./perfil";

// Entrada no programa do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T03): link no e-mail, Google e Facebook, com a
// sessão do Prumo (lib/prumo/auth-cliente.ts). Usado por /prumo/conta e /prumo/conta/retorno.

export const RETORNO_CONTA_PRUMO = "/prumo/conta/retorno";
export const linkEnviado = (email: string) =>
  `Mandamos um link para ${email}. Toque nele para entrar, neste aparelho ou em outro. Se não chegar em alguns minutos, olhe o spam.`;
const COMECAR = "/prumo/programa/comecar";

// Para onde ir depois de entrar. Fica no aparelho, e não no endereço de retorno: a lista de URLs de retorno do
// Supabase confere o endereço, e um parâmetro a mais pode não casar com ela.
const CHAVE_VOLTA = "margem-prumo-volta";
// Provedor (google ou facebook) de uma entrada em andamento: a volta sabe que não foi o link do e-mail.
const CHAVE_PROVEDOR = "margem-prumo-entrando";

function guardar(chave: string, valor: string | null) {
  try {
    if (valor === null) window.localStorage.removeItem(chave);
    else window.localStorage.setItem(chave, valor);
  } catch {}
}

function ler(chave: string) {
  try {
    return window.localStorage.getItem(chave);
  } catch {
    return null;
  }
}

export function guardarVolta(volta: string | null) {
  guardar(CHAVE_VOLTA, voltaValida(volta));
}

// O Supabase responde assim quando o e-mail novo da conta sem login já é de outra conta.
function emailJaTemConta(erro: { code?: string; message?: string }) {
  return erro.code === "email_exists" || erro.code === "user_already_exists" || /already (been )?registered|already exists/i.test(erro.message ?? "");
}

// Pede o link de entrada por e-mail. A rota só aplica o limite e responde igual com e sem conta; o envio sai daqui,
// pelo cliente do Prumo, e o verificador do PKCE fica neste aparelho (por isso o link só abre nele).
// Com a conta sem login do Prumo aberta (quem fez o diagnóstico e deixou o contato), o e-mail entra nela
// (updateUser): o user_id é o mesmo, e a conta só ganha o e-mail depois do clique no link. Se o e-mail já tem
// conta, sai da conta sem login (ela não tem nada do programa) e segue com o link comum.
export async function pedirLinkPorEmail(email: string): Promise<"enviado" | "limite" | "erro"> {
  const resposta = await fetch("/api/prumo/conta/link", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  }).catch(() => null);
  const corpo = (await resposta?.json().catch(() => null)) as { ok?: boolean; erro?: string } | null;
  if (corpo?.erro === "limite") return "limite";
  if (!corpo?.ok) return "erro";

  const auth = clienteAuth();
  if (!auth) return "erro";
  const emailRedirectTo = `${window.location.origin}${RETORNO_CONTA_PRUMO}`;
  guardar(CHAVE_PROVEDOR, null);

  if (await sessaoSemLogin()) {
    const { error } = await auth.auth.updateUser({ email }, { emailRedirectTo });
    if (!error) return "enviado";
    if (!emailJaTemConta(error)) return "erro";
    await sairLocal();
  }
  const { error } = await auth.auth.signInWithOtp({ email, options: { emailRedirectTo, shouldCreateUser: true } });
  return error ? "erro" : "enviado";
}

// Google ou Facebook. Com a conta sem login do Prumo aberta, entrarCom vincula o provedor a ela (linkIdentity).
export async function entrarComProvedor(provedor: "google" | "facebook") {
  guardar(CHAVE_PROVEDOR, provedor);
  const resultado = await entrarCom(provedor, RETORNO_CONTA_PRUMO);
  if (!resultado.ok) guardar(CHAVE_PROVEDOR, null);
  return resultado.ok;
}

// Volta de um vínculo de provedor na conta sem login. Se o provedor já tinha conta na Margem
// (identity_already_exists), sai da conta sem login, que não tem nada do programa, e entra na conta que existe.
async function conferirVinculo(): Promise<"seguiu_para_o_provedor" | "nada"> {
  const provedor = ler(CHAVE_VINCULANDO);
  if (!provedor) return "nada";
  guardar(CHAVE_VINCULANDO, null);
  if (!window.location.href.includes("identity_already_exists")) return "nada";
  await sairLocal();
  await entrarCom(provedor as "google" | "facebook", RETORNO_CONTA_PRUMO);
  return "seguiu_para_o_provedor";
}

function gravarCookieTeste() {
  const seguro = window.location.protocol === "https:" ? "; secure" : "";
  document.cookie = `${COOKIE_TESTE_PRUMO}=1; path=/; max-age=${60 * 60 * 24 * 30}; samesite=lax${seguro}`;
}

export type FimDaEntrada = { tipo: "ir"; destino: string } | { tipo: "sem_login" } | { tipo: "falhou"; provedor: boolean } | { tipo: "aguardar" };

// Depois de entrar (na volta do login, ou ao abrir /prumo/conta já com a sessão): grava o cookie de teste se a
// conta é de teste e decide o destino. Sem o aceite, a primeira entrada (/prumo/programa/comecar); com ele, o
// painel ou a tela pedida.
export async function depoisDeEntrar(): Promise<FimDaEntrada> {
  const auth = clienteAuth();
  if (!auth) return { tipo: "falhou", provedor: false };
  const { data } = await auth.auth.getSession();
  if (!data.session || data.session.user.is_anonymous === true) return { tipo: "sem_login" };

  const resposta = await chamarApi("/api/prumo/perfil");
  // O servidor recusou a sessão que está no aparelho (ex.: conta apagada em outro aparelho). Sem sair dela, o
  // painel manda para /prumo/conta e /prumo/conta manda de volta para o painel, sem parar.
  if (!resposta || resposta.status === 401) {
    await sairLocal();
    return { tipo: "sem_login" };
  }
  const dados = resposta.ok ? ((await resposta.json().catch(() => null)) as { perfil?: unknown; acesso?: boolean; testador?: boolean; motivo?: string } | null) : null;
  if (dados?.testador) gravarCookieTeste();
  const volta = voltaValida(ler(CHAVE_VOLTA));
  guardar(CHAVE_VOLTA, null);
  guardar(CHAVE_PROVEDOR, null);
  if (dados?.motivo === "sem_contato") return { tipo: "ir", destino: HREF_CADASTRO_PRUMO };
  if (dados?.acesso && !dados.perfil) return { tipo: "ir", destino: COMECAR };
  return { tipo: "ir", destino: volta ?? HREF_PAINEL_PRUMO };
}

// Volta do link do e-mail ou do provedor. O cliente do Prumo troca o código da URL pela sessão sozinho, ao
// iniciar (detectSessionInUrl, fluxo PKCE): deu certo, o código sai do endereço. O código que fica no endereço
// (o verificador não está neste aparelho ou neste navegador) ou um erro na URL (link vencido ou já usado) é falha.
export async function concluirRetorno(): Promise<FimDaEntrada> {
  const auth = clienteAuth();
  if (!auth) return { tipo: "falhou", provedor: false };
  // Link do e-mail: o token vem no endereço e é conferido aqui (verifyOtp), sem o verificador do PKCE, por isso
  // abre em qualquer aparelho ou navegador. O endereço é limpo antes, para o token não ficar no histórico.
  const token = new URLSearchParams(window.location.search).get("token_hash");
  const tipo = new URLSearchParams(window.location.search).get("type");
  if (token && (tipo === "email" || tipo === "email_change" || tipo === "signup" || tipo === "magiclink")) {
    window.history.replaceState(null, "", window.location.pathname);
    const { error } = await auth.auth.verifyOtp({ token_hash: token, type: tipo });
    if (error) return { tipo: "falhou", provedor: false };
    return depoisDeEntrar();
  }
  await auth.auth.getSession();
  const google = await concluirGoogle(auth);
  if (google === "cancelou" || google === "falhou") {
    guardar(CHAVE_PROVEDOR, null);
    return { tipo: "falhou", provedor: true };
  }
  if ((await conferirVinculo()) === "seguiu_para_o_provedor") return { tipo: "aguardar" };

  const parametros = new URLSearchParams(`${window.location.search.slice(1)}&${window.location.hash.slice(1)}`);
  const falhou = parametros.has("code") || parametros.has("error") || parametros.has("error_code");
  const provedor = ler(CHAVE_PROVEDOR) !== null;
  if (falhou) {
    guardar(CHAVE_PROVEDOR, null);
    return { tipo: "falhou", provedor };
  }
  return depoisDeEntrar();
}
