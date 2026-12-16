import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { COOKIE_SAIR_DAS_VAGAS, VAGAS_ENCERRADAS_LIGADO } from "@/lib/familia/config";
import { HOST_LOCAL } from "@/lib/host-local";
import { areaDaRota } from "@/lib/pacientes/acesso";
import { proxyDaArea } from "@/lib/pacientes/proxy-areas";
import { COOKIE_TESTE_PRUMO, HREF_PAINEL_PRUMO, programaPrumoFechado } from "@/lib/prumo/config";

const NOVENTA_DIAS_EM_SEGUNDOS = 90 * 24 * 60 * 60;

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/familia") return familia(request);
  if (pathname === "/familia/vagas") return familiaVagas(request);
  if (pathname === HREF_PAINEL_PRUMO || pathname.startsWith(`${HREF_PAINEL_PRUMO}/`)) return programaPrumo(request);

  // Admin e área do profissional (fila docs/pacientes/P1-fila.md, T06): sessão em cookie só nesses
  // caminhos. Ver lib/pacientes/proxy-areas.ts.
  const area = areaDaRota(pathname);
  if (area) return proxyDaArea(request, area);

  // "/" sempre leva pra /inicio, a entrada da Margem desde 07/10/2026 (juntou a /bem-vindo e a
  // /inicio). Redirecionar no servidor evita tela vazia e piscar. A query (UTMs) segue junto: o
  // Mixpanel lê da URL de destino. 308 (permanente) pro Google e o Bing tratarem /inicio como a
  // página principal, e não "/".
  const destino = request.nextUrl.clone();
  destino.pathname = "/inicio";
  return NextResponse.redirect(destino, 308);
}

// Fôlego com vagas encerradas (fila N14). A troca entre /familia e /familia/vagas fica aqui, e não nas
// páginas, porque ler searchParams ou cookies nelas (cacheComponents) as tiraria do estático.
// 307 (temporário): o Google continua tratando a /familia como o endereço do Fôlego. A query vai junto.
function familia(request: NextRequest) {
  if (!VAGAS_ENCERRADAS_LIGADO) return NextResponse.next();

  // Saída do time, mesmos atributos do cookie gravado no cliente (lib/familia/vagas.ts). Gravada também
  // aqui para não depender do JavaScript.
  const vagas = request.nextUrl.searchParams.get("vagas");
  if (vagas === "1") {
    const resposta = NextResponse.redirect(paraAsVagas(request), 307);
    gravarSaida(request, resposta, 0);
    return resposta;
  }
  if (vagas === "0") {
    const resposta = NextResponse.next();
    gravarSaida(request, resposta, NOVENTA_DIAS_EM_SEGUNDOS);
    return resposta;
  }
  if (request.cookies.has(COOKIE_SAIR_DAS_VAGAS)) return NextResponse.next();
  return NextResponse.redirect(paraAsVagas(request), 307);
}

// Com a chave desligada, a /familia/vagas leva de volta para a /familia.
function familiaVagas(request: NextRequest) {
  if (VAGAS_ENCERRADAS_LIGADO) return NextResponse.next();
  const destino = request.nextUrl.clone();
  destino.pathname = "/familia";
  return NextResponse.redirect(destino, 307);
}

// Programa do Prumo fechado em produção (fila P3, T01). O 404 sai daqui porque, com cacheComponents, o
// notFound() do layout só roda depois de a resposta começar, com status 200.
function programaPrumo(request: NextRequest) {
  if (!programaPrumoFechado() || request.cookies.get(COOKIE_TESTE_PRUMO)?.value === "1") return NextResponse.next();
  const destino = request.nextUrl.clone();
  destino.pathname = "/_not-found";
  return NextResponse.rewrite(destino, { status: 404 });
}

function paraAsVagas(request: NextRequest) {
  const destino = request.nextUrl.clone();
  destino.pathname = "/familia/vagas";
  return destino;
}

// max-age 0 apaga. Sem httpOnly: o cliente lê o cookie (emModoVagas).
function gravarSaida(request: NextRequest, resposta: NextResponse, maxAge: number) {
  resposta.cookies.set(COOKIE_SAIR_DAS_VAGAS, maxAge > 0 ? "1" : "", {
    path: "/",
    maxAge,
    sameSite: "lax",
    secure: !HOST_LOCAL.test(request.nextUrl.hostname),
  });
}

export const config = {
  matcher: ["/", "/familia", "/familia/vagas", "/admin", "/admin/:path*", "/profissional", "/profissional/:path*", "/prumo/programa", "/prumo/programa/:path*"],
};
