// Contas da tela /admin/painel (fila docs/pacientes/P1-fila.md, T08). Funções puras: a página busca as
// linhas no servidor e a tela conta aqui, então o mês e os filtros trocam sem ir ao servidor.
//
// Mês é sempre o de São Paulo. "Ativos agora" só existe no mês atual (null nos outros). "Esfriou" e
// "Conferir" são as marcas de hoje, as mesmas da tela de pacientes: não mudam com o mês.
//
// Filtros de profissional e especialidade: olham o profissional do paciente (ou do pagamento). Contato
// ainda sem profissional entra no filtro de especialidade pelo que a pessoa procura (a mesma regra da
// coluna Atendimento), fica de fora do filtro de profissional e nunca entra numa linha da tabela por
// profissional.

import type { Especialidade } from "../consulta/valores";
import { diaDeSaoPaulo, marcaConferir, marcaEsfriou } from "./admin";
import type { PacienteAdmin, ProfissionalAdmin } from "./admin";
import type { MotivoNaoFechou } from "./regras";

export type PacientePainel = Pick<
  PacienteAdmin,
  "id" | "nome" | "profissionalId" | "status" | "statusDesde" | "statusDefinidoPor" | "ultimoPagamentoEm" | "pausaAte" | "procura"
> & {
  criadoEm: string;
  primeiroPagamentoEm: string | null;
};

export type ProfissionalPainel = Pick<ProfissionalAdmin, "id" | "nome" | "especialidade" | "prazoDias">;

// Linha de pacientes_historico. Só os três status que o painel conta.
export type MudancaPainel = {
  pacienteId: string;
  statusDepois: "inativo" | "alta" | "nao_fechou";
  // Em nao_fechou, o valor do enum motivo_nao_fechou.
  motivo: string | null;
  criadoEm: string;
};

// Só pagamentos com status pago.
export type PagamentoPainel = {
  profissionalId: string;
  valorCentavos: number;
  repasseCentavos: number;
  pagoEm: string;
};

export type DadosPainel = {
  pacientes: PacientePainel[];
  profissionais: ProfissionalPainel[];
  mudancas: MudancaPainel[];
  pagamentos: PagamentoPainel[];
};

export type FiltrosPainel = {
  // "AAAA-MM".
  mes: string;
  profissionalId: string;
  especialidade: Especialidade | "";
};

export type NumerosDoMes = {
  novosContatos: number;
  fecharam: number;
  // Em %, inteiro. null sem novos contatos.
  conversao: number | null;
  // null fora do mês atual.
  ativosAgora: number | null;
  ficaramInativos: number;
  alta: number;
  // Sem rede_publica, que vem à parte.
  naoFecharam: number;
  motivos: { motivo: MotivoNaoFechou; quantidade: number }[];
  redePublica: number;
  pagamentos: number;
  somaCentavos: number;
  taxaCentavos: number;
};

// pacientes: todos os ligados ao profissional hoje, menos os de "Não fechou". Não depende do mês.
export type LinhaProfissional = NumerosDoMes & { id: string; nome: string; pacientes: number };

export type Painel = {
  numeros: NumerosDoMes;
  porProfissional: LinhaProfissional[];
  esfriou: { id: string; nome: string }[];
  conferir: { id: string; nome: string }[];
};

export function mesDeSaoPaulo(instante: string): string {
  return diaDeSaoPaulo(instante).slice(0, 7);
}

// Do mês atual até o primeiro mês que tem dado, do mais novo para o mais antigo.
export function mesesDoPainel(dados: DadosPainel, hoje: string): string[] {
  const atual = hoje.slice(0, 7);
  let primeiro = atual;
  const instantes = [
    ...dados.pacientes.map((paciente) => paciente.criadoEm),
    ...dados.mudancas.map((mudanca) => mudanca.criadoEm),
    ...dados.pagamentos.map((pagamento) => pagamento.pagoEm),
  ];
  for (const instante of instantes) {
    const mes = mesDeSaoPaulo(instante);
    if (mes < primeiro) primeiro = mes;
  }
  const meses: string[] = [];
  let [ano, mes] = atual.split("-").map(Number);
  for (;;) {
    const valor = `${ano}-${String(mes).padStart(2, "0")}`;
    meses.push(valor);
    if (valor <= primeiro) return meses;
    mes -= 1;
    if (mes === 0) {
      mes = 12;
      ano -= 1;
    }
  }
}

const NOME_DO_MES = new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", month: "long", year: "numeric" });

