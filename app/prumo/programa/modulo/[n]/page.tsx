import { Suspense } from "react";
import { notFound } from "next/navigation";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { lerModulo } from "@/lib/prumo/conteudo";
import { TOTAL_MODULOS_PRUMO } from "@/lib/prumo/painel";
import { buscarTodosProfissionaisAtivos } from "@/lib/supabase";
import { ModuloPrumo } from "./ModuloPrumo";

type Props = { params: Promise<{ n: string }> };

// Módulos do programa do Prumo, escritos em content/prumo/modulos (fila docs/prumo/P2-P4-fila.md, P3-T05). O
// HTML leva só o número, o título e os minutos; o texto vem de /api/prumo/programa/modulo, depois de conferir
// acesso e semana. Módulo não publicado não dá 404 aqui: a conta de teste abre, e a rota é quem barra.
export async function generateStaticParams() {
  return Array.from({ length: TOTAL_MODULOS_PRUMO }, (_, indice) => ({ n: String(indice + 1) }));
}

// O params fica dentro do Suspense (exigência do cacheComponents).
export default function ModuloPrumoPage({ params }: Props) {
  return (
    <Suspense fallback={<EsqueletoFamilia variante="modulo" />}>
      <Conteudo params={params} />
    </Suspense>
  );
}

async function Conteudo({ params }: Props) {
  const { n } = await params;
  const modulo = await lerModulo(Number(n));
  if (!modulo) notFound();
  const cabecalho = { numero: modulo.numero, titulo: modulo.titulo, minutos: modulo.minutos };
  return <ModuloPrumo key={modulo.numero} cabecalho={cabecalho} profissionais={await buscarTodosProfissionaisAtivos()} />;
}
