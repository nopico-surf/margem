import type { Metadata } from "next";

// Admin do controle de pacientes (fila docs/pacientes/P1-fila.md, T06). Fechado (404) sem ADMIN_EMAILS;
// sem sessão ou com e-mail fora da lista, o proxy manda para /admin/entrar. As páginas conferem de novo
// com exigirAdmin (lib/pacientes/sessao.ts) e usam a service role. Fora do Google e sem medição
// (lib/sem-medicao.ts).
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
