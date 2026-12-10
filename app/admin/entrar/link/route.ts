import type { NextRequest } from "next/server";
import { enviarLink } from "@/lib/pacientes/entrar";

// Pede o link de acesso do admin (lib/pacientes/entrar.ts). Fica debaixo de /admin para o cookie da área
// ser gravado e lido no mesmo caminho.
export function POST(request: NextRequest) {
  return enviarLink(request, "admin");
}
