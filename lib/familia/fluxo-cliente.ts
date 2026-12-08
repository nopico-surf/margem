"use client";

import { CHAVE_VINCULANDO, chamarApi, clienteAuth, entrarCom, sairLocal } from "./auth-cliente";
import { devAtivo } from "./dev";
import { CHAVE_CONSENTIMENTO_PENDENTE, CHAVE_RESPOSTAS, CHAVE_RESPOSTAS_SEM_LOGIN, type Provedor } from "./config";
import { diagnosticoCompleto, type Respostas } from "./diagnostico";

// O diagnóstico é respondido sem conta: as respostas ficam no localStorage até o login e são
// vinculadas à conta logo depois (briefing, seção 4.1). Tudo aqui tolera localStorage bloqueado.

export function lerRespostasLocais(): Respostas {
  try {
    return JSON.parse(window.localStorage.getItem(CHAVE_RESPOSTAS) ?? "{}") as Respostas;
  } catch {
    return {};
  }
}

export function salvarRespostasLocais(respostas: Respostas) {
  try {
    window.localStorage.setItem(CHAVE_RESPOSTAS, JSON.stringify(respostas));
  } catch {}
}

function guardar(chave: string, valor: string) {
  try {
    window.localStorage.setItem(chave, valor);
  } catch {}
}

function apagar(chave: string) {
  try {
    window.localStorage.removeItem(chave);
  } catch {}
}

function lerConsentimentoPendente(): { dados: boolean; comunicacoes: boolean } | null {
  try {
    const bruto = window.localStorage.getItem(CHAVE_CONSENTIMENTO_PENDENTE);
    return bruto ? (JSON.parse(bruto) as { dados: boolean; comunicacoes: boolean }) : null;
  } catch {
    return null;
  }
}

export async function temSessao() {
  if (devAtivo()) return true;
  const auth = clienteAuth();
  if (!auth) return false;
  const { data } = await auth.auth.getSession();
  return Boolean(data.session);
}

export type Sugestao = { nome: string; email: string };

// O que a pessoa informou na tela de dados (perfil novo) ou o e-mail que faltava (perfil antigo).
export type Informado = { nome?: string; email?: string; whatsapp?: string };

export type DepoisDoLogin =
  | { tipo: "ir"; destino: string }
  | { tipo: "precisa_dados"; sugestao: Sugestao }
  | { tipo: "precisa_email" }
  | { tipo: "precisa_consentimento" }
  | { tipo: "precisa_vincular" }
  | { tipo: "sem_sessao" }
  | { tipo: "erro" };

