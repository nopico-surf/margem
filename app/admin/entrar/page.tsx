import { EntrarCliente } from "@/app/profissional/entrar/EntrarCliente";

// Login do admin por link no e-mail (fila docs/pacientes/P1-fila.md, T06). A fila não traz textos próprios
// para esta tela: usa os mesmos de /profissional/entrar. O link só é enviado para e-mails de ADMIN_EMAILS.
export default function EntrarAdminPage() {
  return <EntrarCliente area="admin" />;
}
