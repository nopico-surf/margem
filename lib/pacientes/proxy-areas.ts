// Parte do proxy.ts que cuida de /admin e /profissional (fila docs/pacientes/P1-fila.md, T06).
//
// - Área fechada (admin sem ADMIN_EMAILS, profissional com NEXT_PUBLIC_AREA_PROFISSIONAL desligada): 404.
// - Tela de entrar e as rotas dela (link e retorno): passam sem sessão.
// - Resto: renova a sessão do cookie da área. /admin sem sessão ou com e-mail fora de ADMIN_EMAILS volta
//   para /admin/entrar; /profissional sem sessão volta para /profissional/entrar (o cadastro ligado é
//   conferido na página, por exigirProfissional).
// Toda resposta das duas áreas leva X-Robots-Tag noindex.
//
// O proxy é a primeira barreira, não a única: páginas e rotas das áreas chamam exigirAdmin ou
// exigirProfissional (lib/pacientes/sessao.ts).

import { NextResponse, type NextRequest } from "next/server";
import { ENTRADA, areaAberta, ehEntrada, usuarioEhAdmin, type Area } from "./acesso";
import { clienteComBuffer } from "./cliente-sessao";

const SEM_INDICE = { "X-Robots-Tag": "noindex, nofollow" };

export async function proxyDaArea(request: NextRequest, area: Area) {
  if (!areaAberta(area)) return new NextResponse(null, { status: 404, headers: SEM_INDICE });

  if (ehEntrada(request.nextUrl.pathname, area)) {
    const resposta = NextResponse.next();
    resposta.headers.set("X-Robots-Tag", SEM_INDICE["X-Robots-Tag"]);
    return resposta;
  }

  const { supabase, aplicar } = clienteComBuffer(request, area);
  const entrada = new URL(ENTRADA[area], request.url);
  if (!supabase) return aplicar(NextResponse.redirect(entrada));

  const { data } = await supabase.auth.getUser();
  const liberado = area === "admin" ? usuarioEhAdmin(data.user) : data.user !== null;
  if (!liberado) return aplicar(NextResponse.redirect(entrada));
  return aplicar(NextResponse.next({ request }));
}
