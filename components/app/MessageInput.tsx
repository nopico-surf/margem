"use client";

import { FormEvent, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { guardarTeclado, lerTecladoGuardado, tecladoMedido } from "@/lib/use-linha-do-teclado";

type MessageInputProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  // Com a tela cheia aberta o campo fica no estado focado mesmo sem foco (o teclado fechado, por
  // exemplo), como no Figma: nunca volta ao default branco enquanto a tela cheia estiver aberta.
  expandido?: boolean;
  // Textos e extras pra reaproveitar o campo fora da home (treino de conversa do programa para
  // familiares). Sem eles, fica exatamente o campo da home.
  rotulo?: string;
  dica?: string;
  maxLength?: number;
  // Botão a mais (ex.: microfone do treino de conversa, pedido de 11/11/2026): com o campo fechado
  // fica na linha do texto, à direita; aberto, ao lado do "Enviar". Use a classe
  // message-component-acessorio e onMouseDown com preventDefault, pela regra abaixo.
  acessorio?: ReactNode;
  // Ouvindo a voz (como o Gemini): o campo fica fechado, com barrinhas animadas no lugar do texto.
  gravando?: boolean;
  // Só o "Enviar" fica desabilitado (ex.: treino de conversa enquanto a IA prepara a resposta): dá pra
  // continuar escrevendo e falando, mas não mandar.
  envioDesabilitado?: boolean;
};

// REGRA: se um botão ou input está num container que muda de visibilidade/layout baseado em outro
// elemento perder foco (ex: textarea.onBlur desativa state que esconde o botão), adicione
// onMouseDown={(e) => e.preventDefault()} no botão. Sem isso, tocar no botão tira o foco do outro
// elemento, o container desaparece no meio do clique, e o toque cai fora do alvo.
// Ver: https://github.com/anthropics/claude-code/issues/... (não existe issue, é padrão local)

const MIN_HEIGHT = 36; // 1 linha (20px de texto + 16px de padding vertical)
const MAX_HEIGHT = 76; // 3 linhas (60px de texto + 16px de padding vertical)
// Usados só quando o navegador não informa o teclado de jeito nenhum.
const TEMPO_SEM_SINAL = 500;
// Fração da altura da tela. No Instagram (Android) o teclado mediu ~36%; a sobra cobre teclados um pouco mais altos.
const ESTIMATIVA_TECLADO = 0.38;

type VirtualKeyboardApi = EventTarget & { overlaysContent: boolean; boundingRect: DOMRect };

// Altura de cada barrinha da gravação (de 0,2 a 1): um padrão fixo que varia ao longo da fileira,
// como uma onda de voz, sempre igual pra a mesma posição.
function alturaDaOnda(indice: number) {
  return Math.max(0.2, Math.abs(Math.sin(indice * 1.7) * 0.6 + Math.sin(indice * 0.45) * 0.4));
}

