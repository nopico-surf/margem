import { Suspense } from "react";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { ContaPrumo } from "./ContaPrumo";

// Entrada no programa do Prumo (fila P3, T03). Fica aberta em produção mesmo com o programa desligado: a conta
// de teste entra por aqui e ganha, na volta, o cookie que abre o programa (lib/prumo/config.ts).
// O useSearchParams fica dentro do Suspense.
export default function ContaPrumoPage() {
  return (
    <Suspense fallback={<EsqueletoFamilia />}>
      <ContaPrumo />
    </Suspense>
  );
}
