"use client";

import { useState } from "react";
import { unstable_rethrow } from "next/navigation";
import { CardHeader } from "@/components/conversa/CardHeader";
import { ContainerConteudo } from "@/components/conversa/ContainerConteudo";
import { FiltroEspecialidade } from "@/components/conversa/FiltroEspecialidade";
import { IconeAgendarWhatsapp } from "@/components/icons";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { SideMenu } from "@/components/layout/SideMenu";
import { Accordion } from "@/components/ui/Accordion";
import { Button } from "@/components/ui/Button";
import { InputText } from "@/components/ui/InputText";
import { formatarData, formatarValor, linkDoWhatsapp, type DadosExtras } from "@/lib/pacientes/admin";
import {
  ACOES_DO_STATUS,
  AJUDA_PAUSA,
  BOTAO_COPIAR_LINK,
  LINK_COPIADO,
  LISTA_VAZIA,
  PERGUNTA_PAUSA,
  ROTULO_ACAO,
  STATUS_DA_ACAO,
  TITULO,
  agrupar,
  botaoDePausa,
  limitesDaPausa,
  pausaValida,
  resumoDoMes,
  textoDaConfirmacao,
  textoDeInatividade,
  textoDoResumo,
  textoDoStatus,
  type Acao,
  type AcoesDoProfissional,
  type PacienteDoProfissional,
  type PagamentoDoProfissional,
} from "@/lib/pacientes/profissional";
import { CamposDoCadastro, extrasDoRascunho, rascunhoDosExtras } from "../../admin/pacientes/Paineis";
import { sair } from "../sair";
import "./pacientes.css";

// Tela /profissional/pacientes (fila docs/pacientes/P1-fila.md, T09). Tudo chega por props (dados e ações),
// pra a página buscar no servidor e a tela poder ser desenhada com dados de exemplo, sem login. Composta só
// com os componentes que já existem; o cartão do paciente e o menu de ações são marcação local.
type Props = {
  pacientes: PacienteDoProfissional[];
  // Só os pagos, do mais novo para o mais antigo.
  pagamentos: PagamentoDoProfissional[];
  // Endereço completo do /pagar/<slug>. null quando o perfil não está no ar.
  link: string | null;
  // Prazo de inatividade da especialidade de quem está logado.
  prazoDias: number | null;
  // "AAAA-MM-DD" em São Paulo.
  hoje: string;
  acoes: AcoesDoProfissional;
};

type Aba = "pacientes" | "pagamentos";

const ABAS: { valor: Aba; rotulo: string }[] = [
  { valor: "pacientes", rotulo: "Pacientes" },
  { valor: "pagamentos", rotulo: "Pagamentos" },
];

