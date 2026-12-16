import { avisoAbstinencia, avisoPassouMal, diagnosticoAbreResultado, nivelAutolesao, sanitizarRespostas, type Respostas } from "./diagnostico";

// Perfil do programa (prumo_perfis, P3-T03). Regras puras, sem banco, para o teste rodar direto no Node.

// Respostas que chegam do aparelho no aceite: só chaves e valores conhecidos, e só o diagnóstico que abre o
// resultado (o mesmo critério do resultado e do contato). Incompleto vira null e nada é gravado.
export function respostasDoAparelho(entrada: unknown): Respostas | null {
  const respostas = sanitizarRespostas(entrada);
  return diagnosticoAbreResultado(respostas) ? respostas : null;
}

// Alertas que as respostas ligam. A autolesão com qualquer frequência; a abstinência só com o aviso forte (regra
// da P1c-T07, item 2, a mesma do resultado: nunca opioide sozinho); o "passou mal" com o aviso do resultado.
export type AlertasDoPerfil = { autolesao_alerta: boolean; abstinencia_alerta: boolean; passou_mal_alerta: boolean };

export function alertasDasRespostas(respostas: Respostas): AlertasDoPerfil {
  return {
    autolesao_alerta: nivelAutolesao(respostas) !== null,
    abstinencia_alerta: avisoAbstinencia(respostas) === "alcool_remedios",
    passou_mal_alerta: avisoPassouMal(respostas),
  };
}

// As respostas só ligam alertas, nunca desligam: um alerta ligado depois (pelo check-in ou pelo "Se escorregar")
// continua ligado quando as respostas chegam mais tarde.
export function alertasParaLigar(respostas: Respostas, agora: string): Partial<AlertasDoPerfil & { autolesao_alerta_em: string }> {
  const alertas = alertasDasRespostas(respostas);
  const ligar: Partial<AlertasDoPerfil & { autolesao_alerta_em: string }> = {};
  if (alertas.autolesao_alerta) Object.assign(ligar, { autolesao_alerta: true, autolesao_alerta_em: agora });
  if (alertas.abstinencia_alerta) ligar.abstinencia_alerta = true;
  if (alertas.passou_mal_alerta) ligar.passou_mal_alerta = true;
  return ligar;
}

// Para onde ir depois de entrar: só caminhos do próprio Prumo (nunca outro site nem "//").
export function voltaValida(volta: unknown): string | null {
  if (typeof volta !== "string") return null;
  return /^\/prumo(\/[A-Za-z0-9\-/]*)?(\?[A-Za-z0-9=&\-]*)?$/.test(volta) && !volta.startsWith("//") ? volta : null;
}
