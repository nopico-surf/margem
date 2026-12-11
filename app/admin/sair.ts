"use server";

// Server Action do "Sair" de /admin/pacientes e /admin/painel. Mora debaixo de /admin porque o cookie da
// sessão só vai para esse caminho.

import { sairDaArea } from "@/lib/pacientes/sessao";

export async function sair() {
  await sairDaArea("admin");
}
