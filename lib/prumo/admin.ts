// Contas da tela /admin/prumo. Sem import: roda no servidor, no navegador e nos testes
// (scripts/prumo-admin.test.mjs). Só contato e andamento: nenhuma resposta entra aqui.

export type ContatoPrumo = {
  nome: string;
  email: string;
  whatsapp: string;
  criadoEm: string;
  origem: Record<string, string> | null;
  entrada: string | null;
};
export type PerfilPrumo = { userId: string; nome: string | null; email: string | null; whatsapp: string | null; criadoEm: string };
export type ModuloPrumo = { userId: string; modulo: number; concluidoEm: string | null };
export type PacientePrumo = { whatsapp: string; primeiroPagamentoEm: string | null; nome?: string; email?: string | null; criadoEm?: string; procura?: string | null; especialidade?: string | null };

export type DadosPrumoAdmin = {
  contatos: ContatoPrumo[];
  perfis: PerfilPrumo[];
  progresso: ModuloPrumo[];
  pacientes: PacientePrumo[];
  // E-mails que não contam: admin, contas de teste e profissionais.
  foraDaConta: string[];
};

export type PessoaPrumo = {
  chave: string;
  nome: string;
  whatsapp: string;
  cadastroEm: string;
  origem: string;
  entrouEm: string | null;
  semana: number | null;
  fezSemana1: boolean;
  concluiu: boolean;
  pacienteEm: string | null;
};

// Total e o que aconteceu nos últimos 7 dias, contra os 7 anteriores.
export type NumeroPrumo = { total: number; atual: number; anterior: number };

const ENTRADA: Record<string, string> = {
  diagnostico: "Diagnóstico",
  pagina_topo: "Botão do topo",
  pagina_meio: "Botão do meio",
  pagina_rodape: "Botão do rodapé",
  pagina_valor: "Botão do valor",
  resultado: "Resultado",
  previa: "Ver o programa",
  link_antigo: "Link antigo",
  entrar: "Tela de entrar",
};

const DIA = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" });
const dia = (instante: string) => DIA.format(new Date(instante));
export const somarDiasPrumo = (data: string, dias: number) => new Date(Date.parse(data) + dias * 86_400_000).toISOString().slice(0, 10);

const limpar = (email: string | null) => (email ?? "").trim().toLowerCase();
const digitos = (whatsapp: string | null) => (whatsapp ?? "").replace(/\D/g, "");

function origemDe(contato: ContatoPrumo | undefined): string {
  if (!contato) return "";
  const { origem, entrada } = contato;
  const anuncio = origem?.utm_content || origem?.utm_campaign || origem?.utm_source || (origem?.fbclid ? "Anúncio da Meta" : "");
  return [anuncio, entrada ? (ENTRADA[entrada] ?? entrada) : ""].filter(Boolean).join(" · ");
}

// Admin, contas de teste e profissionais, pelo e-mail ou pelo WhatsApp.
export function quemFicaDeFora(dados: DadosPrumoAdmin) {
  const fora = new Set(dados.foraDaConta.map(limpar));
  const ehFora = (email: string) => fora.has(email) || email.endsWith(".test");
  // Quem usa o mesmo WhatsApp de uma conta de fora também fica de fora (os outros e-mails do admin).
  const numerosFora = new Set(
    [...dados.contatos, ...dados.perfis].filter((linha) => ehFora(limpar(linha.email))).map((linha) => digitos(linha.whatsapp)).filter(Boolean),
  );
  const conta = (linha: { email?: string | null; whatsapp: string | null }) =>
    !ehFora(limpar(linha.email ?? null)) && !numerosFora.has(digitos(linha.whatsapp));
  return { conta };
}

