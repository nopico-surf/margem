// Lógica da tela /admin/pacientes (fila docs/pacientes/P1-fila.md, T07): textos de status e motivo, abas e
// contagens, busca, marcas "Esfriou" e "Conferir", mensagem com o link de pagamento e as ações do admin.
//
// O banco entra por dependências (DepsAdmin), como em identificar.ts, pra os testes rodarem sem Supabase
// (scripts/pacientes-admin.test.mjs). Sem import de valor neste arquivo: o Node dos testes lê o .ts direto
// e o componente cliente também importa daqui.
//
// Status muda só por mudar_status_paciente, com quem = admin e o usuário da sessão. A única linha de
// histórico escrita fora dela é a do cadastro (status_antes nulo, caso previsto na migração 0066).

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Especialidade } from "../consulta/valores";
import type { MotivoNaoFechou, MotivoTerapia, Procura, QuemMudou, Recorrencia, StatusPaciente } from "./regras";

export type PacienteAdmin = {
  id: string;
  nome: string;
  // 55 + DDD + número, como no banco.
  whatsapp: string;
  profissionalId: string | null;
  procura: Procura | null;
  status: StatusPaciente;
  statusDesde: string;
  statusDefinidoPor: QuemMudou;
  ultimoPagamentoEm: string | null;
  // "AAAA-MM-DD".
  pausaAte: string | null;
  observacao: string | null;
  primeiroPagamentoEm: string | null;
  extras: DadosExtras;
  // Primeira consulta (migração 0087). "AAAA-MM-DD".
  consultaEm?: string | null;
  consultaResultado?: ResultadoConsulta | null;
  // Preenchido: só aparece na aba "Arquivados" (migração 0093).
  arquivadoEm?: string | null;
};

export type ResultadoConsulta = "agendado" | "compareceu" | "faltou" | "cancelou";

export type ProfissionalAdmin = {
  id: string;
  nome: string;
  especialidade: Especialidade;
  status: string;
  // Endereço do perfil, o mesmo de /pagar/<slug>. null quando o perfil não está no ar.
  slug: string | null;
  // prazoDias(especialidade), de regras.ts.
  prazoDias: number;
};

export type HistoricoAdmin = {
  id: string;
  statusAntes: StatusPaciente | null;
  statusDepois: StatusPaciente;
  quemMudou: QuemMudou;
  motivo: string | null;
  criadoEm: string;
};

export type PagamentoAdmin = {
  id: string;
  valorCentavos: number;
  status: string;
  criadoEm: string;
  pagoEm: string | null;
};

export type DetalhesPaciente = { historico: HistoricoAdmin[]; pagamentos: PagamentoAdmin[] };

export type PacienteRepetido = { id: string; status: StatusPaciente };
// repetido: o WhatsApp já tem cadastro, e a tela abre esse em vez de criar ou ligar outro.
export type Resultado = { ok: true } | { ok: false; repetido?: PacienteRepetido };

export type DadosConsulta = { consultaEm?: string | null; consultaResultado?: ResultadoConsulta | null };

export type NovoContato = { nome: string; whatsapp: string; procura: Procura | null; observacao: string; extras?: DadosExtras } & DadosConsulta;

// As Server Actions da tela (app/admin/pacientes/acoes.ts), recebidas por props.
export type AcoesPacientes = {
  cadastrar: (dados: NovoContato) => Promise<Resultado>;
  editar: (pacienteId: string, dados: NovoContato) => Promise<Resultado>;
  encaminhar: (pacienteId: string, profissionalId: string) => Promise<Resultado>;
  aguardarPagamento: (pacienteId: string) => Promise<Resultado>;
  marcarNaoFechou: (pacienteId: string, motivo: MotivoNaoFechou, observacao: string) => Promise<Resultado>;
  mudarStatus: (pacienteId: string, status: StatusPaciente, motivo: string, pausaAte: string) => Promise<Resultado>;
  detalhes: (pacienteId: string) => Promise<DetalhesPaciente | null>;
  // false desarquiva.
  arquivar: (pacienteId: string, arquivar: boolean) => Promise<Resultado>;
};

/* Textos */

