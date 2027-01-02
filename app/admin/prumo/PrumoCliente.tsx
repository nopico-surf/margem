"use client";

import { useState } from "react";
import { GraficoPorDia, SERIES, type Serie } from "@/components/admin/GraficoPorDia";
import { MarcaTendencia } from "@/components/admin/MarcaTendencia";
import { CardHeader } from "@/components/conversa/CardHeader";
import { ContainerConteudo } from "@/components/conversa/ContainerConteudo";
import { FiltroEspecialidade, type OpcaoDoFiltro } from "@/components/conversa/FiltroEspecialidade";
import { Header } from "@/components/layout/Header";
import { SideMenu } from "@/components/layout/SideMenu";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { montarPrumo, type DadosPrumoAdmin, type NumeroPrumo } from "@/lib/prumo/admin";
import { sair } from "../sair";
import "../pacientes/pacientes.css";
import "../painel/painel.css";
import "./prumo.css";

const TODAS_AS_SERIES = Object.keys(SERIES) as Serie[];
const FILTRO_POR_DIA: OpcaoDoFiltro<Serie | "todos">[] = [
  { valor: "todos", rotulo: "Todos" },
  ...TODAS_AS_SERIES.map((serie) => ({ valor: serie, rotulo: SERIES[serie] })),
];

// Tela /admin/prumo. Os dados chegam por props, pra a tela poder ser desenhada com dados de exemplo.
type Props = DadosPrumoAdmin & {
  // "AAAA-MM-DD" em São Paulo.
  hoje: string;
};

export function PrumoCliente({ hoje, ...dados }: Props) {
  const [menuAberto, setMenuAberto] = useState(false);
  const [serie, setSerie] = useState<Serie | "todos">("todos");
  const { cadastros, entraram, viraramPaciente, funil, porDia } = montarPrumo(dados, hoje);

  return (
    <main className="figma-result-page admin-pagina">
      <Header onOpenMenu={() => setMenuAberto(true)} mostrarProfissionais={false} />
      <SideMenu open={menuAberto} onClose={() => setMenuAberto(false)} rota="/admin/prumo" admin onSair={() => void sair()} />

      <ContainerConteudo id="admin-prumo">
        <CardHeader as="h1" title="Prumo" />

        <dl className="painel-numeros">
          <Numero rotulo="Cadastros" numero={cadastros} />
          <Numero rotulo="Entraram no programa" numero={entraram} />
          <Numero rotulo="Pagaram consulta" numero={viraramPaciente} />
        </dl>

        <div className="admin-grupo">
          <CardHeader title="Até onde as pessoas chegam" />
          <p className="painel-detalhe">Porcentagem de quem se cadastrou.</p>
          <ul className="prumo-funil">
            {funil.map(({ rotulo, quantidade }) => {
              const parte = cadastros.total > 0 ? Math.round((quantidade / cadastros.total) * 100) : 0;
              return (
                <li key={rotulo}>
                  <p className="prumo-funil-linha">
                    <span>{rotulo}</span>
                    <strong>
                      {quantidade} ({parte}%)
                    </strong>
                  </p>
                  <ProgressBar atual={quantidade} total={cadastros.total} rotulo={rotulo} />
                </li>
              );
            })}
          </ul>
        </div>

        <div className="admin-grupo">
          <CardHeader title="Por dia, últimos 30 dias" />
          <FiltroEspecialidade opcoes={FILTRO_POR_DIA} selecionada={serie} onChange={setSerie} />
          <GraficoPorDia
            dias={porDia}
            series={serie === "todos" ? TODAS_AS_SERIES : [serie]}
            rotulo={`${serie === "todos" ? "Cadastros, entradas e consultas" : SERIES[serie]} por dia nos últimos 30 dias`}
          />
        </div>
      </ContainerConteudo>
    </main>
  );
}

function Numero({ rotulo, numero }: { rotulo: string; numero: NumeroPrumo }) {
  return (
    <div className="painel-cartao">
      <dt>{rotulo}</dt>
      <dd className="painel-valor prumo-valor">{numero.total}</dd>
      <dd>
        <MarcaTendencia atual={numero.atual} anterior={numero.anterior} />
      </dd>
    </div>
  );
}
