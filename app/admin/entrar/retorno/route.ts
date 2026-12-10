import type { NextRequest } from "next/server";
import { retornoDoLink } from "@/lib/pacientes/entrar";

// Volta do link do e-mail do admin (lib/pacientes/entrar.ts). Precisa estar nas Redirect URLs do Supabase.
export function GET(request: NextRequest) {
  return retornoDoLink(request, "admin");
}
