"use client";

import { useState } from "react";
import { EscolherPsicologo, TEXTOS_SESSAO } from "@/components/familia/EscolherPsicologo";
import type { ProfissionalCadastrado } from "@/lib/supabase";

export function SessaoCliente({ profissionais }: { profissionais: ProfissionalCadastrado[] }) {
  const [escolhido, setEscolhido] = useState(false);
  return (
    <>
      <section className="familia-secao">
        <h1 className="header-large">{escolhido ? TEXTOS_SESSAO.tituloEscolhido : TEXTOS_SESSAO.tituloDaRota}</h1>
      </section>
      <EscolherPsicologo profissionais={profissionais} origem="programa-sessao" id="familia-sessao-profissionais" aoMudarEscolha={setEscolhido} />
    </>
  );
}
