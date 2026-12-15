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
      <Button variante="transparent" tamanho="small" href={href} alvoExterno onClick={() => clicarCanalPrumo("faq")}>
        {children}
      </Button>
      <p className="text-small-regular familia-texto-suave">
        No grupo, as outras pessoas conseguem ver o seu número. Se preferir, receba o aviso só pelo e-mail que você deixou para ver o resultado.
      </p>
    </div>
  );
}
