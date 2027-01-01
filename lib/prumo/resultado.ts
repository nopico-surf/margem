// Resultado do diagnóstico do Prumo (fila docs/prumo/P1-fila.md, T04), montado com blocos fixos, sem
// IA. Os textos ficam em content/prumo/resultado-blocos.md, cada um sob um [ID]; aqui só a regra de
// qual bloco entra. Diferente do Fôlego, o resultado é montado no navegador, a partir das respostas do
// aparelho (para o servidor vai só a estatística sem nada da pessoa, fila P1b, T01).
//
// Só `import type` daqui pra fora: os testes rodam este arquivo direto no Node, e import de valor sem
// extensão quebraria lá. Por isso as regras de segurança (a família de cada substância, a mistura, a meta e
// os cards de aviso da fila P1b, T05) e as duas "principais" de lib/prumo/diagnostico.ts estão repetidas
// abaixo, iguais às de lá (scripts/prumo-resultado.test.mjs confere que as duas dão o mesmo resultado).

import type { CartaoDeAviso, Estagio, Familia, Gatilho, IdAviso, QualDroga, Respostas, Substancia } from "./diagnostico";

export type Blocos = Map<string, string[]>;

// Um card de aviso. Uma parte por bloco: os três avisos da P1 entram sem título, num parágrafo só, como
// sempre foram; os da P1b têm o título no bloco [<ID>_TITULO] e um parágrafo por linha.
// psiquiatra: mostra os psiquiatras parceiros logo abaixo (só no primeiro card que pede, para não repetir).
// ligar192: botão de ligar para o 192. ajudaAgora: botão da página "Precisa de ajuda agora?".
export type AvisoPrumo = {
  id: IdAviso;
  partes: Array<{ bloco: string; titulo: string | null; paragrafos: string[] }>;
  psiquiatra: boolean;
  ligar192: boolean;
  ajudaAgora: boolean;
};

export type ResultadoPrumo = {
  acolhimento: string[];
  // Parágrafos do alerta, ou nulo. Sempre o primeiro bloco depois do acolhimento.
  alertaAutolesao: { nivel: "as_vezes" | "frequente"; paragrafos: string[] } | null;
  // Na ordem do item 9 da T05 (fila P1b): reanimação, abstinência, passou mal, os avisos por família e os de parar.
  avisos: AvisoPrumo[];
  aSeuFavor: string[];
  pontoDeAtencao: string;
  ganho: { titulo: string; texto: string; custosTitulo: string; custos: string[]; custoNadaAinda: string | null; fecho: string };
  plano: { quando: string; naHora: string[]; frase: string; recusa: { orientacao: string; frase: string } | null };
  reducaoDeDanos: { titulo: string; intro: string; itens: string[] };
  umPasso: string;
};

const SUFIXO_TEMPO = { curto: "CURTO", medio: "MEDIO", longo: "LONGO" } as const;

// Ordem da pergunta 7, sem "nada_ainda".
const ORDEM_CUSTOS = ["saude", "dinheiro", "trabalho", "relacoes", "riscos"] as const;

const RD_POR_SUBSTANCIA: Record<Exclude<Substancia, "apostas">, string> = {
  alcool: "RD_ALCOOL",
  maconha: "RD_MACONHA",
  cocaina_crack: "RD_COCAINA_CRACK",
  remedio: "RD_REMEDIOS",
  outra_droga: "RD_OUTRAS_DROGAS",
  // Ainda não existe bloco de redução de danos para cigarro ou vape: por enquanto usa o das outras drogas, só
  // para o resultado abrir. O texto próprio vem na T06.
  nicotina: "RD_OUTRAS_DROGAS",
};

function linhas(blocos: Blocos, id: string) {
  const conteudo = blocos.get(id);
  if (!conteudo || conteudo.length === 0) throw new Error(`Bloco ${id} não existe em resultado-blocos.md`);
  return conteudo;
}

