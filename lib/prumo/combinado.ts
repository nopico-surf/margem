import { IDS_DIAS, type Dia } from "../familia/escala";
import type { Familia, Respostas } from "./diagnostico";
import { TOLERANCIA } from "./familias";

// Combinado de dias do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T09, módulo 4). Regras puras, sem banco e sem
// tela, para o teste rodar direto no Node (scripts/prumo-combinado.test.mjs). Nível 1: revisão clínica antes da
// P4. Os textos ficam aqui, exatamente como na fila. Nada daqui vai para o Mixpanel.

export type TipoCombinado = "sem_usar" | "limite" | "medico";
export type MedicoCombinado = "ja_falei" | "vou_falar";
// Os três botões do aviso de abstinência.
export type EscolhaDoAviso = "ja_falei" | "vou_falar" | "diminuindo";

export const TIPOS_COMBINADO: TipoCombinado[] = ["sem_usar", "limite", "medico"];
export const ESCOLHAS_DO_AVISO: EscolhaDoAviso[] = ["ja_falei", "vou_falar", "diminuindo"];
export const MAXIMO_LIMITE = 120;

export type OpcoesDoCombinado = {
  // Os tipos que a tela oferece, na ordem.
  tipos: TipoCombinado[];
  // O aviso de abstinência e os três botões vêm antes dos tipos (não bloqueia).
  avisoAntes: boolean;
};

// Com estas marcadas (em qualquer posição), a pessoa escolhe entre falar com um médico e diminuir, nunca dias
// sem usar: com calmantes, a redução é gradual; com opioide, o maior risco é a volta depois de dias sem usar.
const SEM_DIAS_SEM_USAR: Familia[] = ["calmante", "remedio_indefinido", "opioide"];

function corpoReage(respostas: Respostas | null | undefined) {
  const valor = respostas?.abstinencia;
  return valor === "as_vezes" || valor === "sim" || valor === "nunca_fico_sem";
}

// A linha mais restritiva da tabela vale (álcool com opioide: só `medico`).
export function opcoesDoCombinado(
  familias: Familia[],
  perfil: { abstinencia_alerta?: boolean | null } | null | undefined,
  respostas: Respostas | null | undefined,
): OpcoesDoCombinado {
  if (familias.some((familia) => SEM_DIAS_SEM_USAR.includes(familia))) return { tipos: ["medico", "limite"], avisoAntes: false };
  const alerta =
    (familias.includes("alcool") && perfil?.abstinencia_alerta === true) ||
    (familias.includes("nps") && corpoReage(respostas)) ||
    // Sem saber o que é, vale o pior caso (pesquisa substancias.md, 3.14).
    familias.includes("outra");
  return { tipos: ["sem_usar", "limite"], avisoAntes: alerta };
}

// Depois de um dos três botões do aviso: "Já falei" libera os dois tipos; "Prefiro começar diminuindo" abre
// direto o `limite`; "Vou falar" grava o combinado `medico` da semana (a tela salva na hora).
export function tiposDepoisDoAviso(escolha: EscolhaDoAviso): TipoCombinado[] {
  if (escolha === "ja_falei") return ["sem_usar", "limite"];
  if (escolha === "diminuindo") return ["limite"];
  return ["medico"];
}

export const TEXTOS_AVISOS_COMBINADO = {
  aosPoucos:
    "Com calmantes e remédios para dor ou outros opioides, diminua aos poucos e, se der, com um [médico](#profissionais:psiquiatra) acompanhando. Parar de uma vez pode ser perigoso.",
  tolerancia:
    "Depois de dias sem usar, o corpo perde a tolerância. Se voltar a usar, a quantidade de antes pode ser demais: use bem menos, nunca sem ninguém por perto, sem misturar, e ligue 192 se houver sonolência forte ou respiração lenta.",
  estimulante: "Nas primeiras semanas sem usar, o humor pode cair muito. Se vier pensamento de se machucar, ligue 188 ou procure um CAPS AD.",
  remedioPsiquiatrico: "Se você toma remédio psiquiátrico, avise o [médico](#profissionais:psiquiatra) antes de parar ou diminuir muito: a dose pode precisar de ajuste.",
  apostas: "Se quiser ajuda para cumprir, dá para bloquear o seu CPF em todos os sites de aposta de uma vez, em gov.br/autoexclusaoapostas.",
  alcool:
    "Se você bebia todos os dias, passar bem no primeiro dia não quer dizer que o risco passou: os sinais mais graves podem vir no segundo ou terceiro dia. Com tremor, confusão ou convulsão, ligue 192.",
};

