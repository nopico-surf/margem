"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { voltarTela } from "@/lib/voltar";
import { Button } from "@/components/ui/Button";
import { TopoComProgresso } from "@/components/prumo/TopoComProgresso";
import { CardHeader } from "@/components/conversa/CardHeader";
import { chamarApi } from "@/lib/prumo/auth-cliente";
import { HREF_LP_PRUMO, HREF_PAINEL_PRUMO } from "@/lib/prumo/config";
import { limparDependentes, nivelAutolesao, perguntasVisiveis, respondida, type Respostas } from "@/lib/prumo/diagnostico";
import { montarAlertaAutolesao } from "@/lib/prumo/resultado";
import { AlertaAutolesao } from "../resultado/AlertaAutolesao";
import { guardarPerguntaPrumo, enviarEstatisticaPrumo, lerRespostasPrumo, salvarRespostasPrumo, lerPerguntaPrumo } from "@/lib/prumo/respostas-cliente";
import { useEtapaNaUrl } from "@/lib/familia/useEtapaNaUrl";
import { trackPrumo } from "@/lib/prumo/eventos";
import { recarregarSemGtm } from "@/lib/sem-medicao";

const ANTES_DE_COMECAR =
  "O Prumo é um programa online de 8 semanas para quem bebe, usa drogas ou aposta. É para diminuir, dar um tempo, parar ou só entender melhor, sem julgamento. O diagnóstico tem algumas perguntas e leva uns 3 minutos. No fim, você vê o resumo do seu uso hoje e um plano para quando bater vontade de usar ou apostar. Antes do resultado, pedimos nome, e-mail e WhatsApp para avisar das vagas do Prumo.";

// Diagnóstico grátis do Prumo (fila P1, T02), no mesmo jeito do Fôlego: uma pergunta por tela, barra de
// progresso e botão voltar. As respostas ficam no aparelho. Ao fechar a última pergunta, vão como estatística,
// sem nada da pessoa; o contato vai depois, em outro clique e por outra rota, em /prumo/entrar (fila P1b, T01).
// Escolha única avança sozinha; múltipla tem botão. Os eventos do Mixpanel vão sem propriedade nenhuma.
// Quem responde que pensou em se machucar vê na hora o alerta do resultado (188 e 192) e segue no "Continuar": a
// tela não avança sozinha nesse caso, para o alerta não passar sem ser visto. Isso não gera evento nem envio.
export function DiagnosticoPrumo({ blocosAlerta }: { blocosAlerta: Record<string, string[]> }) {
  const router = useRouter();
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
    trackPrumo("prumo_pergunta_vista", { posicao: indice + 1 });
  }, [indice]);

  useEffect(() => {
    if (recarregarSemGtm()) return;
    const salvas = lerRespostasPrumo();
    setRespostas(salvas);
    const parou = Math.min(lerPerguntaPrumo(), perguntasVisiveis(salvas).length - 1);
    if (parou > 0) retomar(Array.from({ length: parou + 1 }, (_, numero) => numero));
  }, []);

  // O primeiro render é sempre a pergunta 1: só grava depois que a pessoa sai dela.
  const andou = useRef(false);
  useEffect(() => {
    if (indice > 0) andou.current = true;
    if (andou.current) guardarPerguntaPrumo(indice);
  }, [indice]);

  // Só as perguntas que valem pra estas respostas: as de abstinência e de passar mal só entram com
  // alguma substância marcada (apostas sozinha não conta).
  const visiveis = perguntasVisiveis(respostas);
  const total = visiveis.length;
  const pergunta = visiveis[Math.min(indice, total - 1)];

  const alerta = pergunta.chave === "autolesao" ? montarAlertaAutolesao(respostas, new Map(Object.entries(blocosAlerta))) : null;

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
    if (!iniciou.current) {
      iniciou.current = true;
      trackPrumo("prumo_diagnostico_iniciado");
    }
  }

  function avancar(atuais: Respostas) {
    if (indice < perguntasVisiveis(atuais).length - 1) {
      irPara(indice + 1);
      return;
    }
    trackPrumo("prumo_diagnostico_concluido");
    guardarPerguntaPrumo(0);
    enviarEstatisticaPrumo(atuais);
    // Vindo do programa (?volta=programa, depois do aceite em /prumo/programa/comecar): as respostas vão para o
    // perfil, já cobertas pelo aceite, e o fim volta para o painel em vez do contato (fila P3, T03).
    if (new URLSearchParams(window.location.search).get("volta") === "programa") {
      void chamarApi("/api/prumo/perfil", { method: "POST", body: JSON.stringify({ respostas: atuais }) })
        .catch(() => null)
        .finally(() => router.push(HREF_PAINEL_PRUMO));
      return;
    }
    router.push("/prumo/entrar");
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

  const valorAtual = respostas[pergunta.chave];
  const selecionado = (valor: string) => (Array.isArray(valorAtual) ? valorAtual.includes(valor as never) : valorAtual === valor);

  return (
    <section className="familia-pergunta" ref={secao}>
      <TopoComProgresso
        onVoltar={() => (podeVoltar ? voltar() : indice > 0 ? trocar(indice - 1) : voltarTela(router, HREF_LP_PRUMO))}
        rotuloVoltar={indice > 0 ? "Voltar para a pergunta anterior" : "Voltar para o início"}
        atual={indice + 1}
        total={total}
      />

      {/* Quem vem de anúncio entra direto na pergunta 1: aqui diz o que vem pela frente. */}
      {indice === 0 && <p className="text-medium-regular">{ANTES_DE_COMECAR}</p>}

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
    </section>
  );
}