function texto(blocos: Blocos, id: string) {
  return linhas(blocos, id).join(" ");
}

function itens(blocos: Blocos, id: string) {
  return linhas(blocos, id).map((linha) => linha.replace(/^-\s+/, ""));
}

// Iguais às de lib/prumo/diagnostico.ts (ver o topo do arquivo).
function usaSubstancia(r: Respostas) {
  return Boolean(r.substancias?.some((substancia) => substancia !== "apostas" && substancia !== "nicotina"));
}

function nivelAutolesao(r: Respostas): "frequente" | "as_vezes" | null {
  if (r.autolesao === "frequente") return "frequente";
  if (r.autolesao === "as_vezes") return "as_vezes";
  return null;
}

const FAMILIAS_COM_ABSTINENCIA_FORTE: Familia[] = ["alcool", "calmante", "remedio_indefinido", "outra"];

function avisoAbstinencia(r: Respostas): "alcool_remedios" | "outras" | null {
  if (!usaSubstancia(r)) return null;
  const familias = familiasDe(r);
  const reage = r.abstinencia === "as_vezes" || r.abstinencia === "sim" || r.abstinencia === "nunca_fico_sem";
  const familiaForte = familias.some((familia) => FAMILIAS_COM_ABSTINENCIA_FORTE.includes(familia));
  if (familiaForte && (reage || r.frequencia === "diario")) return "alcool_remedios";
  if (familias.includes("nps") && reage) return "alcool_remedios";
  if (reage) return "outras";
  return null;
}

// Quem pode passar mal ao parar escolhe entre falar com um médico e diminuir; o passo não sugere dias sem usar.
function blocoDoPasso(r: Respostas) {
  const objetivo = (r.objetivo ?? "entender").toUpperCase();
  const cuidado = avisoAbstinencia(r) === "alcool_remedios" || familiasDe(r).includes("opioide");
  return cuidado && (objetivo === "USAR_MENOS" || objetivo === "DAR_UM_TEMPO") ? "PASSO_COM_CUIDADO" : `PASSO_${objetivo}`;
}

function avisoPassouMal(r: Respostas): boolean {
  return usaSubstancia(r) && (r.passou_mal === "uma_vez" || r.passou_mal === "mais_vezes");
}

const FAMILIA_POR_VALOR = new Map<string, Familia>([
  ["alcool", "alcool"],
  ["maconha", "maconha"],
  ["cocaina_crack", "estimulante"],
  ["nicotina", "nicotina"],
  ["apostas", "apostas"],
  ["calmante", "calmante"],
  ["remedio_dor", "opioide"],
  ["remedio_atencao", "estimulante"],
  ["outro_remedio", "outra"],
  ["nao_sei_remedio", "remedio_indefinido"],
  ["metanfetamina", "estimulante"],
  ["mdma", "empatogeno"],
  ["psicodelico", "psicodelico"],
  ["cetamina", "dissociativo"],
  ["ghb", "calmante"],
  ["oxido_nitroso", "dissociativo"],
  ["poppers", "nitrito"],
  ["opioide_ilicito", "opioide"],
  ["inalante", "inalante"],
  ["nps", "nps"],
  ["outra", "outra"],
  ["nao_sei", "outra"],
]);

function familiasDe(r: Respostas): Familia[] {
  const valores = [...(r.substancias ?? []), ...(r.tipo_remedio ?? []), ...(r.qual_droga ?? [])];
  const familias = new Set<Familia>();
  for (const valor of valores) {
    const familia = FAMILIA_POR_VALOR.get(valor);
    if (familia) familias.add(familia);
  }
  if (r.substancias?.includes("remedio") && !r.tipo_remedio?.length) familias.add("outra");
  if (r.substancias?.includes("outra_droga") && !r.qual_droga?.length) familias.add("outra");
  return [...familias];
}

const FAMILIAS_QUE_REDUZEM_A_RESPIRACAO: Familia[] = ["alcool", "calmante", "remedio_indefinido", "opioide", "dissociativo", "inalante"];

