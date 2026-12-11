"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { CardHeader } from "@/components/conversa/CardHeader";
import { especialidadeLabel } from "@/components/conversa/CardProfissionaisCompleto";
import { ContainerConteudo } from "@/components/conversa/ContainerConteudo";
import { FiltroEspecialidade } from "@/components/conversa/FiltroEspecialidade";
import { Header } from "@/components/layout/Header";
import { SideMenu } from "@/components/layout/SideMenu";
import { Button } from "@/components/ui/Button";
import type { Especialidade } from "@/lib/consulta/valores";
import { ROTULO_MOTIVO, formatarValor } from "@/lib/pacientes/admin";
import { mesesDoPainel, montarPainel, rotuloDoMes, type DadosPainel, type LinhaProfissional } from "@/lib/pacientes/painel";
import { sair } from "../sair";
import "../pacientes/pacientes.css";
import "./painel.css";

// Tela /admin/painel (fila docs/pacientes/P1-fila.md, T08). Os dados chegam por props, pra a página buscar
// no servidor e a tela poder ser desenhada com dados de exemplo, sem login. O mês e os filtros ficam no
// estado da tela. As classes admin-* são as de /admin/pacientes.
type Props = DadosPainel & {
  // "AAAA-MM-DD" em São Paulo.
  hoje: string;
  // "AAAA-MM". Sem ele, o mês atual.
  mesInicial?: string;
};

const ESPECIALIDADES: Especialidade[] = ["psicologo", "psiquiatra", "assistente_social"];

export function PainelCliente({ hoje, mesInicial, ...dados }: Props) {
  const [mes, setMes] = useState(mesInicial ?? hoje.slice(0, 7));
  const [profissionalId, setProfissionalId] = useState("");
  const [especialidade, setEspecialidade] = useState<Especialidade | "">("");
  const [menuAberto, setMenuAberto] = useState(false);

  const { numeros, porProfissional, esfriou, conferir } = montarPainel(dados, { mes, profissionalId, especialidade }, hoje);
  const mesAtual = numeros.ativosAgora !== null;

  // No filtro só quem tem paciente ou pagamento.
  const comMovimento = new Set([
    ...dados.pacientes.map((paciente) => paciente.profissionalId),
    ...dados.pagamentos.map((pagamento) => pagamento.profissionalId),
  ]);
  const opcoesDeProfissional = dados.profissionais
    .filter((profissional) => comMovimento.has(profissional.id))
    .map((profissional) => ({ valor: profissional.id, rotulo: profissional.nome }));

  return (
    <main className="figma-result-page admin-pagina">
      <Header
        onOpenMenu={() => setMenuAberto(true)}
        mostrarProfissionais={false}
      />
      <SideMenu open={menuAberto} onClose={() => setMenuAberto(false)} rota="/admin/painel" admin onSair={() => void sair()} />

      <ContainerConteudo id="admin-painel">
        <CardHeader as="h1" title="Painel do mês" />

        <div className="admin-grupo">
          <p className="label-small-medium">Mês</p>
          <FiltroEspecialidade
            opcoes={mesesDoPainel(dados, hoje).map((valor) => ({ valor, rotulo: rotuloDoMes(valor) }))}
            selecionada={mes}
            onChange={setMes}
          />
        </div>

        {/* Tocar de novo no escolhido tira o filtro. */}
        {opcoesDeProfissional.length > 0 && (
          <div className="admin-grupo">
            <p className="label-small-medium">Profissional</p>
            <FiltroEspecialidade
              opcoes={opcoesDeProfissional}
              selecionada={profissionalId}
              onChange={(id) => setProfissionalId(id === profissionalId ? "" : id)}
            />
          </div>
        )}

        <div className="admin-grupo">
          <p className="label-small-medium">Especialidade</p>
          <FiltroEspecialidade
            opcoes={ESPECIALIDADES.map((valor) => ({ valor, rotulo: especialidadeLabel[valor] }))}
            selecionada={especialidade as Especialidade}
            onChange={(valor) => setEspecialidade(valor === especialidade ? "" : valor)}
          />
        </div>

        <dl className="painel-destaques">
          <Numero rotulo="Fecharam" valor={numeros.fecharam} />
          <Numero rotulo="Conversão" valor={numeros.conversao === null ? "" : `${numeros.conversao}%`} />
          {mesAtual && <Numero rotulo="Ativos agora" valor={numeros.ativosAgora} />}
        </dl>

        <dl className="painel-numeros">
          <Numero rotulo="Novos contatos" valor={numeros.novosContatos} />
          <Numero rotulo="Ficaram inativos" valor={numeros.ficaramInativos} />
          <Numero rotulo="Alta" valor={numeros.alta} />
          <Numero rotulo="Não fecharam" valor={numeros.naoFecharam}>
            {numeros.motivos.map(({ motivo, quantidade }) => (
              <dd key={motivo} className="painel-detalhe">
                {ROTULO_MOTIVO[motivo]}: {quantidade}
              </dd>
            ))}
          </Numero>
          <Numero rotulo="Encaminhados pra rede pública" valor={numeros.redePublica}>
            <dd className="painel-detalhe">Conta como resultado: a pessoa chegou a um serviço que atende de graça.</dd>
          </Numero>
          <Numero rotulo="Pagamentos" valor={numeros.pagamentos}>
            <dd className="painel-detalhe">{formatarValor(numeros.somaCentavos)}</dd>
          </Numero>
          <Numero rotulo="Taxa da Margem" valor={formatarValor(numeros.taxaCentavos)} />
        </dl>

        {porProfissional.length > 0 && <TabelaPorProfissional linhas={porProfissional} mesAtual={mesAtual} />}

        <Lista titulo="Esfriou" vazia="Ninguém esperando há mais de 7 dias." pacientes={esfriou} />
        <Lista titulo="Conferir" vazia="Nenhum paciente ativo sem pagamento pela Margem." pacientes={conferir} />
      </ContainerConteudo>
    </main>
  );
}

