import { checkinPendente, faixaDoPhq, ITENS_PHQ, OPCOES_PHQ, OPCOES_SEGURANCA, sanitizarPhq, segurancaValida, TEXTO_POR_FAIXA, TEXTOS_CHECKIN, type FaixaPhq, type Seguranca } from "../familia/checkin";
import { IDS_DIAS, segundaDaSemana, type Dia } from "../familia/escala";
import { usaSubstancia, type Familia, type Respostas } from "./diagnostico";
import { PERGUNTA_CORPO } from "./familias";

// Check-in semanal do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T14). Regras puras, sem banco e sem tela, para o
// teste rodar direto no Node (scripts/prumo-checkin.test.mjs). A pendência, o PHQ-4 e a pergunta de segurança são
// os do Fôlego (lib/familia/checkin.ts), sem mudança. Nível 1: revisão clínica antes da P4. Os textos ficam
// aqui, exatamente como na fila. Na tela nunca aparece escore, "escala validada" nem rótulo clínico, e nada
// daqui vai para o Mixpanel (só o prumo_checkin_concluido, sem propriedade).

export { checkinPendente, faixaDoPhq, ITENS_PHQ, OPCOES_PHQ, OPCOES_SEGURANCA, TEXTO_POR_FAIXA, TEXTOS_CHECKIN, type FaixaPhq, type Seguranca };

export type Vontade = "nenhuma" | "alguns" | "quase_todos";
export type Confianca = "pouca" | "alguma" | "bastante" | "total";
export type CorpoReagiu = "nao" | "sim" | "nao_fiquei_sem";
export type PassouMal = "nao" | "sim";

type Opcao<V extends string> = { id: V; rotulo: string };

// Dizem para onde cada escala cresce (21/12/2026).
export const DIRECAO_VONTADE_CHECKIN = "Da menor para a maior frequência";
export const DIRECAO_CONFIANCA = "Da menor para a maior confiança";

export const OPCOES_VONTADE: Opcao<Vontade>[] = [
  { id: "nenhuma", rotulo: "Em nenhum dia" },
  { id: "alguns", rotulo: "Em alguns dias" },
  { id: "quase_todos", rotulo: "Em quase todos os dias" },
];

export const OPCOES_CONFIANCA: Opcao<Confianca>[] = [
  { id: "pouca", rotulo: "Acho difícil" },
  { id: "alguma", rotulo: "Talvez" },
  { id: "bastante", rotulo: "Acho que sim" },
  { id: "total", rotulo: "Com certeza" },
];

export const OPCOES_CORPO: Opcao<CorpoReagiu>[] = [
  { id: "nao", rotulo: "Não" },
  { id: "sim", rotulo: "Sim" },
  { id: "nao_fiquei_sem", rotulo: "Não fiquei sem usar" },
];

export const OPCOES_PASSOU_MAL: Opcao<PassouMal>[] = [
  { id: "nao", rotulo: "Não" },
  { id: "sim", rotulo: "Sim" },
];

export const TEXTOS_CHECKIN_PRUMO = {
  // O período é o que o check-in olha: hoje e os 6 dias antes.
  diasDiario: (dias: number) =>
    `No diário, você ${dias === 0 ? "não marcou nenhum dia" : `marcou ${dias} ${dias === 1 ? "dia" : "dias"}`} com uso nos últimos 7 dias. Está certo?`,
  diasCerto: "Está certo",
  diasMais: "Foram mais dias",
  diasMenos: "Foram menos dias",
  diasQuantos: "Em quantos dias você usou, mais ou menos?",
  diasSemDiario: "Nos últimos 7 dias, em quantos você usou?",
  vontade: "Nos últimos 7 dias, a vontade ficou forte?",
  confiancaCombinado: "Você acha que consegue seguir o seu combinado na semana que vem?",
  confiancaMeta: "Você acha que consegue seguir a sua meta do programa na semana que vem?",
  seguranca: "Nesta semana, você pensou em se machucar ou em não querer mais viver?",
  corpo: "Nesta semana, quando ficou sem usar, o corpo reagiu, com tremor, suor forte, coração disparado ou confusão?",
  passouMal: "Nos últimos 7 dias, você passou mal por causa do uso?",
  reverCombinado: "Rever meu combinado",
  escorregar: "Contar que usei",
  vontadeBotao: "Abrir plano para vontade",
  voltarAoPainel: "Voltar ao início",
  // Os três primeiros valem no lugar dos textos do Fôlego (TEXTOS_CHECKIN).
  phqTitulo: "Como você tem se sentido?",
  enviar: "Enviar check-in",
  pularPhq: "Pular estas perguntas",
  feitoTitulo: "Check-in feito",
  semanaConcluida: (semana: number) => `Semana ${semana} concluída`,
  semanaConcluidaApoio: "Você fez os 4 passos desta semana.",
};

