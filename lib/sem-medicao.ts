// Rotas onde nenhuma ferramenta de medição carrega (Mixpanel, GTM e o que vem por ele: GA, Meta e
// Clarity): a página de pagamento do profissional (/plano), a do paciente pagar a consulta (/pagar) e
// a do profissional cadastrar onde recebe (/receber). O pagamento nunca se liga à sessão da conversa,
// e o endereço do /pagar leva o nome do profissional: a Meta não pode saber quem paga qual psiquiatra.
// Ver docs/apoio-telas.md.
// O agendamento pelo site (/agendar/<slug>) termina no mesmo pagamento e fica sem medição também.
// Também o admin (/admin) e a área do profissional (/profissional), que mostram nome e contato de
// pacientes (fila docs/pacientes/P1-fila.md, T06). "/profissionais" (lista pública) continua medida.
export const ROTA_SEM_MEDICAO = /^\/(plano|pagar|agendar|receber|admin|profissional)(\/|$)/;

// Telas do Prumo que mostram as respostas ou o contato da pessoa (nome, e-mail e WhatsApp em /prumo/entrar): sem o GTM (e o Clarity e o pixel que vêm por ele).
// A de cuidados entra porque mostra só as substâncias marcadas, o que já diz o que a pessoa respondeu.
// O Mixpanel continua, só com os eventos "prumo_", que não levam resposta (lib/mixpanel.ts), e com o
// pagina_visualizada no funil do anúncio (ROTA_DO_FUNIL).
// No programa e no checkout do Prumo também: nada de GTM, e o Mixpanel só com eventos prumo_. A /prumo/conta-apagada
// entra porque o endereço diz que a pessoa tinha conta no programa.
export const ROTA_COM_RESPOSTAS = /^\/prumo\/(diagnostico|entrar|resultado|cuidados|programa|conta|conta-apagada|checkout)(\/|$)/;

// Diagnóstico, contato e resultado: o pagina_visualizada também conta, só com a rota e o tema. O programa fica
// de fora, porque o endereço (ex.: /prumo/programa/escorregar) já diria algo da pessoa.
export const ROTA_DO_FUNIL = /^\/prumo\/(diagnostico|entrar|resultado)\/?$/;

// Quem chega nessas telas navegando de uma página com o GTM continua no mesmo documento, e as tags
// seguiriam vendo a tela: recarrega pra abrir sem ele.
export function recarregarSemGtm() {
  if (!document.querySelector('script[src*="googletagmanager.com/gtm.js"]')) return false;
  window.location.reload();
  return true;
}