export function rotuloDoMes(mes: string): string {
  const texto = NOME_DO_MES.format(new Date(`${mes}-01T00:00:00Z`));
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

type Recorte = Pick<DadosPainel, "pacientes" | "mudancas" | "pagamentos">;

function contar({ pacientes, mudancas, pagamentos }: Recorte, mes: string, mesAtual: string): NumerosDoMes {
  const noMes = (instante: string | null) => instante !== null && mesDeSaoPaulo(instante) === mes;
  const novos = pacientes.filter((paciente) => noMes(paciente.criadoEm));
  const novosQuePagaram = novos.filter((paciente) => paciente.primeiroPagamentoEm !== null).length;
  const doMes = mudancas.filter((mudanca) => noMes(mudanca.criadoEm));

  const porMotivo = new Map<MotivoNaoFechou, number>();
  let redePublica = 0;
  let naoFecharam = 0;
  for (const mudanca of doMes) {
    if (mudanca.statusDepois !== "nao_fechou") continue;
    if (mudanca.motivo === "rede_publica") {
      redePublica += 1;
      continue;
    }
    naoFecharam += 1;
    const motivo = (mudanca.motivo ?? "outro") as MotivoNaoFechou;
    porMotivo.set(motivo, (porMotivo.get(motivo) ?? 0) + 1);
  }

  const pagos = pagamentos.filter((pagamento) => noMes(pagamento.pagoEm));

  return {
    novosContatos: novos.length,
    fecharam: pacientes.filter((paciente) => noMes(paciente.primeiroPagamentoEm)).length,
    conversao: novos.length === 0 ? null : Math.round((novosQuePagaram / novos.length) * 100),
    ativosAgora:
      mes === mesAtual ? pacientes.filter((paciente) => paciente.status === "ativo" || paciente.status === "pausa").length : null,
    ficaramInativos: doMes.filter((mudanca) => mudanca.statusDepois === "inativo").length,
    alta: doMes.filter((mudanca) => mudanca.statusDepois === "alta").length,
    naoFecharam,
    motivos: [...porMotivo].map(([motivo, quantidade]) => ({ motivo, quantidade })).sort((a, b) => b.quantidade - a.quantidade),
    redePublica,
    pagamentos: pagos.length,
    somaCentavos: pagos.reduce((soma, pagamento) => soma + pagamento.valorCentavos, 0),
    taxaCentavos: pagos.reduce((soma, pagamento) => soma + pagamento.valorCentavos - pagamento.repasseCentavos, 0),
  };
}

export function montarPainel(dados: DadosPainel, filtros: FiltrosPainel, hoje: string): Painel {
  const { mes, profissionalId, especialidade } = filtros;
  const mesAtual = hoje.slice(0, 7);
  const porId = new Map(dados.profissionais.map((profissional) => [profissional.id, profissional]));

  // procura só vale pra quem ainda não tem profissional. "nao_sabe" e vazio não entram em especialidade.
  function passa(id: string | null, procura: PacientePainel["procura"] = null): boolean {
    if (profissionalId && id !== profissionalId) return false;
    if (!especialidade) return true;
    if (id) return porId.get(id)?.especialidade === especialidade;
    return (procura === "psicologia" && especialidade === "psicologo") || (procura === "psiquiatria" && especialidade === "psiquiatra");
  }

  const pacientes = dados.pacientes.filter((paciente) => passa(paciente.profissionalId, paciente.procura));
  const ids = new Set(pacientes.map((paciente) => paciente.id));
  const mudancas = dados.mudancas.filter((mudanca) => ids.has(mudanca.pacienteId));
  const pagamentos = dados.pagamentos.filter((pagamento) => passa(pagamento.profissionalId));

  // Só quem tem paciente ou pagamento, na ordem em que os profissionais chegaram (por nome).
  const porProfissional = dados.profissionais.flatMap(({ id, nome }) => {
    const dele = pacientes.filter((paciente) => paciente.profissionalId === id);
    const pagos = pagamentos.filter((pagamento) => pagamento.profissionalId === id);
    if (dele.length === 0 && pagos.length === 0) return [];
    const idsDele = new Set(dele.map((paciente) => paciente.id));
    const recorte = { pacientes: dele, mudancas: mudancas.filter((mudanca) => idsDele.has(mudanca.pacienteId)), pagamentos: pagos };
    const total = dele.filter((paciente) => paciente.status !== "nao_fechou").length;
    return [{ id, nome, pacientes: total, ...contar(recorte, mes, mesAtual) }];
  });

  const linha = ({ id, nome }: PacientePainel) => ({ id, nome });

  return {
    numeros: contar({ pacientes, mudancas, pagamentos }, mes, mesAtual),
    porProfissional,
    // Quem espera há mais tempo primeiro.
    esfriou: pacientes
      .filter((paciente) => marcaEsfriou(paciente, hoje))
      .sort((a, b) => a.statusDesde.localeCompare(b.statusDesde))
      .map(linha),
    conferir: pacientes
      .filter((paciente) => marcaConferir(paciente, porId.get(paciente.profissionalId ?? "")?.prazoDias ?? null, hoje))
      .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"))
      .map(linha),
  };
}