// As frases da devolutiva, na ordem da tabela do item 3.
export const FRASES_CHECKIN_PRUMO = {
  autolesao:
    "Você contou que pensou em se machucar. Ligue 188 para conversar, a qualquer hora e de graça, ou 192 se estiver em perigo. Um [psicólogo parceiro](#profissionais:psicologo) também pode te acompanhar.",
  corpo: "Quando o corpo reage sem o uso, parar ou diminuir pede um [médico](#profissionais:psiquiatra) junto. Os [psiquiatras parceiros](#profissionais:psiquiatra) e a UBS podem ajudar.",
  passouMal: "Se acontecer de novo, ligue 192 se houver dificuldade para respirar, desmaio, convulsão, dor no peito ou confusão forte.",
  passouMalDuasSemanas: "Vale contar isso a um [médico](#profissionais:psiquiatra).",
  acima: "Você usou em mais dias do que tinha combinado. Acontece. Se ficou pesado, combine menos dias na próxima semana.",
  vontade: "A vontade veio forte em quase todos os dias. O seu plano para ela fica na aba Vontade, a qualquer hora.",
  feito: "Obrigado por contar. O próximo check-in é na semana que vem.",
};

// 5b "Sim" liga o abstinencia_alerta com estas (regra da P1c-T07, como a fila lista no P3-T14): a pergunta 5b sem
// `opioide`. Com `opioide` sozinho, só a frase.
const LIGAM_ABSTINENCIA: Familia[] = PERGUNTA_CORPO.filter((familia) => familia !== "opioide");

// Quem recebe cada passo opcional: 5b pelas famílias (PERGUNTA_CORPO, P3-T05), 5c quem usa substância (nem só
// apostas nem só nicotina).
export function passosDoCheckin(familias: Familia[], respostas: Respostas | null | undefined) {
  return {
    perguntaCorpo: familias.some((familia) => PERGUNTA_CORPO.includes(familia)),
    perguntaPassouMal: respostas ? usaSubstancia(respostas) : false,
  };
}

// ===== Combinado e dias de uso =====
export type CombinadoDoCheckin = { semana_inicio: string; tipo: string; dias: Dia[] };

