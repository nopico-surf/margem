"use client";

import { IconeDeAcao } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import type { CardAction } from "@/components/conversa/types";

type ActionButtonProps = CardAction & { onClick?: () => void; tamanho?: "small" | "medium"; larguraTotal?: boolean; variante?: "primary" | "secondary" | "transparent" };

export function ActionButton({ label, icon, href, onClick, tamanho, larguraTotal, variante = "secondary" }: ActionButtonProps) {
  return (
    <Button variante={variante} tamanho={tamanho} larguraTotal={larguraTotal} redondo href={href} alvoExterno={Boolean(href)} onClick={onClick}>
      {icon && <IconeDeAcao nome={icon} size={tamanho === "medium" ? 20 : 16} />}
      {label}
    </Button>
  );
}
