"use server";

// Server Action do "Sair" de /profissional/pacientes. Mora debaixo de /profissional porque o cookie da
// sessão só vai para esse caminho.

import { sairDaArea } from "@/lib/pacientes/sessao";

export async function sair() {
  await sairDaArea("profissional");
}