// Na ordem das abas.
export const ABAS: ReadonlyArray<{ valor: StatusPaciente; rotulo: string }> = [
  { valor: "contato", rotulo: "Contato" },
  { valor: "encaminhado", rotulo: "Encaminhado" },
  { valor: "aguardando_pagamento", rotulo: "Aguardando pagamento" },
  { valor: "ativo", rotulo: "Ativo" },
  { valor: "pausa", rotulo: "Pausa" },
  { valor: "inativo", rotulo: "Inativo" },
  { valor: "alta", rotulo: "Alta" },
  { valor: "encerrou", rotulo: "Encerrou" },
  { valor: "nao_fechou", rotulo: "Não fechou" },
];

export const ROTULO_STATUS = Object.fromEntries(ABAS.map(({ valor, rotulo }) => [valor, rotulo])) as Record<StatusPaciente, string>;

export const ROTULO_MOTIVO: Readonly<Record<MotivoNaoFechou, string>> = {
  preco: "Preço",
  horario: "Horário",
  sumiu: "Sumiu",
  outro_servico: "Foi pra outro serviço",
  rede_publica: "Encaminhado pra rede pública",
  outro: "Outro",
};

export const ROTULO_PROCURA: Readonly<Record<Procura, string>> = {
  psicologia: "Psicologia",
  psiquiatria: "Psiquiatria",
  nao_sabe: "Ainda não sabe",
};

export const ROTULO_CONSULTA: Readonly<Record<ResultadoConsulta, string>> = {
  agendado: "Agendado",
  compareceu: "Compareceu",
  faltou: "Faltou",
  cancelou: "Cancelou",
};

/* Dados extras do paciente: tabela pacientes_cadastro (migração 0070), do admin e do profissional dele */

export type DadosExtras = {
  motivoTerapia: MotivoTerapia | null;
  motivoOutro: string | null;
  // "AAAA-MM-DD".
  inicioEm: string | null;
  valorSessaoCentavos: number | null;
  recorrencia: Recorrencia | null;
};

export type LinhaExtras = {
  motivo_terapia: MotivoTerapia | null;
  motivo_terapia_outro: string | null;
  inicio_em: string | null;
  valor_sessao_centavos: number | null;
  recorrencia: Recorrencia | null;
};

// Para o embed do Supabase: select(`..., pacientes_cadastro (${COLUNAS_EXTRAS})`).
export const COLUNAS_EXTRAS = "motivo_terapia, motivo_terapia_outro, inicio_em, valor_sessao_centavos, recorrencia";

export const ROTULO_MOTIVO_TERAPIA: Readonly<Record<MotivoTerapia, string>> = {
  alcool: "Álcool",
  outras_drogas: "Outras drogas",
  apostas: "Apostas",
  proximo_de_quem_usa: "Próximo de quem usa",
  outros: "Outros",
};

export const ROTULO_RECORRENCIA: Readonly<Record<Recorrencia, string>> = {
  semanal: "Semanal",
  quinzenal: "Quinzenal",
  mensal: "Mensal",
  sem_frequencia: "Sem frequência fixa",
};

const VALOR_MAXIMO_CENTAVOS = 100_000_000;

export function extrasDaLinha(linha: LinhaExtras | null | undefined): DadosExtras {
  return {
    motivoTerapia: linha?.motivo_terapia ?? null,
    motivoOutro: linha?.motivo_terapia_outro ?? null,
    inicioEm: linha?.inicio_em ?? null,
    valorSessaoCentavos: linha?.valor_sessao_centavos ?? null,
    recorrencia: linha?.recorrencia ?? null,
  };
}

export function linhaDosExtras(pacienteId: string, extras: DadosExtras) {
  return {
    paciente_id: pacienteId,
    motivo_terapia: extras.motivoTerapia,
    motivo_terapia_outro: extras.motivoOutro,
    inicio_em: extras.inicioEm,
    valor_sessao_centavos: extras.valorSessaoCentavos,
    recorrencia: extras.recorrencia,
  };
}

