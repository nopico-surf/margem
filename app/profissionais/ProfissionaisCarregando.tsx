"use client";

import { Suspense, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CardHeader } from "@/components/conversa/CardHeader";
import { CardProfissionalSkeleton } from "@/components/conversa/CardProfissionalSkeleton";
import { FiltroEspecialidade, OPCOES_ESPECIALIDADE, especialidadeDaUrl, type Especialidade } from "@/components/conversa/FiltroEspecialidade";
import { ValorSessaoPsicologos } from "@/components/ui/ValorSessaoPsicologos";
import { H1_PSICOLOGOS, H1_PSIQUIATRAS } from "@/lib/profissionais/como-funciona";

// Figma: Experiência do produto, frames 1369:50724 (mobile) e 1369:51516 (desktop). É o shell da
// /profissionais: tudo o que não depende do Supabase já aparece, e só os cards ficam em skeleton.

const QUANTIDADE_DE_SKELETONS = 6;

// O H1 e a faixa de preço seguem a especialidade, igual na tela pronta (ProfissionaisCliente).
function Cabecalho({ especialidade }: { especialidade: Especialidade }) {
  return (
    <>
      <CardHeader as="h1" title={especialidade === "psiquiatra" ? H1_PSIQUIATRAS : H1_PSICOLOGOS} />
      <FiltroEspecialidade opcoes={OPCOES_ESPECIALIDADE} selecionada={especialidade} onChange={() => {}} />
      <ValorSessaoPsicologos especialidade={especialidade} />
    </>
  );
}

// Sem ?especialidade= na URL, vale a aba da rota (/profissionais ou /profissionais/psiquiatras).
function CabecalhoDaUrl({ especialidadeInicial }: { especialidadeInicial: Especialidade }) {
  const daUrl = useSearchParams().get("especialidade");
  return <Cabecalho especialidade={daUrl ? especialidadeDaUrl(daUrl) : especialidadeInicial} />;
}

export function ProfissionaisCarregando({
  especialidadeInicial,
  children,
}: {
  especialidadeInicial: Especialidade;
  children?: ReactNode;
}) {
  return (
    <main className="figma-result-page profissionais-pagina" aria-busy="true">
      <Header onOpenMenu={() => {}} hrefDoLogo="/inicio" mostrarProfissionais={false} />

      <div className="profissionais-cabecalho">
        {/* Vindo do menu (navegação no cliente), a URL já é conhecida e o cabeçalho nasce certo. No HTML
            estático, que não conhece a query, vale a aba da rota (o link antigo de psiquiatras chega por
            redirect na /profissionais/psiquiatras). */}
        <Suspense fallback={<Cabecalho especialidade={especialidadeInicial} />}>
          <CabecalhoDaUrl especialidadeInicial={especialidadeInicial} />
        </Suspense>
      </div>

      <div className="profissionais-grid">
        {Array.from({ length: QUANTIDADE_DE_SKELETONS }, (_, i) => (
          <CardProfissionalSkeleton key={i} />
        ))}
      </div>

      {children}

      <Footer />
    </main>
  );
}
