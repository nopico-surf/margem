import { readFile } from "node:fs/promises";
import path from "node:path";
import { Suspense } from "react";
import type { Metadata } from "next";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { separarFrontmatter } from "@/lib/familia/markdown";
import { lerBlocos } from "@/lib/familia/resultado";
import { TOTAL_MODULOS_PRUMO } from "@/lib/prumo/painel";
import { buscarTodosProfissionaisAtivos } from "@/lib/supabase";
import { PainelPrumo, type ModuloDoPainelPrumo } from "./PainelPrumo";

// Painel do programa do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T04). Título e minutos dos módulos vêm do
// frontmatter de content/prumo/modulos e o texto do aviso de abstinência, do resultado, lidos no build; o
// resto é da pessoa logada e vem de /api/prumo/programa/painel, no cliente. A leitura dos módulos passa para
// lib/prumo/conteudo.ts quando ele existir (P3-T05), que decide também o que vale do "publicado".
export const metadata: Metadata = { robots: { index: false, follow: false } };

async function conteudoDoPainel() {
  "use cache";
  const pasta = path.join(process.cwd(), "content", "prumo");
  const numeros = Array.from({ length: TOTAL_MODULOS_PRUMO }, (_, indice) => indice + 1);
  const modulos = await Promise.all(
    numeros.map(async (numero): Promise<ModuloDoPainelPrumo> => {
      const markdown = await readFile(path.join(pasta, "modulos", `modulo-${String(numero).padStart(2, "0")}.md`), "utf8").catch(() => "");
      const { dados } = separarFrontmatter(markdown);
      return {
        numero,
        titulo: typeof dados.titulo === "string" && dados.titulo ? dados.titulo : `Módulo ${numero}`,
        minutos: typeof dados.minutos === "number" ? dados.minutos : null,
      };
    }),
  );
  const blocos = lerBlocos(await readFile(path.join(pasta, "resultado-blocos.md"), "utf8"));
  const avisoAbstinencia = (blocos.get("AVISO_ABSTINENCIA_ALCOOL_REMEDIOS") ?? []).join(" ");
  return { modulos, avisoAbstinencia };
}

export default async function PainelPrumoPage() {
  const { modulos, avisoAbstinencia } = await conteudoDoPainel();
  return (
    <Suspense fallback={<EsqueletoFamilia variante="painel" />}>
      <ComProfissionais modulos={modulos} avisoAbstinencia={avisoAbstinencia} />
    </Suspense>
  );
}

async function ComProfissionais({ modulos, avisoAbstinencia }: { modulos: ModuloDoPainelPrumo[]; avisoAbstinencia: string }) {
  return <PainelPrumo modulos={modulos} avisoAbstinencia={avisoAbstinencia} profissionais={await buscarTodosProfissionaisAtivos()} />;
}
