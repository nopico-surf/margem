// De qual botão a pessoa veio para o cadastro do Prumo (31/12/2026). Grava em prumo_contatos.entrada.
export const ENTRADAS_PRUMO = [
  "diagnostico",
  "pagina_topo",
  "pagina_meio",
  "pagina_rodape",
  "pagina_valor",
  "resultado",
  "previa",
  "link_antigo",
  "entrar",
] as const;
export type EntradaPrumo = (typeof ENTRADAS_PRUMO)[number];

export const ehEntradaPrumo = (valor: unknown): valor is EntradaPrumo => ENTRADAS_PRUMO.includes(valor as EntradaPrumo);

// Quem vê o programa sem conta (lib/prumo/visitante.ts). O Supabase nunca cria este id.
export const ID_VISITANTE = "00000000-0000-0000-0000-000000000000";

export const HREF_CADASTRO_PRUMO = "/prumo/entrar?para=programa";
// O "Começar o programa" abre o cadastro, levando o nome do botão.
export const hrefComecar = (de: EntradaPrumo) => `${HREF_CADASTRO_PRUMO}&de=${de}`;

const CHAVE_ENTRADA = "margem-prumo-entrada";

export function guardarEntradaPrumo(de: unknown) {
  if (!ehEntradaPrumo(de)) return;
  try {
    window.localStorage.setItem(CHAVE_ENTRADA, de);
  } catch {}
}

export function lerEntradaPrumo(): EntradaPrumo | null {
  try {
    const valor = window.localStorage.getItem(CHAVE_ENTRADA);
    return ehEntradaPrumo(valor) ? valor : null;
  } catch {
    return null;
  }
}
