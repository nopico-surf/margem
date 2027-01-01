"use client";

import { useEffect, useState } from "react";
import { unstable_rethrow } from "next/navigation";
import { ContainerConteudo } from "@/components/conversa/ContainerConteudo";
import { CardHeader } from "@/components/conversa/CardHeader";
import { FiltroEspecialidade } from "@/components/conversa/FiltroEspecialidade";
import { IconeAbreFecha, IconeAgendarWhatsapp } from "@/components/icons";
import { Header } from "@/components/layout/Header";
import { SideMenu } from "@/components/layout/SideMenu";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { InputText } from "@/components/ui/InputText";
import { Loader } from "@/components/ui/Loader";
import {
  ABAS,
  AVISO_COPIADA,
  AVISO_REPETIDO,
  ROTULO_MOTIVO_TERAPIA,
  ROTULO_PAGAMENTO,
  ROTULO_PROCURA,
  ROTULO_QUEM,
  ROTULO_RECORRENCIA,
  ROTULO_STATUS,
  TEXTO_CONFERIR,
  TEXTO_ESFRIOU,
  acoesDoStatus,
  contarPorStatus,
  filtrarPacientes,
  formatarData,
  formatarDia,
  formatarValor,
  formatarWhatsapp,
  linkDoWhatsapp,
  marcaConferir,
  marcaEsfriou,
  mensagemComLink,
  textoDoAtendimento,
  textoDoMotivo,
  type AcoesPacientes,
  type DetalhesPaciente,
  type PacienteAdmin,
  type ProfissionalAdmin,
  type Resultado,
} from "@/lib/pacientes/admin";
import type { StatusPaciente } from "@/lib/pacientes/regras";
import { FormularioContato, PainelAcao, type TipoPainel } from "./Paineis";
import { sair } from "../sair";
import "./pacientes.css";

// Tela /admin/pacientes (fila docs/pacientes/P1-fila.md, T07). Tudo chega por props (dados e ações), pra a
// página buscar no servidor e a tela poder ser desenhada com dados de exemplo, sem login. Composta só com
// os componentes que já existem; a tabela e as abas são marcação local (pacientes.css).
type Props = {
  pacientes: PacienteAdmin[];
  profissionais: ProfissionalAdmin[];
  // "AAAA-MM-DD" em São Paulo, pras marcas calculadas.
  hoje: string;
  abrirId?: string | null;
  acoes: AcoesPacientes;
};

