"use client";

import { useVoltaExercicio } from "@/lib/prumo/volta-exercicio";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { PainelInferior } from "@/components/ui/PainelInferior";
import { TEXTOS_CONCLUIDO_PRUMO } from "@/lib/prumo/concluido";
import { useAbaConcluida } from "@/lib/prumo/use-aba-concluida";
import { useRouter, useSearchParams } from "next/navigation";
import { MessageInput } from "@/components/app/MessageInput";
import { ResponseError } from "@/components/conversa/ResponseError";
import { ResponseLoading } from "@/components/conversa/ResponseLoading";
import { UserMessage } from "@/components/conversa/UserMessage";
import { AvisoIA } from "@/components/familia/AvisoIA";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { ActionButton } from "@/components/ui/ActionButton";
import { Button } from "@/components/ui/Button";
import { SIMULADOR_MAX_CARACTERES, SIMULADOR_MAX_MENSAGENS } from "@/lib/familia/config";
import { tituloDoTreino, type Fala, type Feedback } from "@/lib/familia/simulador";
import { useEtapaNaUrl } from "@/lib/familia/useEtapaNaUrl";
import { chamarApi } from "@/lib/prumo/auth-cliente";
import { HREF_PAINEL_PRUMO } from "@/lib/prumo/config";
import { trackPrumo } from "@/lib/prumo/eventos";
import { abrirFerramenta } from "@/lib/prumo/ferramentas-cliente";
import { FRASES_PRONTAS_PRUMO } from "@/lib/prumo/frases";
import { HREFS_PAINEL_PRUMO } from "@/lib/prumo/painel";
import { TEXTOS_VONTADE_PRUMO } from "@/lib/prumo/plano-vontade";
import { TEXTOS_TREINO_PRUMO as T } from "@/lib/prumo/treino";
import { recarregarSemGtm } from "@/lib/sem-medicao";
import { useLinhaDoTeclado } from "@/lib/use-linha-do-teclado";

type Etapa = "carregando" | "sem_ia" | "inicio" | "conversa" | "seguranca" | "feedback";

const ROTA = "/api/prumo/programa/treino";

export type CenarioDaTela = { id: string; titulo: string; contexto: string; objetivo: string };

