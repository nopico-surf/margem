"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { EscalaNota } from "@/components/familia/EscalaNota";
import { GlifoArrowBack } from "@/components/icons/glifos";
import { ActionButton } from "@/components/ui/ActionButton";
import { Button } from "@/components/ui/Button";
import { InputText } from "@/components/ui/InputText";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { focarCampo } from "@/lib/familia/campo";
import { useEtapaNaUrl } from "@/lib/familia/useEtapaNaUrl";
import { chamarApi } from "@/lib/prumo/auth-cliente";
import { HREF_PAINEL_PRUMO } from "@/lib/prumo/config";
import { rotuloDaOpcao, type Gatilho } from "@/lib/prumo/diagnostico";
import { ANTES, COM_QUEM, ONDE, RESOLVEU, type Opcao } from "@/lib/prumo/diario";
import { abrirFerramenta } from "@/lib/prumo/ferramentas-cliente";
import {
  alternarUltimaVez,
  DIFICULDADE_ALTA,
  gatilhosDoPlano,
  JEITOS,
  MAXIMO_PLANO_GATILHO,
  noMeioDaFrase,
  PERGUNTAS_ULTIMA_VEZ,
  PESOU,
  TEXTOS_MAPA_PRUMO as T,
  ULTIMA_VEZ_VAZIA,
  type CampoUltimaVez,
  type Jeito,
  type Mapa,
  type PlanoGatilho,
  type UltimaVez,
} from "@/lib/prumo/mapa";
import { TEXTOS_MODULO_PRUMO } from "@/lib/prumo/modulo";
import { CHAVE_PLANO_VONTADE_PRUMO, lerGuardado, tituloDoGatilho, TEXTOS_VONTADE_PRUMO } from "@/lib/prumo/plano-vontade";
import { temTermoDeRisco } from "@/lib/prumo/risco";
import { recarregarSemGtm } from "@/lib/sem-medicao";
import { Chips } from "../diario/DiarioPrumo";

// Mapa do uso do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T08). Três etapas na URL:
//   ?etapa=ultima-vez: "Pense na última vez", uma pergunta por tela (abre o módulo 2).
//   sem etapa: o mapa.
//   ?etapa=plano: o plano para um gatilho.
// O mapa termina em ação: o plano para um gatilho.
//
// [PENDÊNCIA DO FUNDADOR] Texto de erro ao salvar: a fila não traz. Por ora o botão só volta a ficar disponível.

const ROTA = "/api/prumo/programa/mapa";
const HREF_MODULO = "/prumo/programa/modulo/2";
const ID_CAMPO_PLANO = "prumo-plano-gatilho";

type Etapa = { tela: "ultima"; indice: number } | { tela: "mapa" } | { tela: "plano" };

type Dados = { mapa: Mapa; plano: PlanoGatilho | null; exemplos: Record<string, string> };

const OPCOES: Record<CampoUltimaVez, Opcao[]> = {
  onde: ONDE,
  com_quem: COM_QUEM,
  antes: ANTES.map((valor) => ({ valor, rotulo: rotuloDaOpcao("gatilhos", valor) })),
  resolveu: RESOLVEU.map((valor) => ({ valor, rotulo: rotuloDaOpcao("ganho", valor) })),
  pesou: PESOU.map((valor) => ({ valor, rotulo: valor === "nada_pesou" ? T.nadaPesou : rotuloDaOpcao("custos", valor) })),
};

function codificarEtapa(etapa: Etapa) {
  if (etapa.tela === "ultima") return `ultima-vez-${etapa.indice + 1}`;
  return etapa.tela === "plano" ? "plano" : null;
}

// O plano para a vontade abre sem rede a partir do aparelho: o gatilho salvo entra lá na hora, se houver cópia.
function levarAoPlanoDaVontade(plano: PlanoGatilho) {
  try {
    const guardado = lerGuardado(window.localStorage.getItem(CHAVE_PLANO_VONTADE_PRUMO));
    if (!guardado) return;
    const gatilho = { titulo: tituloDoGatilho(rotuloDaOpcao("gatilhos", plano.gatilho)), plano: plano.plano };
    window.localStorage.setItem(CHAVE_PLANO_VONTADE_PRUMO, JSON.stringify({ ...guardado, gatilho }));
  } catch {}
}

