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
export type PacientePrumo = { whatsapp: string; primeiroPagamentoEm: string | null };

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

export function montarPrumo(dados: DadosPrumoAdmin, hoje: string) {
  const fora = new Set(dados.foraDaConta.map(limpar));
  const ehFora = (email: string) => fora.has(email) || email.endsWith(".test");
  // Quem usa o mesmo WhatsApp de uma conta de fora também fica de fora (os outros e-mails do admin).
  const numerosFora = new Set(
    [...dados.contatos, ...dados.perfis].filter((linha) => ehFora(limpar(linha.email))).map((linha) => digitos(linha.whatsapp)).filter(Boolean),
  );
  const conta = (linha: { email: string | null; whatsapp: string | null }) =>
    limpar(linha.email) !== "" && !ehFora(limpar(linha.email)) && !numerosFora.has(digitos(linha.whatsapp));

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
      return { dia: data, quantidade: pessoas.filter((pessoa) => dia(pessoa.cadastroEm) === data).length };
    }),
  };
}
