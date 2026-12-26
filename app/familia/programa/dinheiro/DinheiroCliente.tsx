"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { GlifoArrowBack } from "@/components/icons/glifos";
import { Accordion } from "@/components/ui/Accordion";
import { Button } from "@/components/ui/Button";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { chamarApi } from "@/lib/familia/auth-cliente";
import { aplicarApelido } from "@/lib/familia/diagnostico";
import { AUTOEXCLUSAO_URL, MEDIDAS_DINHEIRO, TEXTOS_DINHEIRO } from "@/lib/familia/dinheiro";
import { track } from "@/lib/mixpanel";
import { voltarTela } from "@/lib/voltar";

// "Cuidar do dinheiro da casa" (briefing M6, C9; fila N13, T08). Seis medidas em cards recolhíveis, e a pessoa
// escolhe uma para a semana. Quem marcou apostas vê primeiro o bloco da autoexclusão. O item do módulo 6 só
// conclui quando a medida é marcada como feita, no painel ("Concluir esta medida").
//
// [PENDÊNCIA DO FUNDADOR] Texto de erro ao salvar: não está na especificação. Por ora o botão só volta a
// ficar disponível.

type Lido = { apelido: string; problemas: string[] };

export function DinheiroCliente() {
  const router = useRouter();
  const [dados, setDados] = useState<Lido | null>(null);
  const [salvando, setSalvando] = useState<string | null>(null);
  const [escolhida, setEscolhida] = useState(false);

  useEffect(() => {
    (async () => {
      const resposta = await chamarApi("/api/familia/diagnostico");
      if (!resposta || resposta.status === 401) return router.replace("/familia/entrar");
      if (resposta.status === 404) return router.replace("/familia/diagnostico");
      if (!resposta.ok) return;
      setDados((await resposta.json()) as Lido);
    })();
  }, [router]);

  if (!dados) return <EsqueletoFamilia />;

  const t = (texto: string) => aplicarApelido(texto, dados.apelido);
  const comApostas = dados.problemas.includes("apostas");

  async function escolher(id: string) {
    setSalvando(id);
    const resposta = await chamarApi("/api/familia/dinheiro", { method: "POST", body: JSON.stringify({ medida: id }) });
    setSalvando(null);
    if (!resposta?.ok) return;
    track("dinheiro_medida_escolhida", { medida: id });
    setEscolhida(true);
  }

  if (escolhida) {
    return (
      <section className="familia-pergunta">
        <header className="familia-titulo">
          <h1 className="header-large">{TEXTOS_DINHEIRO.confirmacao}</h1>
        </header>
        <Button tamanho="medium" larguraTotal href="/familia/programa/modulo/6">
          {TEXTOS_DINHEIRO.voltar}
        </Button>
      </section>
    );
  }

  const blocoApostas = comApostas && (
    <div className="familia-cartao">
      <p className="text-large">{t(TEXTOS_DINHEIRO.apostas)}</p>
      <Button variante="secondary" tamanho="small" href={AUTOEXCLUSAO_URL} alvoExterno>
        {TEXTOS_DINHEIRO.autoexclusao}
      </Button>
    </div>
  );

  return (
    <section className="familia-pergunta">
      <div className="familia-pergunta-topo">
        <button className="familia-voltar" type="button" aria-label="Voltar ao módulo" onClick={() => voltarTela(router, "/familia/programa/modulo/6")}>
          <GlifoArrowBack size={24} />
        </button>
      </div>
      <header className="familia-titulo">
        <h1 className="header-large">{TEXTOS_DINHEIRO.titulo}</h1>
        <p className="text-large">{TEXTOS_DINHEIRO.intro}</p>
      </header>
      {blocoApostas}
      {MEDIDAS_DINHEIRO.map((medida) => (
        <Accordion key={medida.id} titulo={medida.titulo}>
          <p className="text-large">{medida.texto}</p>
          <div className="familia-acoes">
            <Button tamanho="small" carregando={salvando === medida.id} onClick={() => void escolher(medida.id)}>
              {TEXTOS_DINHEIRO.escolher}
            </Button>
            {medida.id === "orientacao" && (
              <Button variante="secondary" tamanho="small" href="/redes-de-apoio?tipo=publicas">
                {TEXTOS_DINHEIRO.servicos}
              </Button>
            )}
          </div>
        </Accordion>
      ))}
    </section>
  );
}
