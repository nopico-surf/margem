"use client";

import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/Button";

// Header com "Sair": sem menu (admin) e ao lado do menu (profissional). Na galeria o botão não faz nada.
const sair = (
  <Button variante="transparent" tamanho="x-small" semPadding>
    Sair
  </Button>
);

export function HeaderSairGaleria() {
  return (
    <>
      <Header onOpenMenu={() => {}} semMenu antesDoMenu={sair} />
      <Header onOpenMenu={() => {}} mostrarProfissionais={false} antesDoMenu={sair} />
    </>
  );
}
