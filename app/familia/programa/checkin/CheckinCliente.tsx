"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { GlifoArrowBack } from "@/components/icons/glifos";
import { CardProfissionais } from "@/components/conversa/CardProfissionais";
import { Button } from "@/components/ui/Button";
import { InputText } from "@/components/ui/InputText";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { ContatosEmergencia } from "@/components/familia/ContatosEmergencia";
import { ActionButton } from "@/components/ui/ActionButton";
import { chamarApi } from "@/lib/familia/auth-cliente";
import {
  casaLigaSafety,
  devolutiva,
  faixaDoPhq,
  ITENS_PHQ,
  OPCOES_PHQ,
  OPCOES_SEGURANCA,
  PERGUNTAS_CASA,
  TEXTO_POR_FAIXA,
  TEXTOS_CHECKIN,
  TOTAL_PASSOS_CHECKIN,
  type RespostasCasa,
  type RespostasCheckin,
  type Seguranca,
} from "@/lib/familia/checkin";
import { aplicarApelido } from "@/lib/familia/diagnostico";
import { TEXTOS_PLANO } from "@/lib/familia/plano-seguranca";
import { TEXTOS_AUTOLESAO_PESSOA } from "@/lib/familia/resultado";
import { rotuloDoItemDevolvido, type Devolver } from "@/lib/familia/devolver";
import { dataLocal, segundaDaSemana, type Meta } from "@/lib/familia/escala";
import { moduloChegou } from "@/lib/familia/oferta";
import type { PlanoValorizar, Adiar } from "@/lib/familia/valorizar";
import type { Convite } from "@/lib/familia/convite";
import type { Problema } from "@/lib/familia/problema";
import { track } from "@/lib/mixpanel";
import type { ProfissionalCadastrado } from "@/lib/supabase";
import { voltarTela } from "@/lib/voltar";
import { useEtapaNaUrl } from "@/lib/familia/useEtapaNaUrl";

// Check-in semanal (briefing M8b; fila N13, T12). Uma pergunta por tela, barra "Passo X de 6". Só aparecem as
// perguntas das ferramentas que a pessoa abriu, e todas podem ser puladas. O PHQ-4 fica numa tela só, sem número,
// sem pontuação e sem escala colorida. Depois dele, "Em casa, nesta semana" (fila N15, T03): 4 perguntas
// obrigatórias, sempre. A pergunta de segurança do familiar aparece sempre em seguida; qualquer "Sim" mostra a tela
// do CVV e para o check-in (os modos da casa são gravados do mesmo jeito). Na devolutiva, nesta ordem: o cartão de
// segurança quando a casa liga o safety_mode, o alerta de risco da pessoa (mesmo texto do resultado) e o resto.
// Nada do que é respondido vai pra IA nem pro Mixpanel (só o evento checkin_concluido, sem propriedade).
//
// [PENDÊNCIA DO FUNDADOR] 1) Texto de erro ao salvar: não está na especificação; por ora o botão só volta a ficar
// disponível. 2) A pergunta do cuidado com o dinheiro: o briefing M6 (C9) não traz texto de check-in, então ela não é feita.

type Lido = { apelido: string; resultado: { safetyMode: boolean }; cautela?: boolean };
type Dados = {
  diagnostico: Lido;
  meta: Meta | null;
  valorizar: { plano: PlanoValorizar | null; adiar: Adiar | null };
  convite: Convite | null;
  devolver: (Devolver & { id: string }) | null;
  problema: (Problema & { id: string }) | null;
  inicioM1: string | null;
  anotouDiario: boolean;
  temPlanoSeguranca: boolean;
};

type Pergunta = "valorizar" | "valorizar_reacao" | "adiar" | "convite" | "devolver" | "devolver_como" | "problema";
type Tela = 1 | 2 | 3 | 4 | 5 | 6 | "cvv";

// `alertaAutolesao`: os parágrafos do [ALERTA_AUTOLESAO_PESSOA], lidos no servidor.
type Props = { modulos: Array<{ numero: number; titulo: string }>; profissionais: ProfissionalCadastrado[]; alertaAutolesao: string[] };

