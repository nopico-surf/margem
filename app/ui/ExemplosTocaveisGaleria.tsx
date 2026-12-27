"use client";

import { useState } from "react";
import { ExemplosTocaveis } from "@/components/ui/ExemplosTocaveis";
import { InputText } from "@/components/ui/InputText";

const EXEMPLOS = ["Tomar banho assim que chegar", "Jantar logo", "Voltar por outro caminho", "Ligar para alguém"];

// Estados: nada marcado, um marcado (o texto do campo), e campo de lista com vários marcados.
export function ExemplosTocaveisGaleria() {
  const [vazio, setVazio] = useState("");
  const [preenchido, setPreenchido] = useState(EXEMPLOS[1]);
  const [ideias, setIdeias] = useState([EXEMPLOS[0], EXEMPLOS[2]]);
  return (
    <>
      <ExemplosTocaveis exemplos={EXEMPLOS} valor={vazio} idCampo="galeria-exemplos-vazio" onEscolher={setVazio} />
      <InputText id="galeria-exemplos-vazio" rotulo="Escreva uma ideia" value={vazio} autoComplete="off" onChange={setVazio} />
      <ExemplosTocaveis exemplos={EXEMPLOS} valor={preenchido} idCampo="galeria-exemplos-preenchido" onEscolher={setPreenchido} />
      <InputText id="galeria-exemplos-preenchido" rotulo="Escreva uma ideia" value={preenchido} autoComplete="off" onChange={setPreenchido} />
      <ExemplosTocaveis
        exemplos={EXEMPLOS}
        valor={ideias}
        idCampo="galeria-exemplos-lista"
        onEscolher={(exemplo) => setIdeias((atuais) => (atuais.includes(exemplo) ? atuais : [...atuais, exemplo]))}
      />
      <InputText id="galeria-exemplos-lista" rotulo="Escreva uma ideia" value="" autoComplete="off" onChange={() => {}} />
    </>
  );
}
