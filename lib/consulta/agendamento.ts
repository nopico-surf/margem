// Agendamento pelo site (/agendar/<slug>): a pessoa indica dias e horários, paga pelo mesmo Pix do /pagar
// e só então recebe o WhatsApp do profissional, com a mensagem pronta. Os dias e horários são uma
// estimativa e ficam só no aparelho e na mensagem, nunca no banco.
//
// Sem import nenhum: roda no navegador e no servidor.

// Psicologia é sessão, psiquiatria é consulta (docs/expressoes.md). As duas palavras são femininas.
export function nomeDoAtendimento(especialidade: string) {
  return especialidade === "psiquiatra" ? "consulta" : "sessão";
}

export const DIAS_DO_AGENDAMENTO = [
  { id: "seg", curto: "Seg", nome: "Segunda" },
  { id: "ter", curto: "Ter", nome: "Terça" },
  { id: "qua", curto: "Qua", nome: "Quarta" },
  { id: "qui", curto: "Qui", nome: "Quinta" },
  { id: "sex", curto: "Sex", nome: "Sexta" },
  { id: "sab", curto: "Sáb", nome: "Sábado" },
] as const;

export type DiaDoAgendamento = (typeof DIAS_DO_AGENDAMENTO)[number]["id"];

export const HORAS_DO_AGENDAMENTO = [8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21] as const;

export const MINIMO_DE_DIAS = 3;

// Cada dia escolhido com os horários dele. Dia sem horário ainda não conta.
export type Disponibilidade = Partial<Record<DiaDoAgendamento, number[]>>;

export function diasCompletos(disponibilidade: Disponibilidade) {
  return DIAS_DO_AGENDAMENTO.filter((dia) => (disponibilidade[dia.id]?.length ?? 0) > 0).length;
}

function juntar(horas: number[]) {
  const textos = [...horas].sort((a, b) => a - b).map((hora) => `${hora}h`);
  return textos.length > 1 ? `${textos.slice(0, -1).join(", ")} e ${textos[textos.length - 1]}` : textos[0];
}

export function linhasDaDisponibilidade(disponibilidade: Disponibilidade) {
  return DIAS_DO_AGENDAMENTO.filter((dia) => (disponibilidade[dia.id]?.length ?? 0) > 0).map(
    (dia) => `${dia.nome}: ${juntar(disponibilidade[dia.id]!)}`,
  );
}

// O código que a pessoa manda e que o profissional recebe no aviso de pagamento.
export function codigoDoPagamento(pagamentoId: string) {
  return pagamentoId.slice(0, 8).toUpperCase();
}

export type ContatoDoAgendamento = { telefone: string; valorCentavos: number; pagoEm: string | null };

export function mensagemDoAgendamento(dados: {
  profissional: string;
  especialidade: string;
  familiar: boolean;
  disponibilidade: Disponibilidade;
  pagamentoId: string;
  contato: ContatoDoAgendamento;
  nome: string;
}) {
  const atendimento = nomeDoAtendimento(dados.especialidade);
  const abertura = dados.familiar
    ? `Oi, ${dados.profissional.split(" ")[0]}! Escolhi você na Margem. Estou no programa para familiares e queria agendar uma ${atendimento} para mim.`
    : `Oi, ${dados.profissional.split(" ")[0]}! Escolhi você na Margem e queria agendar minha ${atendimento}.`;
  const valor = (dados.contato.valorCentavos / 100).toLocaleString("pt-BR", { maximumFractionDigits: 2 });
  const data = dados.contato.pagoEm
    ? `, em ${new Date(dados.contato.pagoEm).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "America/Sao_Paulo" })}`
    : "";
  const linhas = linhasDaDisponibilidade(dados.disponibilidade);
  return [
    abertura,
    "",
    "Os dias e horários que funcionam melhor pra mim são:",
    ...linhas,
    "",
    `Já paguei a ${atendimento}: R$ ${valor}${data}. Código ${codigoDoPagamento(dados.pagamentoId)}.`,
    ...(dados.nome ? [`Meu nome é ${dados.nome}.`] : []),
  ].join("\n");
}

// Primeira sessão já paga pelo programa (Prumo e Fôlego): a pessoa manda direto ao psicólogo.
export function mensagemDaPrimeiraSessao(profissional: string, disponibilidade: Disponibilidade, programa?: string) {
  return [
    `Olá, ${profissional.split(" ")[0]}! Escolhi você${programa ? ` no ${programa}` : ""} para a minha primeira sessão, que já está paga.`,
    "",
    "Os dias e horários que funcionam melhor pra mim são:",
    ...linhasDaDisponibilidade(disponibilidade),
  ].join("\n");
}
