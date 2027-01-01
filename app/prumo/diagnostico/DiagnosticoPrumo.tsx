"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { voltarTela } from "@/lib/voltar";
import { Button } from "@/components/ui/Button";
import { LoaderTela } from "@/components/ui/LoaderTela";
import { PainelInferior } from "@/components/ui/PainelInferior";
import { TopoComProgresso } from "@/components/prumo/TopoComProgresso";
import { CardHeader } from "@/components/conversa/CardHeader";
import { chamarApi } from "@/lib/prumo/auth-cliente";
import { HREF_LP_PRUMO, HREF_PAINEL_PRUMO } from "@/lib/prumo/config";
import { HREFS_PAINEL_PRUMO } from "@/lib/prumo/painel";
import { diagnosticoAbreResultado, sanitizarRespostas, limparDependentes, nivelAutolesao, perguntasDeSeguranca, perguntasVisiveis, respondida, type Respostas } from "@/lib/prumo/diagnostico";
import { montarAlertaAutolesao } from "@/lib/prumo/resultado";
import { AlertaAutolesao } from "../resultado/AlertaAutolesao";
import { guardarPerguntaPrumo, enviarEstatisticaPrumo, lerRespostasPrumo, salvarRespostasPrumo, lerPerguntaPrumo } from "@/lib/prumo/respostas-cliente";
import { useEtapaNaUrl } from "@/lib/familia/useEtapaNaUrl";
import { trackPrumo } from "@/lib/prumo/eventos";
import { recarregarSemGtm } from "@/lib/sem-medicao";

// Diagnóstico grátis do Prumo (fila P1, T02), no mesmo jeito do Fôlego: uma pergunta por tela, barra de
// progresso e botão voltar. As respostas ficam no aparelho. Ao fechar a última pergunta, vão como estatística,
// sem nada da pessoa; o contato vai depois, em outro clique e por outra rota, em /prumo/entrar (fila P1b, T01).
// Escolha única avança sozinha; múltipla tem botão. Os eventos do Mixpanel vão sem propriedade nenhuma.
// Quem responde que pensou em se machucar vê na hora o alerta do resultado (188 e 192) e segue no "Continuar": a
// tela não avança sozinha nesse caso, para o alerta não passar sem ser visto. Isso não gera evento nem envio.
// Vindo do programa (semana 1 antes do texto, check-in e combinado antes de abrir): uma tela diz para que servem as
// perguntas, e vêm só as de segurança, que vão para o perfil. Não conta como diagnóstico nas medições nem na estatística.
const VOLTAS_DA_SEGURANCA = {
  programa: {
    href: "/prumo/programa/modulo/1?passo=1",
    voltar: HREFS_PAINEL_PRUMO.semana(1),
    titulo: "Antes de ler a semana 1",
    apoio: "Responda umas perguntas rápidas. Com isso, o texto da semana mostra os riscos e os cuidados para o seu caso.",
  },
  checkin: {
    href: "/prumo/programa/checkin",
    voltar: HREF_PAINEL_PRUMO,
    titulo: "Antes de contar como foi a semana",
    apoio: "Responda umas perguntas rápidas. Com isso, a gente pergunta só o que importa para o seu caso.",
  },
  combinado: {
    href: "/prumo/programa/combinado",
    voltar: HREF_PAINEL_PRUMO,
    titulo: "Antes de escolher os dias",
    apoio: "Responda umas perguntas rápidas. Com isso, você vê os cuidados para o seu caso antes de escolher.",
  },
};
type VoltaDaSeguranca = keyof typeof VOLTAS_DA_SEGURANCA;
const BOTAO_DA_ABERTURA = "Responder perguntas";
const ERRO_SALVAR = "Não deu para salvar agora. Confira a conexão e tente de novo.";
const voltaDaSeguranca = () => {
  const volta = new URLSearchParams(window.location.search).get("volta") ?? "";
  return Object.hasOwn(VOLTAS_DA_SEGURANCA, volta) ? (volta as VoltaDaSeguranca) : null;
};
const veioDoPrograma = () => voltaDaSeguranca() !== null;
// Vindo do Mapa do meu uso: só as perguntas que faltam no perfil.
const HREF_MAPA = "/prumo/programa/mapa";
const MAPA_PRONTO = { titulo: "Mapa pronto", apoio: "Ele fica em Ferramentas para você consultar quando quiser.", botao: "Ver meu mapa" };
const veioDoMapa = () => new URLSearchParams(window.location.search).get("volta") === "mapa";
const deFora = () => !veioDoPrograma() && !veioDoMapa();