export function PacientesCliente({ pacientes, profissionais, hoje, abrirId = null, acoes }: Props) {
  const inicial = pacientes.find((paciente) => paciente.id === abrirId) ?? null;
  const [aba, setAba] = useState<StatusPaciente | "arquivados">(inicial ? abaDe(inicial) : "contato");
  const [busca, setBusca] = useState("");
  const [profissionalId, setProfissionalId] = useState("");
  const [abertoId, setAbertoId] = useState<string | null>(inicial?.id ?? null);
  const [painel, setPainel] = useState<{ id: string; tipo: TipoPainel | "editar" } | null>(null);
  const [cadastrando, setCadastrando] = useState(false);
  const [aviso, setAviso] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [menuAberto, setMenuAberto] = useState(false);

  const filtrados = filtrarPacientes(pacientes, busca, profissionalId);
  // Arquivado não entra nas abas de status nem nas contagens.
  const arquivados = filtrados.filter((paciente) => paciente.arquivadoEm);
  const contagem = contarPorStatus(filtrados.filter((paciente) => !paciente.arquivadoEm));
  const lista = filtrados.filter((paciente) => abaDe(paciente) === aba);
  const porId = new Map(profissionais.map((profissional) => [profissional.id, profissional]));
  // No filtro só quem tem paciente.
  const comPaciente = new Set(pacientes.map((paciente) => paciente.profissionalId));

  function abrirExistente(id: string, status: StatusPaciente) {
    setAba(pacientes.find((paciente) => paciente.id === id)?.arquivadoEm ? "arquivados" : status);
    setBusca("");
    setProfissionalId("");
    setAbertoId(id);
    setPainel(null);
    setCadastrando(false);
    setAviso(AVISO_REPETIDO);
  }

  // Uma ação por vez. Na falha o formulário fica aberto, com o que foi preenchido.
  async function executar(acao: () => Promise<Resultado>, depois: () => void) {
    if (enviando) return;
    setEnviando(true);
    try {
      const resultado = await acao();
      if (resultado.ok) depois();
      else if (resultado.repetido) abrirExistente(resultado.repetido.id, resultado.repetido.status);
    } catch (erro) {
      // Sessão vencida: o redirect pro login passa por aqui e precisa seguir.
      unstable_rethrow(erro);
      console.error("[admin] ação sem resposta");
    } finally {
      setEnviando(false);
    }
  }

  async function copiarMensagem(paciente: PacienteAdmin, profissional: ProfissionalAdmin, slug: string) {
    setAviso("");
    try {
      // Copia antes de falar com o servidor: o Safari só deixa copiar logo depois do toque.
      await navigator.clipboard.writeText(mensagemComLink(paciente.nome, profissional.nome, slug));
    } catch {
      return;
    }
    setAviso(AVISO_COPIADA);
    await executar(
      () => acoes.aguardarPagamento(paciente.id),
      () => setPainel(null),
    );
  }

  return (
    <main className="figma-result-page admin-pagina">
      <Header
        onOpenMenu={() => setMenuAberto(true)}
        mostrarProfissionais={false}
      />
      <SideMenu open={menuAberto} onClose={() => setMenuAberto(false)} rota="/admin/pacientes" admin onSair={() => void sair()} />

      <ContainerConteudo id="admin-pacientes">
        <div className="admin-topo">
          <CardHeader as="h1" title="Pacientes" />
          <Button
            tamanho="medium"
            onClick={() => {
              setCadastrando(true);
              setAviso("");
            }}
          >
            Cadastrar paciente
          </Button>
        </div>

        {cadastrando && (
          <FormularioContato
            enviando={enviando}
            onVoltar={() => setCadastrando(false)}
            onSalvar={(dados) => {
              setAviso("");
              void executar(
                () => acoes.cadastrar(dados),
                () => {
                  setCadastrando(false);
                  setAba("contato");
                },
              );
            }}
          />
        )}

        <p className="admin-aviso" role="status">
          {aviso}
        </p>

        <div className="admin-abas">
          {ABAS.map(({ valor, rotulo }) => (
            <Button
              key={valor}
              tamanho="x-small"
              redondo
              variante={aba === valor ? "primary" : "secondary"}
              onClick={() => {
                setAba(valor);
                setPainel(null);
              }}
            >
              {rotulo}
              <span className="admin-contagem" data-discreta={valor === "nao_fechou" ? "true" : undefined}>
                {contagem[valor]}
              </span>
            </Button>
          ))}
          <Button
            tamanho="x-small"
            redondo
            variante={aba === "arquivados" ? "primary" : "secondary"}
            onClick={() => {
              setAba("arquivados");
              setPainel(null);
            }}
          >
            Arquivados
            <span className="admin-contagem" data-discreta="true">
              {arquivados.length}
            </span>
          </Button>
        </div>

        <InputText id="admin-busca" rotulo="Busca por nome ou WhatsApp" tipo="search" value={busca} onChange={setBusca} autoComplete="off" />

        {comPaciente.size > 0 && profissionais.some((profissional) => comPaciente.has(profissional.id)) && (
          <div className="admin-grupo">
            <p className="label-small-medium">Profissional</p>
            {/* Tocar de novo no escolhido tira o filtro. */}
            <FiltroEspecialidade
              opcoes={profissionais
                .filter((profissional) => comPaciente.has(profissional.id))
                .map((profissional) => ({ valor: profissional.id, rotulo: profissional.nome }))}
              selecionada={profissionalId}
              onChange={(id) => setProfissionalId(id === profissionalId ? "" : id)}
            />
          </div>
        )}

        {lista.length > 0 && (
          <table className="admin-tabela">
            <thead>
              <tr>
                <th scope="col">Nome</th>
                <th scope="col">WhatsApp</th>
                <th scope="col">Atendimento</th>
                <th scope="col">Profissional</th>
                <th scope="col">Status desde</th>
                <th scope="col">Último pagamento</th>
              </tr>
            </thead>
            {lista.map((paciente) => {
              const profissional = paciente.profissionalId ? (porId.get(paciente.profissionalId) ?? null) : null;
              const esfriou = marcaEsfriou(paciente, hoje);
              const conferir = marcaConferir(paciente, profissional?.prazoDias ?? null, hoje);
              const pode = acoesDoStatus(paciente.status);
              const aberto = abertoId === paciente.id;
              const atendimento = textoDoAtendimento(profissional?.especialidade ?? null, paciente.procura);
              return (
                <tbody key={paciente.id} id={`paciente-${paciente.id}`}>
                  <tr>
                    <td className="admin-nome">
                      <Button variante="transparent" tamanho="small" semPadding onClick={() => setAbertoId(aberto ? null : paciente.id)}>
                        {paciente.nome}
                        <IconeAbreFecha className={aberto ? undefined : "admin-seta-fechada"} />
                      </Button>
                    </td>
                    <td>
                      <Button variante="secondary" tamanho="x-small" redondo href={linkDoWhatsapp(paciente.whatsapp)} alvoExterno>
                        <IconeAgendarWhatsapp />
                        {formatarWhatsapp(paciente.whatsapp)}
                      </Button>
                    </td>
                    <td>
                      {atendimento && <span className="admin-rotulo">Atendimento</span>}
                      {atendimento}
                    </td>
                    <td>
                      {profissional && <span className="admin-rotulo">Profissional</span>}
                      {profissional?.nome}
                    </td>
                    <td>
                      <span className="admin-rotulo">Status desde</span>
                      {formatarData(paciente.statusDesde)}
                    </td>
                    <td>
                      {paciente.ultimoPagamentoEm && <span className="admin-rotulo">Último pagamento</span>}
                      {formatarData(paciente.ultimoPagamentoEm)}
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={6} className="admin-rodape-linha">
                      <div className="admin-linha-extra">
                        {(esfriou || conferir) && (
                          <div className="admin-marcas">
                            {esfriou && <Badge color="secondary">{TEXTO_ESFRIOU}</Badge>}
                            {conferir && <Badge color="secondary">{TEXTO_CONFERIR}</Badge>}
                          </div>
                        )}
                        <div className="admin-botoes">
                          {paciente.arquivadoEm ? (
                            <Button
                              variante="secondary"
                              tamanho="x-small"
                              disabled={enviando}
                              onClick={() => void executar(() => acoes.arquivar(paciente.id, false), () => setPainel(null))}
                            >
                              Desarquivar cadastro
                            </Button>
                          ) : (
                            <>
                          <Button variante="secondary" tamanho="x-small" onClick={() => setPainel({ id: paciente.id, tipo: "editar" })}>
                            Editar cadastro
                          </Button>
                          {pode.encaminhar && (
                            <Button variante="secondary" tamanho="x-small" onClick={() => setPainel({ id: paciente.id, tipo: "encaminhar" })}>
                              Encaminhar
                            </Button>
                          )}
                          {pode.copiarMensagem && profissional && (
                            <Button
                              variante="secondary"
                              tamanho="x-small"
                              disabled={!profissional.slug || enviando}
                              onClick={() => profissional.slug && void copiarMensagem(paciente, profissional, profissional.slug)}
                            >
                              Copiar mensagem com link
                            </Button>
                          )}
                          {pode.naoFechou && (
                            <Button variante="secondary" tamanho="x-small" onClick={() => setPainel({ id: paciente.id, tipo: "nao_fechou" })}>
                              Marcar como não fechou
                            </Button>
                          )}
                          <Button variante="secondary" tamanho="x-small" onClick={() => setPainel({ id: paciente.id, tipo: "status" })}>
                            Mudar status
                          </Button>
                          <Button
                            variante="secondary"
                            tamanho="x-small"
                            disabled={enviando}
                            onClick={() => {
                              setAviso("");
                              void executar(() => acoes.arquivar(paciente.id, true), () => setPainel(null));
                            }}
                          >
                            Arquivar cadastro
                          </Button>
                            </>
                          )}
                        </div>
                        {painel?.id === paciente.id && painel.tipo === "editar" && (
                          <FormularioContato
                            paciente={paciente}
                            enviando={enviando}
                            onVoltar={() => setPainel(null)}
                            onSalvar={(dados) => {
                              setAviso("");
                              void executar(
                                () => acoes.editar(paciente.id, dados),
                                () => setPainel(null),
                              );
                            }}
                          />
                        )}
                        {painel?.id === paciente.id && painel.tipo !== "editar" && (
                          <PainelAcao
                            key={painel.tipo}
                            tipo={painel.tipo}
                            paciente={paciente}
                            profissionais={profissionais}
                            hoje={hoje}
                            enviando={enviando}
                            acoes={acoes}
                            onVoltar={() => setPainel(null)}
                            onEnviar={(acao) => {
                              setAviso("");
                              void executar(acao, () => setPainel(null));
                            }}
                          />
                        )}
                        {aberto && <Detalhes paciente={paciente} buscar={acoes.detalhes} />}
                      </div>
                    </td>
                  </tr>
                </tbody>
              );
            })}
          </table>
        )}
      </ContainerConteudo>
    </main>
  );
}

