// Cliente do Supabase com a sessão em cookie das áreas /admin e /profissional (fila
// docs/pacientes/P1-fila.md, T06), com @supabase/ssr. Só servidor. Sem next/headers nem lib/supabase,
// para o proxy poder importar.
//
// Cada área tem os próprios cookies (COOKIE_AREA), gravados com path da área, httpOnly (o JavaScript da
// página não lê) e secure. Nenhum cliente do navegador usa essa sessão. O login do Fôlego continua no
// localStorage (lib/familia/auth-cliente.ts, chave margem-familia-auth) e não é tocado.
//
// Consequência do path: rota de API das áreas tem de morar debaixo de /admin ou /profissional (ex.:
// app/admin/.../route.ts), ou ser Server Function chamada de uma tela delas. Em /api/* o navegador não
// manda o cookie.

import { createServerClient, type CookieOptions } from "@supabase/ssr";
import type { NextRequest, NextResponse } from "next/server";
import { CAMINHO_AREA, COOKIE_AREA, type Area } from "./acesso";

export type CookieLido = { name: string; value: string };
export type CookieParaGravar = { name: string; value: string; options: CookieOptions };

function opcoesDaArea(area: Area): CookieOptions {
  return { path: CAMINHO_AREA[area], httpOnly: true, sameSite: "lax", secure: true };
}

export function criarClienteDaArea(
  area: Area,
  lerTodos: () => CookieLido[],
  gravarTodos: (lista: CookieParaGravar[], cabecalhos: Record<string, string>) => void,
) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !chave) return null;
  const nome = COOKIE_AREA[area];
  const opcoes = opcoesDaArea(area);
  return createServerClient(url, chave, {
    cookieOptions: { name: nome, ...opcoes },
    cookies: {
      // Só os cookies desta área, mesmo que outro chegue junto.
      getAll: () => lerTodos().filter((cookie) => cookie.name.startsWith(nome)),
      setAll: (lista, cabecalhos) => {
        gravarTodos(
          lista.map(({ name, value, options }) => {
            const resto: CookieOptions & { name?: string } = { ...options };
            delete resto.name;
            return { name, value, options: { ...resto, ...opcoes } };
          }),
          cabecalhos,
        );
      },
    },
  });
}

// Proxy e route handlers: lê os cookies da requisição e guarda o que o Supabase quiser gravar, para
// aplicar na resposta que for devolvida (redirect ou next). Atualiza também os cookies da requisição,
// para a página que vem depois do proxy já ler a sessão renovada.
export function clienteComBuffer(request: NextRequest, area: Area) {
  const paraGravar: CookieParaGravar[] = [];
  let cabecalhos: Record<string, string> = {};
  const supabase = criarClienteDaArea(
    area,
    () => request.cookies.getAll(),
    (lista, novos) => {
      for (const cookie of lista) {
        request.cookies.set(cookie.name, cookie.value);
        paraGravar.push(cookie);
      }
      cabecalhos = { ...cabecalhos, ...novos };
    },
  );
  function aplicar<T extends NextResponse>(resposta: T): T {
    for (const { name, value, options } of paraGravar) resposta.cookies.set(name, value, options);
    for (const [chave, valor] of Object.entries(cabecalhos)) resposta.headers.set(chave, valor);
    resposta.headers.set("X-Robots-Tag", "noindex, nofollow");
    return resposta;
  }
  return { supabase, aplicar };
}
