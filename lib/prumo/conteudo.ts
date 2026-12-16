// Só servidor: lê arquivo do disco.
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { lerBlocosMarkdown, separarFrontmatter, type BlocoMarkdown } from "../familia/markdown";
import { lerBlocos } from "../familia/resultado";
import { TOTAL_MODULOS_PRUMO } from "./painel";

// Conteúdo do programa do Prumo, lido de content/prumo (fila docs/prumo/P2-P4-fila.md, P3-T05): cópia do
// leitor do Fôlego (lib/familia/conteudo.ts). O contrato dos módulos está em content/prumo/modulos/LEIA-ME.md.
//
// "publicado: false" (todos, até a revisão clínica): o texto só sai para conta de teste
// (app/api/prumo/programa/modulo). O título e os minutos aparecem no painel e no topo da tela do módulo.

const PASTA = path.join(process.cwd(), "content", "prumo");

export type ModuloPrumoDados = {
  numero: number;
  titulo: string;
  descricao: string | null;
  regua: string | null;
  publicado: boolean;
  cenarioSimulador: string | null;
  audio: string | null;
  video: string | null;
  minutos: number | null;
  blocos: BlocoMarkdown[];
};

function texto(valor: unknown) {
  return typeof valor === "string" && valor.length > 0 ? valor : null;
}

export async function lerModulo(numero: number): Promise<ModuloPrumoDados | null> {
  if (!Number.isInteger(numero) || numero < 1 || numero > TOTAL_MODULOS_PRUMO) return null;
  let markdown: string;
  try {
    markdown = await readFile(path.join(PASTA, "modulos", `modulo-${String(numero).padStart(2, "0")}.md`), "utf8");
  } catch {
    return null;
  }
  const { dados, corpo } = separarFrontmatter(markdown);
  const cenarioSimulador = await cenarioExistente(texto(dados.cenario_simulador));
  const blocos = lerBlocosMarkdown(corpo);
  // O botão do treino de cada item abre o cenário do item ou, sem ele, o do módulo. Cenário sem arquivo fica
  // nulo, e o botão não aparece.
  for (const bloco of blocos) {
    if (bloco.tipo === "exercicio") bloco.cenario = bloco.cenario ? await cenarioExistente(bloco.cenario) : cenarioSimulador;
  }
  return {
    numero,
    titulo: texto(dados.titulo) ?? `Módulo ${numero}`,
    descricao: texto(dados.descricao),
    regua: texto(dados.regua),
    publicado: dados.publicado === true,
    cenarioSimulador,
    audio: texto(dados.audio),
    video: texto(dados.video),
    minutos: typeof dados.minutos === "number" ? dados.minutos : null,
    blocos,
  };
}

async function cenarioExistente(id: string | null) {
  if (!id || !/^[a-z-]+$/.test(id)) return null;
  try {
    await access(path.join(PASTA, "cenarios", `${id}.md`));
    return id;
  } catch {
    return null;
  }
}

// O que o painel mostra dos 8 módulos, lido no build.
export async function modulosDoPainel() {
  "use cache";
  const numeros = Array.from({ length: TOTAL_MODULOS_PRUMO }, (_, indice) => indice + 1);
  return Promise.all(
    numeros.map(async (numero) => {
      const modulo = await lerModulo(numero);
      return { numero, titulo: modulo?.titulo ?? `Módulo ${numero}`, minutos: modulo?.minutos ?? null, publicado: modulo?.publicado ?? false };
    }),
  );
}

// O aviso de abstinência do painel é o mesmo do resultado.
export async function avisoDeAbstinencia() {
  "use cache";
  const blocos = lerBlocos(await readFile(path.join(PASTA, "resultado-blocos.md"), "utf8"));
  return (blocos.get("AVISO_ABSTINENCIA_ALCOOL_REMEDIOS") ?? []).join(" ");
}