function reduzemRespiracao(r: Respostas): number {
  return familiasDe(r).filter((familia) => FAMILIAS_QUE_REDUZEM_A_RESPIRACAO.includes(familia)).length;
}

function querParar(r: Respostas) {
  return r.objetivo === "parar" || r.objetivo === "dar_um_tempo";
}

function reageOuUsaTodoDia(r: Respostas) {
  return r.abstinencia === "as_vezes" || r.abstinencia === "sim" || r.abstinencia === "nunca_fico_sem" || r.frequencia === "diario";
}

const FAMILIAS_COM_TOLERANCIA: Familia[] = ["calmante", "remedio_indefinido", "nps", "outra"];

function sugerePararOuDarUmTempo(r: Respostas) {
  return querParar(r) || r.estagio === "QUER_PARAR" || r.estagio === "MANTENDO" || r.estagio === "VOLTOU" || r.frequencia === "parei";
}

function avisosDeSeguranca(r: Respostas): CartaoDeAviso[] {
  const familias = familiasDe(r);
  const tem = (familia: Familia) => familias.includes(familia);
  const droga = (valor: QualDroga) => Boolean(r.qual_droga?.includes(valor));
  const tramadol = Boolean(r.tipo_remedio?.includes("remedio_dor"));
  const lista: CartaoDeAviso[] = [];
  const entra = (id: IdAviso, ...blocos: string[]) => lista.push({ id, blocos });

  if (r.precisou_reanimar === "sim" && (tem("opioide") || tem("inalante"))) entra("ja_teve", "AVISO_JA_TEVE");
  const abstinencia = avisoAbstinencia(r);
  if (abstinencia === "alcool_remedios") entra("abstinencia", "AVISO_ABSTINENCIA_ALCOOL_REMEDIOS");
  if (abstinencia === "outras") entra("abstinencia", "AVISO_ABSTINENCIA_OUTRAS");
  if (avisoPassouMal(r)) entra("passou_mal", "AVISO_PASSOU_MAL");
  if (tem("remedio_indefinido")) entra("remedio_indefinido", "AVISO_REMEDIO_INDEFINIDO");
  if (reduzemRespiracao(r) >= 2) entra("mistura", "AVISO_MISTURA");
  if (tem("empatogeno") && tramadol) entra("serotonina", "AVISO_SEROTONINA");
  if (tem("inalante")) entra("inalante", "AVISO_INALANTE");
  if (tem("opioide")) entra("opioide", "AVISO_OPIOIDE", ...(tramadol ? ["AVISO_TRAMADOL"] : []));
  if (FAMILIAS_COM_TOLERANCIA.some(tem) && sugerePararOuDarUmTempo(r)) entra("tolerancia", "AVISO_TOLERANCIA");
  if (tem("estimulante")) entra("estimulante", "AVISO_ESTIMULANTE", ...(droga("metanfetamina") ? ["AVISO_METANFETAMINA"] : []));
  if (tem("empatogeno")) entra("mdma", "AVISO_MDMA");
  if (droga("cetamina")) entra("cetamina", "AVISO_CETAMINA");
  if (droga("ghb")) entra("ghb", "AVISO_GHB");
  if (droga("oxido_nitroso")) entra("oxido_nitroso", "AVISO_OXIDO_NITROSO");
  if (tem("nitrito")) entra("poppers", "AVISO_POPPERS");
  if (tem("psicodelico")) entra("psicodelico", "AVISO_PSICODELICO");
  if (tem("nps")) entra("nps", "AVISO_NPS");
  if (tem("outra")) entra("outra", "AVISO_OUTRA");
  if (tem("nicotina")) entra("nicotina", "NICOTINA");
  if (tem("opioide") && (querParar(r) || reageOuUsaTodoDia(r))) entra("parar_opioide", "PARAR_OPIOIDE");
  if (droga("cetamina") && querParar(r)) entra("parar_cetamina", "PARAR_CETAMINA");
  if (droga("ghb") && querParar(r)) entra("parar_ghb", "PARAR_GHB");
  if (droga("metanfetamina") && querParar(r)) entra("parar_metanfetamina", "PARAR_METANFETAMINA");
  return lista;
}