// Depois do login (ou com sessão já aberta): garante o perfil com os consentimentos, grava o
// diagnóstico que estava no aparelho e diz pra onde seguir.
export async function concluirEntrada(informado?: Informado): Promise<DepoisDoLogin> {
  const perfilResposta = await chamarApi("/api/familia/perfil");
  if (!perfilResposta) return { tipo: "sem_sessao" };
  if (!perfilResposta.ok) return { tipo: "erro" };
  const perfil = (await perfilResposta.json()) as {
    temPerfil: boolean;
    precisaEmail: boolean;
    temDiagnostico: boolean;
    semLogin: boolean;
    sugestao: Sugestao;
  };

  if (!perfil.temPerfil || perfil.precisaEmail) {
    const consentimento = lerConsentimentoPendente();
    if (!perfil.temPerfil && !consentimento?.dados) return { tipo: "precisa_consentimento" };
    // Perfil novo: a tela de dados vem antes de criar o perfil. Perfil antigo sem e-mail: só o e-mail.
    if (!perfil.temPerfil && !informado) return { tipo: "precisa_dados", sugestao: perfil.sugestao };
    if (perfil.temPerfil && !informado?.email) return { tipo: "precisa_email" };
    const criado = await chamarApi("/api/familia/perfil", {
      method: "POST",
      body: JSON.stringify({ consentimentoDados: consentimento?.dados === true, consentimentoComunicacoes: consentimento?.comunicacoes === true, ...informado }),
    });
    if (!criado) return { tipo: "sem_sessao" };
    if (!criado.ok) {
      const { error } = (await criado.json().catch(() => ({}))) as { error?: string };
      if (error === "precisa_email" || error === "whatsapp_invalido") {
        return perfil.temPerfil ? { tipo: "precisa_email" } : { tipo: "precisa_dados", sugestao: { nome: informado?.nome ?? "", email: informado?.email ?? "" } };
      }
      return { tipo: "erro" };
    }
    apagar(CHAVE_CONSENTIMENTO_PENDENTE);
  }

  const respostas = lerRespostasLocais();
  const destinoGuardado = lerDestinoDepoisDoLogin();
  if (diagnosticoCompleto(respostas)) {
    const gravado = await chamarApi("/api/familia/diagnostico", { method: "POST", body: JSON.stringify({ respostas }) });
    if (!gravado?.ok) return { tipo: "erro" };
    // Sem login, uma cópia fica guardada: se o Google ou o Facebook da pessoa já tiver conta na
    // Margem, o diagnóstico vai pra essa conta quando ela entrar no checkout.
    if (perfil.semLogin) guardar(CHAVE_RESPOSTAS_SEM_LOGIN, JSON.stringify(respostas));
    apagar(CHAVE_RESPOSTAS);
    if (!destinoGuardado) return { tipo: "ir", destino: "/familia/resultado" };
  }
  // A tela guardada (checkout, acesso gratuito) exige entrar com Google ou Facebook.
  if (destinoGuardado && perfil.semLogin) return { tipo: "precisa_vincular" };
  if (destinoGuardado) {
    apagar(CHAVE_DESTINO);
    return { tipo: "ir", destino: destinoGuardado };
  }
  return { tipo: "ir", destino: perfil.temDiagnostico ? "/familia/resultado" : "/familia/diagnostico" };
}

// Quem chega sem sessão numa tela que exige login (o checkout, pelo "Já quero garantir meu acesso" da
// LP) volta pra ela depois de entrar. Só caminhos do próprio programa.
const CHAVE_DESTINO = "margem-familia-depois-do-login";

export function guardarDestinoDepoisDoLogin(destino: string) {
  if (!destino.startsWith("/familia/")) return;
  try {
    window.localStorage.setItem(CHAVE_DESTINO, destino);
  } catch {}
}

function lerDestinoDepoisDoLogin() {
  try {
    const destino = window.localStorage.getItem(CHAVE_DESTINO);
    return destino?.startsWith("/familia/") ? destino : null;
  } catch {
    return null;
  }
}

// Volta de um vínculo (Google ou Facebook numa conta sem login). Diz se a conta passou a ter login e,
// se o provedor já tinha conta na Margem, entra nela levando o diagnóstico e o consentimento deste
// aparelho (a pessoa já aceitou o mesmo texto).
export async function conferirVinculo(): Promise<"vinculou" | "conta_existente" | "nada"> {
  let provedor: string | null = null;
  try {
    provedor = window.localStorage.getItem(CHAVE_VINCULANDO);
  } catch {}
  if (!provedor) return "nada";
  apagar(CHAVE_VINCULANDO);
  const auth = clienteAuth();
  const { data } = (await auth?.auth.getSession()) ?? { data: { session: null } };
  if (data.session && data.session.user.is_anonymous !== true) {
    apagar(CHAVE_RESPOSTAS_SEM_LOGIN);
    // Confere o e-mail de novo, agora o do provedor (um e-mail pré-liberado, por exemplo).
    await chamarApi("/api/familia/perfil", { method: "POST", body: "{}" });
    return "vinculou";
  }
  if (!window.location.href.includes("identity_already_exists")) return "nada";
  let respostas: string | null = null;
  try {
    respostas = window.localStorage.getItem(CHAVE_RESPOSTAS_SEM_LOGIN);
  } catch {}
  if (respostas) guardar(CHAVE_RESPOSTAS, respostas);
  apagar(CHAVE_RESPOSTAS_SEM_LOGIN);
  guardar(CHAVE_CONSENTIMENTO_PENDENTE, JSON.stringify({ dados: true, comunicacoes: false }));
  await sairLocal();
  await entrarCom(provedor as Provedor);
  return "conta_existente";
}
