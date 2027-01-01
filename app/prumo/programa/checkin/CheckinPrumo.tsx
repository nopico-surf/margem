"use client";

import { TEXTOS_CONCLUIDO_PRUMO } from "@/lib/prumo/concluido";
import { useAbaConcluida } from "@/lib/prumo/use-aba-concluida";
import { useEtapaNaUrl } from "@/lib/familia/useEtapaNaUrl";
import { UM_DIA, useRascunho } from "@/lib/prumo/rascunho";
import { voltarTela } from "@/lib/voltar";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CardProfissionais } from "@/components/conversa/CardProfissionais";
import type { Especialidade } from "@/components/conversa/FiltroEspecialidade";
import { idProfissionaisPrumo, rolarAoCarrossel, TextoComLinks } from "@/components/prumo/LinkProfissional";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { ActionButton } from "@/components/ui/ActionButton";
import { Button } from "@/components/ui/Button";
import { PainelInferior } from "@/components/ui/PainelInferior";
import { TopoComProgresso } from "@/components/prumo/TopoComProgresso";
import { dataLocal } from "@/lib/familia/escala";
import { chamarApi } from "@/lib/prumo/auth-cliente";
import { HREF_PAINEL_PRUMO } from "@/lib/prumo/config";
import {
  devolutivaDoCheckinPrumo,
  ITENS_PHQ,
  DIRECAO_CONFIANCA,
  DIRECAO_VONTADE_CHECKIN,
  OPCOES_CONFIANCA,
  OPCOES_CORPO,
  OPCOES_PASSOU_MAL,
  OPCOES_PHQ,
  OPCOES_SEGURANCA,
  OPCOES_VONTADE,
  acimaDoCombinado,
  TEXTOS_CHECKIN,
  TEXTOS_CHECKIN_PRUMO as T,
  type CombinadoDoCheckin,
  type Confianca,
  type CorpoReagiu,
  type PassouMal,
  type Seguranca,
  type Vontade,
} from "@/lib/prumo/checkin";
import { trackPrumo } from "@/lib/prumo/eventos";
import { abrirFerramenta } from "@/lib/prumo/ferramentas-cliente";
import { HREFS_PAINEL_PRUMO, TEXTOS_PAINEL_PRUMO } from "@/lib/prumo/painel";
import { recarregarSemGtm } from "@/lib/sem-medicao";
import { marcarPassoDaSemanaNaUrl, semanaDaUrl } from "../useDadosDoPrograma";
import type { ProfissionalCadastrado } from "@/lib/supabase";

// Check-in semanal do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T14), no esqueleto do CheckinCliente do Fôlego: um
// passo por tela, "Passo X de 6" (5b e 5c contam como passo 5) e "Pular esta pergunta" em todos os passos que não
// são de segurança (5, 5b e 5c). O PHQ-4 é o do Fôlego, sem número. A devolutiva sai de devolutivaDoCheckinPrumo.
// Nada do que é respondido vai para o Mixpanel: só o prumo_checkin_concluido, sem propriedade.
//
// Erro ao salvar: usa o texto falhaAoSalvar do painel (lib/prumo/painel.ts). Segundo toque enquanto grava é ignorado.

const ROTA = "/api/prumo/programa/checkin";

type Passo = "dias" | "vontade" | "confianca" | "phq" | "seguranca" | "corpo" | "passou_mal" | "devolutiva";
type Lido = {
  passos: { perguntaCorpo: boolean; perguntaPassouMal: boolean };
  diario: { diasComUso: number } | null;
  combinado: CombinadoDoCheckin | null;
  anterior: { acima: boolean; passouMal: boolean } | null;
};

// O que fica no rascunho. `lido` vai junto na devolutiva: relido depois de salvar, o "anterior" seria o
// próprio check-in.
type Rascunho = {
  passo: Passo;
  conferencia: "certo" | "mais" | "menos" | null;
  diasUso: number | null;
  vontade: Vontade | null;
  confianca: Confianca | null;
  phq: Array<number | null>;
  seguranca: Seguranca | null;
  corpo: CorpoReagiu | null;
  passouMal: PassouMal | null;
  lido?: Lido;
};