export function PacientesProfissionalCliente({ pacientes, pagamentos, link, prazoDias, hoje, acoes }: Props) {
  const [menuAberto, setMenuAberto] = useState(false);
  const [aba, setAba] = useState<Aba>("pacientes");
  const [copiado, setCopiado] = useState(false);
  // Um paciente por vez: o menu de ações aberto ou a confirmação de uma ação.
  const [aberto, setAberto] = useState<{ id: string; acao: Acao | null } | null>(null);
  const [enviando, setEnviando] = useState(false);
  // Paciente com o "Editar cadastro" aberto.
  const [editando, setEditando] = useState<string | null>(null);

  const grupos = agrupar(pacientes);

  async function copiarLink() {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopiado(true);
    } catch {}
  }

  // Na falha a confirmação fica aberta.
  async function confirmar(paciente: PacienteDoProfissional, acao: Acao, pausaAte: string) {
    if (enviando) return;
    setEnviando(true);
    try {
      if (await acoes.mudarStatus(paciente.id, STATUS_DA_ACAO[acao], pausaAte)) setAberto(null);
    } catch (erro) {
      // Sessão vencida: o redirect pro login passa por aqui e precisa seguir.
      unstable_rethrow(erro);
      console.error("[profissional] ação sem resposta");
    } finally {
      setEnviando(false);
    }
  }

  // Na falha o formulário fica aberto, com o que foi preenchido.
  async function salvar(paciente: PacienteDoProfissional, extras: DadosExtras) {
    if (enviando) return;
    setEnviando(true);
    try {
      if (await acoes.salvarCadastro(paciente.id, extras)) setEditando(null);
    } catch (erro) {
      unstable_rethrow(erro);
      console.error("[profissional] ação sem resposta");
    } finally {
      setEnviando(false);
    }
  }

  function cartao(paciente: PacienteDoProfissional) {
    const doStatus = ACOES_DO_STATUS[paciente.status];
    const deste = aberto?.id === paciente.id ? aberto : null;
    const fechar = () => setAberto(null);
    return (
      <li key={paciente.id} className="prof-cartao">
        <div className="prof-linha">
          <p className="prof-nome">{paciente.nome}</p>
          {doStatus && (
            <Button
              variante="transparent"
              tamanho="x-small"
              aria-expanded={deste !== null}
              onClick={() => setAberto(deste ? null : { id: paciente.id, acao: null })}
            >
              Ações
            </Button>
          )}
        </div>
        {paciente.status === "inativo" && prazoDias !== null && <p className="prof-detalhe">{textoDeInatividade(prazoDias)}</p>}
        <p>{textoDoStatus(paciente)}</p>
        {paciente.ultimoPagamentoEm && <p className="prof-detalhe">Último pagamento {formatarData(paciente.ultimoPagamentoEm)}</p>}
        <div className="prof-botoes">
          <Button variante="secondary" tamanho="x-small" redondo href={linkDoWhatsapp(paciente.whatsapp)} alvoExterno>
            <IconeAgendarWhatsapp />
            Abrir WhatsApp
          </Button>
          <Button
            variante="secondary"
            tamanho="x-small"
            aria-expanded={editando === paciente.id}
            onClick={() => setEditando(editando === paciente.id ? null : paciente.id)}
          >
            Editar cadastro
          </Button>
        </div>

        {editando === paciente.id && (
          <Cadastro paciente={paciente} enviando={enviando} onSalvar={(extras) => void salvar(paciente, extras)} onVoltar={() => setEditando(null)} />
        )}
        {deste && deste.acao === null && (
          <div className="prof-botoes">
            {doStatus?.map((acao) => (
              <Button key={acao} variante="secondary" tamanho="x-small" onClick={() => setAberto({ id: paciente.id, acao })}>
                {ROTULO_ACAO[acao]}
              </Button>
            ))}
          </div>
        )}
        {deste?.acao === "pausar" && (
          <Pausa
            id={`pausa-${paciente.id}`}
            hoje={hoje}
            enviando={enviando}
            onPausar={(data) => void confirmar(paciente, "pausar", data)}
            onVoltar={fechar}
          />
        )}
        {deste?.acao && deste.acao !== "pausar" && (
          <Confirmacao
            {...textoDaConfirmacao(deste.acao, paciente.nome)}
            // Alta e encerrar nunca como botão principal.
            variante={deste.acao === "reativar" ? "primary" : "secondary"}
            enviando={enviando}
            onConfirmar={() => deste.acao && void confirmar(paciente, deste.acao, "")}
            onVoltar={fechar}
          />
        )}
      </li>
    );
  }

  return (
    <main className="figma-result-page plano-pagina prof-pagina">
      <Header
        onOpenMenu={() => setMenuAberto(true)}
        mostrarProfissionais={false}
        antesDoMenu={
          <Button variante="transparent" tamanho="x-small" semPadding onClick={() => void sair()}>
            Sair
          </Button>
        }
      />
      <SideMenu open={menuAberto} onClose={() => setMenuAberto(false)} rota="/profissional/pacientes" soContatos />

      <ContainerConteudo id="profissional-pacientes">
        <CardHeader as="h1" title={TITULO} />

        <div className="prof-resumo">
          <p className="prof-resumo-texto">{textoDoResumo(resumoDoMes(pacientes, pagamentos, hoje))}</p>
          <Button tamanho="medium" larguraTotal disabled={!link} onClick={() => void copiarLink()}>
            {BOTAO_COPIAR_LINK}
          </Button>
          <p className="prof-aviso" role="status">
            {copiado ? LINK_COPIADO : ""}
          </p>
        </div>

        <FiltroEspecialidade opcoes={ABAS} selecionada={aba} onChange={setAba} />

        {aba === "pacientes" && grupos.length === 0 && <p className="prof-vazio">{LISTA_VAZIA}</p>}

        {aba === "pacientes" &&
          grupos.map((grupo) =>
            grupo.fechado ? (
              <Accordion key={grupo.chave} titulo={grupo.titulo}>
                <ul className="prof-lista">{grupo.pacientes.map(cartao)}</ul>
              </Accordion>
            ) : (
              <div key={grupo.chave} className="prof-grupo">
                <CardHeader title={grupo.titulo} />
                <ul className="prof-lista">{grupo.pacientes.map(cartao)}</ul>
              </div>
            ),
          )}

        {aba === "pagamentos" && pagamentos.length > 0 && (
          <ul className="prof-lista">
            {pagamentos.map((pagamento) => (
              <li key={pagamento.id} className="prof-cartao">
                <p className="prof-detalhe">{formatarData(pagamento.pagoEm)}</p>
                {pagamento.nome && <p className="prof-nome">{pagamento.nome}</p>}
                <p>Valor pago {formatarValor(pagamento.valorCentavos)}</p>
                <p>Você recebe {formatarValor(pagamento.repasseCentavos)}</p>
              </li>
            ))}
          </ul>
        )}
      </ContainerConteudo>

      <Footer compacto />
    </main>
  );
}

