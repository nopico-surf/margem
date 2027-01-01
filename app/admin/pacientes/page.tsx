import type { Metadata } from "next";
import { Suspense } from "react";
import { LoaderTela } from "@/components/ui/LoaderTela";
import { COLUNAS_EXTRAS, diaDeSaoPaulo, extrasDaLinha, type LinhaExtras, type PacienteAdmin, type ProfissionalAdmin } from "@/lib/pacientes/admin";
import { prazoDias } from "@/lib/pacientes/regras";
import { exigirAdmin } from "@/lib/pacientes/sessao";
import { slugsDosProfissionais } from "@/lib/slug-profissional";
import { buscarTodosProfissionaisAtivos } from "@/lib/supabase";
import { aguardarPagamento, arquivarPaciente, cadastrarContato, detalhesDoPaciente, editarCadastro, encaminhar, marcarNaoFechou, mudarStatus } from "./acoes";
import { PacientesCliente } from "./PacientesCliente";

// Admin: pacientes (fila docs/pacientes/P1-fila.md, T07). ?paciente=<id> abre um paciente direto (as listas
// do painel do mês usam). Nome e WhatsApp nunca vão pra URL nem pro título.
export const metadata: Metadata = {
  title: "Pacientes",
};

type Props = { searchParams: Promise<{ paciente?: string | string[] }> };

export default function PacientesPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<LoaderTela />}>
      <Conteudo searchParams={searchParams} />
    </Suspense>
  );
}

type LinhaPaciente = {
  id: string;
  nome: string;
  whatsapp: string;
  profissional_id: string | null;
  procura: PacienteAdmin["procura"];
  status: PacienteAdmin["status"];
  status_desde: string;
  status_definido_por: PacienteAdmin["statusDefinidoPor"];
  ultimo_pagamento_em: string | null;
  pausa_ate: string | null;
  observacao: string | null;
  primeiro_pagamento_em: string | null;
  consulta_em: string | null;
  consulta_resultado: PacienteAdmin["consultaResultado"];
  arquivado_em: string | null;
  // Um por paciente (a chave é o paciente_id), então vem objeto e não lista.
  pacientes_cadastro: LinhaExtras | null;
};

// O Supabase devolve no máximo 1000 linhas por pedido.
const LOTE = 1000;

async function Conteudo({ searchParams }: Props) {
  // Antes de exigirAdmin: segura a leitura pra hora do pedido, nunca pro build.
  const { paciente } = await searchParams;
  const { supabase } = await exigirAdmin();

  async function todosOsPacientes() {
    const linhas: LinhaPaciente[] = [];
    for (let de = 0; ; de += LOTE) {
      const { data, error } = await supabase
        .from("pacientes")
        .select(
          `id, nome, whatsapp, profissional_id, procura, status, status_desde, status_definido_por, ultimo_pagamento_em, pausa_ate, observacao, primeiro_pagamento_em, consulta_em, consulta_resultado, arquivado_em, pacientes_cadastro (${COLUNAS_EXTRAS})`,
        )
        .order("status_desde", { ascending: false })
        .order("id")
        .range(de, de + LOTE - 1);
      // Lista vazia por engano faria o admin cadastrar de novo quem já está lá: melhor a tela de erro.
      if (error) throw new Error(`[admin] pacientes: ${error.message}`);
      linhas.push(...((data ?? []) as unknown as LinhaPaciente[]));
      if (!data || data.length < LOTE) return linhas;
    }
  }

  const [pacientes, profissionais, perfis] = await Promise.all([
    todosOsPacientes(),
    supabase.from("profissionais_cadastrados").select("id, nome, especialidade, status").order("nome").order("id"),
    // A mesma lista que a /pagar/<slug> usa pra achar o profissional, então o endereço é o mesmo.
    buscarTodosProfissionaisAtivos(),
  ]);
  if (profissionais.error) throw new Error(`[admin] profissionais: ${profissionais.error.message}`);

  const slugs = new Map(slugsDosProfissionais(perfis).map(({ profissional, slug }) => [profissional.id, slug]));

  return (
    <PacientesCliente
      hoje={diaDeSaoPaulo(new Date())}
      abrirId={typeof paciente === "string" ? paciente : null}
      pacientes={pacientes.map((linha) => ({
        id: linha.id,
        nome: linha.nome,
        whatsapp: linha.whatsapp,
        profissionalId: linha.profissional_id,
        procura: linha.procura,
        status: linha.status,
        statusDesde: linha.status_desde,
        statusDefinidoPor: linha.status_definido_por,
        ultimoPagamentoEm: linha.ultimo_pagamento_em,
        pausaAte: linha.pausa_ate,
        observacao: linha.observacao,
        primeiroPagamentoEm: linha.primeiro_pagamento_em,
        extras: extrasDaLinha(linha.pacientes_cadastro),
        consultaEm: linha.consulta_em,
        consultaResultado: linha.consulta_resultado,
        arquivadoEm: linha.arquivado_em,
      }))}
      profissionais={(profissionais.data ?? []).map((linha) => {
        const especialidade = linha.especialidade as ProfissionalAdmin["especialidade"];
        return {
          id: linha.id,
          nome: linha.nome,
          especialidade,
          status: linha.status,
          slug: slugs.get(linha.id) ?? null,
          prazoDias: prazoDias(especialidade),
        };
      })}
      acoes={{
        cadastrar: cadastrarContato,
        editar: editarCadastro,
        encaminhar,
        aguardarPagamento,
        marcarNaoFechou,
        mudarStatus,
        detalhes: detalhesDoPaciente,
        arquivar: arquivarPaciente,
      }}
    />
  );
}