function gatilhoPrincipal(r: Respostas): Gatilho {
  return r.gatilhos?.find((gatilho) => gatilho !== "nao_sei") ?? "nao_sei";
}

function substanciaPrincipal(r: Respostas): Substancia {
  return r.substancias?.[0] ?? "alcool";
}

// Quem não marcou álcool não lê "álcool" no aviso de parar de uma vez (decidido em 30/12/2026). Sem as famílias
// (perfil sem respostas), o texto fica inteiro. Vale no resultado, no painel, na meta, no combinado e nos módulos.
export function textoDeAbstinencia(texto: string, familias: readonly string[]) {
  return familias.length === 0 || familias.includes("alcool") ? texto : texto.replaceAll("Com álcool, calmantes", "Com calmantes");
}

// Os avisos da P1, sem título e num parágrafo só, como sempre foram.
const AVISOS_DA_P1 = new Set(["AVISO_ABSTINENCIA_ALCOOL_REMEDIOS", "AVISO_ABSTINENCIA_OUTRAS", "AVISO_PASSOU_MAL"]);
// Os botões de cada bloco. O texto do AVISO_JA_TEVE manda para o psiquiatra parceiro, como o da abstinência.
const PEDEM_PSIQUIATRA = new Set(["AVISO_ABSTINENCIA_ALCOOL_REMEDIOS", "AVISO_JA_TEVE", "AVISO_OPIOIDE"]);
const PEDEM_192 = new Set(["AVISO_PASSOU_MAL"]);
const PEDEM_AJUDA_AGORA = new Set(["AVISO_PASSOU_MAL", "AVISO_OPIOIDE"]);

function avisos(r: Respostas, blocos: Blocos): AvisoPrumo[] {
  let psiquiatraJaEntrou = false;
  return avisosDeSeguranca(r).map(({ id, blocos: ids }) => {
    const pedePsiquiatra = ids.some((bloco) => PEDEM_PSIQUIATRA.has(bloco));
    const psiquiatra = pedePsiquiatra && !psiquiatraJaEntrou;
    if (psiquiatra) psiquiatraJaEntrou = true;
    return {
      id,
      partes: ids.map((bloco) =>
        AVISOS_DA_P1.has(bloco)
          ? { bloco, titulo: null, paragrafos: [textoDeAbstinencia(texto(blocos, bloco), familiasDe(r))] }
          : { bloco, titulo: texto(blocos, `${bloco}_TITULO`), paragrafos: linhas(blocos, bloco) },
      ),
      psiquiatra,
      ligar192: ids.some((bloco) => PEDEM_192.has(bloco)),
      ajudaAgora: ids.some((bloco) => PEDEM_AJUDA_AGORA.has(bloco)),
    };
  });
}

// Os 3 primeiros que se aplicam, nesta prioridade. Com menos de 3, entra o FAVOR_ESTA_BUSCANDO.
function favores(r: Respostas, estagio: Estagio) {
  const regras: Array<[string, boolean]> = [
    ["FAVOR_QUER_MUDAR", estagio === "QUER_DIMINUIR" || estagio === "QUER_PARAR"],
    ["FAVOR_MANTENDO", estagio === "MANTENDO"],
    ["FAVOR_TENTANDO", r.tentativas === "tentando"],
    ["FAVOR_JA_CONSEGUIU", r.tentativas === "consegui" || estagio === "VOLTOU"],
    ["FAVOR_TEM_APOIO", r.apoio === "sim"],
    ["FAVOR_PERCEBEU_CEDO", r.tempo === "curto"],
    ["FAVOR_SABE_O_QUE_RESOLVE", (r.ganho ?? "nao_sei") !== "nao_sei"],
  ];
  const escolhidos = regras.filter(([, aplica]) => aplica).map(([id]) => id).slice(0, 3);
  if (escolhidos.length < 3) escolhidos.push("FAVOR_ESTA_BUSCANDO");
  return escolhidos;
}

