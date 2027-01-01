import type { MouseEvent } from "react";

// Hoje, semanas, semana e leitura: link de botão e logo trocam de tela sem recarregar o site (01/01/2027: entrar e
// sair da semana levava mais de 1 s). As ferramentas continuam abrindo carregando de novo, para não voltarem com a
// tela de "salvo" guardada. Quem vem de fora do programa também carrega de novo, para o GTM da página anterior não
// ficar (lib/sem-medicao.ts).
const TELA = /^\/prumo\/programa(\/semanas|\/semana\/\d+|\/modulo\/\d+)?([?#]|$)/;

export const ehLinkDoPrograma = (href: string) => TELA.test(href);

export function aoTocarLinkDoPrograma(evento: MouseEvent<HTMLAnchorElement>, href: string) {
  if (evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey || evento.button !== 0) return;
  if (window.location.pathname.startsWith("/prumo/programa")) return;
  evento.preventDefault();
  window.location.assign(href);
}
