// Contas de teste do Prumo: abrem o programa sem compra, pra testar em produção.
// E-mails separados por vírgula na variável PRUMO_TESTADORES (só no servidor).
export function ehTestador(email: string | null | undefined) {
  if (!email) return false;
  const lista = (process.env.PRUMO_TESTADORES ?? "").split(",").map((item) => item.trim().toLowerCase()).filter(Boolean);
  return lista.includes(email.trim().toLowerCase());
}
