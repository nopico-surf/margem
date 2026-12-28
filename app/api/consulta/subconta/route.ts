import { NextResponse } from "next/server";
import { criarSubconta, type DadosSubconta, type ResultadoAsaas } from "@/lib/asaas";
import { normalizarCpfCnpj } from "@/lib/apoio/documento";
import { buscarProfissionalPorToken } from "@/lib/apoio/registro";
import { VERSAO_ACEITE_ASAAS } from "@/lib/consulta/aceite";
import { registrarAceiteAsaas, salvarSubconta, situacaoDaSubconta } from "@/lib/consulta/registro";

// Cadastro do profissional pra receber pagamento de consulta pela Margem: com o aceite dele, cria a conta
// no Asaas (pra onde o split manda a parte dele). Só pelo link pessoal do profissional (codigo_receber, com
// 8 aleatórios; não é o código do /plano). Depois do cadastro o link deixa de valer: qualquer alteração é
// pedida à Margem pelo WhatsApp e feita à mão, nunca por esta rota.
//
// CPF, nascimento, endereço e renda só atravessam esta rota a caminho do Asaas: não são gravados nem vão
// pra log. A chave de API da conta criada não é guardada (lib/asaas.ts).

// A criação da subconta no Asaas pode levar até 180 s (lib/asaas.ts).
export const maxDuration = 200;

const SEM_CACHE ={ "Cache-Control": "no-store" };
// Só o codigo_receber (nome + 8 aleatórios, migração 0065). Os códigos do /plano não valem aqui.
const TOKEN = /^[a-z]+(?:-[a-z]+)?-[a-km-np-z2-9]{8}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATA = /^\d{4}-\d{2}-\d{2}$/;
const TIPOS_EMPRESA = ["MEI", "LIMITED", "INDIVIDUAL", "ASSOCIATION"] as const;

function erro(codigo: string, status: number, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: codigo, ...extra }, { status, headers: SEM_CACHE });
}

function textoDe(corpo: Record<string, unknown>, campo: string, maximo = 100) {
  const valor = typeof corpo[campo] === "string" ? (corpo[campo] as string).trim().replace(/\s+/g, " ") : "";
  return valor.length > 0 && valor.length <= maximo ? valor : null;
}

function digitos(valor: unknown) {
  return typeof valor === "string" ? valor.replace(/\D/g, "") : "";
}

function dataValida(data: string) {
  if (!DATA.test(data)) return false;
  const momento = Date.parse(`${data}T12:00:00Z`);
  const ano = Number(data.slice(0, 4));
  return Number.isFinite(momento) && new Date(momento).toISOString().startsWith(data) && ano >= 1920 && momento < Date.now();
}

// Qual dado o Asaas recusou, pela frase dele, pra tela dizer o que corrigir.
function motivoDaRecusa(frase = "") {
  if (/e-?mail.*em uso/i.test(frase)) return "email_em_uso";
  if (/\b(cpf|cnpj)\b.*em uso/i.test(frase)) return "documento_em_uso";
  if (/\bcep\b/i.test(frase)) return "cep";
  return undefined;
}

function erroDoAsaas(resultado: Extract<ResultadoAsaas<unknown>, { ok: false }>) {
  if (resultado.status === 400) return erro("dados_recusados", 422, { recusa: motivoDaRecusa(resultado.frase) });
  // Sem resposta clara, a conta pode ter sido criada mesmo assim: a tela pede pra não enviar de novo.
  const semResposta =
    resultado.motivo === "tempo_esgotado" || resultado.motivo === "erro_inesperado" || resultado.motivo === "resposta_invalida" || (resultado.status ?? 0) >= 500;
  if (semResposta) {
    console.error(`[consulta] subconta sem confirmação do Asaas (${resultado.motivo}): conferir a lista de subcontas`);
    return erro("sem_confirmacao", 503);
  }
  return erro("cadastro_indisponivel", 503, { motivo: resultado.motivo });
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

  // Abertura da tela: o nome e o e-mail do cadastro.
  if (corpo.consultar === true) {
    return NextResponse.json({ nome: profissional.nome, email: profissional.email }, { headers: SEM_CACHE });
  }

  if (corpo.aceite !== true) return erro("campo_invalido", 400, { campo: "aceite" });

  // Campo a campo, pra tela apontar qual corrigir.
  const cpfCnpj = normalizarCpfCnpj(corpo.cpfCnpj);
  if (!cpfCnpj) return erro("campo_invalido", 400, { campo: "cpfCnpj" });
  const pessoaFisica = cpfCnpj.length === 11;
  const nome = textoDe(corpo, "nome") ?? profissional.nome;
  const email = (textoDe(corpo, "email", 254) ?? profissional.email ?? "").toLowerCase();
  if (!EMAIL.test(email)) return erro("campo_invalido", 400, { campo: "email" });

  const nascimento = typeof corpo.nascimento === "string" ? corpo.nascimento : "";
  if (pessoaFisica && !dataValida(nascimento)) return erro("campo_invalido", 400, { campo: "nascimento" });
  const tipoEmpresa = TIPOS_EMPRESA.find((tipo) => tipo === corpo.tipoEmpresa);
  if (!pessoaFisica && !tipoEmpresa) return erro("campo_invalido", 400, { campo: "tipoEmpresa" });

  const celular = digitos(corpo.celular).replace(/^55(?=\d{10,11}$)/, "");
  if (!/^\d{11}$/.test(celular)) return erro("campo_invalido", 400, { campo: "celular" });
  const renda = typeof corpo.rendaMensal === "number" ? corpo.rendaMensal : Number(digitos(corpo.rendaMensal));
  if (!Number.isFinite(renda) || renda <= 0 || renda > 10_000_000) return erro("campo_invalido", 400, { campo: "rendaMensal" });
  const cep = digitos(corpo.cep);
  if (!/^\d{8}$/.test(cep)) return erro("campo_invalido", 400, { campo: "cep" });
  const endereco = textoDe(corpo, "endereco");
  if (!endereco) return erro("campo_invalido", 400, { campo: "endereco" });
  const numero = textoDe(corpo, "numero", 20);
  if (!numero) return erro("campo_invalido", 400, { campo: "numero" });
  const bairro = textoDe(corpo, "bairro");
  if (!bairro) return erro("campo_invalido", 400, { campo: "bairro" });
  const complemento = textoDe(corpo, "complemento") ?? undefined;

  const dados: DadosSubconta = {
    nome,
    email,
    cpfCnpj,
    ...(pessoaFisica ? { nascimento } : { tipoEmpresa }),
    celular,
    rendaMensal: Math.round(renda),
    endereco,
    numero,
    complemento,
    bairro,
    cep,
  };
  // Sem o aceite gravado, nada vai pro Asaas.
  if (!(await registrarAceiteAsaas(profissional.id, VERSAO_ACEITE_ASAAS))) return erro("cadastro_indisponivel", 503, { motivo: "banco" });
  const subconta = await criarSubconta(dados);
  if (!subconta.ok) return erroDoAsaas(subconta);

  const salvo = await salvarSubconta(profissional.id, subconta.dados);
  if (!salvo) {
    console.error(`[consulta] subconta ${subconta.dados.subcontaId} criada mas não gravada no profissional`);
    return erro("sem_confirmacao", 503);
  }
  return NextResponse.json({ ok: true }, { headers: SEM_CACHE });
}
