import type { Metadata } from "next";
import { Suspense } from "react";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { lerBlocosDoResultado, lerModulo, TOTAL_MODULOS } from "@/lib/familia/conteudo";
import { paragrafosDoAlertaAutolesao } from "@/lib/familia/resultado";
import { buscarTodosProfissionaisAtivos } from "@/lib/supabase";
import { CheckinCliente } from "./CheckinCliente";

// Check-in semanal (briefing M8b; fila N13, T12). Tudo no cliente: as respostas são da pessoa logada e passam
// pela rota /api/familia/checkin. Os títulos dos módulos vêm do conteúdo (a devolutiva diz qual chega na semana
// seguinte) e os profissionais, da busca cacheada (carrossel das sugestões de conversa). O texto do alerta de
// risco da pessoa vem do mesmo bloco do resultado (fila N15, T03), para a devolutiva com "Sim" nessa pergunta.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function CheckinPage() {
  return (
    <Suspense fallback={<EsqueletoFamilia />}>
      <Conteudo />
    </Suspense>
  );
}

async function Conteudo() {
  const numeros = Array.from({ length: TOTAL_MODULOS }, (_, indice) => indice + 1);
  const [lidos, blocos, profissionais] = await Promise.all([Promise.all(numeros.map((numero) => lerModulo(numero))), lerBlocosDoResultado(), buscarTodosProfissionaisAtivos()]);
  const modulos = lidos.filter((modulo): modulo is NonNullable<typeof modulo> => modulo !== null && modulo.publicado).map((modulo) => ({ numero: modulo.numero, titulo: modulo.titulo }));
  return <CheckinCliente modulos={modulos} profissionais={profissionais} alertaAutolesao={paragrafosDoAlertaAutolesao(blocos)} />;
}
