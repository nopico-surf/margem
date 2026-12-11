// Quem está logado nas áreas /admin e /profissional (fila docs/pacientes/P1-fila.md, T06), para Server
// Components, Server Functions e route handlers das áreas. O proxy já confere e renova a sessão antes
// (lib/pacientes/proxy-areas.ts), mas a conferência daqui é a que vale: o proxy vale só como primeira barreira.

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getServerClient } from "@/lib/supabase";
import { ACESSO_NEGADO, AREA_PROFISSIONAL_LIGADA, ENTRADA, areaAberta, usuarioEhAdmin, type Area } from "./acesso";
import { criarClienteDaArea } from "./cliente-sessao";

// Em Server Component o Next não deixa gravar cookie: a sessão já chega renovada pelo proxy, e a falha
// de gravação é ignorada. Em Server Function e route handler a gravação vale.
async function clienteDaPagina(area: Area) {
  const loja = await cookies();
  return criarClienteDaArea(
    area,
    () => loja.getAll(),
    (lista) => {
      try {
        for (const { name, value, options } of lista) loja.set(name, value, options);
      } catch {}
    },
  );
}

// Admin logado, com o cliente da service role (as rotas /admin leem e escrevem sem RLS). null sem
// sessão, com e-mail fora de ADMIN_EMAILS ou com a área fechada (ADMIN_EMAILS vazio).
export async function adminDaSessao() {
  if (!areaAberta("admin")) return null;
  const sessao = await clienteDaPagina("admin");
  if (!sessao) return null;
  const { data } = await sessao.auth.getUser();
  if (!data.user || !usuarioEhAdmin(data.user)) return null;
  const supabase = getServerClient();
  if (!supabase) return null;
  return { usuarioId: data.user.id, supabase };
}

export async function exigirAdmin() {
  const admin = await adminDaSessao();
  if (!admin) redirect(ENTRADA.admin);
  return admin;
}

// Profissional logado, com o cliente da sessão dele (anon key mais o token: as policies da 0068 limitam o
// que ele lê, e a única escrita é a função profissional_mudar_status). profissionalId é null quando a
// sessão existe mas não há cadastro ativo ou gratuito ligado a ela.
export async function profissionalDaSessao() {
  if (!AREA_PROFISSIONAL_LIGADA) return null;
  const supabase = await clienteDaPagina("profissional");
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const { data: id, error } = await supabase.rpc("profissional_logado_id");
  const profissionalId = !error && typeof id === "string" ? id : null;
  return { usuarioId: data.user.id, profissionalId, supabase };
}

export async function exigirProfissional() {
  const sessao = await profissionalDaSessao();
  if (!sessao) redirect(ENTRADA.profissional);
  if (!sessao.profissionalId) redirect(ACESSO_NEGADO);
  return { ...sessao, profissionalId: sessao.profissionalId };
}

// Encerra a sessão só neste aparelho (apaga os cookies da área) e volta para a tela de entrar. Só em
// Server Function ou route handler, onde a gravação de cookie vale.
export async function sairDaArea(area: Area): Promise<never> {
  const sessao = await clienteDaPagina(area);
  await sessao?.auth.signOut({ scope: "local" });
  redirect(ENTRADA[area]);
}
