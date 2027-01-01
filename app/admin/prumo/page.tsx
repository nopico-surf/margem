import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { LoaderTela } from "@/components/ui/LoaderTela";
import { diaDeSaoPaulo } from "@/lib/pacientes/admin";
import { exigirAdmin } from "@/lib/pacientes/sessao";
import { lerDadosPrumo } from "@/lib/prumo/admin-dados";
import { PrumoCliente } from "./PrumoCliente";

// Admin: Prumo. Só leitura; as contas são de lib/prumo/admin.ts. A lista de pessoas é a /admin/pessoas.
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

async function Conteudo() {
  // Segura a leitura pra hora do pedido, nunca pro build.
  await connection();
  const { supabase } = await exigirAdmin();
  return <PrumoCliente hoje={diaDeSaoPaulo(new Date())} {...await lerDadosPrumo(supabase)} />;
}
