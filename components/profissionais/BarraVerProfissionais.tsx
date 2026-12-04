"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { comoFuncionaPara, ID_LISTA_PROFISSIONAIS, type Especialidade } from "@/lib/profissionais/como-funciona";

// Barra fixa do celular em /profissionais: aparece quando a lista já ficou toda pra cima da tela. É a
// mesma barra do "Agendar" do profissional (.profissional-agendar-barra), que no desktop não aparece.
export function BarraVerProfissionais({ especialidade }: { especialidade: Especialidade }) {
  const [visivel, setVisivel] = useState(false);
  const [botao] = comoFuncionaPara(especialidade).botoes;

  useEffect(() => {
    const lista = document.getElementById(ID_LISTA_PROFISSIONAIS);
    if (!lista) return;

    const observador = new IntersectionObserver(([entrada]) => {
      setVisivel(!entrada.isIntersecting && entrada.boundingClientRect.top < 0);
    });
    observador.observe(lista);
    return () => observador.disconnect();
  }, []);

  if (!visivel) return null;

  return (
    <div className="profissional-agendar-barra">
      <Button tamanho="medium" larguraTotal href={`#${ID_LISTA_PROFISSIONAIS}`}>
        {botao.rotulo}
      </Button>
    </div>
  );
}