// O que chega do navegador: o que não for válido vira vazio.
export function limparExtras(extras: DadosExtras): DadosExtras {
  const motivo = extras.motivoTerapia && Object.hasOwn(ROTULO_MOTIVO_TERAPIA, extras.motivoTerapia) ? extras.motivoTerapia : null;
  const outro = typeof extras.motivoOutro === "string" ? extras.motivoOutro.trim().slice(0, 280) : "";
  const valor = extras.valorSessaoCentavos;
  return {
    motivoTerapia: motivo,
    motivoOutro: motivo === "outros" && outro ? outro : null,
    inicioEm: typeof extras.inicioEm === "string" && /^\d{4}-\d{2}-\d{2}$/.test(extras.inicioEm) ? extras.inicioEm : null,
    valorSessaoCentavos: typeof valor === "number" && Number.isInteger(valor) && valor > 0 && valor <= VALOR_MAXIMO_CENTAVOS ? valor : null,
    recorrencia: extras.recorrencia && Object.hasOwn(ROTULO_RECORRENCIA, extras.recorrencia) ? extras.recorrencia : null,
  };
}

// "150", "150,50" ou "1.500,00" em centavos; null no que não for um valor acima de zero.
export function lerValor(texto: string): number | null {
  const limpo = texto.replace(/R\$|\s/g, "");
  if (!/^(\d{1,3}(\.\d{3})+|\d{1,6})(,\d{1,2})?$/.test(limpo)) return null;
  const centavos = Math.round(Number(limpo.replace(/\./g, "").replace(",", ".")) * 100);
  return centavos > 0 && centavos <= VALOR_MAXIMO_CENTAVOS ? centavos : null;
}

// Os mesmos nomes dos cards de profissional.
const ROTULO_ESPECIALIDADE: Readonly<Record<Especialidade, string>> = {
  psicologo: "Psicologia",
  psiquiatra: "Psiquiatria",
  assistente_social: "Assistência Social",
};

// Coluna "Atendimento": com profissional vale a especialidade dele; sem, o que a pessoa procura.
export function textoDoAtendimento(especialidade: Especialidade | null, procura: Procura | null): string {
  if (especialidade) return ROTULO_ESPECIALIDADE[especialidade];
  return procura ? ROTULO_PROCURA[procura] : "";
}

export const ROTULO_QUEM: Readonly<Record<QuemMudou, string>> = {
  sistema: "Sistema",
  profissional: "Profissional",
  admin: "Admin",
};

export const ROTULO_PAGAMENTO: Readonly<Record<string, string>> = {
  aguardando: "Aguardando",
  pago: "Pago",
  expirado: "Expirado",
  cancelado: "Cancelado",
  estornado: "Estornado",
  falhou: "Falhou",
};

export const TEXTO_ESFRIOU = "Esfriou: 7 dias sem pagar";
export const TEXTO_CONFERIR = "Conferir: sem pagamento pela Margem";
export const AVISO_REPETIDO = "Esse número já está cadastrado. Abrimos o cadastro que existe.";
export const AVISO_COPIADA = "Mensagem copiada. Agora cola no WhatsApp.";

// O motivo gravado no histórico é o valor do enum quando é nao_fechou, e texto livre nos outros.
export function textoDoMotivo(status: StatusPaciente, motivo: string): string {
  return status === "nao_fechou" ? (ROTULO_MOTIVO[motivo as MotivoNaoFechou] ?? motivo) : motivo;
}

/* Datas, sempre no dia de São Paulo */

const FUSO = "America/Sao_Paulo";
const ISO_DIA = new Intl.DateTimeFormat("en-CA", { timeZone: FUSO, year: "numeric", month: "2-digit", day: "2-digit" });

export function diaDeSaoPaulo(instante: string | Date): string {
  return ISO_DIA.format(typeof instante === "string" ? new Date(instante) : instante);
}

// Entre dois dias "AAAA-MM-DD".
function diasEntre(de: string, ate: string): number {
  return Math.round((Date.parse(ate) - Date.parse(de)) / 86_400_000);
}

export function formatarDia(dia: string): string {
  return dia.split("-").reverse().join("/");
}

export function formatarData(instante: string | null): string {
  return instante ? formatarDia(diaDeSaoPaulo(instante)) : "";
}