export function MessageInput({
  value,
  onChange,
  onSubmit,
  expandido = false,
  rotulo = "Conte sobre seu momento",
  dica = "Conte do seu jeito",
  maxLength,
  acessorio,
  gravando = false,
  envioDesabilitado = false,
}: MessageInputProps) {
  const [focused, setFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const initialFocusRef = useRef(true);
  const espelhoRef = useRef<HTMLDivElement>(null);
  const [cursorEm, setCursorEm] = useState<number | null>(null);
  // Gravando, o campo fica fechado (como o Gemini): sem abrir, sem teclado, só as barrinhas e o parar.
  const state = gravando ? "default" : value.length > 0 ? "filed" : focused || expandido ? "focused" : "default";
  // Fechado, o acessório fica na linha do texto; aberto, ao lado do "Enviar".
  const acessorioNaLinha = Boolean(acessorio) && state === "default";

  // Começou a gravar com o campo aberto: fecha o teclado.
  useEffect(() => {
    if (gravando && document.activeElement === textareaRef.current) textareaRef.current?.blur();
  }, [gravando]);

  // As barrinhas da gravação ocupam a largura toda do campo: quantas cabem (barra + espaço) nela.
  const ondasRef = useRef<HTMLSpanElement>(null);
  const [quantasOndas, setQuantasOndas] = useState(0);
  useLayoutEffect(() => {
    const fileira = ondasRef.current;
    if (!gravando || !fileira) return;
    const medir = () => {
      const espaco = parseFloat(getComputedStyle(fileira).columnGap) || 0;
      const barra = fileira.firstElementChild instanceof HTMLElement ? fileira.firstElementChild.offsetWidth : 2;
      setQuantasOndas(Math.max(1, Math.floor((fileira.clientWidth + espaco) / (barra + espaco))));
    };
    medir();
    const observer = new ResizeObserver(medir);
    observer.observe(fileira);
    return () => observer.disconnect();
  }, [gravando]);

  // Mantém o campo logo acima do teclado virtual (ele fica no pé da tela cheia, que vai até a linha
  // do teclado). Cada navegador informa o teclado de um jeito: o Chrome e o Safari encolhem o visualViewport, alguns webviews encolhem a janela
  // inteira e outros (ex: navegador interno do Instagram) não informam nada.
  useEffect(() => {
    const root = document.documentElement;
    const viewport = window.visualViewport;
    const touch = window.matchMedia("(pointer: coarse)").matches;
    let alturaSemTeclado = window.innerHeight;
    let larguraAtual = window.innerWidth;
    let focoEm = 0;
    let timers: number[] = [];
    // API que informa abertura e fechamento do teclado. Só é ligada quando nenhum outro sinal
    // chega, porque ligada ela impede o Chrome de encolher o visualViewport.
    const virtualKeyboard = (navigator as Navigator & { virtualKeyboard?: VirtualKeyboardApi }).virtualKeyboard;
    let virtualKeyboardInformou = false;
    // O visualViewport (ou a janela) já encolheu com o teclado alguma vez. No Chrome do Android dá pra
    // baixar o teclado sem tirar o foco do campo: sem isso, campo focado e teclado fechado caía na
    // estimativa e o campo ficava preso no alto.
    let viewportInformou = false;
    const aoMudarVirtualKeyboard = () => {
      if (virtualKeyboard && virtualKeyboard.boundingRect.height > 0) virtualKeyboardInformou = true;
      update();
    };

    // A altura guardada no aparelho (a mesma do treino de conversa e do blog, ver
    // lib/use-linha-do-teclado.ts): sem ela, a primeira abertura depois de carregar a página usava a
    // estimativa, e num teclado mais baixo que ela o campo subia além do ponto e voltava.
    lerTecladoGuardado();
    let maiorNaAbertura = 0;
    const reservaProvisoria = () =>
      tecladoMedido?.largura === larguraAtual ? tecladoMedido.altura : alturaSemTeclado * ESTIMATIVA_TECLADO;

    const alturaVisivel = () => (viewport ? viewport.height : window.innerHeight);
    const campoFocado = () => {
      const el = document.activeElement;
      return el instanceof HTMLTextAreaElement && el.closest(".home-hero") !== null;
    };

    function update() {
      if (window.innerWidth !== larguraAtual) {
        larguraAtual = window.innerWidth;
        alturaSemTeclado = window.innerHeight;
      }
      const focado = campoFocado();
      // O teclado fechando ainda dispara resize depois do blur, por isso guarda o maior valor.
      if (!focado) alturaSemTeclado = Math.max(alturaSemTeclado, window.innerHeight);

      // Sem subtrair offsetTop: no iOS a página rola ao abrir o teclado e isso esconderia a altura dele.
      const tecladoReal = alturaSemTeclado - alturaVisivel();
      let modo: "fechado" | "real" | "provisorio" | "estimado" = "fechado";
      let linhaDoTeclado = alturaVisivel() + (viewport ? viewport.offsetTop : 0);

      const alturaVirtualKeyboard = virtualKeyboard?.overlaysContent ? virtualKeyboard.boundingRect.height : 0;

      if (focado && tecladoReal > 120) {
        modo = "real";
        viewportInformou = true;
      } else if (focado && alturaVirtualKeyboard > 0 && virtualKeyboard) {
        modo = "real";
        linhaDoTeclado = virtualKeyboard.boundingRect.top;
      } else if (focado && touch && performance.now() - focoEm < TEMPO_SEM_SINAL) {
        // O teclado ainda está subindo e o navegador não informou nada. Reservar o espaço já no toque
        // faz o campo, que desliza pra tela cheia, ir direto pra perto do lugar final, em vez de ir até
        // o pé da tela e depois saltar pra cima do teclado. Sem ligar a API do teclado aqui.
        modo = "provisorio";
        linhaDoTeclado = window.innerHeight - reservaProvisoria();
      } else if (focado && (virtualKeyboardInformou || viewportInformou)) {
        // O navegador já provou que informa o teclado e agora diz que não tem: foi fechado sem tirar o foco.
        modo = "fechado";
      } else if (focado && touch) {
        modo = "estimado";
        linhaDoTeclado = window.innerHeight - alturaSemTeclado * ESTIMATIVA_TECLADO;
        if (virtualKeyboard && !virtualKeyboard.overlaysContent) virtualKeyboard.overlaysContent = true;
      }

      const aberto = modo !== "fechado";
      root.classList.toggle("keyboard-open", aberto);
      root.dataset.keyboardMode = modo;
      // O campo aberto em tela cheia (.home-hero[data-expandido]) é fixo e vai do topo visível até a
      // linha do teclado, então o campo, que fica no pé dele, sobe junto com o teclado. No iOS a página
      // rola ao abrir o teclado: o topo visível é o offsetTop do visualViewport.
      if (aberto) {
        const topo = modo === "real" && viewport && tecladoReal > 120 ? viewport.offsetTop : 0;
        if (modo === "real") {
          const altura = window.innerHeight - (linhaDoTeclado - topo);
          const reserva = reservaProvisoria();
          const subindo = touch && performance.now() - focoEm < TEMPO_SEM_SINAL;
          // Guarda a maior altura desta abertura: a do meio da animação (abrindo ou fechando) é menor.
          // Logo depois do toque, uma altura menor que a reserva é o teclado ainda subindo: não guarda.
          maiorNaAbertura = Math.max(maiorNaAbertura, altura);
          if (!subindo || maiorNaAbertura >= reserva) guardarTeclado({ largura: larguraAtual, altura: maiorNaAbertura });
          // E não puxa o campo pra baixo da reserva: ele desceria e subiria de novo.
          if (subindo && altura < reserva) linhaDoTeclado = window.innerHeight + topo - reserva;
        }
        root.style.setProperty("--teclado-topo", `${topo}px`);
        root.style.setProperty("--teclado-linha", `${linhaDoTeclado}px`);
      } else {
        root.style.removeProperty("--teclado-topo");
        root.style.removeProperty("--teclado-linha");
      }

      // Tela curta: não cabe header + badge + título + campo acima do teclado. Mede sempre com tudo
      // visível, senão esconder o badge e o título mudaria a própria medida que gerou a decisão.
      root.classList.remove("keyboard-cramped");
      // A partir do próprio campo: o Next guarda cópias escondidas da página, e um querySelector solto
      // poderia achar o hero de uma delas.
      const hero = textareaRef.current?.closest<HTMLElement>('.home-hero[data-expandido="true"]');
      if (hero && aberto) root.classList.toggle("keyboard-cramped", hero.scrollHeight > hero.clientHeight + 1);
    }

    function aoFocar(event: FocusEvent) {
      if (!(event.target instanceof HTMLTextAreaElement)) return;
      tecladoAbrindo();
    }

    // No Android dá pra baixar o teclado sem sair do campo. Tocar no campo de novo reabre o teclado,
    // mas não dispara focusin, e o teclado subia com o campo ainda no pé da tela: o Chrome o via
    // coberto e empurrava a tela inteira pra cima (medido num Android em 12/11/2026, no treino de
    // conversa: 255 px, a altura do teclado). No clique, que só vem depois de o dedo sair da tela, a
    // reserva do teclado já entra, como na primeira abertura. No pointerdown não: o campo mudaria de
    // lugar com o dedo na tela e o clique cairia fora dele. Mesma correção de lib/use-linha-do-teclado.ts.
    function aoClicar(event: MouseEvent) {
      if (!touch || event.target !== document.activeElement || !campoFocado()) return;
      if (root.dataset.keyboardMode !== "fechado") return;
      tecladoAbrindo();
    }

    function tecladoAbrindo() {
      focoEm = performance.now();
      maiorNaAbertura = 0;
      timers.forEach(window.clearTimeout);
      // Se até aqui o navegador não informou teclado nenhum, entra a estimativa.
      timers = [TEMPO_SEM_SINAL + 50, TEMPO_SEM_SINAL + 500].map((ms) => window.setTimeout(update, ms));
      update();
    }

    update();
    viewport?.addEventListener("resize", update);
    viewport?.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    document.addEventListener("focusin", aoFocar);
    document.addEventListener("focusout", update);
    document.addEventListener("click", aoClicar, true);
    virtualKeyboard?.addEventListener("geometrychange", aoMudarVirtualKeyboard);

    // O campo também muda de altura sem o teclado se mexer: o bloco "Conte do seu jeito" aparecendo e a
    // textarea crescendo de linha. Sem remedir aqui, a decisão de esconder badge e título fica velha.
    const heroObservado = textareaRef.current?.closest(".home-hero");
    const observer = new ResizeObserver(update);
    if (heroObservado) observer.observe(heroObservado);

    return () => {
      observer.disconnect();
      timers.forEach(window.clearTimeout);
      viewport?.removeEventListener("resize", update);
      viewport?.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      document.removeEventListener("focusin", aoFocar);
      document.removeEventListener("focusout", update);
      document.removeEventListener("click", aoClicar, true);
      virtualKeyboard?.removeEventListener("geometrychange", aoMudarVirtualKeyboard);
      root.style.removeProperty("--teclado-topo");
      root.style.removeProperty("--teclado-linha");
      root.classList.remove("keyboard-open", "keyboard-cramped");
      delete root.dataset.keyboardMode;
    };
  }, []);

  // Sem foco automático: no celular isso abriria o teclado sozinho ao entrar na tela.
  useEffect(() => {
    initialFocusRef.current = false;
  }, []);

  // No desktop, dá pra digitar direto sem clicar no campo. O foco só acontece quando uma
  // tecla de verdade é pressionada, então o teclado virtual do celular nunca abre sozinho.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const textarea = textareaRef.current;
      if (!textarea || document.activeElement === textarea || gravando) return;
      const target = event.target as HTMLElement | null;
      if (target && target !== document.body && target.closest("input, textarea, select, button, a")) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (event.key.length === 1) {
        event.preventDefault();
        onChange(textarea.value + event.key);
        textarea.focus();
      } else if (event.key === "Backspace") {
        event.preventDefault();
        onChange(textarea.value.slice(0, -1));
        textarea.focus();
      } else if (event.key === "Enter") {
        event.preventDefault();
        onChange(`${textarea.value}\n`);
        textarea.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [value, onChange, gravando]);

  // Cresce linha a linha (via scrollHeight real, cobre quebra por largura) até 3 linhas, depois ativa scroll interno.
  useLayoutEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = `${MIN_HEIGHT}px`;
    const nextHeight = Math.min(Math.max(textarea.scrollHeight, MIN_HEIGHT), MAX_HEIGHT);
    textarea.style.height = `${nextHeight}px`;
    textarea.style.overflowY = textarea.scrollHeight > MAX_HEIGHT ? "auto" : "hidden";
  }, [value]);

  // Cursor customizado: o navegador não deixa mudar largura nem piscada do cursor nativo. Uma cópia
  // invisível do texto fica por cima da textarea com o cursor desenhado dentro dela, na posição da
  // seleção, então a quebra de linha é a mesma do campo sem precisar medir nada.
  // Tudo escuta no document e lê textareaRef.current na hora: se o React trocar o elemento da
  // textarea, um listener preso ao elemento antigo desligaria o cursor depois de cada tecla.
  useEffect(() => {
    function atualizar() {
      const textarea = textareaRef.current;
      if (!textarea) return;
      const ativo = document.activeElement === textarea && textarea.selectionStart === textarea.selectionEnd;
      setCursorEm(ativo ? textarea.selectionEnd : null);
    }
    atualizar();
    // Sem "input" aqui: atualizar estado num listener nativo de input re-renderiza a textarea
    // controlada antes do onChange do React ler o valor, e o caractere digitado se perde.
    const eventos = ["focusin", "focusout", "keyup", "pointerup", "selectionchange"] as const;
    eventos.forEach((nome) => document.addEventListener(nome, atualizar));
    return () => eventos.forEach((nome) => document.removeEventListener(nome, atualizar));
  }, []);

  // A cópia precisa quebrar linha na mesma largura (a barra de rolagem da textarea come espaço) e rolar junto.
  useLayoutEffect(() => {
    const textarea = textareaRef.current;
    const espelho = espelhoRef.current;
    if (!textarea || !espelho) return;
    espelho.style.paddingRight = `calc(var(--spacing-8) + ${textarea.offsetWidth - textarea.clientWidth}px)`;
    espelho.scrollTop = textarea.scrollTop;
  }, [value, cursorEm]);

  const posicaoCursor = cursorEm === null ? null : Math.min(cursorEm, value.length);

  return (
    <form
      className={`message-component message-component-${state}${acessorio ? " message-component-com-acessorio" : ""}${gravando ? " message-component-gravando" : ""}`}
      onSubmit={onSubmit}
      onClick={() => {
        // Gravando, tocar no campo não abre o teclado: só o "parar" encerra a gravação.
        if (gravando) return;
        setFocused(true);
        textareaRef.current?.focus();
      }}
    >
      {/* Placeholder e "Conte do seu jeito" ficam montados e só esmaecem ou recolhem (message-input.css):
          assim o campo vai virando o outro estado, em vez de um bloco sumir e outro aparecer.
          Gravando, as barrinhas ficam no lugar do texto, mesmo que já tenha algo escrito. */}
      {(value.length === 0 || gravando) && (
        <div className="message-component-placeholder label-medium-regular" aria-hidden="true">
          {gravando ? (
            // Ouvindo a voz: barrinhas num ritmo fixo no lugar do texto (o navegador não informa o volume).
            <span className="message-component-ondas" ref={ondasRef}>
              {Array.from({ length: quantasOndas }, (_, indice) => (
                <span key={indice} style={{ "--onda-indice": indice % 7, "--onda-altura": alturaDaOnda(indice) } as CSSProperties} />
              ))}
            </span>
          ) : (
            <>
              <span className="message-component-caret" />
              <span>{rotulo}</span>
            </>
          )}
        </div>
      )}
      <div className="message-component-field">
        <textarea
          className="label-medium-regular"
          ref={textareaRef}
          value={value}
          onChange={(event) => {
            onChange(event.target.value);
            setCursorEm(event.target.selectionStart === event.target.selectionEnd ? event.target.selectionEnd : null);
          }}
          onFocus={() => {
            if (!initialFocusRef.current) setFocused(true);
          }}
          onBlur={() => setFocused(false)}
          onScroll={(event) => {
            if (espelhoRef.current) espelhoRef.current.scrollTop = event.currentTarget.scrollTop;
          }}
          placeholder=""
          aria-label={rotulo}
          maxLength={maxLength}
          rows={1}
        />
        <div ref={espelhoRef} className="message-component-mirror label-medium-regular" aria-hidden="true">
          {posicaoCursor === null ? value : (
            <>
              {value.slice(0, posicaoCursor)}
              {/* O word joiner dá à âncora a altura da linha sem largura e sem ponto de quebra. */}
              <span key={`${posicaoCursor}-${value.length}`} className="message-component-caret-anchor">
                {"⁠"}
                <span className="message-component-caret" />
              </span>
              {value.slice(posicaoCursor)}
            </>
          )}
        </div>
        {acessorioNaLinha && acessorio}
      </div>
      <div className="message-component-gaveta" inert={state === "default"}>
        <div className="message-component-gaveta-conteudo">
          <div className="message-component-meta">
            <span className="label-x-small">{dica}</span>
            <div className="message-component-meta-acoes">
              {!acessorioNaLinha && acessorio}
              {/* Sem o onMouseDown o toque tira o foco da textarea, o campo volta ao centro antes do dedo soltar e o clique erra o botão.
                  O onClick não deixa o clique subir pro form, que focaria o campo e abriria o teclado depois de enviar uma mensagem falada. */}
              <button type="submit" className="label-small-medium" disabled={!value.trim() || envioDesabilitado} onMouseDown={(event) => event.preventDefault()} onClick={(event) => event.stopPropagation()}>Enviar</button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
