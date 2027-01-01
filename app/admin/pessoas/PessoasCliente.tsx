"use client";

import { useState } from "react";
import { CardHeader } from "@/components/conversa/CardHeader";
import { ContainerConteudo } from "@/components/conversa/ContainerConteudo";
import { FiltroEspecialidade } from "@/components/conversa/FiltroEspecialidade";
import { IconeWhatsappBotao } from "@/components/icons";
import { Header } from "@/components/layout/Header";
import { SideMenu } from "@/components/layout/SideMenu";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { InputText } from "@/components/ui/InputText";
import {
  ORIGENS,
  PRAZOS_SEM_REPETIR,
  PRAZO_PADRAO,
  PUBLICOS,
  chamadaHaPouco,
  daOrigem,
  montarPessoas,
  pessoasDaCampanha,
  ultimoContato,
  type AcoesPessoas,
  type Campanha,
  type MudancaDeContato,
  type Origem,
  type Pessoa,
  type Publico,
  type Registro,
  type DadosPrumoAdmin,
} from "@/lib/prumo/admin";
import { diaDeSaoPaulo, formatarWhatsapp, linkDoWhatsapp } from "@/lib/pacientes/admin";
import { OBSERVACAO_MAX } from "@/lib/pacientes/regras";
import { sair } from "../sair";
import "../pacientes/pacientes.css";
import "./pessoas.css";

// Tela /admin/pessoas. Os dados e as ações chegam por props, pra a tela poder ser desenhada com exemplos.
type Props = {
  // "AAAA-MM-DD" em São Paulo.
  hoje: string;
  dados: DadosPrumoAdmin;
  campanhas: Campanha[];
  registros: Registro[];
  acoes: AcoesPessoas;
};

const TODAS = "todas";
const QUEM: Record<Publico, string> = {
  nao_entrou: "não entrou no programa",
  nao_concluiu: "entrou e não concluiu",
  nao_pagou: "nunca pagou consulta",
  todos: "todo mundo",
};
const DE_ONDE: Record<Origem, string> = {
  todas: "",
  prumo: " Só do Prumo.",
  terapia: " Só da terapia.",
  psiquiatria: " Só da psiquiatria.",
};
const ERRO = "Não salvou. Tente de novo.";

// "AAAA-MM-DD" vira "31/12".
const diaCurto = (dia: string) => dia.split("-").reverse().slice(0, 2).join("/");
const data = (instante: string | null) => (instante ? diaCurto(diaDeSaoPaulo(instante)) : "");
const programa = (p: Pessoa) => (p.entrouEm ? (p.semana ? `Semana ${p.semana}` : "Entrou") : "Não entrou");

