import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { LoaderTela } from "@/components/ui/LoaderTela";
import type { Campanha } from "@/lib/prumo/admin";
import { diaDeSaoPaulo } from "@/lib/pacientes/admin";
import { exigirAdmin } from "@/lib/pacientes/sessao";
import { todas } from "@/lib/pacientes/todas";
import { lerDadosPrumo } from "@/lib/prumo/admin-dados";
import { criarCampanha, salvarContato } from "./acoes";
import { PessoasCliente } from "./PessoasCliente";

// Admin: pessoas (Prumo e terapia) e campanhas de contato. Nome e WhatsApp nunca vão pra URL nem pro título.
export const metadata: Metadata = {
  title: "Pessoas",
};

export default function PessoasPage() {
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

  const [dados, campanhas, registros] = await Promise.all([
    lerDadosPrumo(supabase),
    todas<Campanha>("campanhas", (de, ate) =>
      supabase.from("campanhas").select("id, nome, publico, origem").order("criado_em").order("id").range(de, ate),
    ),
    todas<{ campanha_id: string; pessoa: string; contatado_em: string | null; aceitou: boolean; anotacao: string | null }>(
      "contatos das campanhas",
      (de, ate) =>
        supabase
          .from("campanha_contatos")
          .select("campanha_id, pessoa, contatado_em, aceitou, anotacao")
          .order("campanha_id")
          .order("pessoa")
          .range(de, ate),
    ),
  ]);

  return (
    <PessoasCliente
      hoje={diaDeSaoPaulo(new Date())}
      dados={dados}
      campanhas={campanhas}
      registros={registros.map((linha) => ({
        campanhaId: linha.campanha_id,
        pessoa: linha.pessoa,
        contatadoEm: linha.contatado_em,
        aceitou: linha.aceitou,
        anotacao: linha.anotacao,
      }))}
      acoes={{ criarCampanha, salvarContato }}
    />
  );
}
