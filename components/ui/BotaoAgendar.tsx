"use client";

import { IconeAgendarWhatsapp } from "@/components/icons";
import { Button } from "@/components/ui/Button";

export function BotaoAgendar({
  label,
  onClick,
  href,
  disabled = false,
  tamanho,
  variante,
}: {
  label: string;
  onClick?: () => void;
  href?: string;
  disabled?: boolean;
  tamanho?: "small" | "medium";
  variante?: "primary" | "secondary";
}) {
  return (
    <Button larguraTotal tamanho={tamanho} variante={variante} disabled={disabled} href={href} alvoExterno={!!href} onClick={onClick}>
      <IconeAgendarWhatsapp size={tamanho === "medium" ? 20 : 16} />
      {label}
    </Button>
  );
}