export function DiagnosticoPrumo({ blocosAlerta }: { blocosAlerta: Record<string, string[]> }) {
  const router = useRouter();
  const [volta, setVolta] = useState<VoltaDaSeguranca | null>(null);
  const doPrograma = volta !== null;
  const abertura = VOLTAS_DA_SEGURANCA[volta ?? "programa"];
  const [comecou, setComecou] = useState(false);
  const [naoSalvou, setNaoSalvou] = useState(false);
  const [doMapa, setDoMapa] = useState(false);
  // O que o perfil já tinha ao abrir, para a lista de perguntas não mudar enquanto a pessoa responde.
  const [noPerfil, setNoPerfil] = useState<Respostas | null>(null);
  const [mapaPronto, setMapaPronto] = useState(false);
  const [respostas, setRespostas] = useState<Respostas>({});
  // Voltar volta uma pergunta, mas o número dela não vai pro endereço: o total muda conforme a resposta.
  const { etapa: indice, irPara, trocar, voltar, podeVoltar, retomar } = useEtapaNaUrl(0, () => null, true);
  const iniciou = useRef(false);
  const secao = useRef<HTMLElement>(null);
  const primeiraPergunta = useRef(true);

  // A cada pergunta nova o foco vai para o título, para o leitor de tela ler a pergunta. Na abertura não mexe.
  useEffect(() => {
    if (primeiraPergunta.current) {
      primeiraPergunta.current = false;
      return;
    }
    const titulo = secao.current?.querySelector("h1");
    if (!titulo) return;
    titulo.setAttribute("tabindex", "-1");
    titulo.focus({ preventScroll: true });
  }, [indice]);

  // Onde a pessoa para: só o número da tela, nunca a pergunta nem a resposta.
  useEffect(() => {
    if (deFora()) trackPrumo("prumo_pergunta_vista", { posicao: indice + 1 });
  }, [indice]);

  // Antes de pintar, para a primeira pergunta não piscar no lugar da abertura. A tela sai mas fica guardada: a
  // limpeza faz a abertura voltar na próxima vez.
  useLayoutEffect(() => {
    setVolta(voltaDaSeguranca());
    if (veioDoMapa()) setDoMapa(true);
    return () => {
      setComecou(false);
      setMapaPronto(false);
    };
  }, []);

  useEffect(() => {
    if (recarregarSemGtm()) return;
    if (veioDoMapa()) {
      void (async () => {
        const resposta = await chamarApi("/api/prumo/perfil").catch(() => null);
        const corpo = resposta?.ok ? ((await resposta.json()) as { perfil: { respostas?: unknown } | null }) : null;
        if (!corpo?.perfil) return router.replace(HREF_MAPA);
        const salvas = sanitizarRespostas(corpo.perfil.respostas);
        if (diagnosticoAbreResultado(salvas)) return router.replace(HREF_MAPA);
        setRespostas(salvas);
        setNoPerfil(salvas);
      })();
      return;
    }
    const salvas = lerRespostasPrumo();
    setRespostas(salvas);
    if (veioDoPrograma()) return;
    const parou = Math.min(lerPerguntaPrumo(), perguntasVisiveis(salvas).length - 1);
    if (parou > 0) retomar(Array.from({ length: parou + 1 }, (_, numero) => numero));
  }, []);

  // O primeiro render é sempre a pergunta 1: só grava depois que a pessoa sai dela.
  const andou = useRef(false);
  useEffect(() => {
    if (indice > 0) andou.current = true;
    if (andou.current && deFora()) guardarPerguntaPrumo(indice);
  }, [indice]);

  // Só as perguntas que valem pra estas respostas: as de abstinência e de passar mal só entram com
  // alguma substância marcada (apostas sozinha não conta).
  const faltantes = (atuais: Respostas) => perguntasVisiveis(atuais).filter((item) => !respondida(item, noPerfil ?? {}));
  const listar = doPrograma ? perguntasDeSeguranca : doMapa ? faltantes : perguntasVisiveis;
  const visiveis = listar(respostas);
  const total = visiveis.length;
  const pergunta = visiveis[Math.min(indice, total - 1)];

  const alerta = pergunta?.chave === "autolesao" ? montarAlertaAutolesao(respostas, new Map(Object.entries(blocosAlerta))) : null;

  // Ao escolher a resposta, o alerta entra na área visível: no celular ele nasce abaixo das opções.
  const caixaDoAlerta = useRef<HTMLDivElement>(null);
  const mostrarAlerta = useRef(false);
  useEffect(() => {
    if (!mostrarAlerta.current) return;
    mostrarAlerta.current = false;
    caixaDoAlerta.current?.scrollIntoView({ block: "nearest" });
  }, [respostas]);

  function atualizar(novas: Respostas) {
    setRespostas(novas);
    salvarRespostasPrumo(novas);
    if (!iniciou.current && !doPrograma && !doMapa) {
      iniciou.current = true;
      trackPrumo("prumo_diagnostico_iniciado");
    }
  }

  function avancar(atuais: Respostas) {
    if (indice < listar(atuais).length - 1) {
      irPara(indice + 1);
      return;
    }
    if (doPrograma) return void salvarSeguranca(atuais);
    if (doMapa) return void salvarMapa(atuais);
    trackPrumo("prumo_diagnostico_concluido");
    guardarPerguntaPrumo(0);
    enviarEstatisticaPrumo(atuais);
    router.push("/prumo/entrar");
  }

  async function salvarSeguranca(atuais: Respostas) {
    setNaoSalvou(false);
    const resposta = await chamarApi("/api/prumo/perfil", { method: "POST", body: JSON.stringify({ seguranca: atuais }) }).catch(() => null);
    if (!resposta?.ok) return setNaoSalvou(true);
    // Aberto pelo passo de uma semana (?semana=N), a ferramenta volta sabendo de qual.
    const semana = new URLSearchParams(window.location.search).get("semana");
    router.replace(semana ? `${abertura.href}?semana=${encodeURIComponent(semana)}` : abertura.href);
  }

  async function salvarMapa(atuais: Respostas) {
    setNaoSalvou(false);
    const resposta = await chamarApi("/api/prumo/perfil", { method: "POST", body: JSON.stringify({ respostas: atuais }) }).catch(() => null);
    if (!resposta?.ok) return setNaoSalvou(true);
    setMapaPronto(true);
  }

  function escolher(valor: string) {
    if (pergunta.tipo === "unica") {
      const novas = limparDependentes({ ...respostas, [pergunta.chave]: valor });
      const pedeAlerta = pergunta.chave === "autolesao" && nivelAutolesao(novas) !== null;
      mostrarAlerta.current = pedeAlerta;
      atualizar(novas);
      if (!pedeAlerta) avancar(novas);
      return;
    }
    const atual = (respostas[pergunta.chave] as string[] | undefined) ?? [];
    // Na ordem em que foi marcado: o primeiro é o principal.
    const lista = atual.includes(valor) ? atual.filter((item) => item !== valor) : [...atual, valor];
    // Desmarcar "Remédio de farmácia" ou "Outra droga" apaga a resposta da pergunta que eles abriam.
    atualizar(limparDependentes({ ...respostas, [pergunta.chave]: lista }));
  }

  if (doMapa && (!noPerfil || !pergunta)) return <LoaderTela />;

  const valorAtual = respostas[pergunta.chave];
  const selecionado = (valor: string) => (Array.isArray(valorAtual) ? valorAtual.includes(valor as never) : valorAtual === valor);

  if (doPrograma && !comecou && indice === 0) {
    return (
      <section className="familia-pergunta" ref={secao}>
        <TopoComProgresso onVoltar={() => voltarTela(router, abertura.voltar)} rotuloVoltar="Voltar" />
        <CardHeader as="h1" title={abertura.titulo} description={abertura.apoio} />
        <Button tamanho="medium" larguraTotal onClick={() => setComecou(true)}>
          {BOTAO_DA_ABERTURA}
        </Button>
      </section>
    );
  }

  return (
    <section className="familia-pergunta" ref={secao}>
      <TopoComProgresso
        onVoltar={() => (podeVoltar ? voltar() : indice > 0 ? trocar(indice - 1) : doMapa ? voltarTela(router, HREF_MAPA) : doPrograma ? setComecou(false) : voltarTela(router, HREF_LP_PRUMO))}
        rotuloVoltar={indice > 0 ? "Voltar para a pergunta anterior" : doPrograma || doMapa ? "Voltar" : "Voltar para o início"}
        atual={indice + 1}
        total={total}
        unidade="pergunta"
      />

      <CardHeader as="h1" title={pergunta.titulo} description={pergunta.apoio ?? (pergunta.tipo === "multipla" ? "Pode marcar mais de uma." : undefined)} />

      <div className="familia-opcoes" data-tipo={pergunta.tipo} role={pergunta.tipo === "unica" ? "radiogroup" : "group"} aria-label={pergunta.titulo}>
        {pergunta.opcoes.map((opcao) => (
          <Button
            key={opcao.valor}
            variante={selecionado(opcao.valor) ? "primary" : "secondary"}
            tamanho="medium"
            // Múltipla escolha é arredondada, pra não parecer que um toque já avança.
            redondo={pergunta.tipo === "multipla"}
            larguraTotal
            role={pergunta.tipo === "unica" ? ("radio" as const) : ("checkbox" as const)}
            aria-checked={selecionado(opcao.valor)}
            aria-label={opcao.rotulo}
            onClick={() => escolher(opcao.valor)}
          >
            {opcao.rotulo}
          </Button>
        ))}
      </div>
      {alerta && (
        <div ref={caixaDoAlerta} role="alert">
          <AlertaAutolesao paragrafos={alerta.paragrafos} />
        </div>
      )}
      {(pergunta.tipo === "multipla" || alerta) && (
        <Button tamanho="medium" larguraTotal disabled={!respondida(pergunta, respostas)} onClick={() => avancar(respostas)}>
          Continuar
        </Button>
      )}
      {naoSalvou && (
        <p className="text-small-regular familia-erro" role="alert">
          {ERRO_SALVAR}
        </p>
      )}
      <PainelInferior
        variante="concluido"
        visivel={mapaPronto}
        titulo={MAPA_PRONTO.titulo}
        apoio={MAPA_PRONTO.apoio}
        rotuloIr={MAPA_PRONTO.botao}
        hrefIr={HREF_MAPA}
        onFechar={() => router.replace(HREF_MAPA)}
      />
    </section>
  );
}
