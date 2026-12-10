// Regras de acesso às áreas restritas do controle de pacientes (fila docs/pacientes/P1-fila.md, T06).
// Sem import do Next nem do Supabase: o teste scripts/pacientes-acesso.test.mjs roda este arquivo direto.
//
// Duas áreas, cada uma com a própria sessão em cookie (@supabase/ssr), gravada só no caminho dela:
// - admin: /admin/*, para os e-mails de ADMIN_EMAILS. Sem ADMIN_EMAILS a área fica fechada (404).
// - profissional: /profissional/*, atrás de NEXT_PUBLIC_AREA_PROFISSIONAL (desligada por padrão).
// O login do Fôlego (localStorage + Bearer, lib/familia/auth-cliente.ts) não usa nada daqui.

import type { StatusPaciente } from "./regras";

export type Area = "admin" | "profissional";

// "true" liga. Qualquer outro valor (ou ausente) deixa a área do profissional fora do ar.
export const AREA_PROFISSIONAL_LIGADA = process.env.NEXT_PUBLIC_AREA_PROFISSIONAL === "true";

// Nome base dos cookies da sessão de cada área (o Supabase acrescenta .0, .1 e -code-verifier).
export const COOKIE_AREA: Readonly<Record<Area, string>> = {
  admin: "margem-admin-auth",
  profissional: "margem-profissional-auth",
};

// Caminho dos cookies: o navegador só manda a sessão da área para as rotas dela.
export const CAMINHO_AREA: Readonly<Record<Area, string>> = {
  admin: "/admin",
  profissional: "/profissional",
};

export const ENTRADA: Readonly<Record<Area, string>> = {
  admin: "/admin/entrar",
  profissional: "/profissional/entrar",
};

export const DEPOIS_DO_LOGIN: Readonly<Record<Area, string>> = {
  admin: "/admin/pacientes",
  profissional: "/profissional/pacientes",
};

export const ACESSO_NEGADO = "/profissional/entrar?acesso=negado";

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizarEmail(valor: unknown): string | null {
  if (typeof valor !== "string") return null;
  const email = valor.trim().toLowerCase();
  return email.length <= 254 && EMAIL_VALIDO.test(email) ? email : null;
}

// ADMIN_EMAILS: e-mails separados por vírgula, ponto e vírgula ou espaço.
export function emailsAdmin(valor: string | undefined = process.env.ADMIN_EMAILS): string[] {
  if (!valor) return [];
  return valor
    .split(/[\s,;]+/)
    .map(normalizarEmail)
    .filter((email): email is string => email !== null);
}

export function areaAberta(area: Area, adminEmails: string | undefined = process.env.ADMIN_EMAILS): boolean {
  return area === "admin" ? emailsAdmin(adminEmails).length > 0 : AREA_PROFISSIONAL_LIGADA;
}

type UsuarioAuth = { email?: string | null; email_confirmed_at?: string | null; is_anonymous?: boolean | null };

// Admin: e-mail confirmado, conta que não é anônima e e-mail na lista.
export function usuarioEhAdmin(usuario: UsuarioAuth | null | undefined, adminEmails: string | undefined = process.env.ADMIN_EMAILS): boolean {
  if (!usuario || usuario.is_anonymous === true || !usuario.email_confirmed_at) return false;
  const email = normalizarEmail(usuario.email);
  return email !== null && emailsAdmin(adminEmails).includes(email);
}

export function areaDaRota(pathname: string): Area | null {
  for (const area of ["admin", "profissional"] as const) {
    const caminho = CAMINHO_AREA[area];
    if (pathname === caminho || pathname.startsWith(`${caminho}/`)) return area;
  }
  return null;
}

// A tela de entrar e as rotas dela (link e retorno) abrem sem sessão.
export function ehEntrada(pathname: string, area: Area): boolean {
  const entrada = ENTRADA[area];
  return pathname === entrada || pathname.startsWith(`${entrada}/`);
}

// "Profissional pode" (Regras de status da fila). Iguais à função SQL profissional_mudar_status da
// migração 0068 (o teste compara).
export const PROFISSIONAL_PODE_DE = ["ativo", "inativo", "pausa", "alta", "encerrou"] as const satisfies readonly StatusPaciente[];
export const PROFISSIONAL_PODE_PARA = ["ativo", "pausa", "alta", "encerrou"] as const satisfies readonly StatusPaciente[];

export function profissionalPodeMudar(de: StatusPaciente, para: StatusPaciente): boolean {
  return (PROFISSIONAL_PODE_DE as readonly string[]).includes(de) && (PROFISSIONAL_PODE_PARA as readonly string[]).includes(para);
}

// Para usar um texto dentro de um padrão ilike sem que % e _ virem curinga.
export function escaparIlike(texto: string): string {
  return texto.replace(/[\\%_]/g, (caractere) => `\\${caractere}`);
}
