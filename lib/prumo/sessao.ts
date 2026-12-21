import { rotuloDaOpcao, ROTULO_SUBSTANCIA, type Respostas, type ValorSubstancia } from "./diagnostico";
import type { GuardadoNoAparelho } from "./plano-vontade";

// Primeira sessão paga do Prumo com psicólogo parceiro (fila docs/prumo/P2-P4-fila.md, P4-T03). Regras puras, sem
// banco e sem tela, para o teste rodar direto no Node (scripts/prumo-sessao-paga.test.mjs). Os e-mails nunca citam
// o programa, uso, substância, aposta nem o diagnóstico, e o do profissional nunca leva nome nem contato da pessoa.

export function reais(valor: number) {
  return Number.isInteger(valor) ? String(valor) : valor.toFixed(2).replace(".", ",");
}

export function emailParaMargem({ profissional, valor, primeiroNome, whatsapp }: { profissional: string; valor: number; primeiroNome: string; whatsapp: string }) {
  return {
    assunto: `Primeira sessão paga: ${profissional}`,
    paragrafos: [
      `Uma pessoa de um programa da Margem escolheu ${profissional} para a primeira sessão, que já está paga. Valor da sessão: R$ ${reais(valor)}. Primeiro nome: ${primeiroNome}. WhatsApp: ${whatsapp}. Combine o horário pela central de agendamento.`,
    ],
  };
}

export function emailParaProfissional({ valor }: { valor: number }) {
  return {
    assunto: "Você recebeu uma sessão paga pela Margem",
    paragrafos: [
      `Uma pessoa de um programa da Margem escolheu você para a primeira sessão. A sessão já está paga, no valor de R$ ${reais(valor)}, e o repasse é feito pela Margem. A central de agendamento vai combinar o horário com você e com a pessoa.`,
    ],
  };
}

const WHATSAPP_CENTRAL = "5511966289223";

// Mensagem que a pessoa manda à central: sem o nome do programa.
export function hrefCentralPrumo(nomeDoProfissional: string) {
  const texto = `Olá! Escolhi ${nomeDoProfissional} para a minha primeira sessão, que já está paga. Podemos combinar o horário?`;
  return `https://wa.me/${WHATSAPP_CENTRAL}?text=${encodeURIComponent(texto)}`;
}

export const TEXTOS_SESSAO_PRUMO = {
  // Tela da sessão (nível 1, só com autolesao_alerta ou abstinencia_alerta).
  nivel1: "Na sua situação, o psicólogo pode indicar também um atendimento presencial ou com [médico](#profissionais:psiquiatra). Isso é cuidado, não recusa.",
  // Menores de 18 anos [PENDÊNCIA JURÍDICA].
  menores: "Se você tem menos de 18 anos, conte isso ao psicólogo no primeiro contato: em alguns casos, a sessão precisa de um adulto responsável.",
  baixarResumo: "Baixar meu resumo para mostrar ao psicólogo",
  // O que a Margem faz depois da escolha.
  depois: (primeiroNome: string) =>
    `A gente avisou ${primeiroNome}. A central de agendamento da Margem vai chamar você no WhatsApp para combinar o horário.`,
};

function lista(valores: readonly string[] | undefined, chave: keyof Respostas) {
  return (valores ?? []).map((valor) => rotuloDaOpcao(chave, valor)).join(", ");
}

// O resumo para mostrar ao psicólogo (item 5 da fila): meta, mapa do uso e plano para a vontade, em texto, montado
// no aparelho a partir do que já está nele (as respostas e o plano guardado). Sem as respostas de segurança, que
// ficam só com a pessoa. A pessoa decide se mostra. Seção sem dado fica de fora.
export function montarResumo(respostas: Respostas | null, guardado: GuardadoNoAparelho | null): string {
  const secoes: string[] = [];

  if (respostas?.objetivo) secoes.push(`Meta\n${rotuloDaOpcao("objetivo", respostas.objetivo)}`);

  const mapa: string[] = [];
  const substancias = [...(respostas?.substancias ?? []), ...(respostas?.tipo_remedio ?? []), ...(respostas?.qual_droga ?? [])] as ValorSubstancia[];
  if (substancias.length) mapa.push(`Substâncias: ${substancias.map((valor) => ROTULO_SUBSTANCIA[valor] ?? valor).join("; ")}`);
  if (respostas?.frequencia) mapa.push(`Frequência: ${rotuloDaOpcao("frequencia", respostas.frequencia)}`);
  if (respostas?.tempo) mapa.push(`Há quanto tempo: ${rotuloDaOpcao("tempo", respostas.tempo)}`);
  if (respostas?.gatilhos?.length) mapa.push(`O que pesa na vontade: ${lista(respostas.gatilhos, "gatilhos")}`);
  if (respostas?.ganho) mapa.push(`O que a pessoa ganha: ${rotuloDaOpcao("ganho", respostas.ganho)}`);
  if (respostas?.custos?.length) mapa.push(`O que pesou: ${lista(respostas.custos, "custos")}`);
  if (respostas?.tentativas) mapa.push(`Tentativas anteriores: ${rotuloDaOpcao("tentativas", respostas.tentativas)}`);
  if (mapa.length) secoes.push(`Mapa do uso\n${mapa.join("\n")}`);

  const plano = guardado?.plano;
  const vontade: string[] = [];
  if (plano?.quando) vontade.push(`Quando a vontade vem: ${plano.quando}`);
  if (plano?.na_hora.length) vontade.push(`Nos primeiros 15 minutos:\n${plano.na_hora.map((item) => `- ${item}`).join("\n")}`);
  if (guardado?.gatilho) vontade.push(`${guardado.gatilho.titulo}: ${guardado.gatilho.plano}`);
  if (plano?.contatos.length) vontade.push(`Quem chamar: ${plano.contatos.map((contato) => [contato.nome, contato.telefone].filter(Boolean).join(" ")).join("; ")}`);
  if (plano?.motivo) vontade.push(`Motivo: ${plano.motivo}`);
  if (plano?.frase) vontade.push(`Frase: ${plano.frase}`);
  if (vontade.length) secoes.push(`Plano para a vontade\n${vontade.join("\n")}`);

  return secoes.join("\n\n");
}