export function montarPrumo(dados: DadosPrumoAdmin, hoje: string) {
  const { conta: deDentro } = quemFicaDeFora(dados);
  // No Prumo, sem e-mail não há como saber quem é.
  const conta = (linha: { email: string | null; whatsapp: string | null }) => limpar(linha.email) !== "" && deDentro(linha);

  // Uma pessoa por e-mail, com o contato mais antigo.
  const contatos = new Map<string, ContatoPrumo>();
  for (const contato of [...dados.contatos].filter(conta).sort((a, b) => a.criadoEm.localeCompare(b.criadoEm))) {
    const email = limpar(contato.email);
    if (!contatos.has(email)) contatos.set(email, contato);
  }
  const perfis = new Map(dados.perfis.filter(conta).map((perfil) => [limpar(perfil.email), perfil]));
  const pagou = new Map(
    dados.pacientes.filter((paciente) => paciente.primeiroPagamentoEm).map((paciente) => [digitos(paciente.whatsapp), paciente.primeiroPagamentoEm as string]),
  );

  const pessoas: PessoaPrumo[] = [...new Set([...contatos.keys(), ...perfis.keys()])].map((email) => {
    const contato = contatos.get(email);
    const perfil = perfis.get(email);
    const modulos = perfil ? dados.progresso.filter((linha) => linha.userId === perfil.userId) : [];
    const whatsapp = digitos(contato?.whatsapp || perfil?.whatsapp || null);
    return {
      chave: email,
      nome: contato?.nome || perfil?.nome || email,
      whatsapp,
      cadastroEm: contato?.criadoEm ?? (perfil as PerfilPrumo).criadoEm,
      origem: origemDe(contato),
      entrouEm: perfil?.criadoEm ?? null,
      semana: modulos.length > 0 ? Math.max(...modulos.map((linha) => linha.modulo)) : null,
      fezSemana1: modulos.some((linha) => linha.modulo === 1 && linha.concluidoEm !== null),
      concluiu: modulos.some((linha) => linha.modulo === 8 && linha.concluidoEm !== null),
      pacienteEm: pagou.get(whatsapp) ?? null,
    };
  });
  pessoas.sort((a, b) => b.cadastroEm.localeCompare(a.cadastroEm));

  const inicioAtual = somarDiasPrumo(hoje, -6);
  const inicioAnterior = somarDiasPrumo(hoje, -13);
  function numero(datas: (string | null)[]): NumeroPrumo {
    const dias = datas.filter((data): data is string => data !== null).map(dia);
    return {
      total: dias.length,
      atual: dias.filter((d) => d >= inicioAtual && d <= hoje).length,
      anterior: dias.filter((d) => d >= inicioAnterior && d < inicioAtual).length,
    };
  }

  const cadastros = numero(pessoas.map((pessoa) => pessoa.cadastroEm));
  const entraram = numero(pessoas.map((pessoa) => pessoa.entrouEm));
  const viraramPaciente = numero(pessoas.map((pessoa) => pessoa.pacienteEm));

  return {
    pessoas,
    cadastros,
    entraram,
    viraramPaciente,
    funil: [
      { rotulo: "Cadastraram", quantidade: cadastros.total },
      { rotulo: "Entraram no programa", quantidade: entraram.total },
      { rotulo: "Terminaram a semana 1", quantidade: pessoas.filter((pessoa) => pessoa.fezSemana1).length },
      { rotulo: "Pagaram consulta", quantidade: viraramPaciente.total },
    ],
    porDia: Array.from({ length: 30 }, (_, i) => {
      const data = somarDiasPrumo(hoje, i - 29);
      const noDia = (instante: string | null) => instante !== null && dia(instante) === data;
      return {
        dia: data,
        cadastros: pessoas.filter((pessoa) => noDia(pessoa.cadastroEm)).length,
        entraram: pessoas.filter((pessoa) => noDia(pessoa.entrouEm)).length,
        consultas: pessoas.filter((pessoa) => noDia(pessoa.pacienteEm)).length,
      };
    }),
  };
}

// ---------- /admin/pessoas: Prumo e terapia numa lista só, e as campanhas de contato ----------

export const PUBLICOS = [
  { valor: "nao_entrou", rotulo: "Não entrou no programa" },
  { valor: "nao_concluiu", rotulo: "Entrou e não concluiu" },
  { valor: "nao_pagou", rotulo: "Nunca pagou consulta" },
  { valor: "todos", rotulo: "Todo mundo" },
] as const;

export const ORIGENS = [
  { valor: "todas", rotulo: "Todos" },
  { valor: "prumo", rotulo: "Prumo" },
  { valor: "terapia", rotulo: "Terapia" },
  { valor: "psiquiatria", rotulo: "Psiquiatria" },
] as const;

export type Publico = (typeof PUBLICOS)[number]["valor"];
export type Origem = (typeof ORIGENS)[number]["valor"];

export type Campanha = { id: string; nome: string; publico: Publico; origem: Origem };
export type Registro = { campanhaId: string; pessoa: string; contatadoEm: string | null; aceitou: boolean; anotacao: string | null };
export type MudancaDeContato = { contatado?: boolean; aceitou?: boolean; anotacao?: string };

export type AcoesPessoas = {
  criarCampanha: (nome: string, publico: Publico, origem: Origem) => Promise<{ ok: boolean; id?: string }>;
  salvarContato: (campanhaId: string, pessoa: string, mudanca: MudancaDeContato) => Promise<{ ok: boolean }>;
};

export type Servico = "Prumo" | "Terapia" | "Psiquiatria" | "Atendimento";

// Vale o profissional escolhido; sem profissional, o que a pessoa disse procurar.
function servicoDoPaciente({ especialidade, procura }: PacientePrumo): Servico {
  if (especialidade) return especialidade === "psiquiatra" ? "Psiquiatria" : "Terapia";
  if (procura === "psiquiatria") return "Psiquiatria";
  return procura === "psicologia" ? "Terapia" : "Atendimento";
}

// Fica o dia mais antigo de cada serviço.
function comServico(servicos: Pessoa["servicos"], nome: Servico, desde: string): Pessoa["servicos"] {
  const antes = servicos.find((s) => s.nome === nome);
  if (!antes) return [...servicos, { nome, desde }];
  return servicos.map((s) => (s === antes && desde < s.desde ? { nome, desde } : s));
}

