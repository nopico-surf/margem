// Contas de teste: abrem os 8 módulos sempre, sem compra e sem esperar a semana, pra testar em produção.
// E-mails separados por vírgula na variável FAMILIA_TESTADORES (só no servidor).
export function ehTestador(email: string | null | undefined) {
  if (!email) return false;
  const lista = (process.env.FAMILIA_TESTADORES ?? "").split(",").map((item) => item.trim().toLowerCase()).filter(Boolean);
  return lista.includes(email.trim().toLowerCase());
}
