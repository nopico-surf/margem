import type { NextRequest } from "next/server";
import { retornoDoLink } from "@/lib/pacientes/entrar";

// Volta do link do e-mail: troca o código pela sessão e liga o usuário ao cadastro
// (lib/pacientes/entrar.ts). Precisa estar nas Redirect URLs do Supabase.
export function GET(request: NextRequest) {
  return retornoDoLink(request, "profissional");
}
