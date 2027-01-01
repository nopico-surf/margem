import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { LoaderTela } from "@/components/ui/LoaderTela";
import { diaDeSaoPaulo } from "@/lib/pacientes/admin";
import { exigirAdmin } from "@/lib/pacientes/sessao";
import { todas } from "@/lib/pacientes/todas";
import type { DadosPrumoAdmin } from "@/lib/prumo/admin";
import { PrumoCliente } from "./PrumoCliente";

// Admin: Prumo. Só leitura; as contas são de lib/prumo/admin.ts. Nunca ler respostas aqui.
export const metadata: Metadata = {
  title: "Prumo",
};

export default function PrumoAdminPage() {
  return (
    <Suspense fallback={<LoaderTela />}>
      <Conteudo />
    </Suspense>
  );
}

const lista = (valor: string | undefined) => (valor ?? "").split(",").filter(Boolean);

async function Conteudo() {
  // Segura a leitura pra hora do pedido, nunca pro build.
  await connection();
  const { supabase } = await exigirAdmin();

  const [contatos, perfis, progresso, pacientes, profissionais] = await Promise.all([
    todas<{ nome: string; email: string; whatsapp: string; criado_em: string; origem: Record<string, string> | null; entrada: string | null }>(
      "contatos do Prumo",
      (de, ate) =>
        supabase.from("prumo_contatos").select("nome, email, whatsapp, criado_em, origem, entrada").order("criado_em").order("user_id").range(de, ate),
    ),
    todas<{ user_id: string; nome: string | null; email: string | null; whatsapp: string | null; criado_em: string }>("perfis do Prumo", (de, ate) =>
      supabase.from("prumo_perfis").select("user_id, nome, email, whatsapp, criado_em").order("criado_em").order("user_id").range(de, ate),
    ),
    todas<{ user_id: string; modulo: number; concluido_em: string | null }>("progresso do Prumo", (de, ate) =>
      supabase.from("prumo_progresso").select("user_id, modulo, concluido_em").order("user_id").order("modulo").range(de, ate),
    ),
    todas<{ whatsapp: string; primeiro_pagamento_em: string | null }>("pacientes", (de, ate) =>
      supabase.from("pacientes").select("whatsapp, primeiro_pagamento_em").order("id").range(de, ate),
    ),
    todas<{ email: string | null }>("profissionais", (de, ate) =>
      supabase.from("profissionais_cadastrados").select("email").order("id").range(de, ate),
    ),
  ]);

  const dados: DadosPrumoAdmin = {
    contatos: contatos.map(({ criado_em, ...linha }) => ({ ...linha, criadoEm: criado_em })),
    perfis: perfis.map((linha) => ({ userId: linha.user_id, nome: linha.nome, email: linha.email, whatsapp: linha.whatsapp, criadoEm: linha.criado_em })),
    progresso: progresso.map((linha) => ({ userId: linha.user_id, modulo: linha.modulo, concluidoEm: linha.concluido_em })),
    pacientes: pacientes.map((linha) => ({ whatsapp: linha.whatsapp, primeiroPagamentoEm: linha.primeiro_pagamento_em })),
    foraDaConta: [
      ...lista(process.env.ADMIN_EMAILS),
      ...lista(process.env.PRUMO_TESTADORES),
      ...profissionais.flatMap((linha) => (linha.email ? [linha.email] : [])),
    ],
  };

  return <PrumoCliente hoje={diaDeSaoPaulo(new Date())} {...dados} />;
}
