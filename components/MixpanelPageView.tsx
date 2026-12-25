"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { track } from "@/lib/mixpanel";

export function MixpanelPageView() {
  const pathname = usePathname();

  useEffect(() => {
    const tema = window.matchMedia("(prefers-color-scheme: dark)").matches ? "escuro" : "claro";
    track("pagina_visualizada", { rota: pathname, tema });
  }, [pathname]);

  return null;
}
