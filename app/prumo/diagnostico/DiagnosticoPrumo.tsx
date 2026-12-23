"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { voltarPrumo } from "@/lib/prumo/voltar";
import { Button } from "@/components/ui/Button";
import { TopoComProgresso } from "@/components/prumo/TopoComProgresso";
import { CardHeader } from "@/components/conversa/CardHeader";
import { chamarApi } from "@/lib/prumo/auth-cliente";
import { HREF_LP_PRUMO, HREF_PAINEL_PRUMO } from "@/lib/prumo/config";
import { limparDependentes, perguntasVisiveis, respondida, type Respostas } from "@/lib/prumo/diagnostico";
import { guardarPerguntaPrumo, enviarEstatisticaPrumo, lerRespostasPrumo, salvarRespostasPrumo, lerPerguntaPrumo } from "@/lib/prumo/respostas-cliente";
import { useEtapaNaUrl } from "@/lib/familia/useEtapaNaUrl";
import { trackPrumo } from "@/lib/prumo/eventos";
import { recarregarSemGtm } from "@/lib/sem-medicao";
import { guardarCliqueDoAnuncio } from "@/lib/meta-conversao";

// Diagnóstico grátis do Prumo (fila P1, T02), no mesmo jeito do Fôlego: uma pergunta por tela, barra de
// progresso e botão voltar. As respostas ficam no aparelho. Ao fechar a última pergunta, vão como estatística,
// sem nada da pessoa; o contato vai depois, em outro clique e por outra rota, em /prumo/entrar (fila P1b, T01).
// Escolha única avança sozinha; múltipla tem botão. Os eventos do Mixpanel vão sem propriedade nenhuma.
// Quem vem de anúncio entra direto aqui: o código do clique fica guardado pra conversão no resultado.
export function DiagnosticoPrumo() {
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
    guardarCliqueDoAnuncio();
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
      atualizar(novas);
      avancar(novas);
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
        onVoltar={() => (podeVoltar ? voltar() : indice > 0 ? trocar(indice - 1) : voltarPrumo(router.push, HREF_LP_PRUMO))}
        rotuloVoltar="Voltar para a pergunta anterior"
        atual={indice + 1}
        total={total}
      />

      <CardHeader as="h1" title={pergunta.titulo} description={pergunta.apoio ?? (pergunta.tipo === "multipla" ? "Você pode marcar mais de uma." : undefined)} />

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
      {pergunta.tipo === "multipla" && (
        <Button tamanho="medium" larguraTotal disabled={!respondida(pergunta, respostas)} onClick={() => avancar(respostas)}>
          Continuar
        </Button>
      )}
    </section>
  );
}
