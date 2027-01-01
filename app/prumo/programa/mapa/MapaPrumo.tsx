"use client";

import { useVoltaExercicio } from "@/lib/prumo/volta-exercicio";
import { PainelInferior } from "@/components/ui/PainelInferior";
import { TEXTOS_CONCLUIDO_PRUMO } from "@/lib/prumo/concluido";
import { useAbaConcluida } from "@/lib/prumo/use-aba-concluida";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { EscalaNota } from "@/components/familia/EscalaNota";
import { VoltarPrumo } from "@/components/prumo/VoltarPrumo";
import { ActionButton } from "@/components/ui/ActionButton";
import { Button } from "@/components/ui/Button";
import { ExemplosTocaveis } from "@/components/ui/ExemplosTocaveis";
import { InputText } from "@/components/ui/InputText";
import { TopoComProgresso } from "@/components/prumo/TopoComProgresso";
import { sairDasEtapas, useEtapaNaUrl } from "@/lib/familia/useEtapaNaUrl";
import { marcarAvancoNaVontade, PARAM_VOLTA_VONTADE } from "@/lib/prumo/volta-vontade";
import { useRascunho } from "@/lib/prumo/rascunho";
import { TEXTOS_PAINEL_PRUMO } from "@/lib/prumo/painel";
import { chamarApi } from "@/lib/prumo/auth-cliente";
import { HREF_PAINEL_PRUMO } from "@/lib/prumo/config";
import { voltarTela } from "@/lib/voltar";
import { diagnosticoAbreResultado, rotuloDaOpcao, type Gatilho, type Respostas } from "@/lib/prumo/diagnostico";
import { lerRespostasPrumo } from "@/lib/prumo/respostas-cliente";
import { montarResultadoPrumo } from "@/lib/prumo/resultado";
import type { ProfissionalCadastrado } from "@/lib/supabase";
import { ResultadoPrumoVisao } from "../../resultado/ResultadoPrumoVisao";
import { ANTES, COM_QUEM, ONDE, RESOLVEU, rotuloDaSituacao, type Opcao } from "@/lib/prumo/diario";
import { abrirFerramenta } from "@/lib/prumo/ferramentas-cliente";
import {
  alternarUltimaVez,
  DIFICULDADE_ALTA,
  gatilhosDoPlano,
  MAXIMO_PLANO_GATILHO,
  PERGUNTAS_ULTIMA_VEZ,
  PESOU,
  sugestoesDoPlano,
  TEXTOS_MAPA_PRUMO as T,
  ULTIMA_VEZ_VAZIA,
  type CampoUltimaVez,
  type Mapa,
  type PlanoGatilho,
  type ResumoDeVontades,
  type UltimaVez,
} from "@/lib/prumo/mapa";
import { TEXTOS_CHECKIN } from "@/lib/prumo/checkin";
import { CHAVE_PLANO_VONTADE_PRUMO, lerGuardado, tituloDoGatilho, TEXTOS_VONTADE_PRUMO } from "@/lib/prumo/plano-vontade";
import { temTermoDeRisco } from "@/lib/prumo/risco";
import { recarregarSemGtm } from "@/lib/sem-medicao";
import { Chips } from "../diario/DiarioPrumo";

// Mapa do uso do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T08). Três etapas na URL:
//   ?etapa=ultima-vez: "Pense na última vez", uma pergunta por tela (abre o módulo 2), com "Pular esta pergunta" e,
//   no fim, o resumo editável. As respostas só são gravadas ao tocar em "Ver o meu mapa".
//   sem etapa: o mapa.
//   ?etapa=plano: o plano para um gatilho, uma pergunta por tela.
// O mapa termina em ação: o plano para um gatilho.
//
// [PENDÊNCIA DO FUNDADOR] Texto de erro ao salvar: a fila não traz. Por ora o botão só volta a ficar disponível.

const ROTA = "/api/prumo/programa/mapa";
const HREF_MODULO = "/prumo/programa/modulo/2";
const ID_CAMPO_PLANO = "prumo-plano-gatilho";

