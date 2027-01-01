"use client";

import { useState } from "react";
import { GraficoPorDia } from "@/components/admin/GraficoPorDia";
import { MarcaTendencia } from "@/components/admin/MarcaTendencia";
import { CardHeader } from "@/components/conversa/CardHeader";
import { ContainerConteudo } from "@/components/conversa/ContainerConteudo";
import { Header } from "@/components/layout/Header";
import { SideMenu } from "@/components/layout/SideMenu";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { diaDeSaoPaulo, formatarWhatsapp } from "@/lib/pacientes/admin";
import { montarPrumo, type DadosPrumoAdmin, type NumeroPrumo } from "@/lib/prumo/admin";
import { sair } from "../sair";
import "../pacientes/pacientes.css";
import "../painel/painel.css";
import "./prumo.css";

// Tela /admin/prumo. Os dados chegam por props, pra a tela poder ser desenhada com dados de exemplo.
type Props = DadosPrumoAdmin & {
  // "AAAA-MM-DD" em São Paulo.
  hoje: string;
};

const data = (instante: string | null) => (instante ? diaDeSaoPaulo(instante).split("-").reverse().slice(0, 2).join("/") : "");

export function PrumoCliente({ hoje, ...dados }: Props) {
  const [menuAberto, setMenuAberto] = useState(false);
  const { pessoas, cadastros, entraram, viraramPaciente, funil, porDia } = montarPrumo(dados, hoje);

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
          <CardHeader title="Cadastros por dia, últimos 30 dias" />
          <GraficoPorDia dias={porDia} rotulo="Cadastros por dia nos últimos 30 dias" />
        </div>

        <div className="admin-grupo">
          <CardHeader title="Pessoas" />
          {pessoas.length === 0 ? (
            <p className="painel-detalhe">Ninguém se cadastrou ainda.</p>
          ) : (
            <table className="admin-tabela">
              <thead>
                <tr>
                  <th scope="col">Nome</th>
                  <th scope="col">WhatsApp</th>
                  <th scope="col">Cadastro</th>
                  <th scope="col">Veio de</th>
                  <th scope="col">Programa</th>
                  <th scope="col">Pagou consulta</th>
                </tr>
              </thead>
              {pessoas.map((pessoa) => (
                <tbody key={pessoa.chave}>
                  <tr>
                    <td className="admin-nome">{pessoa.nome}</td>
                    <Celula rotulo="WhatsApp" valor={pessoa.whatsapp ? formatarWhatsapp(pessoa.whatsapp) : ""} />
                    <Celula rotulo="Cadastro" valor={data(pessoa.cadastroEm)} />
                    <Celula rotulo="Veio de" valor={pessoa.origem} />
                    <Celula rotulo="Programa" valor={pessoa.entrouEm ? pessoa.semana ? `Semana ${pessoa.semana}` : "Entrou" : "Não entrou"} />
                    <Celula rotulo="Pagou consulta" valor={pessoa.pacienteEm ? `Desde ${data(pessoa.pacienteEm)}` : ""} />
                  </tr>
                </tbody>
              ))}
            </table>
          )}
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

// Célula vazia some no celular (pacientes.css), então o rótulo só existe quando há valor.
function Celula({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <td>
      {valor && (
        <>
          <span className="admin-rotulo">{rotulo}</span>
          {valor}
        </>
      )}
    </td>
  );
}