// O alerta de quem pensou em se machucar. O diagnóstico usa o mesmo, na hora da resposta.
export function montarAlertaAutolesao(respostas: Respostas, blocos: Blocos): ResultadoPrumo["alertaAutolesao"] {
  const nivel = nivelAutolesao(respostas);
  return nivel ? { nivel, paragrafos: linhas(blocos, nivel === "frequente" ? "ALERTA_AUTOLESAO_FREQUENTE" : "ALERTA_AUTOLESAO_AS_VEZES") } : null;
}

export function montarResultadoPrumo(respostas: Respostas, blocos: Blocos): ResultadoPrumo {
  const estagio = respostas.estagio ?? "AINDA_NAO_SEI";
  const principal = substanciaPrincipal(respostas);
  const gatilho = gatilhoPrincipal(respostas).toUpperCase();

  const acolhimento = [texto(blocos, `ACOLHIMENTO_TEMPO_${SUFIXO_TEMPO[respostas.tempo ?? "curto"]}`)];
  if (respostas.estagio === "AINDA_NAO_SEI") acolhimento.push(texto(blocos, "ACOLHIMENTO_EXTRA_AINDA_NAO_SEI"));
  if (respostas.estagio === "VOLTOU") acolhimento.push(texto(blocos, "ACOLHIMENTO_EXTRA_VOLTOU"));

  const marcados = respostas.custos ?? [];
  const [orientacaoRecusa, fraseRecusa] = respostas.gatilhos?.includes("pessoas") ? linhas(blocos, "RECUSA") : [];

  return {
    acolhimento,
    alertaAutolesao: montarAlertaAutolesao(respostas, blocos),
    avisos: avisos(respostas, blocos),
    aSeuFavor: favores(respostas, estagio).map((id) => texto(blocos, id)),
    pontoDeAtencao: texto(blocos, `ATENCAO_${estagio}`),
    ganho: {
      titulo: texto(blocos, principal === "apostas" ? "TITULO_GANHO_APOSTAS" : "TITULO_GANHO_USO"),
      texto: texto(blocos, `GANHO_${(respostas.ganho ?? "nao_sei").toUpperCase()}`),
      custosTitulo: texto(blocos, "CUSTOS_TITULO"),
      custos: ORDEM_CUSTOS.filter((custo) => marcados.includes(custo)).map((custo) => texto(blocos, `CUSTO_${custo.toUpperCase()}`)),
      custoNadaAinda: marcados.length === 1 && marcados[0] === "nada_ainda" ? texto(blocos, "CUSTO_NADA_AINDA") : null,
      fecho: texto(blocos, "GANHO_FECHO"),
    },
    plano: {
      quando: texto(blocos, `QUANDO_${gatilho}`),
      naHora: [texto(blocos, "NA_HORA_ESPERAR"), texto(blocos, "NA_HORA_MOTIVO"), texto(blocos, `NA_HORA_${gatilho}`)],
      frase: texto(blocos, `FRASE_${estagio}`),
      recusa: orientacaoRecusa && fraseRecusa ? { orientacao: orientacaoRecusa, frase: fraseRecusa } : null,
    },
    reducaoDeDanos:
      principal === "apostas"
        ? { titulo: texto(blocos, "RD_TITULO_APOSTAS"), intro: texto(blocos, "RD_INTRO_APOSTAS"), itens: itens(blocos, "RD_APOSTAS") }
        : { titulo: texto(blocos, "RD_TITULO_USO"), intro: texto(blocos, "RD_INTRO_USO"), itens: itens(blocos, RD_POR_SUBSTANCIA[principal]) },
    umPasso: texto(blocos, blocoDoPasso(respostas)),
  };
}
