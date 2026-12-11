import { EntrarPrumo } from "../EntrarPrumo";

// Volta do Google ou do Facebook. O cliente do Supabase troca o código da URL pela sessão sozinho (PKCE).
export default function RetornoPrumoPage() {
  return <EntrarPrumo />;
}
