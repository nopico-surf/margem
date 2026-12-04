"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { comoFuncionaPara, ID_LISTA_PROFISSIONAIS, type Especialidade } from "@/lib/profissionais/como-funciona";

// Barra fixa do celular em /profissionais: aparece quando metade do último card já passou do topo da tela. É a
// mesma barra do "Agendar" do profissional (.profissional-agendar-barra), que no desktop não aparece.
export function BarraVerProfissionais({ especialidade }: { especialidade: Especialidade }) {
  const [visivel, setVisivel] = useState(false);
  const [botao] = comoFuncionaPara(especialidade).botoes;

  useEffect(() => {
    const conferir = () => {
      const lista = document.getElementById(ID_LISTA_PROFISSIONAIS);
      if (!lista) return;
      // Buscado a cada rolagem: os cards trocam com a aba e quando substituem o skeleton.
      const ultimo = lista.querySelector(".profissionais-grid")?.lastElementChild ?? lista;
      const { top, height } = ultimo.getBoundingClientRect();
      setVisivel(top + height / 2 < 0);
    };

    conferir();
    window.addEventListener("scroll", conferir, { passive: true });
    window.addEventListener("resize", conferir);
    return () => {
      window.removeEventListener("scroll", conferir);
      window.removeEventListener("resize", conferir);
    };
  }, [especialidade]);

  if (!visivel) return null;

  return (
    <div className="profissional-agendar-barra">
      <Button tamanho="medium" larguraTotal href={`#${ID_LISTA_PROFISSIONAIS}`}>
        {botao.rotulo}
      </Button>
    </div>
  );
}