function Cadastro({
  paciente,
  enviando,
  onSalvar,
  onVoltar,
}: {
  paciente: PacienteDoProfissional;
  enviando: boolean;
  onSalvar: (extras: DadosExtras) => void;
  onVoltar: () => void;
}) {
  const [rascunho, setRascunho] = useState(() => rascunhoDosExtras(paciente.extras));
  const extras = extrasDoRascunho(rascunho);

  return (
    <div className="prof-confirmacao">
      <CamposDoCadastro id={`cadastro-${paciente.id}`} rascunho={rascunho} onChange={setRascunho} />
      <div className="prof-botoes">
        <Button tamanho="small" carregando={enviando} disabled={!extras} onClick={() => extras && onSalvar(extras)}>
          Salvar alterações
        </Button>
        <Button tamanho="small" variante="transparent" onClick={onVoltar}>
          Voltar
        </Button>
      </div>
    </div>
  );
}

function Confirmacao({
  pergunta,
  botao,
  variante,
  enviando,
  onConfirmar,
  onVoltar,
}: {
  pergunta: string;
  botao: string;
  variante: "primary" | "secondary";
  enviando: boolean;
  onConfirmar: () => void;
  onVoltar: () => void;
}) {
  return (
    <div className="prof-confirmacao">
      <p>{pergunta}</p>
      <div className="prof-botoes">
        <Button tamanho="small" variante={variante} carregando={enviando} onClick={onConfirmar}>
          {botao}
        </Button>
        <Button tamanho="small" variante="transparent" onClick={onVoltar}>
          Voltar
        </Button>
      </div>
    </div>
  );
}

function Pausa({
  id,
  hoje,
  enviando,
  onPausar,
  onVoltar,
}: {
  id: string;
  hoje: string;
  enviando: boolean;
  onPausar: (data: string) => void;
  onVoltar: () => void;
}) {
  const [data, setData] = useState("");
  const { min, max } = limitesDaPausa(hoje);
  const valida = pausaValida(data, hoje);

  return (
    <div className="prof-confirmacao">
      <InputText id={id} rotulo={PERGUNTA_PAUSA} descricao={AJUDA_PAUSA} tipo="date" min={min} max={max} value={data} onChange={setData} />
      <div className="prof-botoes">
        {/* Sem data aceita (de amanhã até 90 dias) o botão fica desligado. */}
        <Button tamanho="small" carregando={enviando} disabled={!valida} onClick={() => onPausar(data)}>
          {valida ? botaoDePausa(data) : ROTULO_ACAO.pausar}
        </Button>
        <Button tamanho="small" variante="transparent" onClick={onVoltar}>
          Voltar
        </Button>
      </div>
    </div>
  );
}