export function PessoasCliente({ hoje, dados, campanhas, registros, acoes }: Props) {
  const [menuAberto, setMenuAberto] = useState(false);
  const [vista, setVista] = useState(TODAS);
  // Serviços marcados no filtro da lista. Nenhum marcado é "Todos".
  const [origens, setOrigens] = useState<Origem[]>([]);
  const [soFalta, setSoFalta] = useState(false);
  const [prazo, setPrazo] = useState(String(PRAZO_PADRAO));
  const [criando, setCriando] = useState(false);
  // Por linha da lista: quantas vezes não salvou e se o último toque falhou.
  const [falhas, setFalhas] = useState<Record<string, { vezes: number; falhou: boolean }>>({});

  const pessoas = montarPessoas(dados, hoje);
  const campanha = campanhas.find((c) => c.id === vista);
  const daCampanha = campanha ? pessoasDaCampanha(pessoas, campanha, registros) : [];
  const registro = (chave: string) => registros.find((r) => r.campanhaId === campanha?.id && r.pessoa === chave);
  const chamadas = daCampanha.filter((p) => registro(p.chave)?.contatadoEm).length;
  const visiveis = campanha
    ? daCampanha.filter((p) => !soFalta || podeChamar(p.chave))
    : pessoas.filter((p) => origens.length === 0 || origens.some((o) => daOrigem(p, o)));

  // Fora quem já foi chamado nesta campanha e quem foi chamado em outra dentro do prazo escolhido.
  function podeChamar(chave: string) {
    if (registro(chave)?.contatadoEm) return false;
    const ultimo = ultimoContato(chave, campanhas, registros);
    return !ultimo || !chamadaHaPouco(ultimo.dia, hoje, Number(prazo));
  }

  // A ação também pode estourar (sem internet, site publicado com a aba aberta): conta como não salvo.
  async function salvar(chave: string, mudanca: MudancaDeContato) {
    if (!campanha) return;
    const linha = `${campanha.id}-${chave}`;
    let ok = false;
    try {
      ({ ok } = await acoes.salvarContato(campanha.id, chave, mudanca));
    } catch (erro) {
      console.error("[admin] salvar contato não chegou:", erro);
    }
    setFalhas((atuais) => ({ ...atuais, [linha]: { vezes: (atuais[linha]?.vezes ?? 0) + (ok ? 0 : 1), falhou: !ok } }));
  }

  return (
    <main className="figma-result-page admin-pagina">
      <Header onOpenMenu={() => setMenuAberto(true)} mostrarProfissionais={false} />
      <SideMenu open={menuAberto} onClose={() => setMenuAberto(false)} rota="/admin/pessoas" admin onSair={() => void sair()} />

      <ContainerConteudo id="admin-pessoas">
        <CardHeader as="h1" title="Pessoas" />

        <p className="label-small-medium">Listas</p>
        <FiltroEspecialidade
          opcoes={[{ valor: TODAS, rotulo: "Todas as pessoas" }, ...campanhas.map((c) => ({ valor: c.id, rotulo: c.nome }))]}
          selecionada={vista}
          onChange={setVista}
        />

        {criando ? (
          <NovaCampanha
            acoes={acoes}
            onFechar={() => setCriando(false)}
            onCriada={(id) => {
              setCriando(false);
              setVista(id);
            }}
          />
        ) : (
          <div className="admin-botoes">
            <Button tamanho="small" variante="secondary" onClick={() => setCriando(true)}>
              Criar campanha
            </Button>
          </div>
        )}

        {campanha ? (
          <div className="admin-grupo">
            <p>
              Lista: {QUEM[campanha.publico]}.{DE_ONDE[campanha.origem]} Chamei {chamadas} de {daCampanha.length}.
            </p>
            <FiltroEspecialidade
              opcoes={[
                { valor: "todas", rotulo: "Todas" },
                { valor: "falta", rotulo: "Falta chamar" },
              ]}
              selecionada={soFalta ? "falta" : "todas"}
              onChange={(valor) => setSoFalta(valor === "falta")}
            />
            {soFalta && (
              <>
                <p>Não repetir antes de:</p>
                <FiltroEspecialidade
                  opcoes={PRAZOS_SEM_REPETIR.map((dias) => ({ valor: String(dias), rotulo: `${dias} dias` }))}
                  selecionada={prazo}
                  onChange={setPrazo}
                />
              </>
            )}
          </div>
        ) : (
          <FiltroEspecialidade
            opcoes={[...ORIGENS]}
            selecionada={origens.length === 0 ? "todas" : origens}
            // Os serviços somam: tocar liga ou desliga, e "Todos" limpa.
            onChange={(valor) =>
              setOrigens((atuais) =>
                valor === "todas" ? [] : atuais.includes(valor) ? atuais.filter((o) => o !== valor) : [...atuais, valor],
              )
            }
          />
        )}

        {visiveis.length === 0 ? (
          <p>Ninguém nesta lista.</p>
        ) : (
          <table className="admin-tabela">
            <thead>
              <tr>
                {(campanha
                  ? ["Nome", "E-mail", "Cadastro", "Etapa do programa", "WhatsApp", "Contato", "Resposta", "Anotação"]
                  : ["Nome", "E-mail", "WhatsApp", "Cadastro", "De onde veio", "Etapa do programa", "Pagou consulta", "Quando chamei"]
                ).map((titulo) => (
                  <th key={titulo} scope="col">
                    {titulo}
                  </th>
                ))}
              </tr>
            </thead>
            {visiveis.map((pessoa) => {
              if (!campanha) {
                const ultimo = ultimoContato(pessoa.chave, campanhas, registros);
                return (
                  <tbody key={pessoa.chave}>
                    <tr>
                      <td className="admin-nome">{pessoa.nome}</td>
                      <Celula rotulo="E-mail" valor={pessoa.email} />
                      <Celula rotulo="WhatsApp" valor={pessoa.whatsapp ? formatarWhatsapp(pessoa.whatsapp) : ""} />
                      <Cadastro pessoa={pessoa} />
                      <Celula rotulo="De onde veio" valor={pessoa.chegouPor} />
                      <Celula rotulo="Etapa do programa" valor={programa(pessoa)} />
                      <Celula rotulo="Pagou consulta" valor={pessoa.pacienteEm ? `Desde ${data(pessoa.pacienteEm)}` : ""} />
                      <Celula rotulo="Quando chamei" valor={ultimo ? `${ultimo.campanha}, ${diaCurto(ultimo.dia)}` : ""} />
                    </tr>
                  </tbody>
                );
              }
              const marcado = registro(pessoa.chave);
              const falha = falhas[`${campanha.id}-${pessoa.chave}`];
              const emOutra = marcado?.contatadoEm ? null : ultimoContato(pessoa.chave, campanhas, registros);
              return (
                <tbody key={`${campanha.id}-${pessoa.chave}`}>
                  <tr>
                    <td className="admin-nome">{pessoa.nome}</td>
                    <Celula rotulo="E-mail" valor={pessoa.email} />
                    <Cadastro pessoa={pessoa} />
                    <Celula rotulo="Etapa do programa" valor={programa(pessoa)} />
                    <td>
                      {pessoa.whatsapp && (
                        <Button
                          tamanho="x-small"
                          variante="secondary"
                          href={linkDoWhatsapp(pessoa.whatsapp)}
                          alvoExterno
                          aria-label={`Abrir WhatsApp de ${pessoa.nome}`}
                          // Abrir a conversa já marca; quem não mandar desmarca. A data de quem já estava marcado não muda.
                          onClick={() => !marcado?.contatadoEm && void salvar(pessoa.chave, { contatado: true })}
                        >
                          <IconeWhatsappBotao /> {formatarWhatsapp(pessoa.whatsapp)}
                        </Button>
                      )}
                    </td>
                    <td>
                      <div className="figma-checklist">
                        <label>
                          <Checkbox key={`${falha?.vezes ?? 0}-${marcado?.contatadoEm}`} selected={Boolean(marcado?.contatadoEm)} onChange={(contatado) => void salvar(pessoa.chave, { contatado })} />
                          <span className="figma-checklist-copy">
                            {marcado?.contatadoEm ? `Chamei em ${diaCurto(marcado.contatadoEm)}` : "Já chamei"}
                          </span>
                        </label>
                      </div>
                      {emOutra && (
                        <p className="label-small-medium">
                          Chamei {diaCurto(emOutra.dia)}, campanha {emOutra.campanha}
                        </p>
                      )}
                      {falha?.falhou && (
                        <p className="admin-aviso" role="alert">
                          {ERRO}
                        </p>
                      )}
                    </td>
                    <td>
                      <div className="figma-checklist">
                        <label>
                          <Checkbox key={falha?.vezes ?? 0} selected={marcado?.aceitou ?? false} onChange={(aceitou) => void salvar(pessoa.chave, { aceitou })} />
                          <span className="figma-checklist-copy">Aceitou o convite</span>
                        </label>
                      </div>
                    </td>
                    <td>
                      <Anotacao
                        id={`anotacao-${campanha.id}-${pessoa.chave}`}
                        inicial={marcado?.anotacao ?? ""}
                        onSalvar={(anotacao) => void salvar(pessoa.chave, { anotacao })}
                      />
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

// Salva ao sair do campo, só se mudou.
function Anotacao({ id, inicial, onSalvar }: { id: string; inicial: string; onSalvar: (texto: string) => void }) {
  const [texto, setTexto] = useState(inicial);
  return (
    <InputText
      id={id}
      rotulo="Anotação"
      value={texto}
      onChange={setTexto}
      onBlur={() => texto !== inicial && onSalvar(texto)}
      maxLength={OBSERVACAO_MAX}
      autoComplete="off"
    />
  );
}

function NovaCampanha({ acoes, onFechar, onCriada }: { acoes: AcoesPessoas; onFechar: () => void; onCriada: (id: string) => void }) {
  const [nome, setNome] = useState("");
  const [publico, setPublico] = useState<Publico>("nao_entrou");
  const [origem, setOrigem] = useState<Origem>("todas");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");

  async function salvar() {
    setEnviando(true);
    const { ok, id } = await acoes.criarCampanha(nome, publico, origem);
    setEnviando(false);
    if (ok && id) onCriada(id);
    else setErro(ERRO);
  }

  return (
    <div className="admin-painel">
      <InputText id="campanha-nome" rotulo="Nome da campanha" value={nome} onChange={setNome} maxLength={80} autoComplete="off" />
      <div className="admin-grupo">
        <p className="label-small-medium">Quem entra</p>
        <FiltroEspecialidade opcoes={[...PUBLICOS]} selecionada={publico} onChange={setPublico} />
      </div>
      <div className="admin-grupo">
        <p className="label-small-medium">Serviço</p>
        <FiltroEspecialidade opcoes={[...ORIGENS]} selecionada={origem} onChange={setOrigem} />
      </div>
      {erro && <p className="admin-aviso">{erro}</p>}
      <div className="admin-botoes">
        <Button tamanho="small" carregando={enviando} disabled={nome.trim() === ""} onClick={() => void salvar()}>
          Salvar campanha
        </Button>
        <Button tamanho="small" variante="transparent" onClick={onFechar}>
          Voltar
        </Button>
      </div>
    </div>
  );
}

// Uma linha por serviço: "Prumo 12/12".
function Cadastro({ pessoa }: { pessoa: Pessoa }) {
  return (
    <td className="admin-cadastro">
      {pessoa.servicos.map((servico) => (
        <div key={servico.nome}>
          {servico.nome} {data(servico.desde)}
        </div>
      ))}
    </td>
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
