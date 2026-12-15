// Resultado do diagnóstico do Prumo (fila docs/prumo/P1-fila.md, T04), montado com blocos fixos, sem
// IA. Os textos ficam em content/prumo/resultado-blocos.md, cada um sob um [ID]; aqui só a regra de
// qual bloco entra. Diferente do Fôlego, o resultado é montado no navegador, a partir das respostas do
// aparelho (para o servidor vai só a estatística sem nada da pessoa, fila P1b, T01).
//
// Só `import type` daqui pra fora: os testes rodam este arquivo direto no Node, e import de valor sem
// extensão quebraria lá. Por isso as quatro regras de segurança e as duas "principais" de
// lib/prumo/diagnostico.ts estão repetidas abaixo, iguais às de lá (scripts/prumo-resultado.test.mjs
// confere que as duas dão o mesmo resultado).

import type { Estagio, Gatilho, Respostas, Substancia } from "./diagnostico";

export type Blocos = Map<string, string[]>;

export type ResultadoPrumo = {
  acolhimento: string[];
  // Parágrafos do alerta, ou nulo. Sempre o primeiro bloco depois do acolhimento.
  alertaAutolesao: { nivel: "as_vezes" | "frequente"; paragrafos: string[] } | null;
  // Na ordem: abstinência, depois passou mal. psiquiatra: mostra os psiquiatras parceiros logo abaixo.
  avisos: Array<{ id: "abstinencia" | "passou_mal"; texto: string; psiquiatra: boolean; ligar192: boolean }>;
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

function avisoAbstinencia(r: Respostas): "alcool_remedios" | "outras" | null {
  if (!usaSubstancia(r)) return null;
  const alcoolOuRemedio = Boolean(r.substancias?.includes("alcool") || r.tipo_remedio?.includes("calmante"));
  const reage = r.abstinencia === "as_vezes" || r.abstinencia === "sim" || r.abstinencia === "nunca_fico_sem";
  if (alcoolOuRemedio && (reage || r.frequencia === "diario")) return "alcool_remedios";
  if (reage) return "outras";
  return null;
}

function avisoPassouMal(r: Respostas): boolean {
  return usaSubstancia(r) && (r.passou_mal === "uma_vez" || r.passou_mal === "mais_vezes");
}

function gatilhoPrincipal(r: Respostas): Gatilho {
  return r.gatilhos?.find((gatilho) => gatilho !== "nao_sei") ?? "nao_sei";
}

function substanciaPrincipal(r: Respostas): Substancia {
  return r.substancias?.[0] ?? "alcool";
}

function avisos(r: Respostas, blocos: Blocos): ResultadoPrumo["avisos"] {
  const lista: ResultadoPrumo["avisos"] = [];
  const abstinencia = avisoAbstinencia(r);
  if (abstinencia === "alcool_remedios") {
    lista.push({ id: "abstinencia", texto: texto(blocos, "AVISO_ABSTINENCIA_ALCOOL_REMEDIOS"), psiquiatra: true, ligar192: false });
  }
  if (abstinencia === "outras") {
    lista.push({ id: "abstinencia", texto: texto(blocos, "AVISO_ABSTINENCIA_OUTRAS"), psiquiatra: false, ligar192: false });
  }
  if (avisoPassouMal(r)) {
    lista.push({ id: "passou_mal", texto: texto(blocos, "AVISO_PASSOU_MAL"), psiquiatra: false, ligar192: true });
  }
  return lista;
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

export function montarResultadoPrumo(respostas: Respostas, blocos: Blocos): ResultadoPrumo {
  const estagio = respostas.estagio ?? "AINDA_NAO_SEI";
  const principal = substanciaPrincipal(respostas);
  const gatilho = gatilhoPrincipal(respostas).toUpperCase();

  const acolhimento = [texto(blocos, `ACOLHIMENTO_TEMPO_${SUFIXO_TEMPO[respostas.tempo ?? "curto"]}`)];
  if (respostas.estagio === "AINDA_NAO_SEI") acolhimento.push(texto(blocos, "ACOLHIMENTO_EXTRA_AINDA_NAO_SEI"));
  if (respostas.estagio === "VOLTOU") acolhimento.push(texto(blocos, "ACOLHIMENTO_EXTRA_VOLTOU"));

  const nivel = nivelAutolesao(respostas);
  const marcados = respostas.custos ?? [];
  const [orientacaoRecusa, fraseRecusa] = respostas.gatilhos?.includes("pessoas") ? linhas(blocos, "RECUSA") : [];

  return {
    acolhimento,
    alertaAutolesao: nivel
      ? { nivel, paragrafos: linhas(blocos, nivel === "frequente" ? "ALERTA_AUTOLESAO_FREQUENTE" : "ALERTA_AUTOLESAO_AS_VEZES") }
      : null,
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
    umPasso: texto(blocos, `PASSO_${(respostas.objetivo ?? "entender").toUpperCase()}`),
  };
}