const ordemDosPassos = (lido: Lido): Passo[] => [
  "dias",
  "vontade",
  "confianca",
  "phq",
  "seguranca",
  ...(lido.passos.perguntaCorpo ? (["corpo"] as const) : []),
  ...(lido.passos.perguntaPassouMal ? (["passou_mal"] as const) : []),
  "devolutiva",
];

const PULAVEIS: Passo[] = ["dias", "vontade", "confianca", "phq"];
const ZERO_A_SETE = [0, 1, 2, 3, 4, 5, 6, 7];

export function CheckinPrumo({ profissionais }: { profissionais: ProfissionalCadastrado[] }) {
  const router = useRouter();
  const [lido, setLido] = useState<Lido | null>(null);
  // A etapa vive no histórico: setinha, gesto do celular e voltar do navegador levam à pergunta anterior.
  const { etapa: passo, irPara, trocar, concluir, voltar: voltarEtapa, podeVoltar, retomar } = useEtapaNaUrl<Passo>("dias", () => null, true);
  const rascunho = useRascunho<Rascunho>("checkin", UM_DIA);
  const [conferencia, setConferencia] = useState<"certo" | "mais" | "menos" | null>(null);
  const [diasUso, setDiasUso] = useState<number | null>(null);
  const [vontade, setVontade] = useState<Vontade | null>(null);
  const [confianca, setConfianca] = useState<Confianca | null>(null);
  const [phq, setPhq] = useState<Array<number | null>>([null, null, null, null]);
  const [seguranca, setSeguranca] = useState<Seguranca | null>(null);
  const [corpo, setCorpo] = useState<CorpoReagiu | null>(null);
  const [passouMal, setPassouMal] = useState<PassouMal | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [falhou, setFalhou] = useState(false);
  const [psicologos, setPsicologos] = useState(false);
  const [psiquiatras, setPsiquiatras] = useState(false);
  // Número da semana que o check-in completou: abre a aba de conclusão sobre a devolutiva.
  const [semanaConcluida, setSemanaConcluida] = useState<number | null>(null);
  const aba = useAbaConcluida();

  useEffect(() => {
    if (recarregarSemGtm()) return;
    let ativo = true;
    (async () => {
      const resposta = await abrirFerramenta(router, "/prumo/programa/checkin", `${ROTA}?hoje=${dataLocal()}${semanaDaUrl() ? `&semana=${semanaDaUrl()}` : ""}`);
      if (!resposta) return;
      const dados = (await resposta.json()) as Lido;
      const guardado = await rascunho.ler();
      if (!ativo) return;
      if (!guardado) {
        trocar("dias");
        return setLido(dados);
      }
      const r = guardado.dados;
      setConferencia(r.conferencia);
      setDiasUso(r.diasUso);
      setVontade(r.vontade);
      setConfianca(r.confianca);
      setPhq(r.phq);
      setSeguranca(r.seguranca);
      setCorpo(r.corpo);
      setPassouMal(r.passouMal);
      const usado = guardado.fim && r.lido ? r.lido : dados;
      const ordemLida = ordemDosPassos(usado);
      const posicao = ordemLida.indexOf(r.passo);
      retomar(guardado.fim ? ["devolutiva"] : ordemLida.slice(0, Math.max(posicao, 0) + 1));
      setLido(usado);
    })();
    return () => {
      ativo = false;
    };
    // Só na abertura: o router não muda o que a leitura faz.
  }, []);

  useEffect(() => {
    if (!lido) return;
    const dados: Rascunho = { passo, conferencia, diasUso, vontade, confianca, phq, seguranca, corpo, passouMal };
    if (passo === "devolutiva") rascunho.encerrar({ ...dados, lido });
    else rascunho.guardar(dados);
  });

  if (!lido) return <EsqueletoFamilia />;

  const ordem = ordemDosPassos(lido);
  const indice = ordem.indexOf(passo);
  const ultimaPergunta = ordem[ordem.length - 2];

  const seguir = () => irPara(ordem[indice + 1]);
  function voltar() {
    if (passo === "devolutiva") return router.push(HREF_PAINEL_PRUMO);
    if (podeVoltar) return voltarEtapa();
    if (indice === 0) return voltarTela(router, HREF_PAINEL_PRUMO);
    trocar(ordem[indice - 1]);
  }

  // Pular não guarda nada daquela pergunta.
  function pular() {
    if (passo === "dias") {
      setConferencia(null);
      setDiasUso(null);
    }
    if (passo === "vontade") setVontade(null);
    if (passo === "confianca") setConfianca(null);
    if (passo === "phq") setPhq([null, null, null, null]);
    seguir();
  }

  function devolutiva() {
    return devolutivaDoCheckinPrumo({
      seguranca: seguranca!,
      corpoReagiu: corpo,
      passouMal,
      passouMalAntes: lido!.anterior?.passouMal === true,
      phq: phq.every((valor) => valor !== null) ? (phq as number[]) : null,
      acima: acimaDoCombinado(diasUso, lido!.combinado),
      acimaAntes: lido!.anterior?.acima === true,
      vontade,
      confianca,
    });
  }

  async function enviar() {
    // Segundo toque enquanto grava não envia de novo.
    if (!seguranca || salvando) return;
    setSalvando(true);
    setFalhou(false);
    const checkin = {
      dias_uso: diasUso,
      vontade,
      confianca,
      phq: phq.every((valor) => valor !== null) ? phq : null,
      seguranca,
      corpo_reagiu: corpo,
      passou_mal: passouMal,
    };
    const resposta = await chamarApi(ROTA, { method: "POST", body: JSON.stringify({ checkin, semana: semanaDaUrl() }) }).catch(() => null);
    setSalvando(false);
    if (!resposta?.ok) {
      setFalhou(true);
      return;
    }
    trackPrumo("prumo_checkin_concluido");
    // Com alerta de segurança na devolutiva, não comemora por cima do pedido de ajuda.
    const alerta = devolutiva().some((frase) => ["autolesao", "corpo", "passou_mal", "phq"].includes(frase.sinal));
    void marcarPassoDaSemanaNaUrl(4).then((passo) => {
      if (alerta) return;
      // A semana só se comemora na primeira vez que o passo entra.
      setSemanaConcluida(passo?.nova && passo.completa ? passo.semana : null);
      aba.abrir();
    });
    concluir("devolutiva");
  }

  const topo = <TopoComProgresso onVoltar={voltar} rotuloVoltar="Voltar" atual={indice + 1} total={ordem.length} />;
  // A devolutiva não é pergunta: nas perguntas a conta é sem ela.
  const topoDaPergunta = <TopoComProgresso onVoltar={voltar} rotuloVoltar="Voltar" atual={indice + 1} total={ordem.length - 1} unidade="pulavel" />;
  const escolhas = <V extends string | number>(opcoes: ReadonlyArray<{ id: V; rotulo: string }>, valor: V | null, aoEscolher: (id: V) => void, rotulo: string, direcao?: string) => (
    <>
      <div className="familia-chips escala-chips" role="radiogroup" aria-label={rotulo}>
        {opcoes.map((opcao) => (
          <Button key={String(opcao.id)} tamanho="small" redondo variante={valor === opcao.id ? "primary" : "secondary"} aria-pressed={valor === opcao.id} onClick={() => aoEscolher(opcao.id)}>
            {opcao.rotulo}
          </Button>
        ))}
      </div>
      {direcao && <p className="label-x-small familia-texto-suave">{direcao}</p>}
    </>
  );
  const dias = ZERO_A_SETE.map((n) => ({ id: n, rotulo: String(n) }));
  // Habilita o carrossel da especialidade e rola até ele (links "médico" e "psicólogo" do texto, e os botões).
  const abrirProfissionais = (especialidade: Especialidade) => {
    if (especialidade === "psicologo") setPsicologos(true);
    else setPsiquiatras(true);
    rolarAoCarrossel(idProfissionaisPrumo(especialidade));
  };

  // ===== Devolutiva =====
  if (passo === "devolutiva" && seguranca) {
    const frases = devolutiva();
    return (
      <section className="familia-pergunta">
        {topo}
        <header className="familia-titulo">
          <h1 className="header-large">{T.feitoTitulo}</h1>
        </header>
        {frases.map((frase) => (
          <div key={frase.sinal} className={frase.sinal === "autolesao" ? "familia-cartao familia-cartao-alerta" : "familia-cartao"}>
            <p className="text-large">
              <TextoComLinks texto={frase.texto} aoAbrir={abrirProfissionais} />
            </p>
            {frase.sinal === "autolesao" && (
              <div className="familia-acoes">
                <ActionButton tamanho="medium" larguraTotal label={TEXTOS_PAINEL_PRUMO.ligar188} icon="phone" href="tel:188" />
                <Button variante="secondary" tamanho="medium" larguraTotal onClick={() => abrirProfissionais("psicologo")}>
                  {TEXTOS_PAINEL_PRUMO.verPsicologo}
                </Button>
              </div>
            )}
            {frase.sinal === "passou_mal" && (
              <div className="familia-acoes">
                <ActionButton tamanho="medium" larguraTotal label="Ligar 192" icon="phone" href="tel:192" />
              </div>
            )}
            {frase.sinal === "acima" && (
              <div className="familia-acoes">
                <Button variante="secondary" tamanho="medium" larguraTotal href={HREFS_PAINEL_PRUMO.combinado}>
                  {T.reverCombinado}
                </Button>
                {frase.duasSemanas && (
                  <Button variante="secondary" tamanho="medium" larguraTotal href={HREFS_PAINEL_PRUMO.escorregar}>
                    {T.escorregar}
                  </Button>
                )}
              </div>
            )}
            {frase.sinal === "vontade" && (
              <Button variante="secondary" tamanho="medium" larguraTotal href={HREFS_PAINEL_PRUMO.vontade}>
                {T.vontadeBotao}
              </Button>
            )}
          </div>
        ))}
        {(psicologos || frases.some((frase) => frase.sinal === "acima" && frase.duasSemanas)) && (
          <CardProfissionais profissionais={profissionais} variante="home" especialidades={["psicologo"]} id={idProfissionaisPrumo("psicologo")} origem="prumo-checkin" />
        )}
        {psiquiatras && (
          <CardProfissionais profissionais={profissionais} variante="home" especialidades={["psiquiatra"]} id={idProfissionaisPrumo("psiquiatra")} origem="prumo-checkin" />
        )}
        <Button tamanho="medium" larguraTotal href={HREF_PAINEL_PRUMO}>
          {T.voltarAoPainel}
        </Button>
        <PainelInferior
          variante="concluido"
          visivel={aba.aberta}
          titulo={semanaConcluida ? T.semanaConcluida(semanaConcluida) : TEXTOS_CONCLUIDO_PRUMO.checkin.titulo}
          apoio={semanaConcluida ? T.semanaConcluidaApoio : TEXTOS_CONCLUIDO_PRUMO.checkin.apoio}
          rotuloIr={T.voltarAoPainel}
          hrefIr={HREF_PAINEL_PRUMO}
          onFechar={aba.fechar}
        />
      </section>
    );
  }

  let titulo = "";
  let corpoDoPasso: React.ReactNode = null;
  let respondida = false;

  if (passo === "dias") {
    if (lido.diario) {
      titulo = T.diasDiario(lido.diario.diasComUso);
      const opcoes = [
        { id: "certo" as const, rotulo: T.diasCerto },
        { id: "mais" as const, rotulo: T.diasMais },
        { id: "menos" as const, rotulo: T.diasMenos },
      ];
      respondida = conferencia === "certo" || (conferencia !== null && diasUso !== null);
      corpoDoPasso = (
        <>
          {escolhas(
            opcoes,
            conferencia,
            (id) => {
              setConferencia(id);
              setDiasUso(id === "certo" ? lido.diario!.diasComUso : null);
            },
            titulo,
          )}
          {(conferencia === "mais" || conferencia === "menos") && (
            <div className="familia-cartao">
              <p className="text-large">{T.diasQuantos}</p>
              {escolhas(dias, diasUso, setDiasUso, T.diasQuantos)}
            </div>
          )}
        </>
      );
    } else {
      titulo = T.diasSemDiario;
      respondida = diasUso !== null;
      corpoDoPasso = escolhas(dias, diasUso, setDiasUso, titulo);
    }
  } else if (passo === "vontade") {
    titulo = T.vontade;
    respondida = vontade !== null;
    corpoDoPasso = escolhas(OPCOES_VONTADE, vontade, setVontade, titulo, DIRECAO_VONTADE_CHECKIN);
  } else if (passo === "confianca") {
    titulo = lido.combinado ? T.confiancaCombinado : T.confiancaMeta;
    respondida = confianca !== null;
    corpoDoPasso = escolhas(OPCOES_CONFIANCA, confianca, setConfianca, titulo, DIRECAO_CONFIANCA);
  } else if (passo === "phq") {
    titulo = T.phqTitulo;
    respondida = phq.every((valor) => valor !== null);
    corpoDoPasso = (
      <>
        <p className="text-large">{TEXTOS_CHECKIN.phqAbertura}</p>
        <p className="label-medium-medium">{TEXTOS_CHECKIN.phqEnunciado}</p>
        {ITENS_PHQ.map((item, linha) => (
          <div key={item} className="familia-cartao">
            <p className="text-large">{item}</p>
            {escolhas(
              OPCOES_PHQ.map((opcao) => ({ id: opcao.valor as number, rotulo: opcao.rotulo })),
              phq[linha],
              (valor) => setPhq(phq.map((atual, i) => (i === linha ? valor : atual))),
              item,
            )}
          </div>
        ))}
      </>
    );
  } else if (passo === "seguranca") {
    titulo = T.seguranca;
    respondida = seguranca !== null;
    corpoDoPasso = escolhas(OPCOES_SEGURANCA, seguranca, setSeguranca, titulo);
  } else if (passo === "corpo") {
    titulo = T.corpo;
    respondida = corpo !== null;
    corpoDoPasso = escolhas(OPCOES_CORPO, corpo, setCorpo, titulo);
  } else {
    titulo = T.passouMal;
    respondida = passouMal !== null;
    corpoDoPasso = escolhas(OPCOES_PASSOU_MAL, passouMal, setPassouMal, titulo);
  }

  const ultimo = passo === ultimaPergunta;
  return (
    <section className="familia-pergunta">
      {topoDaPergunta}
      <header className="familia-titulo">
        <h1 className="header-large">{titulo}</h1>
      </header>
      {corpoDoPasso}
      <div className="familia-acoes">
        {falhou && ultimo && (
          <p className="text-small-regular" role="alert">
            {TEXTOS_PAINEL_PRUMO.falhaAoSalvar}
          </p>
        )}
        <Button tamanho="medium" larguraTotal disabled={!respondida} carregando={ultimo && salvando} onClick={() => (ultimo ? void enviar() : seguir())}>
          {ultimo ? T.enviar : TEXTOS_CHECKIN.continuar}
        </Button>
        {PULAVEIS.includes(passo) && (
          <Button variante="transparent" tamanho="medium" larguraTotal onClick={pular}>
            {passo === "phq" ? T.pularPhq : TEXTOS_CHECKIN.pular}
          </Button>
        )}
      </div>
    </section>
  );
}
