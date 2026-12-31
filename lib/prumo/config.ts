// Prumo: programa de 8 semanas para quem quer mudar a relação com o uso (desenho em
// docs/prumo/prumo-desenho.md, fila docs/prumo/P1-fila.md).

// Nome provisório. Trocar aqui e na pasta app/prumo [PENDÊNCIA DO FUNDADOR].
export const NOME_PRUMO = "Prumo";

// Ligada em 11/12/2026. Desligada, toda rota /prumo dá 404 em produção (no localhost e nos previews abre normal).
export const PRUMO_NO_AR = true;

// Grupo do WhatsApp do Prumo (decisão do fundador em 11/12/2026, no lugar do canal da fila). Em grupo, quem
// entra vê o número das outras pessoas: por isso nenhuma tela promete sigilo do número.
// O aviso abaixo do botão (fila P1c, T04) saiu em 18/12/2026, por decisão do fundador.
export const URL_CANAL_WHATSAPP_PRUMO = "https://chat.whatsapp.com/DmU0NSD4D7B2WLvo6A0dyK";

if (PRUMO_NO_AR && !URL_CANAL_WHATSAPP_PRUMO) {
  throw new Error("PRUMO_NO_AR ligado sem URL_CANAL_WHATSAPP_PRUMO: cole o link do canal antes de ligar.");
}

export const HREF_LP_PRUMO = "/prumo";

// Prumo gratuito desde 31/12/2026: quem entra com login ganha o acesso, o Pix do programa não é mais gerado e o
// checkout leva para a entrada do programa. O webhook continua, para Pix antigos e estornos.
export const PRUMO_GRATUITO: boolean = true;
export const HREF_COMECAR_PRUMO = "/prumo/programa/comecar";

// Vagas do Prumo (fila P4). Desligada: LP e resultado mostram "Vagas encerradas" (VagasPrumo). Ligada: a
// oferta (OfertaPrumo) e o checkout. ?vagas=1 abre a oferta neste navegador para testar; ?vagas=0 volta.
export const PRUMO_VAGAS_ABERTAS: boolean = true;
export const COOKIE_TESTE_VAGAS_PRUMO = "margem-prumo-vagas-teste";

// Programa logado (fila P3). Desligado: em produção, /prumo/programa dá 404, salvo para contas de teste
// (PRUMO_TESTADORES). /prumo/conta fica aberta mesmo assim: é nela (na volta do login, /prumo/conta/retorno)
// que a conta de teste ganha o cookie que abre o programa. Liga junto com as vagas, na P4-T06.
export const PRUMO_PROGRAMA_LIGADO: boolean = true;
export const HREF_PAINEL_PRUMO = "/prumo/programa";

// Dúvidas (/prumo/programa/duvidas): respostas curtas escritas a partir dos módulos e de pesquisa (revisadas contra
// os módulos 2, 3 e 8 em 21/12/2026, ligada na mesma data). Desligada, a tela dá 404 em produção e o item some das
// Ferramentas.
export const PRUMO_DUVIDAS_LIGADO: boolean = true;
export const HREF_DUVIDAS_PRUMO = "/prumo/programa/duvidas";
export function duvidasPrumoFechadas() {
  return !PRUMO_DUVIDAS_LIGADO && process.env.VERCEL_ENV === "production";
}
// Login do programa (decisão do fundador de 14/12/2026): link no e-mail, Google e Facebook. A conta
// anônima (entrarSemLogin) fica só na parte sem programa. Sessão própria do Prumo (margem-prumo-auth, P1c-T02).
export const PROVEDORES_PRUMO: Array<{ id: "google" | "facebook"; rotulo: string }> = [
  { id: "google", rotulo: "Entrar com Google" },
  { id: "facebook", rotulo: "Entrar com Facebook" },
];
// O Facebook só aparece com NEXT_PUBLIC_PRUMO_FACEBOOK=1 (provedor ligado no Supabase, P3-T03): sem ele, o
// botão some e o resto funciona.
export function provedoresPrumo() {
  return PROVEDORES_PRUMO.filter((provedor) => provedor.id !== "facebook" || process.env.NEXT_PUBLIC_PRUMO_FACEBOOK === "1");
}
export const LOGIN_POR_EMAIL_PRUMO = true;
// Limite de pedidos de link por e-mail (contra abuso). O limite que vale de verdade é o do Supabase (Auth >
// Rate Limits); este é o da rota, que responde igual com ou sem envio.
export const LIMITE_LINKS_POR_HORA_PRUMO = 3;
// Pix gerados sem login, por e-mail e por aparelho (IP), em uma hora.
export const LIMITE_PIX_POR_HORA_PRUMO = 10;

