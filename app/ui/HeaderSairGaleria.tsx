"use client";

import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { SideMenu } from "@/components/layout/SideMenu";
import { Button } from "@/components/ui/Button";

// Header com "Sair" ao lado do menu. O primeiro abre o menu do admin; o segundo, do profissional, não
// abre nada aqui. Na galeria o "Sair" não faz nada.
const sair = (
  <Button variante="transparent" tamanho="x-small" semPadding>
    Sair
  </Button>
);

export function HeaderSairGaleria() {
  const [menuAberto, setMenuAberto] = useState(false);

  return (
    <>
      <Header onOpenMenu={() => setMenuAberto(true)} mostrarProfissionais={false} antesDoMenu={sair} />
      <SideMenu open={menuAberto} onClose={() => setMenuAberto(false)} rota="/admin/pacientes" admin />
      <Header onOpenMenu={() => {}} mostrarProfissionais={false} antesDoMenu={sair} />
    </>
  );
}
