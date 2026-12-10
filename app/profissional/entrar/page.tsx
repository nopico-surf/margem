import type { Metadata } from "next";
import { Suspense } from "react";
import { LoaderTela } from "@/components/ui/LoaderTela";
import { EntrarCliente } from "./EntrarCliente";

// Login do profissional por link no e-mail (fila docs/pacientes/P1-fila.md, T06). ?acesso=negado vem do
// retorno do link quando o e-mail não está ligado a um cadastro ativo (lib/pacientes/entrar.ts).
export const metadata: Metadata = {
  title: "Área de quem atende pela Margem",
};

type Props = { searchParams: Promise<{ acesso?: string | string[] }> };

export default function EntrarProfissionalPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<LoaderTela />}>
      <Conteudo searchParams={searchParams} />
    </Suspense>
  );
}

async function Conteudo({ searchParams }: Props) {
  const { acesso } = await searchParams;
  return <EntrarCliente area="profissional" negado={acesso === "negado"} />;
}
