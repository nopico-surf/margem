"use client";

import { ExemplosTocaveis } from "@/components/ui/ExemplosTocaveis";
import { InputText } from "@/components/ui/InputText";
import { MAXIMO_TEXTO_PLANO, type PassoComOpcoes, type Rascunho } from "@/lib/prumo/plano-vontade";

// O que a pessoa muda num passo da Margem: as opções para tocar (pode mais de uma) e o campo para a dela. O título
// do passo é fixo. Usado na edição e na hora da vontade.
export function CamposDoPasso({ passo, opcoes, rascunho, onChange }: { passo: PassoComOpcoes; opcoes: string[]; rascunho: Rascunho; onChange: (novo: Rascunho) => void }) {
  return (
    <>
      <ExemplosTocaveis
        exemplos={opcoes}
        valor={rascunho.marcadas}
        idCampo="vontade-outra"
        rotulo={passo.titulo}
        onEscolher={(opcao) => {
          const marcadas = rascunho.marcadas.includes(opcao) ? rascunho.marcadas.filter((item) => item !== opcao) : [...rascunho.marcadas, opcao];
          onChange({ ...rascunho, marcadas });
        }}
      />
      <InputText id="vontade-outra" rotulo={passo.outra} value={rascunho.outra} maxLength={MAXIMO_TEXTO_PLANO} autoComplete="off" onChange={(outra) => onChange({ ...rascunho, outra })} />
    </>
  );
}
