// Pré-gera o áudio dos 8 módulos do Fôlego nas versões mais comuns (álcool, outras drogas e apostas,
// cada uma sem modo segurança e sem cautela). As outras versões nascem no primeiro toque.
//
// Rodar depois do deploy, com o token de uma conta de teste (e-mail em FAMILIA_TESTADORES na Vercel):
//   $env:FAMILIA_TOKEN = "<access_token da conta de teste>"
//   node scripts/gerar-audios-familia.mjs https://somosmargem.com.br
// O token vem da sessão do Supabase da conta de teste (localStorage do navegador logado, chave sb-...-auth-token).

const base = (process.argv[2] ?? "https://somosmargem.com.br").replace(/\/$/, "");
const token = process.env.FAMILIA_TOKEN;
if (!token) {
  console.error("Falta a variável FAMILIA_TOKEN.");
  process.exit(1);
}

const versoes = [["alcool"], ["outras_drogas"], ["apostas"]];
let falhas = 0;

for (const problemas of versoes) {
  for (let modulo = 1; modulo <= 8; modulo += 1) {
    const rotulo = `módulo ${modulo} (${problemas[0]})`;
    try {
      const resposta = await fetch(`${base}/api/familia/audio`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ modulo, contexto: { problemas, seguranca: false, cautela: false, reacao: "ainda_nao_tentei" } }),
        signal: AbortSignal.timeout(130000),
      });
      const dados = await resposta.json().catch(() => ({}));
      if (!resposta.ok || !dados.url) throw new Error(`http ${resposta.status} ${dados.error ?? ""}`);
      console.log(`ok   ${rotulo}: ${dados.url}`);
    } catch (erro) {
      falhas += 1;
      console.error(`FALHOU ${rotulo}: ${erro instanceof Error ? erro.message : erro}`);
    }
  }
}

process.exit(falhas ? 1 : 0);