export function MapaPrumo() {
  const router = useRouter();
  const { etapa, irPara, trocar, concluir, voltar, podeVoltar } = useEtapaNaUrl<Etapa>({ tela: "mapa" }, codificarEtapa);
  const [dados, setDados] = useState<Dados | null>(null);
  const [ultima, setUltima] = useState<UltimaVez>(ULTIMA_VEZ_VAZIA);
  const [salvando, setSalvando] = useState(false);
  // O plano em preenchimento.
  const [gatilho, setGatilho] = useState<Gatilho | null>(null);
  const [jeito, setJeito] = useState<Jeito | null>(null);
  const [texto, setTexto] = useState("");
  const [dificuldade, setDificuldade] = useState<number | null>(null);
  const [salvo, setSalvo] = useState(false);
  const [risco, setRisco] = useState(false);

  useEffect(() => {
    if (recarregarSemGtm()) return;
    let ativo = true;
    (async () => {
      const etapaDaUrl = new URLSearchParams(window.location.search).get("etapa");
      const resposta = await abrirFerramenta(router, `${HREF_PAINEL_PRUMO}/mapa${window.location.search}`, ROTA);
      if (!resposta || !ativo) return;
      const lidos = (await resposta.json()) as Dados;
      if (!ativo) return;
      if (lidos.plano) {
        setGatilho(lidos.plano.gatilho);
        setJeito(lidos.plano.jeito);
        setTexto(lidos.plano.plano);
        setDificuldade(lidos.plano.dificuldade);
      }
      if (etapaDaUrl === "ultima-vez") trocar({ tela: "ultima", indice: 0 });
      else if (etapaDaUrl === "plano") trocar({ tela: "plano" });
      setDados(lidos);
    })();
    return () => {
      ativo = false;
    };
    // Só na abertura: o router não muda o que a leitura faz.
  }, []);

  if (!dados) return <EsqueletoFamilia />;

  const { mapa } = dados;

  async function verMapa() {
    setSalvando(true);
    const resposta = await chamarApi(ROTA, { method: "POST", body: JSON.stringify({ acao: "ultima_vez", respostas: ultima }) }).catch(() => null);
    setSalvando(false);
    if (!resposta?.ok) return;
    const { mapa: novo } = (await resposta.json()) as { mapa: Mapa };
    setDados((atual) => (atual ? { ...atual, mapa: novo } : atual));
    concluir({ tela: "mapa" });
  }

  // ===== "Pense na última vez": uma pergunta por tela =====
  if (etapa.tela === "ultima") {
    const { indice } = etapa;
    const campo = PERGUNTAS_ULTIMA_VEZ[indice];
    const total = PERGUNTAS_ULTIMA_VEZ.length;
    const ultimaPergunta = indice === total - 1;
    const marcados: string[] = ultima[campo];
    return (
      <section className="familia-pergunta">
        <div className="familia-pergunta-topo">
          <button
            className="familia-voltar"
            type="button"
            aria-label={indice ? "Voltar para a pergunta anterior" : "Voltar ao módulo"}
            onClick={() => (podeVoltar ? voltar() : indice ? trocar({ tela: "ultima", indice: indice - 1 }) : router.push(HREF_MODULO))}
          >
            <GlifoArrowBack size={24} />
          </button>
          <ProgressBar atual={indice + 1} total={total} rotulo={`${indice + 1} de ${total}`} />
          <span className="label-x-small familia-texto-suave">
            {indice + 1} de {total}
          </span>
        </div>
        <header className="familia-titulo">
          <h1 className="header-large">{T.ultimaVezTitulo}</h1>
          <p className="text-large">{T.perguntas[campo]}</p>
        </header>
        <Chips
          rotulo={T.perguntas[campo]}
          opcoes={OPCOES[campo]}
          marcado={(valor) => marcados.includes(valor)}
          onEscolher={(valor) => setUltima((atual) => alternarUltimaVez(atual, campo, valor))}
          multipla
        />
        <Button
          tamanho="medium"
          larguraTotal
          carregando={salvando}
          onClick={() => (ultimaPergunta ? void verMapa() : irPara({ tela: "ultima", indice: indice + 1 }))}
        >
          {ultimaPergunta ? T.verMapa : T.continuar}
        </Button>
      </section>
    );
  }

  // ===== O mapa =====
  if (etapa.tela === "mapa") {
    return (
      <section className="familia-secao">
        <h1 className="header-large">{T.mapaTitulo}</h1>
        {mapa.antecedentes.length > 0 && (
          <div className="familia-cartao">
            <p className="text-large">{T.antes(mapa.antecedentes.map((valor) => noMeioDaFrase(rotuloDaOpcao("gatilhos", valor))))}</p>
          </div>
        )}
        {mapa.resolve && (
          <div className="familia-cartao">
            <p className="text-large">{T.resolve(noMeioDaFrase(rotuloDaOpcao("ganho", mapa.resolve)))}</p>
          </div>
        )}
        {mapa.custos.length > 0 && (
          <div className="familia-cartao">
            <p className="text-large">{T.cobra(mapa.custos.map((valor) => noMeioDaFrase(rotuloDaOpcao("custos", valor))))}</p>
          </div>
        )}
        {mapa.poucoRegistro ? (
          <p className="text-medium-regular familia-texto-suave">{T.poucoRegistro}</p>
        ) : (
          <div className="familia-cartao">
            <p className="text-large">{T.dias(mapa.diasComUso, mapa.diasSemUso)}</p>
          </div>
        )}
        <Button tamanho="medium" larguraTotal onClick={() => irPara({ tela: "plano" })}>
          {T.montarPlano}
        </Button>
        <Button variante="transparent" tamanho="medium" larguraTotal href={HREF_PAINEL_PRUMO}>
          {TEXTOS_MODULO_PRUMO.voltar}
        </Button>
      </section>
    );
  }

  // ===== O plano para um gatilho =====
  const gatilhos = gatilhosDoPlano(mapa);
  // O do plano salvo continua à vista, mesmo que o mapa tenha mudado.
  const opcoesDeGatilho = gatilho && !gatilhos.includes(gatilho) ? [...gatilhos, gatilho] : gatilhos;
  const exemplo = gatilho ? dados.exemplos[gatilho] : "";
  const completo = Boolean(gatilho && jeito && texto.trim() && dificuldade);

  async function salvar() {
    if (!gatilho || !jeito || !dificuldade || !texto.trim()) return;
    const plano: PlanoGatilho = { gatilho, jeito, plano: texto.trim(), dificuldade };
    // O alerta aparece mesmo se o salvar falhar, e o plano é salvo mesmo com ele.
    setRisco(temTermoDeRisco(plano.plano));
    setSalvando(true);
    const resposta = await chamarApi(ROTA, { method: "POST", body: JSON.stringify({ acao: "plano", plano }) }).catch(() => null);
    setSalvando(false);
    if (!resposta?.ok) return;
    levarAoPlanoDaVontade(plano);
    setSalvo(true);
  }

  return (
    <section className="familia-pergunta">
      <div className="familia-pergunta-topo">
        <button className="familia-voltar" type="button" aria-label="Voltar" onClick={() => (podeVoltar ? voltar() : router.push(HREF_MODULO))}>
          <GlifoArrowBack size={24} />
        </button>
      </div>
      <h1 className="header-large">{T.planoTitulo}</h1>

      <p className="label-medium-medium">{T.qualPreparar}</p>
      <Chips
        rotulo={T.qualPreparar}
        opcoes={opcoesDeGatilho.map((valor) => ({ valor, rotulo: rotuloDaOpcao("gatilhos", valor) }))}
        marcado={(valor) => valor === gatilho}
        onEscolher={(valor) => {
          setGatilho(valor as Gatilho);
          setSalvo(false);
        }}
      />

      <p className="label-medium-medium">{T.qualJeito}</p>
      <Chips
        rotulo={T.qualJeito}
        opcoes={JEITOS}
        marcado={(valor) => valor === jeito}
        onEscolher={(valor) => {
          setJeito(valor as Jeito);
          setSalvo(false);
        }}
      />

      <p className="label-medium-medium">{T.oQueFazer}</p>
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
      {exemplo && (
        <div className="familia-chips escala-chips">
          <Button
            variante="secondary"
            tamanho="small"
            redondo
            onClick={() => {
              setTexto(exemplo);
              setSalvo(false);
              focarCampo(ID_CAMPO_PLANO);
            }}
          >
            {exemplo}
          </Button>
        </div>
      )}

      <p className="label-medium-medium">{T.quaoDificil}</p>
      <EscalaNota
        minimo={1}
        maximo={10}
        valor={dificuldade}
        onEscolher={(valor) => {
          setDificuldade(valor);
          setSalvo(false);
        }}
        rotulo={T.quaoDificil}
      />
      {dificuldade !== null && dificuldade > DIFICULDADE_ALTA && (
        <p className="text-large" role="status">
          {T.puxado}
        </p>
      )}

      {risco && (
        <div className="familia-cartao familia-cartao-alerta">
          <div className="familia-acoes">
            <ActionButton label={TEXTOS_VONTADE_PRUMO.ligar188} icon="phone" href="tel:188" />
            <ActionButton label={TEXTOS_VONTADE_PRUMO.ligar192} icon="phone" href="tel:192" />
          </div>
        </div>
      )}

      {salvo && (
        <p className="text-large" role="status">
          {T.salvo}
        </p>
      )}
      <Button tamanho="medium" larguraTotal disabled={!completo} carregando={salvando} onClick={() => void salvar()}>
        {T.salvar}
      </Button>
      <Button variante="transparent" tamanho="medium" larguraTotal href={HREF_PAINEL_PRUMO}>
        {TEXTOS_MODULO_PRUMO.voltar}
      </Button>
    </section>
  );
}