function abaDe(paciente: PacienteAdmin): StatusPaciente | "arquivados" {
  return paciente.arquivadoEm ? "arquivados" : paciente.status;
}

// Observação, o que procura, histórico de status e pagamentos de um paciente aberto.
function Detalhes({ paciente, buscar }: { paciente: PacienteAdmin; buscar: AcoesPacientes["detalhes"] }) {
  const [detalhes, setDetalhes] = useState<DetalhesPaciente | null>(null);
  const [carregando, setCarregando] = useState(true);

  // Busca de novo quando algo do paciente muda (depois de uma ação). Pelos campos, e não pelo objeto ou
  // pela função, que podem chegar novos a cada atualização da tela.
  const versao = [paciente.status, paciente.statusDesde, paciente.statusDefinidoPor, paciente.profissionalId, paciente.ultimoPagamentoEm].join();
  useEffect(() => {
    let vale = true;
    buscar(paciente.id)
      .then((resposta) => {
        if (vale) setDetalhes(resposta);
      })
      .catch(() => {})
      .finally(() => {
        if (vale) setCarregando(false);
      });
    return () => {
      vale = false;
    };
  }, [paciente.id, versao]);

  // Quem abre por fora (WhatsApp repetido ou ?paciente=) vê o paciente sem rolar.
  useEffect(() => {
    document.getElementById(`paciente-${paciente.id}`)?.scrollIntoView({ block: "nearest" });
  }, [paciente.id]);

  // O que foi preenchido no cadastro vale mais que o que vem dos pagamentos. A lista vem do mais novo.
  const { extras } = paciente;
  const termino = paciente.status === "alta" || paciente.status === "encerrou" ? formatarData(paciente.statusDesde) : "";
  const valor = extras.valorSessaoCentavos ?? detalhes?.pagamentos.find((pagamento) => pagamento.status === "pago")?.valorCentavos;
  const dados: Array<[string, string]> = [
    ["Motivo da terapia", extras.motivoTerapia ? (extras.motivoOutro ?? ROTULO_MOTIVO_TERAPIA[extras.motivoTerapia]) : ""],
    ["Início", extras.inicioEm ? formatarDia(extras.inicioEm) : formatarData(paciente.primeiroPagamentoEm)],
    ["Término", termino],
    ["Valor da sessão", valor ? formatarValor(valor) : ""],
    ["Recorrência", extras.recorrencia ? ROTULO_RECORRENCIA[extras.recorrencia] : ""],
  ];

  return (
    <div className="admin-detalhes">
      {paciente.procura && (
        <div className="admin-grupo">
          <p className="label-small-medium">O que procura</p>
          <p>{ROTULO_PROCURA[paciente.procura]}</p>
        </div>
      )}
      {dados
        .filter(([, texto]) => texto)
        .map(([rotulo, texto]) => (
          <div key={rotulo} className="admin-grupo">
            <p className="label-small-medium">{rotulo}</p>
            <p>{texto}</p>
          </div>
        ))}
      {paciente.observacao && (
        <div className="admin-grupo">
          <p className="label-small-medium">Observação</p>
          <p>{paciente.observacao}</p>
        </div>
      )}
      {carregando && <Loader tamanho="medium" />}
      {detalhes && detalhes.historico.length > 0 && (
        <div className="admin-grupo">
          <p className="label-small-medium">Histórico de status</p>
          <ul>
            {detalhes.historico.map((linha) => (
              <li key={linha.id}>
                <span>{formatarData(linha.criadoEm)}</span>
                <span>
                  {linha.statusAntes && `${ROTULO_STATUS[linha.statusAntes]} → `}
                  {ROTULO_STATUS[linha.statusDepois]}
                </span>
                <span>{ROTULO_QUEM[linha.quemMudou]}</span>
                {linha.motivo && <span>{textoDoMotivo(linha.statusDepois, linha.motivo)}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
      {detalhes && detalhes.pagamentos.length > 0 && (
        <div className="admin-grupo">
          <p className="label-small-medium">Pagamentos</p>
          <ul>
            {detalhes.pagamentos.map((pagamento) => (
              <li key={pagamento.id}>
                <span>{formatarData(pagamento.pagoEm ?? pagamento.criadoEm)}</span>
                <span>{formatarValor(pagamento.valorCentavos)}</span>
                <span>{ROTULO_PAGAMENTO[pagamento.status] ?? pagamento.status}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
