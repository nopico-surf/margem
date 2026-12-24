// Oferta e compra do programa para familiares (briefing 01). Lido pela tela e pelo servidor: a tela
// mostra estes valores, e a rota do Pix confere o que a tela mandou contra eles antes de chamar o Asaas.

export type PlanoFamilia = "programa" | "acompanhamento";

// Programa: a pessoa escolhe quanto pagar, uma vez só. O conteúdo é o mesmo em qualquer valor.
export const VALORES_PROGRAMA = [47, 67, 97, 127, 147] as const;
export const VALOR_SUGERIDO = 97;

// Com acompanhamento: o programa mais a primeira sessão com um profissional parceiro, pagos no mesmo
// Pix. A sessão segue a faixa do valor social dos psicólogos (ValorSessaoPsicologos): cinco atalhos de
// R$ 75 a R$ 250 e "Outro valor" dentro da faixa.
// Com acompanhamento, cada degrau custa 20% menos que o do programa (47, 67, 97, 127 e 147),
// arredondado para baixo (N13, T02). O sugerido é o degrau do meio.
export const VALORES_PROGRAMA_COM_ACOMPANHAMENTO = [37, 53, 77, 101, 117] as const;
export const VALOR_SUGERIDO_COM_ACOMPANHAMENTO = 77;

// O menor valor que o Fôlego oferece (o primeiro degrau com acompanhamento): é o começo da faixa onde a
// tela mostra o preço do Fôlego inteiro ("R$ 37 a R$ 147"), não de um plano só.
export const MENOR_VALOR_OFERECIDO = VALORES_PROGRAMA_COM_ACOMPANHAMENTO[0];

export function valorSugerido(plano: PlanoFamilia): number {
  return plano === "acompanhamento" ? VALOR_SUGERIDO_COM_ACOMPANHAMENTO : VALOR_SUGERIDO;
}

export function valoresDoPrograma(plano: PlanoFamilia): readonly number[] {
  return plano === "acompanhamento" ? VALORES_PROGRAMA_COM_ACOMPANHAMENTO : VALORES_PROGRAMA;
}
export const SESSAO_MINIMA = 75;
export const SESSAO_MAXIMA = 250;
export const VALORES_SESSAO = [75, 120, 160, 205, 250] as const;
export const SESSAO_SUGERIDA = 120;

// Prazo pra pedir o dinheiro de volta, contado da liberação do acesso (briefing 01b: 14 dias, o dobro
// do artigo 49 do CDC). Na tela, nunca com contador regressivo e nunca com "cancelar".
export const DIAS_PARA_DESISTIR = 14;

// [PENDÊNCIA DO FUNDADOR] Em quanto tempo a devolução cai, ex.: "2 dias úteis". Nulo: a frase
// "O valor volta pelo mesmo Pix em até..." aparece sem o prazo.
export const PRAZO_DEVOLUCAO: string | null = null;

// [PENDÊNCIA DO FUNDADOR] Em quanto tempo o pedido de acesso gratuito é respondido, ex.: "2 dias
// úteis". Nulo: a frase "A gente responde em até..." não aparece.
export const PRAZO_GRATUIDADE: string | null = null;

export type Compra = { plano: PlanoFamilia; valorPrograma: number; valorSessao: number | null; total: number };

export function valorDaSessaoValido(valor: unknown): valor is number {
  return typeof valor === "number" && Number.isInteger(valor) && valor >= SESSAO_MINIMA && valor <= SESSAO_MAXIMA;
}

export function montarCompra(plano: PlanoFamilia, valorPrograma: number, valorSessao: number | null): Compra {
  const sessao = plano === "acompanhamento" ? valorSessao : null;
  return { plano, valorPrograma, valorSessao: sessao, total: valorPrograma + (sessao ?? 0) };
}

// O que a tela mandou, conferido. Valores em reais inteiros.
export function validarCompra(entrada: unknown): Compra | null {
  if (!entrada || typeof entrada !== "object") return null;
  const { plano, valor, valorSessao } = entrada as Record<string, unknown>;
  if (plano !== "programa" && plano !== "acompanhamento") return null;
  // O valor do programa precisa estar na régua do plano enviado, senão a tela escolhe e o servidor
  // cobra outra coisa.
  if (!(valoresDoPrograma(plano) as readonly unknown[]).includes(valor)) return null;
  if (plano === "programa") return montarCompra("programa", valor as number, null);
  if (!valorDaSessaoValido(valorSessao)) return null;
  return montarCompra("acompanhamento", valor as number, valorSessao);
}

// Liberação semanal (briefing 01: a compra não pula a semana). O módulo 2 chega 7 dias depois do dia em
// que a pessoa começou o módulo 1 (iniciado_em), e cada seguinte, 7 dias depois do anterior, tenha ela
// terminado a semana ou não. Sem o módulo 1 começado, ainda não há data.
const SEMANA_MS = 7 * 24 * 60 * 60 * 1000;

export function dataDoModulo(numero: number, modulo1IniciadoEm: string | null): Date | null {
  if (numero <= 1) return new Date(0);
  if (!modulo1IniciadoEm) return null;
  const base = new Date(modulo1IniciadoEm).getTime();
  if (!Number.isFinite(base)) return null;
  return new Date(base + (numero - 1) * SEMANA_MS);
}

export function moduloChegou(numero: number, modulo1IniciadoEm: string | null, agora = Date.now()) {
  const data = dataDoModulo(numero, modulo1IniciadoEm);
  return data !== null && data.getTime() <= agora;
}

const DIA_MS = 24 * 60 * 60 * 1000;

// Ainda dentro do prazo pra pedir o dinheiro de volta.
export function podeDesistir(acessoLiberadoEm: string | null, agora = Date.now()) {
  if (!acessoLiberadoEm) return false;
  const liberado = new Date(acessoLiberadoEm).getTime();
  return Number.isFinite(liberado) && agora - liberado <= DIAS_PARA_DESISTIR * DIA_MS;
}

// Último dia do prazo, por extenso curto, no horário de Brasília: "25 de novembro".
export function fimDoPrazo(acessoLiberadoEm: string) {
  const fim = new Date(new Date(acessoLiberadoEm).getTime() + DIAS_PARA_DESISTIR * DIA_MS);
  return fim.toLocaleDateString("pt-BR", { day: "numeric", month: "long", timeZone: "America/Sao_Paulo" });
}