type Etapa =
  | { tela: "ultima"; indice: number; editando?: boolean }
  | { tela: "resumo" }
  | { tela: "mapa" }
  | { tela: "plano"; indice: number };

// As três perguntas do plano, na ordem da tela.
const TOTAL_PLANO = 3;

// [TEXTOS NOVOS, a aprovar] Do protótipo aprovado (docs/prumo/prototipo-perguntas.html).
const NOVOS = {
  resumoTitulo: "Confira o que você contou",
  resumoApoio: "Toque em Editar para mudar uma resposta.",
  editar: "Editar",
  pulada: "Sem resposta",
};

type Dados = {
  mapa: Mapa;
  plano: PlanoGatilho | null;
  exemplos: Record<string, string>;
  vontades?: ResumoDeVontades | null;
  respostas: Respostas | null;
  semana2: boolean;
  visitante: boolean;
};

const HREF_COMPLETAR = "/prumo/diagnostico?volta=mapa";
const COMPLETAR = {
  apoio: "Responda o que falta para ver o seu mapa. As perguntas que você já respondeu não aparecem de novo.",
  depois: "O seu mapa completo abre na semana 2.",
  botao: "Montar meu mapa",
  ultimaVez: "Pensar no último uso",
};

const OPCOES: Record<CampoUltimaVez, Opcao[]> = {
  onde: ONDE,
  com_quem: COM_QUEM,
  antes: ANTES.map((valor) => ({ valor, rotulo: rotuloDaSituacao(valor) })),
  resolveu: RESOLVEU.map((valor) => ({ valor, rotulo: rotuloDaOpcao("ganho", valor) })),
  pesou: PESOU.map((valor) => ({ valor, rotulo: valor === "nada_pesou" ? T.nadaPesou : rotuloDaOpcao("custos", valor) })),
};

type Rascunho = {
  etapa: Etapa;
  ultima: UltimaVez;
  gatilho: Gatilho | null;
  texto: string;
  dificuldade: number | null;
  salvo: boolean;
  risco: boolean;
};

// As etapas até a guardada, para o voltar continuar levando à anterior.
function caminhoAte(etapa: Etapa): Etapa[] {
  const ate = (total: number) => Array.from({ length: total }, (_, indice) => indice);
  const perguntas = (total: number) => ate(total).map((indice) => ({ tela: "ultima" as const, indice }));
  if (etapa.tela === "ultima") return etapa.editando ? [...perguntas(PERGUNTAS_ULTIMA_VEZ.length), { tela: "resumo" }, etapa] : perguntas(etapa.indice + 1);
  if (etapa.tela === "resumo") return [...perguntas(PERGUNTAS_ULTIMA_VEZ.length), etapa];
  if (etapa.tela === "plano") return [{ tela: "mapa" }, ...ate(Math.min(etapa.indice + 1, TOTAL_PLANO)).map((indice) => ({ tela: "plano" as const, indice }))];
  return [etapa];
}

function codificarEtapa(etapa: Etapa) {
  if (etapa.tela === "ultima") return `ultima-vez-${etapa.indice + 1}`;
  if (etapa.tela === "resumo") return "resumo";
  if (etapa.tela === "plano") return etapa.indice ? `plano-${etapa.indice + 1}` : "plano";
  return null;
}

// O plano para a vontade abre sem rede a partir do aparelho: o gatilho salvo entra lá na hora, se houver cópia.
function levarAoPlanoDaVontade(plano: PlanoGatilho) {
  try {
    const guardado = lerGuardado(window.localStorage.getItem(CHAVE_PLANO_VONTADE_PRUMO));
    if (!guardado) return;
    const gatilho = { titulo: tituloDoGatilho(rotuloDaSituacao(plano.gatilho)), plano: plano.plano };
    window.localStorage.setItem(CHAVE_PLANO_VONTADE_PRUMO, JSON.stringify({ ...guardado, gatilho }));
  } catch {}
}

