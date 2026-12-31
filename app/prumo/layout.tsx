import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CabecalhoPrumo } from "@/components/prumo/CabecalhoPrumo";
import { MedicaoPrumo } from "@/components/prumo/MedicaoPrumo";
import { prumoVisivel } from "@/lib/prumo/config";

export const metadata: Metadata = { title: "Prumo · Margem", robots: { index: false, follow: false } };

// Os estilos do programa (familia.css, familia-lp.css e familia-oferta.css) já são globais (globals.css).
export default function PrumoLayout({ children }: { children: React.ReactNode }) {
  if (!prumoVisivel()) notFound();
  return (
    <div className="familia prumo">
      <CabecalhoPrumo />
      <main className="familia-conteudo">{children}</main>
      <MedicaoPrumo />
    </div>
  );
}
