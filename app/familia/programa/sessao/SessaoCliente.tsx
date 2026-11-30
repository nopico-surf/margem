"use client";

import { EscolherPsicologo, TEXTOS_SESSAO } from "@/components/familia/EscolherPsicologo";
import type { ProfissionalCadastrado } from "@/lib/supabase";

export function SessaoCliente({ profissionais }: { profissionais: ProfissionalCadastrado[] }) {
  return (
    <>
      <section className="familia-secao">
        <h1 className="header-large">{TEXTOS_SESSAO.tituloDaRota}</h1>
      </section>
      <EscolherPsicologo profissionais={profissionais} origem="programa-sessao" id="familia-sessao-profissionais" />
    </>
  );
}