function diasAntes(data: string, dias: number) {
  return new Date(new Date(`${data}T12:00:00Z`).getTime() - dias * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

// O combinado que valia na semana que o check-in do dia `dia` olha: o mais recente da semana de `dia` ou da
// anterior (o check-in cobre os 7 dias antes dele, que podem cair em duas semanas).
export function combinadoVigente(combinados: CombinadoDoCheckin[], dia: string): CombinadoDoCheckin | null {
  const desde = diasAntes(segundaDaSemana(dia), 7);
  const validos = combinados.filter((combinado) => combinado.semana_inicio <= dia && combinado.semana_inicio >= desde);
  validos.sort((a, b) => (a.semana_inicio < b.semana_inicio ? 1 : -1));
  return validos[0] ?? null;
}

// "Acima do combinado": só o `sem_usar` diz quantos dias de uso cabem na semana (7 menos os dias combinados sem
// usar). O `limite` combina quanto, não em quantos dias, e o `medico` não tem dias.
export function acimaDoCombinado(diasUso: number | null | undefined, combinado: CombinadoDoCheckin | null | undefined) {
  if (typeof diasUso !== "number" || !combinado || combinado.tipo !== "sem_usar") return false;
  const semUsar = IDS_DIAS.filter((dia) => combinado.dias.includes(dia)).length;
  return semUsar > 0 && diasUso > 7 - semUsar;
}

// Os 7 dias que o passo 1 olha no diário: hoje e os 6 antes.
export function diasDaSemanaDoCheckin(hoje: string) {
  return [0, 1, 2, 3, 4, 5, 6].map((atras) => diasAntes(hoje, atras));
}

// ===== Validação (servidor) =====
export type CheckinPrumo = {
  dias_uso: number | null;
  vontade: Vontade | null;
  confianca: Confianca | null;
  phq: number[] | null;
  seguranca: Seguranca;
  corpo_reagiu: CorpoReagiu | null;
  passou_mal: PassouMal | null;
};

const umDe = <V extends string>(opcoes: Opcao<V>[], valor: unknown): V | null => (opcoes.some((opcao) => opcao.id === valor) ? (valor as V) : null);

// Sem a resposta de segurança, nulo. As outras podem ser puladas (ficam nulas); 5b e 5c só ficam para quem recebe
// a pergunta.
export function sanitizarCheckinPrumo(entrada: unknown, passos: { perguntaCorpo: boolean; perguntaPassouMal: boolean }): CheckinPrumo | null {
  const bruto = (entrada && typeof entrada === "object" ? entrada : {}) as Record<string, unknown>;
  if (!segurancaValida(bruto.seguranca)) return null;
  const dias = bruto.dias_uso;
  return {
    dias_uso: typeof dias === "number" && Number.isInteger(dias) && dias >= 0 && dias <= 7 ? dias : null,
    vontade: umDe(OPCOES_VONTADE, bruto.vontade),
    confianca: umDe(OPCOES_CONFIANCA, bruto.confianca),
    phq: sanitizarPhq(bruto.phq),
    seguranca: bruto.seguranca,
    corpo_reagiu: passos.perguntaCorpo ? umDe(OPCOES_CORPO, bruto.corpo_reagiu) : null,
    passou_mal: passos.perguntaPassouMal ? umDe(OPCOES_PASSOU_MAL, bruto.passou_mal) : null,
  };
}

// ===== Efeitos em prumo_perfis =====
export type FlagsAntesDoCheckinPrumo = { autolesaoAlerta: boolean };

// O que o check-in liga e desliga. Pura, para os testes.
//  - autolesao_alerta: qualquer "Sim" no passo 5 liga (com a data); "Não" desliga só o alerta, se estava ligado.
//    "Sim, e voltaram várias vezes" liga também autolesao_historico, que não desliga sozinho.
//  - abstinencia_alerta: 5b "Sim" com álcool, calmante, remédio sem saber qual, NPS ou outra. Nunca desliga aqui.
//  - passou_mal_alerta: 5c "Sim". Nunca desliga aqui.
export function mudancasDoCheckinPrumo(
  respostas: Pick<CheckinPrumo, "seguranca" | "corpo_reagiu" | "passou_mal">,
  flagsAntes: FlagsAntesDoCheckinPrumo,
  familias: Familia[] = [],
  agora = new Date().toISOString(),
): Record<string, unknown> {
  const mudancas: Record<string, unknown> = {};
  if (respostas.seguranca === "nao") {
    if (flagsAntes.autolesaoAlerta) mudancas.autolesao_alerta = false;
  } else {
    mudancas.autolesao_alerta = true;
    mudancas.autolesao_alerta_em = agora;
    if (respostas.seguranca === "sim_voltou") mudancas.autolesao_historico = true;
  }
  if (respostas.corpo_reagiu === "sim" && familias.some((familia) => LIGAM_ABSTINENCIA.includes(familia))) mudancas.abstinencia_alerta = true;
  if (respostas.passou_mal === "sim") mudancas.passou_mal_alerta = true;
  return mudancas;
}

// ===== Devolutiva =====
export type SinalDaDevolutiva = "autolesao" | "corpo" | "passou_mal" | "phq" | "acima" | "vontade" | "feito";
export type FraseDaDevolutiva = { sinal: SinalDaDevolutiva; texto: string; duasSemanas?: boolean };

export type EntradaDevolutivaPrumo = {
  seguranca: Seguranca;
  corpoReagiu: CorpoReagiu | null;
  passouMal: PassouMal | null;
  // 5c "Sim" também no check-in anterior.
  passouMalAntes: boolean;
  phq: number[] | null;
  acima: boolean;
  // Acima do combinado também no check-in anterior.
  acimaAntes: boolean;
  vontade: Vontade | null;
  confianca: Confianca | null;
};

// Frases por regra, na ordem da tabela, no máximo 4. Sem nenhum sinal, "Check-in feito".
export function devolutivaDoCheckinPrumo(entrada: EntradaDevolutivaPrumo): FraseDaDevolutiva[] {
  const frases: FraseDaDevolutiva[] = [];
  if (entrada.seguranca !== "nao") frases.push({ sinal: "autolesao", texto: FRASES_CHECKIN_PRUMO.autolesao });
  if (entrada.corpoReagiu === "sim") frases.push({ sinal: "corpo", texto: FRASES_CHECKIN_PRUMO.corpo });
  if (entrada.passouMal === "sim") {
    frases.push({
      sinal: "passou_mal",
      texto: entrada.passouMalAntes ? `${FRASES_CHECKIN_PRUMO.passouMal} ${FRASES_CHECKIN_PRUMO.passouMalDuasSemanas}` : FRASES_CHECKIN_PRUMO.passouMal,
      duasSemanas: entrada.passouMalAntes,
    });
  }
  const faixa = faixaDoPhq(entrada.phq);
  if (faixa === "conversar" || faixa === "conversar_ja") frases.push({ sinal: "phq", texto: TEXTO_POR_FAIXA[faixa] as string });
  if (entrada.acima) frases.push({ sinal: "acima", texto: FRASES_CHECKIN_PRUMO.acima, duasSemanas: entrada.acimaAntes });
  if (entrada.vontade === "quase_todos" && entrada.confianca === "pouca") frases.push({ sinal: "vontade", texto: FRASES_CHECKIN_PRUMO.vontade });
  if (!frases.length) frases.push({ sinal: "feito", texto: FRASES_CHECKIN_PRUMO.feito });
  return frases.slice(0, 4);
}
