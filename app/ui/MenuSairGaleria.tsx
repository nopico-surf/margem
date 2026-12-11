"use client";

import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { SideMenu } from "@/components/layout/SideMenu";

// Menu com "Sair": o primeiro header abre o menu do admin; o segundo, o do profissional. Na galeria o
// "Sair" só fecha o menu.
export function MenuSairGaleria() {
  const [aberto, setAberto] = useState<"admin" | "profissional" | null>(null);
  const fechar = () => setAberto(null);

  return (
    <>
      <Header onOpenMenu={() => setAberto("admin")} mostrarProfissionais={false} />
      <Header onOpenMenu={() => setAberto("profissional")} mostrarProfissionais={false} />
      <SideMenu open={aberto === "admin"} onClose={fechar} rota="/admin/pacientes" admin onSair={fechar} />
      <SideMenu open={aberto === "profissional"} onClose={fechar} rota="/profissional/pacientes" soContatos onSair={fechar} />
    </>
  );
}
