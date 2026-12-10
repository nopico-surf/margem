import type { NextRequest } from "next/server";
import { enviarLink } from "@/lib/pacientes/entrar";

// Pede o link de acesso por e-mail (lib/pacientes/entrar.ts). Fica debaixo de /profissional para o
// cookie da área (code verifier do PKCE) ser gravado e lido no mesmo caminho.
export function POST(request: NextRequest) {
  return enviarLink(request, "profissional");
}