// Avisos por família, abaixo dos tipos e antes do botão de salvar, para o tipo escolhido.
export function avisosDoCombinado(familias: Familia[], tipo: TipoCombinado | null): string[] {
  if (!tipo) return [];
  const semUsar = tipo === "sem_usar";
  const avisos: string[] = [];
  if (tipo === "limite" && familias.some((familia) => SEM_DIAS_SEM_USAR.includes(familia))) avisos.push(TEXTOS_AVISOS_COMBINADO.aosPoucos);
  if (semUsar && familias.some((familia) => TOLERANCIA.includes(familia))) avisos.push(TEXTOS_AVISOS_COMBINADO.tolerancia);
  if (semUsar && familias.includes("estimulante")) avisos.push(TEXTOS_AVISOS_COMBINADO.estimulante);
  if (familias.includes("nicotina") || familias.includes("maconha")) avisos.push(TEXTOS_AVISOS_COMBINADO.remedioPsiquiatrico);
  if (semUsar && familias.includes("apostas")) avisos.push(TEXTOS_AVISOS_COMBINADO.apostas);
  if (semUsar && familias.includes("alcool")) avisos.push(TEXTOS_AVISOS_COMBINADO.alcool);
  return avisos;
}

export type CombinadoSalvo = { tipo: TipoCombinado; dias: Dia[]; limite: string | null; medico: MedicoCombinado | null };

// Confere o que chega do navegador antes de gravar. `permitidos`: os tipos que a pessoa pode escolher (os de
// opcoesDoCombinado, mais `medico`, que nunca é recusado). Dias sempre na ordem seg..dom.
export function sanitizarCombinado(entrada: unknown, permitidos: TipoCombinado[]): CombinadoSalvo | null {
  const bruto = (entrada && typeof entrada === "object" ? entrada : {}) as Record<string, unknown>;
  const tipo = bruto.tipo as TipoCombinado;
  if (!TIPOS_COMBINADO.includes(tipo) || !(permitidos.includes(tipo) || tipo === "medico")) return null;
  const medico = bruto.medico === "ja_falei" || bruto.medico === "vou_falar" ? bruto.medico : null;
  if (tipo === "medico") return { tipo, dias: [], limite: null, medico: medico ?? "vou_falar" };
  const escolhidos = Array.isArray(bruto.dias) ? bruto.dias : [];
  const dias = IDS_DIAS.filter((dia) => escolhidos.includes(dia));
  if (!dias.length) return null;
  if (tipo === "sem_usar") return { tipo, dias, limite: null, medico };
  const limite = typeof bruto.limite === "string" ? bruto.limite.replace(/\s+/g, " ").trim().slice(0, MAXIMO_LIMITE) : "";
  return limite ? { tipo, dias, limite, medico } : null;
}

export const TEXTOS_COMBINADO_PRUMO = {
  titulo: "O que você vai tentar nesta semana?",
  descricao: "Escolha uma opção. Dá para mudar depois.",
  // Com o aviso de abstinência e sem resposta ainda: nenhuma opção na tela.
  descricaoAntesDoAviso: "Antes de escolher, uma pergunta para a sua segurança.",
  tipos: {
    sem_usar: "Ficar dias sem usar",
    limite: "Usar menos por dia",
    medico: "Falar com um médico",
  } as Record<TipoCombinado, string>,
  // Embaixo de cada opção.
  tiposApoio: {
    sem_usar: "Você escolhe os dias. Por exemplo: segunda, terça e quarta.",
    limite: "Você escolhe o seu máximo. Por exemplo: até 2 latas.",
    medico: "Para diminuir aos poucos, com alguém acompanhando.",
  } as Record<TipoCombinado, string>,
  apoios: {
    sem_usar: "Toque nos dias. Um só já vale.",
    limite: "É o quanto você aceita usar, no máximo, em cada dia que marcar.",
    medico: "Diminuir aos poucos, com um [médico](#profissionais:psiquiatra), é o jeito seguro. Na UBS é de graça, e os [psiquiatras parceiros](#profissionais:psiquiatra) da Margem atendem online.",
  } as Record<TipoCombinado, string>,
  limiteRotulo: "Qual é o seu máximo por dia?",
  verPsiquiatra: "Ver psiquiatras parceiros",
  verUbs: "Ver UBS próxima",
  salvar: "Salvar combinado",
  salvo: "Combinado salvo. Nos dias que você escolheu, marque se conseguiu.",
  salvoMedico: "Combinado salvo. Agora é marcar a conversa com o médico.",
  escolhasDoAviso: {
    ja_falei: "Já falei",
    vou_falar: "Ainda não, vou falar antes",
    diminuindo: "Prefiro começar diminuindo",
  } as Record<EscolhaDoAviso, string>,
};

export const HREF_UBS_COMBINADO = "https://www.google.com/maps/search/?api=1&query=UBS";
