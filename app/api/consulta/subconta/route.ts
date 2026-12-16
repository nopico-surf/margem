import { NextResponse } from "next/server";
import { criarSubconta, type DadosSubconta, type ResultadoAsaas, type TipoChavePix } from "@/lib/asaas";
import { normalizarCpfCnpj } from "@/lib/apoio/documento";
import { buscarProfissionalPorToken } from "@/lib/apoio/registro";
import { criptografar } from "@/lib/consulta/cripto";
import { salvarSubconta, situacaoDaSubconta } from "@/lib/consulta/registro";

// Cadastro do profissional pra receber pagamento de consulta pela Margem: cria a subconta dele no Asaas
// (pra onde o split manda a parte dele) e guarda a chave Pix pra onde o repasse sai. Só pelo link pessoal
// do profissional (codigo_receber, com 8 aleatórios; não é o código do /plano). Depois do cadastro o link deixa de valer: qualquer alteração,
// inclusive da chave Pix, é pedida à Margem pelo WhatsApp e feita à mão, nunca por esta rota.
//
// CPF, nascimento, endereço e renda só atravessam esta rota a caminho do Asaas: não são gravados nem vão
// pra log. A chave de API da subconta é gravada criptografada (lib/consulta/cripto.ts).

// A criação da subconta no Asaas pode levar até 180 s (lib/asaas.ts).
export const maxDuration = 200;

const SEM_CACHE ={ "Cache-Control": "no-store" };
// Só o codigo_receber (nome + 8 aleatórios, migração 0065). Os códigos do /plano não valem aqui.
const TOKEN = /^[a-z]+(?:-[a-z]+)?-[a-km-np-z2-9]{8}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATA = /^\d{4}-\d{2}-\d{2}$/;
const EVP = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TIPOS_EMPRESA = ["MEI", "LIMITED", "INDIVIDUAL", "ASSOCIATION"] as const;
const TIPOS_CHAVE: TipoChavePix[] = ["CPF", "CNPJ", "EMAIL", "PHONE", "EVP"];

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

// Chave Pix conferida pelo tipo. Devolve a chave no formato que o Asaas espera, ou null.
function normalizarChavePix(tipo: unknown, chave: unknown): { tipo: TipoChavePix; chave: string } | null {
  const t = TIPOS_CHAVE.find((opcao) => opcao === tipo);
  if (!t || typeof chave !== "string") return null;
  const bruta = chave.trim();
  if (t === "CPF" || t === "CNPJ") {
    const documento = normalizarCpfCnpj(bruta);
    if (!documento || (t === "CPF") !== (documento.length === 11)) return null;
    return { tipo: t, chave: documento };
  }
  if (t === "EMAIL") return bruta.length <= 77 && EMAIL.test(bruta) ? { tipo: t, chave: bruta.toLowerCase() } : null;
  if (t === "PHONE") {
    const numero = digitos(bruta).replace(/^55(?=\d{10,11}$)/, "");
    return /^\d{10,11}$/.test(numero) ? { tipo: t, chave: numero } : null;
  }
  return EVP.test(bruta) ? { tipo: t, chave: bruta.toLowerCase() } : null;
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

  const pix = normalizarChavePix(corpo.tipoChavePix, corpo.chavePix);
  if (!pix) return erro("chave_pix_invalida", 400, { campo: "chavePix" });

  // Sem a chave de criptografia, a subconta seria criada no Asaas e a chave dela se perderia: nem tenta.
  if (!criptografar("conferencia")) {
    console.error("[consulta] ASAAS_CHAVE_SUBCONTAS ausente ou inválida: cadastro de subconta bloqueado");
    return erro("cadastro_indisponivel", 503, { motivo: "configuracao" });
  }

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
  const subconta = await criarSubconta(dados);
  if (!subconta.ok) return erroDoAsaas(subconta);

  const chaveCriptografada = criptografar(subconta.dados.chave);
  if (!chaveCriptografada) {
    // A subconta existe no Asaas, mas sem a chave guardada o repasse não sai. O id vai pro log (não é
    // dado pessoal) pra o Vitor resolver com o Asaas.
    console.error(`[consulta] subconta ${subconta.dados.subcontaId} criada sem ASAAS_CHAVE_SUBCONTAS: chave não guardada`);
    return erro("sem_confirmacao", 503);
  }
  const salvo = await salvarSubconta(profissional.id, {
    subcontaId: subconta.dados.subcontaId,
    walletId: subconta.dados.walletId,
    chaveCriptografada,
    chavePix: pix.chave,
    tipoChavePix: pix.tipo,
  });
  if (!salvo) {
    console.error(`[consulta] subconta ${subconta.dados.subcontaId} criada mas não gravada no profissional`);
    return erro("sem_confirmacao", 503);
  }
  return NextResponse.json({ ok: true }, { headers: SEM_CACHE });
}
