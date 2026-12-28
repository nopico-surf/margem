import { NextResponse } from "next/server";
import { buscarProfissionalPorToken } from "@/lib/apoio/registro";
import { salvarCarteira, situacaoDaSubconta } from "@/lib/consulta/registro";

// Cadastro do profissional pra receber pagamento de consulta pela Margem: ele abre a própria conta no Asaas
// e informa o Wallet ID dela, pra onde o split manda a parte dele. A Margem não cria conta nem envia dado
// dele ao Asaas. Só pelo link pessoal (codigo_receber, com 8 aleatórios; não é o código do /plano). Depois
// do cadastro o link deixa de valer: qualquer alteração é pedida à Margem pelo WhatsApp e feita à mão.

const SEM_CACHE ={ "Cache-Control": "no-store" };
// Só o codigo_receber (nome + 8 aleatórios, migração 0065). Os códigos do /plano não valem aqui.
const TOKEN = /^[a-z]+(?:-[a-z]+)?-[a-km-np-z2-9]{8}$/;
const WALLET_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function erro(codigo: string, status: number, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: codigo, ...extra }, { status, headers: SEM_CACHE });
}

export async function POST(request: Request) {
  let corpo: Record<string, unknown>;
  try {
    const json = await request.json();
    if (!json || typeof json !== "object") return erro("pedido_invalido", 400);
    corpo = json as Record<string, unknown>;
  } catch {
    return erro("pedido_invalido", 400);
  }

  const token = typeof corpo.token === "string" ? corpo.token : "";
  if (!TOKEN.test(token)) return erro("link_invalido", 404);
  const profissional = await buscarProfissionalPorToken(token, "receber");
  if (!profissional) return erro("link_invalido", 404);

  // Quem já tem subconta recebe o mesmo "link inválido" de um código errado: sem nome, sem e-mail, sem
  // gravar nada. Assim o link não serve pra desviar o repasse de quem já está cadastrado.
  const situacao = await situacaoDaSubconta(profissional.id);
  if (!situacao) return erro("cadastro_indisponivel", 503, { motivo: "banco" });
  if (situacao.temSubconta) return erro("link_invalido", 404);

  // Abertura da tela: o nome do cadastro.
  if (corpo.consultar === true) return NextResponse.json({ nome: profissional.nome }, { headers: SEM_CACHE });

  const walletId = typeof corpo.walletId === "string" ? corpo.walletId.trim().toLowerCase() : "";
  if (!WALLET_ID.test(walletId)) return erro("campo_invalido", 400, { campo: "walletId" });
  if (!(await salvarCarteira(profissional.id, walletId))) return erro("cadastro_indisponivel", 503, { motivo: "banco" });
  return NextResponse.json({ ok: true }, { headers: SEM_CACHE });
}