export function formatarValor(centavos: number): string {
  return (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function formatarWhatsapp(whatsapp: string): string {
  const numero = whatsapp.slice(2);
  return `(${numero.slice(0, 2)}) ${numero.slice(2, -4)}-${numero.slice(-4)}`;
}

export function linkDoWhatsapp(whatsapp: string): string {
  return `https://wa.me/${whatsapp}`;
}

/* Marcas calculadas (só o admin vê) */

export const ESFRIOU_DIAS = 7;

// Aguardando pagamento há MAIS de 7 dias.
export function marcaEsfriou(paciente: Pick<PacienteAdmin, "status" | "statusDesde">, hoje: string): boolean {
  return paciente.status === "aguardando_pagamento" && diasEntre(diaDeSaoPaulo(paciente.statusDesde), hoje) > ESFRIOU_DIAS;
}

// Ativo ou em pausa definido pelo profissional e sem pagamento dentro do prazo. No ativo, o prazo conta do
// que for mais recente: último pagamento ou fim de uma pausa que já passou. Na pausa em andamento vale só
// o pagamento (o fim dela ainda não chegou). Sem profissional não há prazo, então não há marca.
export function marcaConferir(
  paciente: Pick<PacienteAdmin, "status" | "statusDefinidoPor" | "ultimoPagamentoEm" | "pausaAte">,
  prazo: number | null,
  hoje: string,
): boolean {
  if (paciente.status !== "ativo" && paciente.status !== "pausa") return false;
  if (paciente.statusDefinidoPor !== "profissional" || prazo === null) return false;
  let base = paciente.ultimoPagamentoEm ? diaDeSaoPaulo(paciente.ultimoPagamentoEm) : null;
  const pausa = paciente.status === "ativo" ? paciente.pausaAte : null;
  if (pausa && pausa < hoje && (!base || pausa > base)) base = pausa;
  return base === null || diasEntre(base, hoje) > prazo;
}

/* Lista */

function semAcento(texto: string): string {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

export function filtrarPacientes<T extends Pick<PacienteAdmin, "nome" | "whatsapp" | "profissionalId">>(
  pacientes: T[],
  busca: string,
  profissionalId: string,
): T[] {
  const termo = semAcento(busca);
  // Só vale como número quando não tem letra: "(11) 98765" acha, "Ana 2" não vira busca por "2".
  const digitos = /\p{L}/u.test(termo) ? "" : termo.replace(/\D/g, "");
  return pacientes.filter((paciente) => {
    if (profissionalId && paciente.profissionalId !== profissionalId) return false;
    if (!termo) return true;
    return semAcento(paciente.nome).includes(termo) || (digitos !== "" && paciente.whatsapp.includes(digitos));
  });
}

export function contarPorStatus(pacientes: Pick<PacienteAdmin, "status">[]): Record<StatusPaciente, number> {
  const contagem = Object.fromEntries(ABAS.map(({ valor }) => [valor, 0])) as Record<StatusPaciente, number>;
  for (const paciente of pacientes) contagem[paciente.status] += 1;
  return contagem;
}

/* Ações */

// Antes do primeiro pagamento. Encaminhar e copiar a mensagem não aparecem nos outros status, porque
// tirariam de ativo (ou de alta, pausa...) quem já paga.
const ANTES_DO_PAGAMENTO: ReadonlySet<StatusPaciente> = new Set<StatusPaciente>([
  "contato",
  "encaminhado",
  "aguardando_pagamento",
  "nao_fechou",
]);
// Regras de status: "Saiu de contato, encaminhado ou aguardando_pagamento sem pagar".
const PODE_NAO_FECHAR: ReadonlySet<StatusPaciente> = new Set<StatusPaciente>(["contato", "encaminhado", "aguardando_pagamento"]);

export function acoesDoStatus(status: StatusPaciente) {
  return {
    encaminhar: ANTES_DO_PAGAMENTO.has(status),
    copiarMensagem: ANTES_DO_PAGAMENTO.has(status),
    naoFechou: PODE_NAO_FECHAR.has(status),
  };
}

const PODE_RECEBER_PACIENTE: ReadonlySet<string> = new Set(["ativo", "gratuito"]);

// Só ativo ou gratuito, filtrados pelo que a pessoa procura.
export function profissionaisParaEncaminhar<T extends Pick<ProfissionalAdmin, "status" | "especialidade">>(
  profissionais: T[],
  procura: Procura | null,
): T[] {
  return profissionais.filter((profissional) => {
    if (!PODE_RECEBER_PACIENTE.has(profissional.status)) return false;
    if (procura === "psicologia") return profissional.especialidade === "psicologo";
    if (procura === "psiquiatria") return profissional.especialidade === "psiquiatra";
    return true;
  });
}

export function linkDePagamento(slug: string): string {
  return `https://somosmargem.com.br/pagar/${slug}`;
}

export function mensagemComLink(nomeDoPaciente: string, nomeDoProfissional: string, slug: string): string {
  const primeiroNome = nomeDoPaciente.trim().split(/\s+/)[0];
  return `Oi, ${primeiroNome}! Este é o link pra pagar a sessão com ${nomeDoProfissional}: ${linkDePagamento(slug)}. Você usa o mesmo link em todas as sessões.`;
}

/* Ações no servidor */

export type PacienteNoBanco = {
  id: string;
  status: StatusPaciente;
  whatsapp: string;
  profissionalId: string | null;
  procura: Procura | null;
};

export type MudancaDeStatus = {
  pacienteId: string;
  status: StatusPaciente;
  usuarioId: string;
  motivo: string | null;
  pausaAte: string | null;
};

// Todas lançam quando o banco falha.
export type DepsAdmin = {
  buscar: (pacienteId: string) => Promise<PacienteNoBanco | null>;
  // O cadastro mais recente com o número, com qualquer profissional.
  buscarPorWhatsapp: (whatsapp: string) => Promise<PacienteRepetido | null>;
  buscarDoProfissional: (profissionalId: string, whatsapp: string) => Promise<PacienteRepetido | null>;
  buscarProfissional: (profissionalId: string) => Promise<{ status: string; especialidade: Especialidade } | null>;
  criarContato: (dados: { nome: string; whatsapp: string; procura: Procura | null; observacao: string | null } & DadosConsulta) => Promise<string>;
  registrarCadastro: (pacienteId: string, usuarioId: string) => Promise<void>;
  // "duplicado": o profissional já tem um paciente com esse número (índice único).
  definirProfissional: (pacienteId: string, profissionalId: string) => Promise<"ok" | "duplicado">;
  salvarObservacao: (pacienteId: string, observacao: string | null) => Promise<void>;
  salvarExtras: (pacienteId: string, extras: DadosExtras) => Promise<void>;
  // "duplicado": o mesmo índice único de definirProfissional.
  salvarCadastro: (
    pacienteId: string,
    dados: { nome: string; whatsapp: string; procura: Procura | null; observacao: string | null } & DadosConsulta,
  ) => Promise<"ok" | "duplicado">;
  mudarStatus: (mudanca: MudancaDeStatus) => Promise<void>;
};

const FALHOU: Resultado = { ok: false };
const FEITO: Resultado = { ok: true };

// whatsapp já normalizado (whatsapp.ts).
export async function cadastrarPaciente(
  deps: DepsAdmin,
  usuarioId: string,
  { extras, ...dados }: NovoContato,
): Promise<Resultado> {
  const repetido = await deps.buscarPorWhatsapp(dados.whatsapp);
  if (repetido) return { ok: false, repetido };
  const id = await deps.criarContato({ ...dados, observacao: dados.observacao || null });
  if (extras && Object.values(extras).some((valor) => valor !== null)) {
    try {
      await deps.salvarExtras(id, extras);
    } catch (erro) {
      // Como no histórico: o cadastro já existe, e o que faltou entra por "Editar cadastro".
      console.error("[admin] dados extras do cadastro não gravaram:", erro instanceof Error ? erro.message : String(erro));
    }
  }
  try {
    await deps.registrarCadastro(id, usuarioId);
  } catch (erro) {
    // O cadastro já existe: devolver erro faria o admin tentar de novo e cair no aviso de repetido.
    console.error("[admin] histórico do cadastro não gravou:", erro instanceof Error ? erro.message : String(erro));
  }
  return FEITO;
}

// "Editar cadastro", em qualquer status. Não muda status nem grava histórico. whatsapp já normalizado.
export async function editarPaciente(deps: DepsAdmin, pacienteId: string, { extras, ...dados }: NovoContato): Promise<Resultado> {
  const paciente = await deps.buscar(pacienteId);
  if (!paciente) return FALHOU;
  // Só confere repetido quando o número muda: quem já tem dois cadastros continua editável.
  if (dados.whatsapp !== paciente.whatsapp) {
    const repetido = await deps.buscarPorWhatsapp(dados.whatsapp);
    if (repetido) return { ok: false, repetido };
  }
  if ((await deps.salvarCadastro(pacienteId, { ...dados, observacao: dados.observacao || null })) === "duplicado") return FALHOU;
  if (extras) await deps.salvarExtras(pacienteId, extras);
  return FEITO;
}

export async function encaminharPaciente(deps: DepsAdmin, usuarioId: string, pacienteId: string, profissionalId: string): Promise<Resultado> {
  const paciente = await deps.buscar(pacienteId);
  if (!paciente || !acoesDoStatus(paciente.status).encaminhar) return FALHOU;
  const profissional = await deps.buscarProfissional(profissionalId);
  if (!profissional || profissionaisParaEncaminhar([profissional], paciente.procura).length === 0) return FALHOU;
  if (paciente.profissionalId !== profissionalId) {
    if ((await deps.definirProfissional(pacienteId, profissionalId)) === "duplicado") {
      const repetido = await deps.buscarDoProfissional(profissionalId, paciente.whatsapp);
      return repetido ? { ok: false, repetido } : FALHOU;
    }
  }
  await deps.mudarStatus({ pacienteId, status: "encaminhado", usuarioId, motivo: null, pausaAte: null });
  return FEITO;
}

// "Copiar mensagem com link". Já em aguardando_pagamento: nada muda.
export async function aguardarPagamentoDoPaciente(deps: DepsAdmin, usuarioId: string, pacienteId: string): Promise<Resultado> {
  const paciente = await deps.buscar(pacienteId);
  if (!paciente || !paciente.profissionalId || !acoesDoStatus(paciente.status).copiarMensagem) return FALHOU;
  if (paciente.status === "aguardando_pagamento") return FEITO;
  await deps.mudarStatus({ pacienteId, status: "aguardando_pagamento", usuarioId, motivo: null, pausaAte: null });
  return FEITO;
}

export async function naoFechouPaciente(
  deps: DepsAdmin,
  usuarioId: string,
  pacienteId: string,
  motivo: string,
  observacao: string,
): Promise<Resultado> {
  if (!Object.hasOwn(ROTULO_MOTIVO, motivo)) return FALHOU;
  const paciente = await deps.buscar(pacienteId);
  if (!paciente || !acoesDoStatus(paciente.status).naoFechou) return FALHOU;
  await deps.mudarStatus({ pacienteId, status: "nao_fechou", usuarioId, motivo, pausaAte: null });
  await deps.salvarObservacao(pacienteId, observacao || null);
  return FEITO;
}

export async function mudarStatusDoPaciente(
  deps: DepsAdmin,
  usuarioId: string,
  pacienteId: string,
  status: string,
  motivo: string,
  pausaAte: string,
): Promise<Resultado> {
  if (!Object.hasOwn(ROTULO_STATUS, status)) return FALHOU;
  if (status === "nao_fechou" && !Object.hasOwn(ROTULO_MOTIVO, motivo)) return FALHOU;
  if (status === "pausa" && !/^\d{4}-\d{2}-\d{2}$/.test(pausaAte)) return FALHOU;
  await deps.mudarStatus({
    pacienteId,
    status: status as StatusPaciente,
    usuarioId,
    motivo: motivo || null,
    pausaAte: status === "pausa" ? pausaAte : null,
  });
  return FEITO;
}

// Dependências de verdade, com o cliente da service role que vem de exigirAdmin. Só a mensagem do erro
// sobe: o detalhe do Postgres pode trazer a linha (nome e WhatsApp).
export function depsDoAdmin(supabase: SupabaseClient): DepsAdmin {
  function falha(onde: string, erro: { message: string } | null): never {
    throw new Error(`${onde}: ${erro?.message ?? "sem linha"}`);
  }
  return {
    async buscar(pacienteId) {
      const { data, error } = await supabase
        .from("pacientes")
        .select("id, status, whatsapp, profissional_id, procura")
        .eq("id", pacienteId)
        .maybeSingle();
      if (error) falha("buscar", error);
      if (!data) return null;
      return { id: data.id, status: data.status, whatsapp: data.whatsapp, profissionalId: data.profissional_id, procura: data.procura };
    },
    async buscarPorWhatsapp(whatsapp) {
      const { data, error } = await supabase
        .from("pacientes")
        .select("id, status")
        .eq("whatsapp", whatsapp)
        .order("criado_em", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) falha("buscarPorWhatsapp", error);
      return (data as PacienteRepetido | null) ?? null;
    },
    async buscarDoProfissional(profissionalId, whatsapp) {
      const { data, error } = await supabase
        .from("pacientes")
        .select("id, status")
        .eq("profissional_id", profissionalId)
        .eq("whatsapp", whatsapp)
        .maybeSingle();
      if (error) falha("buscarDoProfissional", error);
      return (data as PacienteRepetido | null) ?? null;
    },
    async buscarProfissional(profissionalId) {
      const { data, error } = await supabase
        .from("profissionais_cadastrados")
        .select("status, especialidade")
        .eq("id", profissionalId)
        .maybeSingle();
      if (error) falha("buscarProfissional", error);
      return data ?? null;
    },
    async criarContato({ nome, whatsapp, procura, observacao, consultaEm, consultaResultado }) {
      const { data, error } = await supabase
        .from("pacientes")
        .insert({
          nome,
          whatsapp,
          procura,
          observacao,
          consulta_em: consultaEm,
          consulta_resultado: consultaResultado,
          origem: "whatsapp_margem",
          status: "contato",
          status_definido_por: "admin",
        })
        .select("id")
        .single();
      if (error || !data) falha("criarContato", error);
      return data.id as string;
    },
    async registrarCadastro(pacienteId, usuarioId) {
      const { error } = await supabase
        .from("pacientes_historico")
        .insert({ paciente_id: pacienteId, status_antes: null, status_depois: "contato", quem_mudou: "admin", usuario_id: usuarioId });
      if (error) falha("registrarCadastro", error);
    },
    async definirProfissional(pacienteId, profissionalId) {
      const { error } = await supabase.from("pacientes").update({ profissional_id: profissionalId }).eq("id", pacienteId);
      if (error?.code === "23505") return "duplicado";
      if (error) falha("definirProfissional", error);
      return "ok";
    },
    async salvarObservacao(pacienteId, observacao) {
      const { error } = await supabase.from("pacientes").update({ observacao }).eq("id", pacienteId);
      if (error) falha("salvarObservacao", error);
    },
    async salvarExtras(pacienteId, extras) {
      const { error } = await supabase.from("pacientes_cadastro").upsert(linhaDosExtras(pacienteId, extras));
      if (error) falha("salvarExtras", error);
    },
    async salvarCadastro(pacienteId, { nome, whatsapp, procura, observacao, consultaEm, consultaResultado }) {
      // Campo ausente (undefined) não vai no pedido, então não apaga o que está gravado.
      const { error } = await supabase
        .from("pacientes")
        .update({ nome, whatsapp, procura, observacao, consulta_em: consultaEm, consulta_resultado: consultaResultado })
        .eq("id", pacienteId);
      if (error?.code === "23505") return "duplicado";
      if (error) falha("salvarCadastro", error);
      return "ok";
    },
    async mudarStatus({ pacienteId, status, usuarioId, motivo, pausaAte }) {
      const { error } = await supabase.rpc("mudar_status_paciente", {
        p_paciente_id: pacienteId,
        p_novo_status: status,
        p_quem: "admin",
        p_usuario_id: usuarioId,
        p_motivo: motivo,
        p_pausa_ate: pausaAte,
      });
      if (error) falha("mudar_status_paciente", error);
    },
  };
}
