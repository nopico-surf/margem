"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { clicarGrupo } from "@/lib/familia/vagas";

// Link externo de uma resposta da FAQ da LP (fila N14): o mesmo Button dos links internos, em aba nova e
// com a medição do clique no grupo do WhatsApp. Cliente só por causa do onClick; a LP continua de servidor.
export function BotaoGrupoFaq({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Button variante="transparent" tamanho="small" href={href} alvoExterno onClick={() => clicarGrupo("faq")}>
      {children}
    </Button>
  );
}
