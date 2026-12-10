// Login por link no e-mail das áreas /admin e /profissional (fila docs/pacientes/P1-fila.md, T06).
// Usado pelos route handlers app/{admin,profissional}/entrar/link (POST) e .../retorno (GET).
//
// Envio: a resposta é sempre a mesma ({ ok: true }), exista o e-mail ou não. O Supabase só manda o link
// (e só cria o usuário em auth.users) para quem pode entrar: e-mail de ADMIN_EMAILS no admin, e-mail de
// um único cadastro ativo ou gratuito no profissional. Qualquer outro e-mail não chega ao Supabase.
// Fluxo PKCE: o code verifier fica no cookie da área, por isso o link tem de ser aberto no mesmo aparelho.
//
// Retorno: troca o código pela sessão (cookie da área). Admin com e-mail fora da lista sai e volta para o
// login. Profissional chama vincular_profissional() (migração 0068); sem cadastro, sai e vê o acesso
// negado.
//
// Nada de e-mail em log.

import { NextResponse, type NextRequest } from "next/server";
import { getServerClient } from "@/lib/supabase";
import {
  ACESSO_NEGADO,
  DEPOIS_DO_LOGIN,
  ENTRADA,
  areaAberta,
  emailsAdmin,
  escaparIlike,
  normalizarEmail,
  usuarioEhAdmin,
  type Area,
} from "./acesso";
import { clienteComBuffer } from "./cliente-sessao";

const SEM_INDICE = { "X-Robots-Tag": "noindex, nofollow" };

function naoEncontrado() {
  return new NextResponse(null, { status: 404, headers: SEM_INDICE });
}

// Mesmo critério de vincular_profissional(): e-mail em minúsculas, sem espaços nas pontas, status ativo
// ou gratuito e um cadastro só. O ilike com % acha o e-mail mesmo com espaço gravado nas pontas; a
// comparação exata é feita aqui.
async function cadastroQuePodeEntrar(email: string) {
  const supabase = getServerClient();
  if (!supabase) {
    console.error("[acesso] sem banco configurado");
    return false;
  }
  const { data, error } = await supabase
    .from("profissionais_cadastrados")
    .select("email")
    .in("status", ["ativo", "gratuito"])
    .ilike("email", `%${escaparIlike(email)}%`)
    .limit(10);
  if (error) {
    console.error("[acesso] consulta de cadastro falhou:", error.code ?? error.message);
    return false;
  }
  return (data ?? []).filter((linha) => normalizarEmail(linha.email) === email).length === 1;
}

export async function enviarLink(request: NextRequest, area: Area) {
  if (!areaAberta(area)) return naoEncontrado();
  const corpo = (await request.json().catch(() => null)) as { email?: unknown } | null;
  const email = normalizarEmail(corpo?.email);
  const resposta = NextResponse.json({ ok: true }, { headers: { ...SEM_INDICE, "Cache-Control": "no-store" } });
  if (!email) return resposta;

  const podeEntrar = area === "admin" ? emailsAdmin().includes(email) : await cadastroQuePodeEntrar(email);
  if (!podeEntrar) return resposta;

  const { supabase, aplicar } = clienteComBuffer(request, area);
  if (!supabase) {
    console.error("[acesso] sem chave pública do Supabase");
    return resposta;
  }
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${request.nextUrl.origin}${ENTRADA[area]}/retorno`, shouldCreateUser: true },
  });
  if (error) console.error(`[acesso] link de ${area} não enviado:`, error.status ?? "", error.code ?? error.message);
  return aplicar(resposta);
}

export async function retornoDoLink(request: NextRequest, area: Area) {
  if (!areaAberta(area)) return naoEncontrado();
  const ir = (caminho: string) => NextResponse.redirect(new URL(caminho, request.url));
  const { supabase, aplicar } = clienteComBuffer(request, area);
  const codigo = request.nextUrl.searchParams.get("code");
  if (!codigo || !supabase) return aplicar(ir(ENTRADA[area]));

  const { data, error } = await supabase.auth.exchangeCodeForSession(codigo);
  if (error || !data.user) {
    console.error(`[acesso] retorno de ${area} sem sessão:`, error?.code ?? error?.message ?? "sem usuário");
    return aplicar(ir(ENTRADA[area]));
  }

  if (area === "admin") {
    if (usuarioEhAdmin(data.user)) return aplicar(ir(DEPOIS_DO_LOGIN.admin));
    await supabase.auth.signOut({ scope: "local" });
    return aplicar(ir(ENTRADA.admin));
  }

  const { data: profissionalId, error: erroVinculo } = await supabase.rpc("vincular_profissional");
  if (erroVinculo) {
    console.error("[acesso] vincular_profissional falhou:", erroVinculo.code ?? erroVinculo.message);
    await supabase.auth.signOut({ scope: "local" });
    return aplicar(ir(ENTRADA.profissional));
  }
  if (typeof profissionalId !== "string") {
    await supabase.auth.signOut({ scope: "local" });
    return aplicar(ir(ACESSO_NEGADO));
  }
  return aplicar(ir(DEPOIS_DO_LOGIN.profissional));
}
