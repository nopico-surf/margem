// Só servidor: lê arquivo do disco.
import { comTelefones } from "./telefones";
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
    markdown = comTelefones(await readFile(path.join(PASTA, "modulos", `modulo-${String(numero).padStart(2, "0")}.md`), "utf8"));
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
    titulo: texto(dados.titulo) ?? `Semana ${numero}`,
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
      return {
        numero,
        titulo: modulo?.titulo ?? `Semana ${numero}`,
        descricao: modulo?.descricao ?? null,
        minutos: modulo?.minutos ?? null,
        publicado: modulo?.publicado ?? false,
      };
    }),
  );
}

// Cenário do treino de recusa (P3-T12, item 3): cópia do lerCenario do Fôlego, lendo content/prumo/cenarios. O
// campo objetivo_do_familiar mantém o nome do Fôlego; no Prumo é o objetivo de quem treina.
export type CenarioPrumo = {
  id: string;
  titulo: string;
  contexto: string;
  objetivo: string;
  notaDoPersonagem: string;
  focoDoFeedback: string;
};

export async function lerCenario(id: string): Promise<CenarioPrumo | null> {
  if (!/^[a-z-]+$/.test(id)) return null;
  let markdown: string;
  try {
    markdown = await readFile(path.join(PASTA, "cenarios", `${id}.md`), "utf8");
  } catch {
    return null;
  }
  const { dados } = separarFrontmatter(markdown);
  const titulo = texto(dados.titulo);
  const contexto = texto(dados.contexto);
  if (!titulo || !contexto) return null;
  return {
    id,
    titulo,
    contexto,
    objetivo: texto(dados.objetivo_do_familiar) ?? "",
    notaDoPersonagem: texto(dados.nota_do_personagem) ?? "",
    focoDoFeedback: texto(dados.foco_do_feedback) ?? "",
  };
}

// Prompts do treino, em arquivo (CLAUDE.md, seção 4). O comentário de cima e a linha "---" ficam de fora.
export async function lerPrompt(nome: "personagem" | "feedback") {
  const markdown = await readFile(path.join(PASTA, "prompts", `${nome}.md`), "utf8");
  return markdown.replace(/^[\s\S]*?\n---\r?\n/, "").trim();
}

// O aviso de abstinência do painel é o mesmo do resultado.
export async function avisoDeAbstinencia() {
  "use cache";
  const blocos = lerBlocos(comTelefones(await readFile(path.join(PASTA, "resultado-blocos.md"), "utf8")));
  return (blocos.get("AVISO_ABSTINENCIA_ALCOOL_REMEDIOS") ?? []).join(" ");
}