// Contato humano breve nas semanas 1 e 3 (fila P3, T15) [PENDÊNCIA DO FUNDADOR]. Desligado, o interruptor não
// aparece nas configurações e a rota não aceita ligar.
export const PRUMO_CONTATO_HUMANO_LIGADO: boolean = false;

// Cookie que abre o programa em produção com a chave desligada: gravado quando a conta é de teste (P3-T03).
export const COOKIE_TESTE_PRUMO = "margem-prumo-teste";

// Textos aceitos na primeira entrada do programa (/prumo/programa/comecar, P3-T03). Ficam gravados junto com a
// data (prumo_perfis). Mudar o texto aqui não muda o que já foi aceito.
// [PENDÊNCIA DO FUNDADOR: validar com assessoria jurídica]
export const TEXTO_CONSENTIMENTO_DADOS_PRUMO =
  "Concordo que a Margem guarde o que eu responder e registrar no Prumo para montar o meu programa. Só eu vejo, e posso baixar ou apagar tudo quando quiser.";
export const TEXTO_CONSENTIMENTO_IA_PRUMO =
  "Quero usar o treino de conversa com inteligência artificial. O que eu escrever no treino é processado pelo Google, em parte fora do Brasil, e não fica guardado.";
export const TEXTO_CONSENTIMENTO_COMUNICACOES_PRUMO = "Quero receber conteúdos e novidades da Margem por e-mail.";
// Caixa 4, só com PRUMO_CONTATO_HUMANO_LIGADO (P3-T15). Opcional e desmarcada.
export const TEXTO_CONSENTIMENTO_CONTATO_HUMANO_PRUMO =
  "Quero receber uma mensagem de uma pessoa da equipe da Margem na primeira e na terceira semana, para saber como está indo.";

// As respostas do diagnóstico ficam no aparelho, nesta chave do localStorage, e o resultado é montado a partir
// delas. Para o servidor, só a estatística sem nada da pessoa, ao fechar o diagnóstico (fila P1b, T01).
export const CHAVE_RESPOSTAS_PRUMO = "margem-prumo-respostas";

// Marca (um resumo, não as respostas) de que a estatística destas respostas já foi enviada: fechar de novo com
// as mesmas respostas não manda outra. Sai junto com as respostas quando a pessoa apaga.
export const CHAVE_ESTATISTICA_PRUMO = "margem-prumo-estatistica-enviada";

// Contagem agregada e anônima do diagnóstico (migração 0071, rota /api/prumo/agregado). Desligada até o
// aceite estar na tela e o jurídico revisar o texto; desligada, nada é enviado nem gravado.
export const PRUMO_AGREGADO_LIGADO = false;

// Só servidor (process.env.VERCEL_ENV não chega ao navegador).
export function prumoVisivel() {
  return PRUMO_NO_AR || process.env.VERCEL_ENV !== "production";
}

// Só servidor. Com a chave desligada, o programa não existe em produção (o cookie de teste é conferido por quem
// chama: proxy.ts e app/prumo/programa/layout.tsx).
export function programaPrumoFechado() {
  return !PRUMO_PROGRAMA_LIGADO && process.env.VERCEL_ENV === "production";
}
