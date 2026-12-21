import { Suspense } from "react";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { ModoDiscreto } from "@/components/familia/ModoDiscreto";
import { BarraAbasPrumo } from "@/components/prumo/BarraAbasPrumo";
import { COOKIE_TESTE_PRUMO, programaPrumoFechado } from "@/lib/prumo/config";

// Programa logado do Prumo (fila P3). O cabeçalho e a classe .familia vêm de app/prumo/layout.tsx.
export default function ProgramaPrumoLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ModoDiscreto />
      <Suspense>
        <SoComProgramaAberto>{children}</SoComProgramaAberto>
      </Suspense>
      <BarraAbasPrumo />
    </>
  );
}

// cookies() só é lido com o programa fechado, e precisa do Suspense (cacheComponents). Aqui o 404 já sai com a
// resposta começada: o status 404 de verdade é do proxy.ts, que barra antes.
async function SoComProgramaAberto({ children }: { children: React.ReactNode }) {
  if (programaPrumoFechado() && (await cookies()).get(COOKIE_TESTE_PRUMO)?.value !== "1") notFound();
  return children;
}
