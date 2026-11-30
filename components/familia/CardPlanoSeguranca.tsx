"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { chamarApi } from "@/lib/familia/auth-cliente";
import { TEXTOS_PLANO } from "@/lib/familia/plano-seguranca";

// Card no topo de /familia/seguranca (fila N13, T09), antes dos contatos. Sem conta ou sem plano, convida a
// fazer o plano; com plano guardado, leva a ele.
export function CardPlanoSeguranca() {
  const [temPlano, setTemPlano] = useState(false);

  useEffect(() => {
    let cancelado = false;
    void (async () => {
      const resposta = await chamarApi("/api/familia/plano-seguranca");
      const dados = resposta?.ok ? ((await resposta.json()) as { plano: unknown | null }) : null;
      if (!cancelado) setTemPlano(Boolean(dados?.plano));
    })();
    return () => {
      cancelado = true;
    };
  }, []);

  return (
    <div className="familia-cartao">
      <h2 className="header-small">{TEXTOS_PLANO.cardTitulo}</h2>
      <p className="text-large">{temPlano ? TEXTOS_PLANO.cardComPlano : TEXTOS_PLANO.cardSemPlano}</p>
      <Button variante="secondary" tamanho="small" href="/familia/seguranca/plano">
        {temPlano ? TEXTOS_PLANO.cardComPlanoBotao : TEXTOS_PLANO.cardSemPlanoBotao}
      </Button>
    </div>
  );
}