// Treino de recusa do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T12): cópia enxuta do SimuladorCliente do Fôlego.
// A IA faz quem oferece (ou quem ouve o pedido de apoio); no fim sai do personagem e devolve um retorno. A conversa
// vive só nesta tela. Sem o aceite de IA, a tela mostra o aviso da fila e as frases prontas, e nada vai para a IA.
// Termo de risco (lib/prumo/risco.ts) ou a IA saindo do personagem: o treino pausa e mostra 188, 192 e o plano
// para a vontade. Sem microfone, sem reações e sem treino grátis (o Fôlego tem os três). Só eventos prumo_.
export function TreinoPrumo({ cenario }: { cenario: CenarioDaTela }) {
  const busca = useSearchParams();
  const moduloParam = Number(busca.get("modulo"));
  const moduloDeOrigem = Number.isInteger(moduloParam) && moduloParam >= 1 && moduloParam <= 8 ? moduloParam : null;
  const router = useRouter();
  const { etapa, irPara, trocar, concluir } = useEtapaNaUrl<Etapa>("carregando", (e) =>
    e === "carregando" || e === "inicio" || e === "sem_ia" ? null : e === "feedback" ? "retorno" : e,
  );
  const [simulacaoId, setSimulacaoId] = useState<string | null>(null);
  const [historico, setHistorico] = useState<Fala[]>([]);
  const [mensagem, setMensagem] = useState("");
  const [esperando, setEsperando] = useState(false);
  const [falha, setFalha] = useState<null | (() => void)>(null);
  const [limite, setLimite] = useState(false);
  const [mensagemSeguranca, setMensagemSeguranca] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const secao = useRef<HTMLElement>(null);
  const rolagem = useRef<HTMLDivElement>(null);
  const rolagemNoFim = useRef(true);

  // Coluna da conversa até a linha do teclado, como no Fôlego (familia.css).
  useLinhaDoTeclado({ seletor: ".familia-simulador-rodape", prefixo: "treino" });
  useEffect(() => {
    const coluna = secao.current;
    const area = rolagem.current;
    if (etapa !== "conversa" || !coluna || !area) return;
    const root = document.documentElement;
    root.classList.add("familia-treino-aberto");
    const cabecalho = document.querySelector<HTMLElement>(".familia-cabecalho");
    const medirCabecalho = () => coluna.style.setProperty("--treino-cabecalho", `${cabecalho?.offsetHeight ?? 0}px`);
    medirCabecalho();
    let ajustandoAte = 0;
    const aoMudarTamanho = () => {
      medirCabecalho();
      if (!rolagemNoFim.current) return;
      ajustandoAte = performance.now() + 150;
      area.scrollTop = area.scrollHeight;
    };
    const aoRolar = () => {
      if (performance.now() < ajustandoAte) return;
      rolagemNoFim.current = area.scrollTop + area.clientHeight >= area.scrollHeight - 2;
    };
    const observer = new ResizeObserver(aoMudarTamanho);
    observer.observe(area);
    if (cabecalho) observer.observe(cabecalho);
    area.addEventListener("scroll", aoRolar, { passive: true });
    return () => {
      observer.disconnect();
      area.removeEventListener("scroll", aoRolar);
      root.classList.remove("familia-treino-aberto");
    };
  }, [etapa]);

  useEffect(() => {
    if (recarregarSemGtm()) return;
    let ativo = true;
    (async () => {
      const volta = `${HREF_PAINEL_PRUMO}/treino/${cenario.id}${moduloDeOrigem ? `?modulo=${moduloDeOrigem}` : ""}`;
      const resposta = await abrirFerramenta(router, volta, `${ROTA}?cenario=${cenario.id}`);
      if (!resposta || !ativo) return;
      const { ia } = (await resposta.json()) as { ia: boolean };
      if (ativo) trocar(ia ? "inicio" : "sem_ia");
    })();
    return () => {
      ativo = false;
    };
    // Só na abertura.
  }, []);

  useEffect(() => {
    const area = rolagem.current;
    if (!area) return;
    rolagemNoFim.current = true;
    const semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    area.scrollTo({ top: area.scrollHeight, behavior: semMovimento ? "auto" : "smooth" });
  }, [historico, esperando, falha]);

  const aba = useAbaConcluida();
  const volta = useVoltaExercicio(etapa === "feedback");
  const turnos = historico.filter((fala) => fala.autor === "familiar").length;
  const hrefVolta = moduloDeOrigem ? HREFS_PAINEL_PRUMO.semana(moduloDeOrigem) : HREF_PAINEL_PRUMO;
  const rotuloVolta = moduloDeOrigem ? T.voltarModulo(moduloDeOrigem) : T.voltarPainel;

  async function postar(corpo: object) {
    return chamarApi(ROTA, { method: "POST", body: JSON.stringify(corpo) }).catch(() => null);
  }

  async function comecar() {
    setFalha(null);
    setEsperando(true);
    const resposta = await postar({ acao: "iniciar", cenario: cenario.id });
    setEsperando(false);
    const dados = ((await resposta?.json().catch(() => ({}))) ?? {}) as { simulacaoId?: string; error?: string };
    if (!resposta?.ok || !dados.simulacaoId) {
      if (dados.error === "sem_ia") trocar("sem_ia");
      else if (dados.error === "limite_diario") setLimite(true);
      else setFalha(() => () => void comecar());
      return;
    }
    setSimulacaoId(dados.simulacaoId);
    irPara("conversa");
    trackPrumo("prumo_treino_iniciado");
  }

  async function terminar(falas: Fala[]) {
    setFalha(null);
    setEsperando(true);
    const resposta = await postar({ acao: "terminar", simulacaoId, historico: falas });
    setEsperando(false);
    const dados = (await resposta?.json().catch(() => ({}))) as { feedback?: Feedback } | undefined;
    if (!resposta?.ok || !dados?.feedback) {
      setFalha(() => () => void terminar(falas));
      return;
    }
    setFeedback(dados.feedback);
    concluir("feedback");
    aba.abrir();
    trackPrumo("prumo_treino_concluido");
  }

  async function responder(falas: Fala[]) {
    setFalha(null);
    setEsperando(true);
    const resposta = await postar({ acao: "mensagem", simulacaoId, historico: falas });
    setEsperando(false);
    const dados = (await resposta?.json().catch(() => ({}))) as { tipo?: "fala" | "seguranca"; texto?: string; mensagem?: string | null; ultima?: boolean } | undefined;
    if (dados?.tipo === "seguranca") {
      setMensagemSeguranca(dados.mensagem ?? null);
      concluir("seguranca");
      return;
    }
    if (!resposta?.ok || dados?.tipo !== "fala" || !dados.texto) {
      setFalha(() => () => void responder(falas));
      return;
    }
    const comResposta: Fala[] = [...falas, { autor: "pessoa", texto: dados.texto }];
    setHistorico(comResposta);
    if (dados.ultima) void terminar(comResposta);
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const limpo = mensagem.trim().slice(0, SIMULADOR_MAX_CARACTERES);
    if (!limpo || esperando || falha || turnos >= SIMULADOR_MAX_MENSAGENS) return;
    const falas: Fala[] = [...historico, { autor: "familiar", texto: limpo }];
    setHistorico(falas);
    setMensagem("");
    void responder(falas);
  }

  const aviso = <AvisoIA>{T.aviso}</AvisoIA>;
  const erro = falha && <ResponseError error={T.erro} onRetry={falha} rotuloTentar={T.tentar} />;

  if (etapa === "carregando") return <EsqueletoFamilia />;

  if (etapa === "sem_ia") {
    return (
      <section className="familia-secao">
        <h1 className="header-large">{tituloDoTreino(cenario.titulo)}</h1>
        <p className="text-large">{T.semIa}</p>
        <ul className="familia-lista text-large">
          {FRASES_PRONTAS_PRUMO.map((frase) => (
            <li key={frase.id}>{frase.texto}</li>
          ))}
        </ul>
        <Button tamanho="medium" larguraTotal href="/prumo/programa/frases">
          {T.verFrases}
        </Button>
        <Button variante="secondary" tamanho="medium" larguraTotal href={hrefVolta}>
          {rotuloVolta}
        </Button>
      </section>
    );
  }

  if (etapa === "seguranca") {
    return (
      <section className="familia-secao">
        <header className="familia-titulo">
          <h1 className="header-large">{T.segurancaTitulo}</h1>
          <p className="text-large">{mensagemSeguranca ?? T.segurancaTexto}</p>
        </header>
        <div className="familia-cartao familia-cartao-alerta">
          <div className="familia-acoes">
            <ActionButton tamanho="medium" larguraTotal label={TEXTOS_VONTADE_PRUMO.ligar188} icon="phone" href="tel:188" />
            <ActionButton tamanho="medium" larguraTotal label={TEXTOS_VONTADE_PRUMO.ligar192} icon="phone" href="tel:192" />
          </div>
        </div>
        <Button tamanho="medium" larguraTotal href={HREFS_PAINEL_PRUMO.vontade}>
          {T.abrirPlano}
        </Button>
      </section>
    );
  }

  if (etapa === "feedback" && feedback) {
    return (
      <section className="familia-secao">
        <h1 className="header-large">{T.retornoTitulo}</h1>
        <AvisoIA>{T.retornoAviso}</AvisoIA>
        <h2 className="header-medium">{T.funcionou}</h2>
        <ul className="familia-lista text-large">
          {feedback.o_que_funcionou.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <h2 className="header-medium">{T.diferente}</h2>
        <ul className="familia-lista text-large">
          {feedback.o_que_tentar_diferente.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <h2 className="header-medium">{T.frase}</h2>
        <p className="familia-fala text-large">{feedback.frase_para_levar}</p>
        {volta?.() ?? (
          <Button tamanho="medium" larguraTotal href={hrefVolta}>
            {rotuloVolta}
          </Button>
        )}
        <PainelInferior botoes={volta?.()} variante="concluido" visivel={aba.aberta} {...TEXTOS_CONCLUIDO_PRUMO.treino} rotuloIr={rotuloVolta} hrefIr={hrefVolta} onFechar={aba.fechar} />
      </section>
    );
  }

  if (etapa === "inicio" || etapa === "feedback") {
    return (
      <section className="familia-secao">
        <header className="familia-titulo">
          <h1 className="header-large">{tituloDoTreino(cenario.titulo)}</h1>
          <p className="text-large">{cenario.contexto}</p>
        </header>
        {aviso}
        {cenario.objetivo && (
          <p className="text-large">
            <strong>{T.objetivo}</strong> {cenario.objetivo}
          </p>
        )}
        {limite ? (
          <p className="text-large" role="status">
            {T.limiteDiario}
          </p>
        ) : (
          <>
            <p className="text-medium-regular familia-texto-suave">{T.mensagens(SIMULADOR_MAX_MENSAGENS)}</p>
            {erro}
            <Button tamanho="medium" larguraTotal carregando={esperando} onClick={comecar}>
              {T.comecar}
            </Button>
          </>
        )}
      </section>
    );
  }

  const podeEscrever = turnos < SIMULADOR_MAX_MENSAGENS;

  return (
    <section className="familia-simulador-conversa" ref={secao}>
      <div className="familia-simulador-rolagem" ref={rolagem}>
        <div className="familia-secao familia-simulador-rolagem-conteudo">
          <h1 className="header-large">{tituloDoTreino(cenario.titulo)}</h1>
          {aviso}
          <div className="figma-result-messages" aria-live="polite">
            {historico.map((fala, indice) =>
              fala.autor === "familiar" ? (
                <UserMessage key={indice} message={fala.texto} />
              ) : (
                <div key={indice} className="figma-response-copy" aria-label={T.rotuloPersonagem}>
                  <p>{fala.texto}</p>
                </div>
              ),
            )}
            {esperando && <ResponseLoading />}
            {erro}
          </div>
        </div>
      </div>

      <div className="familia-simulador-rodape">
        <div className="familia-simulador-rodape-conteudo">
          {podeEscrever && (
            <MessageInput
              value={mensagem}
              onChange={(valor) => setMensagem(valor.slice(0, SIMULADOR_MAX_CARACTERES))}
              onSubmit={enviar}
              rotulo={T.campo}
              dica={T.dica(turnos + 1, SIMULADOR_MAX_MENSAGENS)}
              maxLength={SIMULADOR_MAX_CARACTERES}
              envioDesabilitado={esperando}
            />
          )}
          <Button
            variante="secondary"
            tamanho="medium"
            larguraTotal
            disabled={!historico.some((fala) => fala.autor === "pessoa") || esperando}
            onClick={() => void terminar(historico[historico.length - 1]?.autor === "familiar" ? historico.slice(0, -1) : historico)}
          >
            {T.terminar}
          </Button>
        </div>
      </div>
    </section>
  );
}