function Numero({ rotulo, valor, children }: { rotulo: string; valor: ReactNode; children?: ReactNode }) {
  return (
    <div className="painel-cartao">
      <dt>{rotulo}</dt>
      <dd className="painel-valor">{valor}</dd>
      {children}
    </div>
  );
}

// Cartões no celular e tabela a partir de 48em, como a lista de pacientes.
function TabelaPorProfissional({ linhas, mesAtual }: { linhas: LinhaProfissional[]; mesAtual: boolean }) {
  return (
    <table className="admin-tabela">
      <thead>
        <tr>
          <th scope="col">Profissional</th>
          <th scope="col">Pacientes</th>
          {mesAtual && <th scope="col">Ativos agora</th>}
          <th scope="col">Novos contatos</th>
          <th scope="col">Fecharam</th>
          <th scope="col">Ficaram inativos</th>
          <th scope="col">Pagamentos</th>
          <th scope="col">Taxa da Margem</th>
        </tr>
      </thead>
      {linhas.map((linha) => (
        <tbody key={linha.id}>
          <tr>
            <td className="admin-nome">{linha.nome}</td>
            <td>
              <span className="admin-rotulo">Pacientes</span>
              {linha.pacientes}
            </td>
            {mesAtual && (
              <td>
                <span className="admin-rotulo">Ativos agora</span>
                {linha.ativosAgora}
              </td>
            )}
            <td>
              <span className="admin-rotulo">Novos contatos</span>
              {linha.novosContatos}
            </td>
            <td>
              <span className="admin-rotulo">Fecharam</span>
              {linha.fecharam}
            </td>
            <td>
              <span className="admin-rotulo">Ficaram inativos</span>
              {linha.ficaramInativos}
            </td>
            <td>
              <span className="admin-rotulo">Pagamentos</span>
              {linha.pagamentos} · {formatarValor(linha.somaCentavos)}
            </td>
            <td>
              <span className="admin-rotulo">Taxa da Margem</span>
              {formatarValor(linha.taxaCentavos)}
            </td>
          </tr>
        </tbody>
      ))}
    </table>
  );
}

function Lista({ titulo, vazia, pacientes }: { titulo: string; vazia: string; pacientes: { id: string; nome: string }[] }) {
  return (
    <div className="admin-grupo">
      <CardHeader title={titulo} />
      {pacientes.length === 0 ? (
        <p className="painel-detalhe">{vazia}</p>
      ) : (
        <ul className="painel-lista">
          {pacientes.map((paciente) => (
            <li key={paciente.id}>
              {/* Só o id na URL: nome e WhatsApp nunca vão pra lá. */}
              <Button variante="transparent" tamanho="small" semPadding href={`/admin/pacientes?paciente=${paciente.id}`}>
                {paciente.nome}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
