import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AREA_PROFISSIONAL_LIGADA } from "@/lib/pacientes/acesso";

// Área de quem atende pela Margem (fila docs/pacientes/P1-fila.md, T06). Fora do ar enquanto
// NEXT_PUBLIC_AREA_PROFISSIONAL não for "true" (o proxy também devolve 404). Fora do Google e sem
// medição (lib/sem-medicao.ts). A sessão é conferida pelo proxy e pelas páginas (exigirProfissional).
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function ProfissionalLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  if (!AREA_PROFISSIONAL_LIGADA) notFound();
  return children;
}