export function MapaPrumo({ blocos, profissionais }: { blocos: Record<string, string[]>; profissionais?: ProfissionalCadastrado[] }) {
  const router = useRouter();
  const { etapa, irPara, trocar, concluir, voltar, podeVoltar, retomar } = useEtapaNaUrl<Etapa>({ tela: "mapa" }, codificarEtapa, true);
  const rascunho = useRascunho<Rascunho>("mapa");
  const [dados, setDados] = useState<Dados | null>(null);
  const [ultima, setUltima] = useState<UltimaVez>(ULTIMA_VEZ_VAZIA);
  const [salvando, setSalvando] = useState(false);
  const [naoSalvou, setNaoSalvou] = useState(false);
  // O plano em preenchimento.
  const [gatilho, setGatilho] = useState<Gatilho | null>(null);
  const [texto, setTexto] = useState("");
  const [dificuldade, setDificuldade] = useState<number | null>(null);
  const [salvo, setSalvo] = useState(false);
  const aba = useAbaConcluida();
  const volta = useVoltaExercicio(Boolean(dados) && (etapa.tela === "mapa" || salvo));
  const [risco, setRisco] = useState(false);
  // Veio de um passo da vontade: depois de salvar, o botão devolve para lá em vez de levar ao início.
  const [daVontade, setDaVontade] = useState(false);

  useEffect(() => {
    if (recarregarSemGtm()) return;
    let ativo = true;
    setDaVontade(window.location.search.includes(PARAM_VOLTA_VONTADE));
    (async () => {
      const etapaDaUrl = new URLSearchParams(window.location.search).get("etapa");
      const resposta = await abrirFerramenta(router, `${HREF_PAINEL_PRUMO}/mapa${window.location.search}`, ROTA);
      if (!resposta || !ativo) return;
      const lidos = (await resposta.json()) as Dados;
      const guardado = (await rascunho.ler())?.dados;
      if (!ativo) return;
      if (guardado) {
        setUltima(guardado.ultima);
        setGatilho(guardado.gatilho);
        setTexto(guardado.texto);
        setDificuldade(guardado.dificuldade);
        setSalvo(guardado.salvo);
        setRisco(guardado.risco);
        retomar(caminhoAte(guardado.etapa));
        return setDados(lidos);
      }
      if (lidos.plano) {
        setGatilho(lidos.plano.gatilho);
        setTexto(lidos.plano.plano);
        setDificuldade(lidos.plano.dificuldade);
      }
      if (etapaDaUrl === "ultima-vez") trocar({ tela: "ultima", indice: 0 });
      else if (etapaDaUrl === "plano") trocar({ tela: "plano", indice: 0 });
      else trocar({ tela: "mapa" });
      setDados(lidos);
    })();
    return () => {
      ativo = false;
    };
    // Só na abertura: o router não muda o que a leitura faz.
  }, []);

  useEffect(() => {
    if (!dados) return;
    const rascunhoAtual: Rascunho = { etapa, ultima, gatilho, texto, dificuldade, salvo, risco };
    if (salvo && etapa.tela === "plano") rascunho.encerrar(rascunhoAtual);
    else rascunho.guardar(rascunhoAtual);
  });

  if (!dados) return <EsqueletoFamilia />;

  const { mapa } = dados;

  async function verMapa() {
    setSalvando(true);
    setNaoSalvou(false);
    const resposta = await chamarApi(ROTA, { method: "POST", body: JSON.stringify({ acao: "ultima_vez", respostas: ultima }) }).catch(() => null);
    setSalvando(false);
    if (!resposta?.ok) return setNaoSalvou(true);
    const { mapa: novo } = (await resposta.json()) as { mapa: Mapa };
    setDados((atual) => (atual ? { ...atual, mapa: novo } : atual));
    concluir({ tela: "mapa" });
  }

  // Topo de toda tela de passos, como no check-in: voltar, barra e "n de N".
  const topoDePassos = (atual: number, total: number, aoVoltar: () => void) => (
    <TopoComProgresso onVoltar={aoVoltar} rotuloVoltar="Voltar" atual={atual} total={total} />
  );

  // ===== "Pense na última vez": uma pergunta por tela =====
  if (etapa.tela === "ultima") {
    const { indice, editando } = etapa;
    const campo = PERGUNTAS_ULTIMA_VEZ[indice];
    const total = PERGUNTAS_ULTIMA_VEZ.length;
    const marcados: string[] = ultima[campo];
    const seguir = () => {
      if (editando) return podeVoltar ? voltar() : trocar({ tela: "resumo" });
      return irPara(indice === total - 1 ? { tela: "resumo" } : { tela: "ultima", indice: indice + 1 });
    };
    return (
      <section className="familia-pergunta">
        {topoDePassos(indice + 1, total, () =>
          podeVoltar ? voltar() : editando ? trocar({ tela: "resumo" }) : indice ? trocar({ tela: "ultima", indice: indice - 1 }) : voltarTela(router, HREF_MODULO),
        )}
        <header className="familia-titulo">
          <p className="text-medium-regular familia-texto-suave">{T.ultimaVezTitulo}</p>
          <h1 className="header-large">{T.perguntas[campo]}</h1>
        </header>
        <Chips
          rotulo={T.perguntas[campo]}
          opcoes={OPCOES[campo]}
          marcado={(valor) => marcados.includes(valor)}
          onEscolher={(valor) => setUltima((atual) => alternarUltimaVez(atual, campo, valor))}
          multipla
        />
        <div className="familia-acoes">
          <Button tamanho="medium" larguraTotal disabled={marcados.length === 0} onClick={seguir}>
            {T.continuar}
          </Button>
          {/* O div segura o link do tamanho do texto, à esquerda. */}
          <div>
            <Button
              variante="transparent"
              tamanho="medium"
              semPadding
              onClick={() => {
                // Pular não guarda nada daquela pergunta.
                setUltima((atual) => ({ ...atual, [campo]: [] }));
                seguir();
              }}
            >
              {TEXTOS_CHECKIN.pular}
            </Button>
          </div>
        </div>
      </section>
    );
  }

  // ===== Resumo editável das respostas, antes de gravar =====
  if (etapa.tela === "resumo") {
    return (
      <section className="familia-pergunta">
        <TopoComProgresso
          onVoltar={() => (podeVoltar ? voltar() : trocar({ tela: "ultima", indice: PERGUNTAS_ULTIMA_VEZ.length - 1 }))}
          rotuloVoltar="Voltar"
        />
        <header className="familia-titulo">
          <h1 className="header-large">{NOVOS.resumoTitulo}</h1>
          <p className="text-medium-regular familia-texto-suave">{NOVOS.resumoApoio}</p>
        </header>
        {PERGUNTAS_ULTIMA_VEZ.map((campo, indice) => {
          const marcados: string[] = ultima[campo];
          const respondido = OPCOES[campo].filter((opcao) => marcados.includes(opcao.valor)).map((opcao) => opcao.rotulo);
          return (
            <div key={campo} className="familia-cartao prumo-resumo-linha">
              <div className="prumo-resumo-texto">
                <p className="label-small-medium familia-texto-suave">{T.perguntas[campo]}</p>
                <p className="text-large">{respondido.length ? respondido.join(", ") : NOVOS.pulada}</p>
              </div>
              <Button variante="transparent" tamanho="medium" semPadding onClick={() => irPara({ tela: "ultima", indice, editando: true })}>
                {NOVOS.editar}
              </Button>
            </div>
          );
        })}
        {naoSalvou && (
          <p className="text-small-regular familia-erro" role="alert">
            {TEXTOS_PAINEL_PRUMO.falhaAoSalvar}
          </p>
        )}
        <Button tamanho="medium" larguraTotal carregando={salvando} onClick={() => void verMapa()}>
          {T.verMapa}
        </Button>
      </section>
    );
  }

  // ===== O mapa =====
  if (etapa.tela === "mapa") {
    // Quem não tem conta pode ter respondido neste aparelho.
    const doAparelho = dados!.visitante ? lerRespostasPrumo() : null;
    const respostas = dados!.respostas ?? (doAparelho && diagnosticoAbreResultado(doAparelho) ? doAparelho : null);
    const { semana2, vontades, visitante } = dados!;
    const registros = (
      <>
        {vontades && (
          <div className="familia-cartao">
            <p className="text-large">{T.vontades(vontades)}</p>
          </div>
        )}
        {!mapa.poucoRegistro && (
          <div className="familia-cartao">
            <p className="text-large">{T.dias(mapa.diasComUso, mapa.diasSemUso)}</p>
          </div>
        )}
      </>
    );
    // Os botões da "última vez" e do plano fazem parte da semana 2.
    const passos = semana2 && (
      <>
        <Button variante={respostas ? "primary" : "secondary"} tamanho="medium" larguraTotal onClick={() => irPara({ tela: "plano", indice: 0 })}>
          {T.montarPlano}
        </Button>
        <Button variante="secondary" tamanho="medium" larguraTotal onClick={() => irPara({ tela: "ultima", indice: 0 })}>
          {COMPLETAR.ultimaVez}
        </Button>
      </>
    );

    if (respostas) {
      return (
        <>
          <VoltarPrumo href={HREF_PAINEL_PRUMO} rotulo={T.voltarInicio} />
          <ResultadoPrumoVisao
            resultado={montarResultadoPrumo(respostas, new Map(Object.entries(blocos)))}
            respostas={respostas}
            profissionais={profissionais}
            noPrograma={{ titulo: T.mapaTitulo }}
          />
          <section className="familia-secao">
            {registros}
            <div className="familia-acoes">{passos}</div>
            {volta?.(true)}
          </section>
        </>
      );
    }

    const completar = semana2 || visitante;
    return (
      <section className="familia-secao">
        <VoltarPrumo href={HREF_PAINEL_PRUMO} rotulo={T.voltarInicio} />
        <h1 className="header-large">{T.mapaTitulo}</h1>
        <p className="text-large">{completar ? COMPLETAR.apoio : COMPLETAR.depois}</p>
        {registros}
        <div className="familia-acoes">
          {completar && (
            <Button tamanho="medium" larguraTotal href={visitante ? "/prumo/diagnostico" : HREF_COMPLETAR}>
              {COMPLETAR.botao}
            </Button>
          )}
          {passos}
        </div>
        {volta?.(true)}
      </section>
    );
  }

  // ===== O plano para um gatilho =====
  const gatilhos = gatilhosDoPlano(mapa);
  // O do plano salvo continua à vista, mesmo que o mapa tenha mudado.
  const opcoesDeGatilho = gatilho && !gatilhos.includes(gatilho) ? [...gatilhos, gatilho] : gatilhos;
  const sugestoes = sugestoesDoPlano(gatilho);
  const completo = Boolean(gatilho && texto.trim() && dificuldade);

  async function salvar() {
    if (!gatilho || !dificuldade || !texto.trim()) return;
    const plano: PlanoGatilho = { gatilho, plano: texto.trim(), dificuldade };
    // O alerta aparece mesmo se o salvar falhar, e o plano é salvo mesmo com ele.
    setRisco(temTermoDeRisco(plano.plano));
    setSalvando(true);
    setNaoSalvou(false);
    const resposta = await chamarApi(ROTA, { method: "POST", body: JSON.stringify({ acao: "plano", plano }) }).catch(() => null);
    setSalvando(false);
    if (!resposta?.ok) return setNaoSalvou(true);
    levarAoPlanoDaVontade(plano);
    setSalvo(true);
    // Com os telefones de ajuda na tela, não comemora por cima.
    if (!temTermoDeRisco(plano.plano)) aba.abrir();
  }

  const passoDoPlano = etapa.indice;
  const ultimoDoPlano = passoDoPlano === TOTAL_PLANO - 1;
  const pronto = [Boolean(gatilho), Boolean(texto.trim()), Boolean(dificuldade)][passoDoPlano];
  const perguntaDoPlano = [T.qualPreparar, T.oQueFazer, T.quaoDificil][passoDoPlano];
  const continuarNaVontade = () => {
    marcarAvancoNaVontade();
    sairDasEtapas();
  };

  return (
    <section className="familia-pergunta">
      {topoDePassos(passoDoPlano + 1, TOTAL_PLANO, () =>
        podeVoltar ? voltar() : passoDoPlano ? trocar({ tela: "plano", indice: passoDoPlano - 1 }) : voltarTela(router, HREF_MODULO),
      )}
      <header className="familia-titulo">
        <p className="text-medium-regular familia-texto-suave">{T.planoTitulo}</p>
        <h1 className="header-large">{perguntaDoPlano}</h1>
      </header>

      {passoDoPlano === 0 && (
        <Chips
          rotulo={T.qualPreparar}
          opcoes={opcoesDeGatilho.map((valor) => ({ valor, rotulo: rotuloDaSituacao(valor) }))}
          marcado={(valor) => valor === gatilho}
          onEscolher={(valor) => {
            setGatilho(valor as Gatilho);
            setSalvo(false);
          }}
        />
      )}

      {passoDoPlano === 1 && (
        <>
          {sugestoes.length > 0 && (
            <>
              <p className="text-medium-regular familia-texto-suave">{T.sugestoesTitulo}</p>
              <ExemplosTocaveis
                exemplos={sugestoes}
                valor={texto}
                idCampo={ID_CAMPO_PLANO}
                rotulo={T.sugestoesTitulo}
                onEscolher={(sugestao) => {
                  setTexto(sugestao);
                  setSalvo(false);
                }}
              />
            </>
          )}
          <InputText
            id={ID_CAMPO_PLANO}
            rotulo={T.campoPlano}
            value={texto}
            maxLength={MAXIMO_PLANO_GATILHO}
            autoComplete="off"
            onChange={(valor) => {
              setTexto(valor);
              setSalvo(false);
            }}
          />
        </>
      )}

      {passoDoPlano === 2 && (
        <>
          <EscalaNota
            minimo={1}
            maximo={10}
            valor={dificuldade}
            onEscolher={(valor) => {
              setDificuldade(valor);
              setSalvo(false);
            }}
            rotulo={T.quaoDificil}
            legendaMinimo={T.maisFacil}
            legendaMaximo={T.maisDificil}
          />
          {dificuldade !== null && dificuldade > DIFICULDADE_ALTA && (
            <p className="text-large" role="status">
              {T.puxado}
            </p>
          )}
        </>
      )}

      {ultimoDoPlano && risco && (
        <div className="familia-cartao familia-cartao-alerta">
          <div className="familia-acoes">
            <ActionButton tamanho="medium" larguraTotal label={TEXTOS_VONTADE_PRUMO.ligar188} icon="phone" href="tel:188" />
            <ActionButton tamanho="medium" larguraTotal label={TEXTOS_VONTADE_PRUMO.ligar192} icon="phone" href="tel:192" />
          </div>
        </div>
      )}

      {ultimoDoPlano && salvo && (
        <p className="text-large" role="status">
          {T.salvo}
        </p>
      )}
      {naoSalvou && (
        <p className="text-small-regular familia-erro" role="alert">
          {TEXTOS_PAINEL_PRUMO.falhaAoSalvar}
        </p>
      )}
      <div className="familia-acoes">
        {ultimoDoPlano ? (
          <Button tamanho="medium" larguraTotal disabled={!completo || salvo} carregando={salvando} onClick={() => void salvar()}>
            {T.salvar}
          </Button>
        ) : (
          <Button tamanho="medium" larguraTotal disabled={!pronto} onClick={() => irPara({ tela: "plano", indice: passoDoPlano + 1 })}>
            {T.continuar}
          </Button>
        )}
        {ultimoDoPlano && salvo && !volta && (
          <Button variante="secondary" tamanho="medium" larguraTotal {...(daVontade ? { onClick: continuarNaVontade } : { href: HREF_PAINEL_PRUMO })}>
            {daVontade ? T.continuar : T.voltarInicio}
          </Button>
        )}
      </div>
      {ultimoDoPlano && salvo && volta?.(true)}
      <PainelInferior botoes={volta?.()} variante="concluido" visivel={aba.aberta} {...TEXTOS_CONCLUIDO_PRUMO.plano} rotuloIr={daVontade ? T.continuar : T.voltarInicio} hrefIr={HREF_PAINEL_PRUMO} onIr={daVontade ? continuarNaVontade : undefined} onFechar={aba.fechar} />
    </section>
  );
}
