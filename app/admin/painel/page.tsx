import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { LoaderTela } from "@/components/ui/LoaderTela";
import { diaDeSaoPaulo } from "@/lib/pacientes/admin";
import type { MudancaPainel, PacientePainel, ProfissionalPainel } from "@/lib/pacientes/painel";
import { prazoDias } from "@/lib/pacientes/regras";
import { exigirAdmin } from "@/lib/pacientes/sessao";
import { todas } from "@/lib/pacientes/todas";
import { PainelCliente } from "./PainelCliente";

// Admin: painel do mês (fila docs/pacientes/P1-fila.md, T08). Só leitura; as contas são de
// lib/pacientes/painel.ts.
export const metadata: Metadata = {
  title: "Painel do mês",
};

export default function PainelPage() {
  return (
    <Suspense fallback={<LoaderTela />}>
      <Conteudo />
    </Suspense>
  );
}

async function Conteudo() {
  // Segura a leitura pra hora do pedido, nunca pro build.
  await connection();
  const { supabase } = await exigirAdmin();

  const [pacientes, profissionais, mudancas, pagamentos] = await Promise.all([
    todas<{
      id: string;
      arquivado_em: string | null;
      nome: string;
      profissional_id: string | null;
      status: PacientePainel["status"];
      status_desde: string;
      status_definido_por: PacientePainel["statusDefinidoPor"];
      ultimo_pagamento_em: string | null;
      pausa_ate: string | null;
      criado_em: string;
      primeiro_pagamento_em: string | null;
      procura: PacientePainel["procura"];
    }>("pacientes", (de, ate) =>
      supabase
        .from("pacientes")
        .select(
          "id, arquivado_em, nome, profissional_id, status, status_desde, status_definido_por, ultimo_pagamento_em, pausa_ate, criado_em, primeiro_pagamento_em, procura",
        )
        .order("criado_em")
        .order("id")
        .range(de, ate),
    ),
    todas<{ id: string; nome: string; especialidade: ProfissionalPainel["especialidade"] }>("profissionais", (de, ate) =>
      supabase.from("profissionais_cadastrados").select("id, nome, especialidade").order("nome").order("id").range(de, ate),
    ),
    todas<{ paciente_id: string; status_depois: MudancaPainel["statusDepois"]; motivo: string | null; criado_em: string }>(
      "histórico",
      (de, ate) =>
        supabase
          .from("pacientes_historico")
          .select("paciente_id, status_depois, motivo, criado_em")
          .in("status_depois", ["inativo", "alta", "nao_fechou"])
          .order("criado_em")
          .order("id")
          .range(de, ate),
    ),
    todas<{ paciente_id: string | null; profissional_id: string; valor_centavos: number; repasse_centavos: number; pago_em: string }>("pagamentos", (de, ate) =>
      supabase
        .from("pagamentos_consulta")
        .select("paciente_id, profissional_id, valor_centavos, repasse_centavos, pago_em")
        .eq("status", "pago")
        .not("pago_em", "is", null)
        .order("pago_em")
        .order("id")
        .range(de, ate),
    ),
  ]);

  // Arquivado (cadastro de teste) não entra em nenhuma conta, nem o que ele pagou.
  const arquivados = new Set(pacientes.filter((linha) => linha.arquivado_em).map((linha) => linha.id));

  return (
    <PainelCliente
      hoje={diaDeSaoPaulo(new Date())}
      pacientes={pacientes.filter((linha) => !linha.arquivado_em).map((linha) => ({
        id: linha.id,
        nome: linha.nome,
        profissionalId: linha.profissional_id,
        status: linha.status,
        statusDesde: linha.status_desde,
        statusDefinidoPor: linha.status_definido_por,
        ultimoPagamentoEm: linha.ultimo_pagamento_em,
        pausaAte: linha.pausa_ate,
        criadoEm: linha.criado_em,
        primeiroPagamentoEm: linha.primeiro_pagamento_em,
        procura: linha.procura,
      }))}
      profissionais={profissionais.map((linha) => ({ ...linha, prazoDias: prazoDias(linha.especialidade) }))}
      mudancas={mudancas.filter((linha) => !arquivados.has(linha.paciente_id)).map((linha) => ({
        pacienteId: linha.paciente_id,
        statusDepois: linha.status_depois,
        motivo: linha.motivo,
        criadoEm: linha.criado_em,
      }))}
      pagamentos={pagamentos.filter((linha) => !linha.paciente_id || !arquivados.has(linha.paciente_id)).map((linha) => ({
        profissionalId: linha.profissional_id,
        valorCentavos: linha.valor_centavos,
        repasseCentavos: linha.repasse_centavos,
        pagoEm: linha.pago_em,
      }))}
    />
  );
}
