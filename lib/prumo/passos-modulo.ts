import { condicoesBatem, type BlocoMarkdown, type Contexto, type Trecho } from "@/lib/familia/markdown";
import type { ModuloPrumoDados } from "@/lib/prumo/conteudo";
import { TEXTOS_MODULO_PRUMO as T } from "@/lib/prumo/modulo";

// Leitura do módulo do Prumo em passos (redesenho aprovado em docs/prumo/prototipo-modulo.html): o módulo é
// fatiado em tempo de exibição, sem mexer no markdown. Cada "##" vira um passo, e passo grande demais se divide
// entre os blocos. Regras puras, sem React, para o teste (scripts/prumo-passos-modulo.test.mjs) rodar no Node.

export const PALAVRAS_POR_PASSO = 150;

// O passo 2 ("Fazer exercícios") só vale com o exercício feito (29/12/2026). Ficam fora da conta o que só tem treino
// (usa IA, pede aceite e tem limite por dia: exigir travaria a semana seguinte) e o que só tem diário (é o passo 3).
const NAO_SEGURAM_O_PASSO = new Set(["simulador", "diario"]);

// Opcional (01/01/2027): falar com um profissional não depende só da pessoa, então não trava a semana e só
// conta como feito quando ela marca.
export const exercicioOpcional = (id: string) => id.startsWith("profissional") || id.startsWith("opcional");

const seguraOPasso = (item: { id: string; acoes: string[] }) => !exercicioOpcional(item.id) && !item.acoes.every((acao) => NAO_SEGURAM_O_PASSO.has(acao));

export function exercicioFeito(itens: { id: string; acoes: string[] }[], feitos: Record<string, unknown>) {
  return itens.filter(seguraOPasso).every((item) => Boolean(feitos[item.id]));
}

// Quantos dos exercícios que seguram o passo já foram feitos, para o "1 de 3 feitos".
export function contarExercicios(itens: { id: string; acoes: string[] }[], feitos: Record<string, unknown>) {
  const contam = itens.filter(seguraOPasso);
  return { feitos: contam.filter((item) => Boolean(feitos[item.id])).length, total: contam.length };
}

export type Passo = { id: string; titulo: string; blocos: BlocoMarkdown[]; condicoes?: Record<string, string>; exercicio: boolean };
export type Extraido = { bloco: Extract<BlocoMarkdown, { tipo: "profissionais" | "link" }>; cadeia: Array<Record<string, string>> };

// Tira do meio da leitura o carrossel de parceiros e os botões das ferramentas do programa, com as condições
// de ":::se" que os cercavam. Eles voltam no fim, só se as condições ainda baterem.
function extrair(blocos: BlocoMarkdown[], cadeia: Array<Record<string, string>>, saida: Extraido[]): BlocoMarkdown[] {
  return blocos.flatMap((bloco): BlocoMarkdown[] => {
    if (bloco.tipo === "profissionais" || (bloco.tipo === "link" && bloco.href.startsWith("/prumo/programa/"))) {
      saida.push({ bloco, cadeia });
      return [];
    }
    if (bloco.tipo === "condicional") return [{ ...bloco, blocos: extrair(bloco.blocos, [...cadeia, bloco.condicoes], saida) }];
    return [bloco];
  });
}

// Só conta o que aparece para esta pessoa: bloco condicional que não bate não pesa no tamanho do passo.
function palavras(bloco: BlocoMarkdown, contexto: Contexto): number {
  const contar = (trechos: Trecho[]) =>
    trechos
      .map((trecho) => trecho.texto)
      .join(" ")
      .split(/\s+/)
      .filter(Boolean).length;
  if (bloco.tipo === "paragrafo") return contar(bloco.trechos);
  if (bloco.tipo === "lista") return bloco.itens.reduce((soma, item) => soma + contar(item), 0);
  if (bloco.tipo === "condicional") return condicoesBatem(bloco.condicoes, contexto) ? bloco.blocos.reduce((soma, interno) => soma + palavras(interno, contexto), 0) : 0;
  return 0;
}

// Há algo para ler ou fazer. O ":::exercicio" só aparece no nível de cima do passo (a tela desenha os itens
// no lugar do primeiro); dentro de um ":::se" ele não é desenhado, então não conta.
export function temConteudo(blocos: BlocoMarkdown[], contexto: Contexto, nivelDeCima = true): boolean {
  return blocos.some((bloco) => {
    if (bloco.tipo === "titulo") return false;
    if (bloco.tipo === "condicional") return condicoesBatem(bloco.condicoes, contexto) && temConteudo(bloco.blocos, contexto, false);
    if (bloco.tipo === "exercicio") return nivelDeCima && condicoesBatem(bloco.condicoes, contexto);
    return true;
  });
}

