import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { LoaderTela } from "@/components/ui/LoaderTela";
import type { Especialidade } from "@/lib/consulta/valores";
import { diaDeSaoPaulo, linkDePagamento } from "@/lib/pacientes/admin";
import { TITULO, lerPacientes, lerPagamentos } from "@/lib/pacientes/profissional";
import { prazoDias } from "@/lib/pacientes/regras";
import { exigirProfissional } from "@/lib/pacientes/sessao";
import { slugsDosProfissionais } from "@/lib/slug-profissional";
import { buscarTodosProfissionaisAtivos, getServerClient } from "@/lib/supabase";
import { mudarStatus, salvarCadastro } from "./acoes";
import { PacientesProfissionalCliente } from "./PacientesProfissionalCliente";

// Área do profissional: os pacientes e pagamentos dele (fila docs/pacientes/P1-fila.md, T09). A flag
// NEXT_PUBLIC_AREA_PROFISSIONAL é conferida no layout e no proxy.
export const metadata: Metadata = {
  title: TITULO,
};

export default function ProfissionalPacientesPage() {
  return (
    <Suspense fallback={<LoaderTela />}>
      <Conteudo />
    </Suspense>
  );
}

// A RLS não abre profissionais_cadastrados pro profissional. Daqui saem só duas coisas dele mesmo:
// - o endereço do /pagar/<slug>, pela lista pública de perfis (a mesma que a /pagar usa; o slug depende
//   dos nomes dos outros perfis, que já são públicos, e só o dele vai pro navegador);
// - a especialidade, numa leitura de uma linha só, com o id que o banco tirou da sessão.
async function dadosDoPerfil(profissionalId: string) {
  const servidor = getServerClient();
  const [perfis, proprio] = await Promise.all([
    buscarTodosProfissionaisAtivos(),
    servidor?.from("profissionais_cadastrados").select("especialidade").eq("id", profissionalId).maybeSingle(),
  ]);
  if (proprio?.error) console.error("[profissional] especialidade falhou:", proprio.error.message);
  const slug = slugsDosProfissionais(perfis).find(({ profissional }) => profissional.id === profissionalId)?.slug;
  const especialidade = proprio?.data?.especialidade as Especialidade | undefined;
  return {
    link: slug ? linkDePagamento(slug) : null,
    prazo: especialidade ? prazoDias(especialidade) : null,
  };
}

async function Conteudo() {
  // Antes de tudo: a leitura acontece só na hora do pedido, nunca no build.
  await connection();
  const { supabase, profissionalId } = await exigirProfissional();
  const [pacientes, perfil] = await Promise.all([lerPacientes(supabase, profissionalId), dadosDoPerfil(profissionalId)]);
  const pagamentos = await lerPagamentos(supabase, profissionalId, pacientes);

  return (
    <PacientesProfissionalCliente
      hoje={diaDeSaoPaulo(new Date())}
      pacientes={pacientes}
      pagamentos={pagamentos}
      link={perfil.link}
      prazoDias={perfil.prazo}
      acoes={{ mudarStatus, salvarCadastro }}
    />
  );
}