export type Pessoa = {
  // WhatsApp só com números, ou o e-mail quando não há número.
  chave: string;
  nome: string;
  email: string;
  whatsapp: string;
  cadastroEm: string;
  prumo: boolean;
  terapia: boolean;
  psiquiatria: boolean;
  // Um item por serviço, com o dia do cadastro naquele serviço.
  servicos: { nome: Servico; desde: string }[];
  chegouPor: string;
  entrouEm: string | null;
  semana: number | null;
  concluiu: boolean;
  pacienteEm: string | null;
};

export function montarPessoas(dados: DadosPrumoAdmin, hoje: string): Pessoa[] {
  const pessoas = new Map<string, Pessoa>();

  // Da mais recente para a mais antiga: dois e-mails no mesmo número viram uma pessoa só.
  for (const p of montarPrumo(dados, hoje).pessoas) {
    const chave = p.whatsapp || p.chave;
    const antes = pessoas.get(chave);
    pessoas.set(chave, {
      chave,
      nome: antes?.nome ?? p.nome,
      // No Prumo, a chave de montarPrumo é o e-mail.
      email: antes?.email ?? p.chave,
      whatsapp: p.whatsapp,
      cadastroEm: p.cadastroEm,
      prumo: true,
      terapia: false,
      psiquiatria: false,
      servicos: comServico(antes?.servicos ?? [], "Prumo", p.cadastroEm),
      chegouPor: antes?.chegouPor || p.origem,
      entrouEm: antes?.entrouEm ?? p.entrouEm,
      semana: antes?.semana ?? p.semana,
      concluiu: (antes?.concluiu ?? false) || p.concluiu,
      pacienteEm: antes?.pacienteEm ?? p.pacienteEm,
    });
  }

  const { conta } = quemFicaDeFora(dados);
  for (const paciente of dados.pacientes) {
    if (!conta(paciente)) continue;
    const chave = paciente.whatsapp.replace(/\D/g, "");
    const antes = pessoas.get(chave);
    const cadastroEm = paciente.criadoEm ?? "";
    const pagou = paciente.primeiroPagamentoEm;
    const servico = servicoDoPaciente(paciente);
    pessoas.set(chave, {
      chave,
      nome: antes?.nome ?? paciente.nome ?? chave,
      email: antes?.email || (paciente.email ?? ""),
      whatsapp: chave,
      cadastroEm: antes && antes.cadastroEm < cadastroEm ? antes.cadastroEm : cadastroEm,
      prumo: antes?.prumo ?? false,
      terapia: (antes?.terapia ?? false) || servico === "Terapia",
      psiquiatria: (antes?.psiquiatria ?? false) || servico === "Psiquiatria",
      servicos: comServico(antes?.servicos ?? [], servico, cadastroEm),
      chegouPor: antes?.chegouPor ?? "",
      entrouEm: antes?.entrouEm ?? null,
      semana: antes?.semana ?? null,
      concluiu: antes?.concluiu ?? false,
      pacienteEm: antes?.pacienteEm && (!pagou || antes.pacienteEm < pagou) ? antes.pacienteEm : pagou,
    });
  }

  return [...pessoas.values()].sort((a, b) => b.cadastroEm.localeCompare(a.cadastroEm));
}

export const daOrigem = (pessoa: Pessoa, origem: Origem) => origem === "todas" || pessoa[origem];

const NO_PUBLICO: Record<Publico, (pessoa: Pessoa) => boolean> = {
  nao_entrou: (pessoa) => !pessoa.entrouEm,
  nao_concluiu: (pessoa) => Boolean(pessoa.entrouEm) && !pessoa.concluiu,
  nao_pagou: (pessoa) => !pessoa.pacienteEm,
  todos: () => true,
};

// Quem já tem anotação na campanha fica nela mesmo depois de sair do público (ex.: chamei e a pessoa entrou).
export function pessoasDaCampanha(pessoas: Pessoa[], campanha: Campanha, registros: Registro[]): Pessoa[] {
  const marcadas = new Set(registros.filter((r) => r.campanhaId === campanha.id).map((r) => r.pessoa));
  return pessoas.filter(
    (pessoa) => marcadas.has(pessoa.chave) || (daOrigem(pessoa, campanha.origem) && NO_PUBLICO[campanha.publico](pessoa)),
  );
}

// Prazos do filtro das campanhas: esconder quem foi chamado, em qualquer campanha, há menos de N dias.
export const PRAZOS_SEM_REPETIR = [3, 7, 15, 30];

export const chamadaHaPouco = (dia: string, hoje: string, dias: number) => dia > somarDiasPrumo(hoje, -dias);

export function ultimoContato(chave: string, campanhas: Campanha[], registros: Registro[]) {
  const ultimo = registros
    .filter((r) => r.pessoa === chave && r.contatadoEm)
    .sort((a, b) => (b.contatadoEm as string).localeCompare(a.contatadoEm as string))[0];
  if (!ultimo) return null;
  return { campanha: campanhas.find((c) => c.id === ultimo.campanhaId)?.nome ?? "", dia: ultimo.contatadoEm as string };
}