export function montarPassos(modulo: ModuloPrumoDados, contexto: Contexto, tituloPadrao: string) {
  const extraidos: Extraido[] = [];
  const limpos = extrair(modulo.blocos, [], extraidos);
  const brutos: Passo[] = [];
  if (modulo.regua) {
    brutos.push({ id: "regua", titulo: T.regua, blocos: [{ tipo: "paragrafo", trechos: [{ texto: modulo.regua, negrito: false }] }], exercicio: false });
  }
  let atual: Passo | null = null;
  limpos.forEach((bloco, indice) => {
    if (bloco.tipo === "titulo") {
      atual = { id: String(indice), titulo: bloco.texto, blocos: [], exercicio: false };
      brutos.push(atual);
      return;
    }
    // Bloco condicional que abre com título é um passo só dele: some junto com a condição.
    if (bloco.tipo === "condicional" && bloco.blocos[0]?.tipo === "titulo") {
      const [titulo, ...resto] = bloco.blocos;
      brutos.push({
        id: String(indice),
        titulo: titulo.tipo === "titulo" ? titulo.texto : tituloPadrao,
        blocos: [{ ...bloco, blocos: resto }],
        condicoes: bloco.condicoes,
        exercicio: false,
      });
      atual = null;
      return;
    }
    if (!atual) {
      atual = { id: String(indice), titulo: tituloPadrao, blocos: [], exercicio: false };
      brutos.push(atual);
    }
    if (bloco.tipo === "exercicio") atual.exercicio = true;
    atual.blocos.push(bloco);
  });

  const passos: Passo[] = [];
  for (const passo of brutos) {
    if (passo.condicoes && !condicoesBatem(passo.condicoes, contexto)) continue;
    if (!temConteudo(passo.blocos, contexto)) continue;
    if (passo.exercicio || passo.blocos.length < 2) {
      passos.push(passo);
      continue;
    }
    // Passo grande demais: divide entre os blocos, repetindo o título. Pedaço sem nada visível para esta pessoa
    // (só blocos condicionais que não batem) não vira passo: o que ele traria é nada.
    let pedaco: BlocoMarkdown[] = [];
    let soma = 0;
    let numero = 0;
    const fechar = () => {
      if (!pedaco.length) return;
      if (temConteudo(pedaco, contexto)) {
        passos.push({ ...passo, id: numero === 0 ? passo.id : `${passo.id}.${numero}`, blocos: pedaco });
        numero += 1;
      }
      pedaco = [];
      soma = 0;
    };
    for (const bloco of passo.blocos) {
      const tamanho = palavras(bloco, contexto);
      if (soma > 0 && soma + tamanho > PALAVRAS_POR_PASSO) fechar();
      pedaco.push(bloco);
      soma += tamanho;
    }
    fechar();
  }

  const aparecem = (item: Extraido) => item.cadeia.every((condicoes) => condicoesBatem(condicoes, contexto));
  const links = extraidos.flatMap((item) => (item.bloco.tipo === "link" && aparecem(item) ? [item.bloco] : []));
  const unicos = links.filter((link, posicao) => links.findIndex((outro) => outro.href === link.href) === posicao);
  const especialidades = [
    ...new Set(extraidos.flatMap((item) => (item.bloco.tipo === "profissionais" && aparecem(item) ? item.bloco.especialidades : []))),
  ];
  return { passos, links: unicos, especialidades };
}

// Posição (0 a total - 1) do passo que o endereço pede: "exercicio" é o passo do exercício da semana (ou o
// último, se o módulo não tiver); um número é a posição contada de 1. Qualquer outra coisa vale null.
export function posicaoDoPassoPedido(pedido: string | null, passos: Passo[]): number | null {
  if (!passos.length || !pedido) return null;
  if (pedido === "exercicio") {
    const posicao = passos.findIndex((passo) => passo.exercicio);
    return posicao >= 0 ? posicao : passos.length - 1;
  }
  const numero = Number(pedido);
  if (!Number.isInteger(numero) || numero < 1) return null;
  return Math.min(passos.length, numero) - 1;
}