const lerJson = async <T,>(caminho: string, padrao: T): Promise<T> => {
  const resposta = await chamarApi(caminho);
  return resposta?.ok ? ((await resposta.json()) as T) : padrao;
};

export function CheckinCliente({ modulos, profissionais, alertaAutolesao }: Props) {
  const router = useRouter();
  const [dados, setDados] = useState<Dados | null>(null);
  const { etapa, irPara, trocar, concluir, voltar: voltarEtapa, podeVoltar } = useEtapaNaUrl<{ tela: Tela; indice: number }>({ tela: 1, indice: 0 }, () => null);
  const { tela, indice } = etapa;
  const [respostas, setRespostas] = useState<RespostasCheckin>({});
  const [problemaTexto, setProblemaTexto] = useState("");
  const [phq, setPhq] = useState<Array<number | null>>([null, null, null, null]);
  const [casa, setCasa] = useState<Partial<RespostasCasa>>({});
  const [seguranca, setSeguranca] = useState<Seguranca | null>(null);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    (async () => {
      const diagnostico = await chamarApi("/api/familia/diagnostico");
      if (!diagnostico || diagnostico.status === 401) return router.replace("/familia/entrar");
      if (diagnostico.status === 404) return router.replace("/familia/diagnostico");
      if (!diagnostico.ok) return;
      const [meta, valorizar, convite, devolver, problema, progresso, diario, planoSeguranca] = await Promise.all([
        lerJson<{ meta: Meta | null }>("/api/familia/meta", { meta: null }),
        lerJson<{ plano: PlanoValorizar | null; adiar: Adiar | null }>("/api/familia/valorizar", { plano: null, adiar: null }),
        lerJson<{ convite: Convite | null }>("/api/familia/convite", { convite: null }),
        lerJson<{ devolver: (Devolver & { id: string }) | null }>("/api/familia/devolver", { devolver: null }),
        lerJson<{ problema: (Problema & { id: string }) | null }>("/api/familia/problema", { problema: null }),
        lerJson<{ modulos: Record<string, { iniciado_em: string }> }>("/api/familia/progresso", { modulos: {} }),
        lerJson<{ anotacoes: Array<{ quando: string }> }>("/api/familia/diario", { anotacoes: [] }),
        // Só para o botão do cartão de segurança da devolutiva: "Ver meu plano" ou "Fazer meu plano".
        lerJson<{ plano: unknown | null }>("/api/familia/plano-seguranca", { plano: null }),
      ]);
      const inicioDaSemana = segundaDaSemana(dataLocal());
      setDados({
        diagnostico: (await diagnostico.json()) as Lido,
        meta: meta.meta,
        valorizar,
        convite: convite.convite,
        devolver: devolver.devolver,
        problema: problema.problema,
        inicioM1: progresso.modulos[1]?.iniciado_em ?? null,
        anotouDiario: diario.anotacoes.some((anotacao) => String(anotacao.quando).slice(0, 10) >= inicioDaSemana),
        temPlanoSeguranca: Boolean(planoSeguranca.plano),
      });
    })();
  }, [router]);

  // As perguntas das ferramentas que a pessoa abriu, na ordem. Com cautela ligada, a ferramenta de adiar some.
  const perguntas = useMemo<Pergunta[]>(() => {
    if (!dados) return [];
    const lista: Pergunta[] = [];
    if (dados.valorizar.plano) {
      lista.push("valorizar");
      if (respostas.valorizar?.fez === "sim") lista.push("valorizar_reacao");
    }
    if (dados.valorizar.adiar && !dados.diagnostico.cautela) lista.push("adiar");
    if (dados.convite && dados.convite.passo > 0) lista.push("convite");
    if (dados.devolver) {
      lista.push("devolver");
      if (respostas.devolver && respostas.devolver.feito !== "ainda_nao") lista.push("devolver_como");
    }
    if (dados.problema && !dados.problema.avaliacao) lista.push("problema");
    return lista;
  }, [dados, respostas]);

  // Sem meta criada ou sem pergunta das ferramentas, a tela não tem o que mostrar: segue para a próxima.
  const semMeta = dados ? !dados.meta || dados.meta.dias.length === 0 : false;
  useEffect(() => {
    if (!dados) return;
    if (tela === 1 && semMeta) trocar({ tela: 2, indice: 0 });
    else if (tela === 2 && perguntas.length === 0) trocar({ tela: 3, indice: 0 });
  }, [dados, tela, semMeta, perguntas.length, trocar]);

  if (!dados) return <EsqueletoFamilia />;

  const apelido = dados.diagnostico.apelido;
  const t = (texto: string) => aplicarApelido(texto, apelido);
  const semanaInicio = segundaDaSemana(dataLocal());
  const feitos = dados.meta ? dados.meta.dias_feitos.filter((data) => data >= semanaInicio).length : 0;
  const planejados = dados.meta ? dados.meta.dias.length : 0;
  const respostaTenso = respostas.adiar === "tenso";

  function progresso(passo: number) {
    return (
      <div className="familia-titulo">
        <ProgressBar atual={passo} total={TOTAL_PASSOS_CHECKIN} rotulo={TEXTOS_CHECKIN.passo(passo)} />
        <p className="label-small-medium familia-texto-suave">{TEXTOS_CHECKIN.passo(passo)}</p>
      </div>
    );
  }

  function voltar() {
    // Sem etapa empilhada (tela pulada por não ter pergunta), sai do check-in.
    if (podeVoltar) return voltarEtapa();
    voltarTela(router, "/familia/programa");
  }

  const topo = (
    <div className="familia-pergunta-topo">
      <button className="familia-voltar" type="button" aria-label="Voltar" onClick={voltar}>
        <GlifoArrowBack size={24} />
      </button>
    </div>
  );

  function proximaPergunta() {
    if (indice + 1 < perguntas.length) irPara({ tela: 2, indice: indice + 1 });
    else irPara({ tela: 3, indice });
  }

  // Pular não guarda nada daquela pergunta (e as que dependem dela saem).
  function pular() {
    const atual = perguntas[indice];
    const novo = { ...respostas };
    if (atual === "valorizar" || atual === "valorizar_reacao") delete novo.valorizar;
    if (atual === "adiar") delete novo.adiar;
    if (atual === "convite") delete novo.convite;
    if (atual === "devolver" || atual === "devolver_como") delete novo.devolver;
    if (atual === "problema") delete novo.problema;
    setRespostas(novo);
    // As perguntas seguintes dependem da lista nova, então saltamos sobre as que ficaram para trás.
    const seguinte = perguntas.findIndex((pergunta, i) => i > indice && pergunta !== "valorizar_reacao" && pergunta !== "devolver_como");
    if (seguinte === -1) irPara({ tela: 3, indice });
    else irPara({ tela: 2, indice: seguinte });
  }

  async function enviar() {
    if (!seguranca) return;
    setSalvando(true);
    // A resposta do convite também alimenta o seletor do módulo 8 (versao_por_checkin) e o painel do convite.
    if (respostas.convite && respostas.convite !== "ainda_nao") {
      await chamarApi("/api/familia/convite", { method: "POST", body: JSON.stringify({ tipo: "resultado", resultado: respostas.convite }) });
    }
    const phqCompleto = phq.every((valor) => valor !== null) ? phq : null;
    // As perguntas da casa vão junto das outras respostas (familia_checkins.respostas), nunca pro Mixpanel.
    const resposta = await chamarApi("/api/familia/checkin", { method: "POST", body: JSON.stringify({ respostas: { ...respostas, ...casa }, phq: phqCompleto, seguranca }) });
    setSalvando(false);
    if (!resposta?.ok) return;
    track("checkin_concluido");
    concluir({ tela: seguranca === "nao" ? 6 : "cvv", indice: 0 });
  }

  const botaoCarrossel = (titulo: string) => (
    <CardProfissionais profissionais={profissionais} variante="home" especialidades={["psicologo"]} id="familia-checkin-profissionais" origem="programa-checkin" titulo={titulo} />
  );

  // ===== Tela 1: a sua meta =====
  if (tela === 1) {
    if (semMeta) return <EsqueletoFamilia />;
    return (
      <section className="familia-pergunta">
        {topo}
        {progresso(1)}
        <header className="familia-titulo">
          <h1 className="header-large">{feitos > 0 ? TEXTOS_CHECKIN.metaDias(feitos, planejados) : TEXTOS_CHECKIN.metaZero}</h1>
        </header>
        <Button tamanho="medium" larguraTotal onClick={() => irPara({ tela: 2, indice: 0 })}>
          {TEXTOS_CHECKIN.continuar}
        </Button>
      </section>
    );
  }

  // ===== Tela 2: as ferramentas que a pessoa usou =====
  if (tela === 2) {
    if (perguntas.length === 0) return <EsqueletoFamilia />;
    const atual = perguntas[Math.min(indice, perguntas.length - 1)];
    const escolhas = (opcoes: ReadonlyArray<{ id: string; rotulo: string }>, valor: string | undefined, aoEscolher: (id: string) => void, rotulo: string) => (
      <div className="familia-chips escala-chips" role="radiogroup" aria-label={rotulo}>
        {opcoes.map((opcao) => (
          <Button key={opcao.id} tamanho="small" redondo variante={valor === opcao.id ? "primary" : "secondary"} onClick={() => aoEscolher(opcao.id)}>
            {opcao.rotulo}
          </Button>
        ))}
      </div>
    );

    let titulo = "";
    let corpo: React.ReactNode = null;
    let respondida = false;

    if (atual === "valorizar") {
      titulo = TEXTOS_CHECKIN.valorizarPergunta;
      respondida = Boolean(respostas.valorizar);
      corpo = escolhas(TEXTOS_CHECKIN.simAinda, respostas.valorizar?.fez, (id) => setRespostas({ ...respostas, valorizar: { fez: id as "sim" | "ainda_nao" } }), titulo);
    } else if (atual === "valorizar_reacao") {
      titulo = t(TEXTOS_CHECKIN.valorizarReacao);
      respondida = Boolean(respostas.valorizar?.reacao);
      corpo = (
        <>
          {escolhas(TEXTOS_CHECKIN.reacoes, respostas.valorizar?.reacao, (id) => setRespostas({ ...respostas, valorizar: { fez: "sim", reacao: id } }), titulo)}
          {respostas.valorizar?.reacao === "estranhou" && <p className="text-large">{TEXTOS_CHECKIN.estranhou}</p>}
          {respostas.valorizar?.reacao === "reagiu_mal" && (
            <div className="familia-cartao familia-cartao-alerta">
              <p className="text-large">{TEXTOS_CHECKIN.reagiuMal}</p>
              <Button variante="secondary" tamanho="small" href="/familia/seguranca/plano">
                {TEXTOS_CHECKIN.verPlano}
              </Button>
            </div>
          )}
        </>
      );
    } else if (atual === "adiar") {
      titulo = TEXTOS_CHECKIN.adiarPergunta;
      respondida = Boolean(respostas.adiar);
      corpo = escolhas(TEXTOS_CHECKIN.adiarOpcoes, respostas.adiar, (id) => setRespostas({ ...respostas, adiar: id as "nao_precisou" | "tranquilo" | "tenso" }), titulo);
    } else if (atual === "convite") {
      titulo = TEXTOS_CHECKIN.convitePergunta;
      respondida = Boolean(respostas.convite);
      corpo = escolhas(TEXTOS_CHECKIN.conviteOpcoes, respostas.convite, (id) => setRespostas({ ...respostas, convite: id as "sim" | "pensar" | "nao" | "ainda_nao" }), titulo);
    } else if (atual === "devolver") {
      const item = dados.devolver ? rotuloDoItemDevolvido(dados.devolver.item, dados.devolver.item_outro) : "";
      titulo = t(TEXTOS_CHECKIN.devolverPergunta.replace("{{item}}", item.charAt(0).toLowerCase() + item.slice(1)));
      respondida = Boolean(respostas.devolver);
      corpo = escolhas(TEXTOS_CHECKIN.devolverOpcoes, respostas.devolver?.feito, (id) => setRespostas({ ...respostas, devolver: { feito: id as "sim" | "em_parte" | "ainda_nao" } }), titulo);
    } else if (atual === "devolver_como") {
      titulo = TEXTOS_CHECKIN.devolverComoFoi;
      respondida = Boolean(respostas.devolver?.como);
      corpo = (
        <>
          {escolhas(TEXTOS_CHECKIN.devolverComo, respostas.devolver?.como, (id) => setRespostas({ ...respostas, devolver: { feito: respostas.devolver?.feito ?? "sim", como: id } }), titulo)}
          {respostas.devolver?.como === "tenso" && (
            <div className="familia-cartao familia-cartao-alerta">
              <p className="text-large">{TEXTOS_CHECKIN.tensoDevolutiva}</p>
              <div className="familia-acoes">
                <Button variante="secondary" tamanho="small" href="/familia/seguranca/plano">
                  {TEXTOS_CHECKIN.verPlano}
                </Button>
                <Button variante="secondary" tamanho="small" href="/profissionais">
                  Ver psicólogo parceiro
                </Button>
              </div>
            </div>
          )}
        </>
      );
    } else {
      titulo = TEXTOS_CHECKIN.problemaPergunta;
      respondida = Boolean(problemaTexto.trim());
      corpo = (
        <InputText
          id="checkin-problema"
          rotulo={TEXTOS_CHECKIN.problemaRotulo}
          value={problemaTexto}
          maxLength={300}
          autoComplete="off"
          onChange={(valor) => {
            setProblemaTexto(valor);
            setRespostas({ ...respostas, problema: dados.problema ? { id: dados.problema.id, avaliacao: valor } : undefined });
          }}
        />
      );
    }

    return (
      <section className="familia-pergunta">
        {topo}
        {progresso(2)}
        <header className="familia-titulo">
          <h1 className="header-large">{titulo}</h1>
        </header>
        {corpo}
        <div className="familia-acoes">
          <Button tamanho="medium" larguraTotal disabled={!respondida} onClick={proximaPergunta}>
            {TEXTOS_CHECKIN.continuar}
          </Button>
          <Button variante="transparent" tamanho="medium" larguraTotal onClick={pular}>
            {TEXTOS_CHECKIN.pular}
          </Button>
        </div>
      </section>
    );
  }

  // ===== Tela 3: como você está (PHQ-4, sem número, sem pontuação e sem escala colorida) =====
  if (tela === 3) {
    return (
      <section className="familia-pergunta">
        {topo}
        {progresso(3)}
        <header className="familia-titulo">
          <h1 className="header-large">{TEXTOS_CHECKIN.phqTitulo}</h1>
          <p className="text-large">{TEXTOS_CHECKIN.phqAbertura}</p>
          <p className="label-medium-medium">{TEXTOS_CHECKIN.phqEnunciado}</p>
        </header>
        {ITENS_PHQ.map((item, linha) => (
          <div key={item} className="familia-cartao">
            <p className="text-large">{item}</p>
            <div className="familia-chips escala-chips" role="radiogroup" aria-label={item}>
              {OPCOES_PHQ.map((opcao) => (
                <Button
                  key={opcao.valor}
                  tamanho="small"
                  redondo
                  variante={phq[linha] === opcao.valor ? "primary" : "secondary"}
                  onClick={() => setPhq(phq.map((valor, i) => (i === linha ? opcao.valor : valor)))}
                >
                  {opcao.rotulo}
                </Button>
              ))}
            </div>
          </div>
        ))}
        <Button tamanho="medium" larguraTotal disabled={phq.some((valor) => valor === null)} onClick={() => irPara({ tela: 4, indice })}>
          {TEXTOS_CHECKIN.continuar}
        </Button>
      </section>
    );
  }

  // ===== Tela 4: em casa, nesta semana (fila N15, T03). Sempre, e as 4 perguntas são obrigatórias =====
  if (tela === 4) {
    return (
      <section className="familia-pergunta">
        {topo}
        {progresso(4)}
        <header className="familia-titulo">
          <h1 className="header-large">{TEXTOS_CHECKIN.casaTitulo}</h1>
        </header>
        {PERGUNTAS_CASA.map((pergunta) => (
          <div key={pergunta.id} className="familia-cartao">
            <p className="text-large">{t(pergunta.pergunta)}</p>
            <div className="familia-chips escala-chips" role="radiogroup" aria-label={t(pergunta.pergunta)}>
              {pergunta.opcoes.map((opcao) => (
                <Button
                  key={opcao.id}
                  tamanho="small"
                  redondo
                  variante={casa[pergunta.id] === opcao.id ? "primary" : "secondary"}
                  onClick={() => setCasa({ ...casa, [pergunta.id]: opcao.id })}
                >
                  {opcao.rotulo}
                </Button>
              ))}
            </div>
          </div>
        ))}
        <Button tamanho="medium" larguraTotal disabled={PERGUNTAS_CASA.some((pergunta) => !casa[pergunta.id])} onClick={() => irPara({ tela: 5, indice })}>
          {TEXTOS_CHECKIN.continuar}
        </Button>
      </section>
    );
  }

  // ===== Tela 5: segurança do familiar (sempre, depois do PHQ-4 e da casa, e independente do escore) =====
  if (tela === 5) {
    return (
      <section className="familia-pergunta">
        {topo}
        {progresso(5)}
        <header className="familia-titulo">
          <h1 className="header-large">{TEXTOS_CHECKIN.segurancaPergunta}</h1>
        </header>
        <div className="familia-chips escala-chips" role="radiogroup" aria-label={TEXTOS_CHECKIN.segurancaPergunta}>
          {OPCOES_SEGURANCA.map((opcao) => (
            <Button key={opcao.id} tamanho="small" redondo variante={seguranca === opcao.id ? "primary" : "secondary"} onClick={() => setSeguranca(opcao.id)}>
              {opcao.rotulo}
            </Button>
          ))}
        </div>
        <Button tamanho="medium" larguraTotal disabled={!seguranca} carregando={salvando} onClick={() => void enviar()}>
          {TEXTOS_CHECKIN.continuar}
        </Button>
      </section>
    );
  }

  // ===== Qualquer "Sim" na pergunta de segurança: acolhimento com o CVV, e o check-in para aqui =====
  if (tela === "cvv") {
    return (
      <section className="familia-pergunta">
        <header className="familia-titulo">
          <h1 className="header-large">{TEXTOS_CHECKIN.cvvTitulo}</h1>
          <p className="text-large">{TEXTOS_CHECKIN.cvvTexto1}</p>
          <p className="text-large">{TEXTOS_CHECKIN.cvvTexto2}</p>
          <p className="text-large">{TEXTOS_CHECKIN.cvvTexto3}</p>
        </header>
        {seguranca === "sim_voltou" && (
          <div className="familia-cartao">
            <p className="text-large">{TEXTOS_CHECKIN.cvvVoltaram}</p>
            <Button variante="secondary" tamanho="small" href="/redes-de-apoio?tipo=publicas">
              {TEXTOS_CHECKIN.cvvServicos}
            </Button>
          </div>
        )}
        <div className="familia-acoes">
          <Button tamanho="medium" larguraTotal href="tel:188">
            {TEXTOS_CHECKIN.ligar188}
          </Button>
          <Button variante="secondary" tamanho="medium" larguraTotal href="tel:192">
            {TEXTOS_CHECKIN.ligar192}
          </Button>
        </div>
        {botaoCarrossel(TEXTOS_CHECKIN.cvvCarrossel)}
        <Button variante="transparent" tamanho="medium" larguraTotal href="/familia/programa">
          Voltar ao painel
        </Button>
      </section>
    );
  }

  // ===== Tela 6: devolutiva =====
  const ligouSafety = casaLigaSafety(casa);
  const pessoaFalouEmSeMachucar = casa.casa_pessoa_autolesao === "sim";
  const faixa = faixaDoPhq(phq.every((valor) => valor !== null) ? (phq as number[]) : null);
  const inicioM1 = dados.inicioM1;
  const proximo = modulos.find((modulo) => modulo.numero > 1 && !moduloChegou(modulo.numero, inicioM1)) ?? null;
  const modulo7Chegou = moduloChegou(7, inicioM1);
  const frases = devolutiva({
    feitos: dados.meta ? feitos : null,
    planejados: dados.meta ? planejados : null,
    valorizou: respostas.valorizar?.fez === "sim",
    convidou: respostas.convite === "sim" || respostas.convite === "pensar" || respostas.convite === "nao",
    devolveu: respostas.devolver?.feito === "sim" || respostas.devolver?.feito === "em_parte",
    anotouDiario: dados.anotouDiario,
    proximoModulo: proximo,
    fimDoPrograma: !proximo && modulos.length > 0,
  });

  return (
    <section className="familia-pergunta">
      {topo}
      {progresso(6)}
      {/* Fila N15, T03, prioridade 2: a casa ligou o safety_mode neste check-in. O mesmo cartão de segurança do
          painel, com os contatos de emergência logo abaixo. */}
      {ligouSafety && (
        <>
          <div className="familia-cartao familia-cartao-alerta">
            <h2 className="header-medium">{TEXTOS_CHECKIN.casaSegurancaTitulo}</h2>
            <p className="text-large">{TEXTOS_CHECKIN.casaSegurancaTexto1}</p>
            <p className="text-large">{TEXTOS_CHECKIN.casaSegurancaTexto2}</p>
            <div className="familia-acoes">
              <Button variante="secondary" tamanho="small" href="/familia/seguranca/plano">
                {dados.temPlanoSeguranca ? TEXTOS_PLANO.cardComPlanoBotao : TEXTOS_PLANO.cardSemPlanoBotao}
              </Button>
              <Button variante="secondary" tamanho="small" href="/profissionais">
                {TEXTOS_CHECKIN.verPsicologo}
              </Button>
            </div>
          </div>
          <ContatosEmergencia />
        </>
      )}
      {/* Prioridade 3: "Sim" sobre a pessoa. O mesmo texto e os mesmos botões do alerta do resultado (T02). */}
      {pessoaFalouEmSeMachucar && (
        <div className="familia-cartao familia-cartao-alerta">
          {alertaAutolesao.map((paragrafo) => (
            <p key={paragrafo} className="text-large">
              {t(paragrafo)}
            </p>
          ))}
          <div className="familia-acoes">
            <ActionButton label={TEXTOS_AUTOLESAO_PESSOA.ligar192} icon="phone" href="tel:192" />
            <ActionButton label={TEXTOS_AUTOLESAO_PESSOA.ligar188} icon="phone" href="tel:188" />
            <Button variante="secondary" tamanho="small" href="/profissionais">
              {TEXTOS_AUTOLESAO_PESSOA.verPsicologo}
            </Button>
          </div>
        </div>
      )}
      {/* Prioridade 4, o resto como antes: "Sim, e ficou tenso" tem prioridade sobre as frases da devolutiva. */}
      {respostaTenso ? (
        <div className="familia-cartao familia-cartao-alerta">
          <p className="text-large">{TEXTOS_CHECKIN.tensoDevolutiva}</p>
          <Button variante="secondary" tamanho="small" href="/familia/seguranca/plano">
            {TEXTOS_CHECKIN.verPlano}
          </Button>
        </div>
      ) : (
        <header className="familia-titulo">
          {frases.map((frase) => (
            <p key={frase} className="text-large">
              {t(frase)}
            </p>
          ))}
        </header>
      )}
      {TEXTO_POR_FAIXA[faixa] && (
        <div className="familia-cartao">
          <p className="text-large">{TEXTO_POR_FAIXA[faixa]}</p>
          {faixa === "cuidar_de_si" && modulo7Chegou && (
            <Button variante="secondary" tamanho="small" href="/familia/programa/modulo/7">
              Abrir o módulo 7
            </Button>
          )}
          {faixa === "conversar_ja" && (
            <Button variante="secondary" tamanho="small" href="/redes-de-apoio?tipo=publicas">
              {TEXTOS_CHECKIN.cvvServicos}
            </Button>
          )}
        </div>
      )}
      {(faixa === "conversar" || faixa === "conversar_ja") && botaoCarrossel(TEXTOS_CHECKIN.cvvCarrossel)}
      <Button tamanho="medium" larguraTotal href="/familia/programa">
        Voltar ao painel
      </Button>
    </section>
  );
}
