"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { clicarCanalPrumo } from "@/lib/prumo/canal";

// Link do canal do WhatsApp numa resposta da FAQ da LP do Prumo (fila P1, T06): igual ao BotaoGrupoFaq do
// Fôlego. Sem link do canal ainda, não aparece nada.
export function BotaoCanalFaq({ href, children }: { href: string; children: ReactNode }) {
  if (!href) return null;
  return (
    <div>
      <Button variante="transparent" tamanho="medium" semPadding href={href} alvoExterno onClick={() => clicarCanalPrumo("faq")}>
        {children}
      </Button>    </div>
  );
}
