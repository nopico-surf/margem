import estilo from "@/lib/familia/avisos-estilo.json";
import { pararAvisos } from "@/lib/prumo/avisos";
import { HREF_PAINEL_PRUMO } from "@/lib/prumo/config";

// Link "toque aqui" do rodapé dos avisos (fila docs/prumo/P2-P4-fila.md, P3-T15): desliga o canal sem pedir login.
// O token é o do perfil (prumo_perfis.token_avisos), que só vai nos avisos da própria pessoa.
const TOKEN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function pagina(titulo: string, texto: string, status = 200) {
  const html =
    `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">` +
    `<meta name="robots" content="noindex"><title>${titulo}</title></head>` +
    `<body style="${estilo.paginaCorpo}">` +
    `<main style="${estilo.paginaMiolo}">` +
    `<h1 style="${estilo.paginaTitulo}">${titulo}</h1>` +
    `<p style="${estilo.paginaTexto}">${texto}</p>` +
    `<a href="${HREF_PAINEL_PRUMO}" style="${estilo.botao}">Abrir o programa</a>` +
    `</main></body></html>`;
  return new Response(html, { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token") ?? "";
  const canal = searchParams.get("canal");
  if (!TOKEN.test(token) || (canal !== "email" && canal !== "whatsapp")) {
    return pagina("Link inválido", "Esse link não funciona mais. Para desligar os avisos, use as configurações, dentro do programa.", 400);
  }
  const ok = await pararAvisos(token, canal);
  if (!ok) return pagina("Não deu para desligar agora", "Tente de novo daqui a pouco, ou use as configurações, dentro do programa.", 503);
  return pagina("Pronto", `Você não recebe mais estes avisos por ${canal === "email" ? "e-mail" : "WhatsApp"}. Para ligar de novo, use as configurações, dentro do programa.`);
}

// O "List-Unsubscribe-Post" (um toque, no próprio app de e-mail) chama com POST.
export async function POST(request: Request) {
  return GET(request);
}
