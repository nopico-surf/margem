"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { GlifoArrowBack } from "@/components/icons/glifos";
import { Button } from "@/components/ui/Button";
import { InputText } from "@/components/ui/InputText";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { chamarApi } from "@/lib/familia/auth-cliente";
import { focarCampo } from "@/lib/familia/campo";
import { aplicarApelido } from "@/lib/familia/diagnostico";
import {
  chipsOrdenados,
  CHIPS_DEVOLVER,
  FRASES_AVISO,
  fraseInicial,
  MAXIMO_FRASE_DEVOLVER,
  MAXIMO_OUTRO_DEVOLVER,
  PERGUNTAS_DEVOLVER,
  rotuloDoItemDevolvido,
  TEXTOS_DEVOLVER,
  type Devolver,
} from "@/lib/familia/devolver";
import { track } from "@/lib/mixpanel";
import { voltarTela } from "@/lib/voltar";
import { useEtapaNaUrl } from "@/lib/familia/useEtapaNaUrl";

// "Devolver o que é de {{apelido}}" (briefing M6, C7; fila N13, T08). Três telas: o que você faz hoje, uma
// escolha com 4 perguntas (qualquer "Não" pede outra; o quarto "Não" sugere um psicólogo parceiro) e o
// aviso com calma. Salvar conclui o item do módulo 6. Voltar aqui abre a escolha já preenchida.
//
// [PENDÊNCIA DO FUNDADOR] Texto de erro ao salvar: não está na especificação. Por ora o botão só volta a
// ficar disponível.

type Lido = { apelido: string; problemas: string[] };
type Tela = 1 | 2 | 3 | "salvo";

export function DevolverCliente() {
  const router = useRouter();
  const buscar = useSearchParams();
  const [dados, setDados] = useState<Lido | null>(null);
  const [atual, setAtual] = useState<(Devolver & { id: string }) | null>(null);
  const { etapa: tela, irPara, trocar, concluir, voltar: voltarEtapa, podeVoltar } = useEtapaNaUrl<Tela>(1, () => null);
  const [marcados, setMarcados] = useState<string[]>([]);
  const [outro, setOutro] = useState("");
  const [escolhido, setEscolhido] = useState<string | null>(null);
  const [respostas, setRespostas] = useState<Array<boolean | null>>([null, null, null, null]);
  const [frase, setFrase] = useState("");
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    (async () => {
      const resposta = await chamarApi("/api/familia/diagnostico");
      if (!resposta || resposta.status === 401) return router.replace("/familia/entrar");
      if (resposta.status === 404) return router.replace("/familia/diagnostico");
      if (!resposta.ok) return;
      const lido = (await resposta.json()) as Lido;
      const guardado = await chamarApi("/api/familia/devolver").then(async (r) => (r?.ok ? ((await r.json()) as { devolver: (Devolver & { id: string }) | null }).devolver : null));
      // "Ver e editar" abre a escolha já feita, direto no aviso. "Escolher outra" começa do zero.
      if (guardado && buscar.get("nova") !== "1") {
        setAtual(guardado);
        setMarcados([guardado.item]);
        setOutro(guardado.item_outro ?? "");
        setEscolhido(guardado.item);
        setRespostas([true, true, true, true]);
        setFrase(guardado.frase);
        trocar(3);
      }
      setDados(lido);
    })();
  }, [router, buscar, trocar]);

  if (!dados) return <EsqueletoFamilia />;

  const t = (texto: string) => aplicarApelido(texto, dados.apelido);
  const chips = chipsOrdenados(dados.problemas);
  const tudoSim = respostas.every((resposta) => resposta === true);
  const algumNao = respostas.some((resposta) => resposta === false);
  const quartoNao = respostas[3] === false;
  const marcadosValidos = marcados.filter((id) => id !== "outro" || outro.trim());

  function alternar(id: string) {
    setMarcados(marcados.includes(id) ? marcados.filter((item) => item !== id) : [...marcados, id]);
  }

  function voltar() {
    if (podeVoltar) return voltarEtapa();
    if (tela === 2) return trocar(1);
    if (tela === 3 && !atual) return trocar(2);
    voltarTela(router, "/familia/programa/modulo/6");
  }

  function escolherOutra() {
    setEscolhido(null);
    setRespostas([null, null, null, null]);
  }

  async function salvar() {
    if (!escolhido) return;
    setSalvando(true);
    const resposta = await chamarApi("/api/familia/devolver", {
      method: "POST",
      body: JSON.stringify({ id: atual?.id, dados: { item: escolhido, item_outro: escolhido === "outro" ? outro : null, frase } }),
    });
    setSalvando(false);
    if (!resposta?.ok) return;
    // Só o evento, nunca o texto.
    track("devolver_salvo", { item: escolhido });
    concluir("salvo");
  }

  const topo = (
    <div className="familia-pergunta-topo">
      <button className="familia-voltar" type="button" aria-label="Voltar" onClick={voltar}>
        <GlifoArrowBack size={24} />
      </button>
    </div>
  );

  // ===== Tela 1: o que você faz hoje =====
  if (tela === 1) {
    return (
      <section className="familia-pergunta">
        {topo}
        <header className="familia-titulo">
          <h1 className="header-large">{t(TEXTOS_DEVOLVER.titulo1)}</h1>
          <p className="text-large">{t(TEXTOS_DEVOLVER.intro)}</p>
        </header>
        <div className="familia-chips escala-chips" role="group" aria-label={t(TEXTOS_DEVOLVER.titulo1)}>
          {chips.map((chip) => (
            <Button key={chip.id} tamanho="small" redondo variante={marcados.includes(chip.id) ? "primary" : "secondary"} aria-pressed={marcados.includes(chip.id)} onClick={() => alternar(chip.id)}>
              {t(chip.rotulo)}
            </Button>
          ))}
          <Button tamanho="small" redondo variante={marcados.includes("outro") ? "primary" : "secondary"} aria-pressed={marcados.includes("outro")} onClick={() => alternar("outro")}>
            {TEXTOS_DEVOLVER.outro}
          </Button>
        </div>
        {marcados.includes("outro") && (
          <InputText id="devolver-outro" rotulo={TEXTOS_DEVOLVER.outroRotulo} value={outro} maxLength={MAXIMO_OUTRO_DEVOLVER} autoComplete="off" onChange={setOutro} />
        )}
        <Button tamanho="medium" larguraTotal disabled={marcadosValidos.length === 0} onClick={() => irPara(2)}>
          {TEXTOS_DEVOLVER.continuar}
        </Button>
      </section>
    );
  }

  // ===== Tela 2: escolher uma e passar pelas 4 perguntas =====
  if (tela === 2) {
    return (
      <section className="familia-pergunta">
        {topo}
        <header className="familia-titulo">
          <h1 className="header-large">{TEXTOS_DEVOLVER.qualPrimeiro}</h1>
        </header>
        <div className="familia-chips escala-chips" role="radiogroup" aria-label={TEXTOS_DEVOLVER.qualPrimeiro}>
          {marcadosValidos.map((id) => (
            <Button
              key={id}
              tamanho="small"
              redondo
              variante={escolhido === id ? "primary" : "secondary"}
              onClick={() => {
                setEscolhido(id);
                setRespostas([null, null, null, null]);
              }}
            >
              {t(id === "outro" ? outro : (CHIPS_DEVOLVER.find((chip) => chip.id === id)?.rotulo ?? id))}
            </Button>
          ))}
        </div>

        {escolhido &&
          PERGUNTAS_DEVOLVER.map((pergunta, indice) => (
            <div key={pergunta.titulo} className="familia-cartao">
              <p className="label-medium-medium">{pergunta.titulo}</p>
              <p className="text-medium-regular familia-texto-suave">{pergunta.ajuda}</p>
              <div className="familia-chips escala-chips" role="radiogroup" aria-label={pergunta.titulo}>
                {[true, false].map((valor) => (
                  <Button
                    key={String(valor)}
                    tamanho="small"
                    redondo
                    variante={respostas[indice] === valor ? "primary" : "secondary"}
                    onClick={() => setRespostas(respostas.map((resposta, i) => (i === indice ? valor : resposta)))}
                  >
                    {valor ? TEXTOS_DEVOLVER.sim : TEXTOS_DEVOLVER.nao}
                  </Button>
                ))}
              </div>
            </div>
          ))}

        {escolhido && algumNao && (
          <div className="familia-cartao familia-cartao-alerta">
            <p className="text-large">{TEXTOS_DEVOLVER.algumNao}</p>
            {quartoNao && <p className="text-large">{TEXTOS_DEVOLVER.medoDaReacao}</p>}
            <div className="familia-acoes">
              <Button variante="secondary" tamanho="small" onClick={escolherOutra}>
                {TEXTOS_DEVOLVER.escolherOutra}
              </Button>
              {quartoNao && (
                <Button variante="secondary" tamanho="small" href="/profissionais">
                  {TEXTOS_DEVOLVER.verPsicologo}
                </Button>
              )}
            </div>
          </div>
        )}

        {escolhido && tudoSim && (
          <Button
            tamanho="medium"
            larguraTotal
            onClick={() => {
              if (!frase) setFrase(fraseInicial(escolhido));
              irPara(3);
              focarCampo("devolver-frase");
            }}
          >
            {TEXTOS_DEVOLVER.vouDevolver}
          </Button>
        )}
      </section>
    );
  }

  // ===== Confirmação =====
  if (tela === "salvo") {
    return (
      <section className="familia-pergunta">
        <header className="familia-titulo">
          <h1 className="header-large">{TEXTOS_DEVOLVER.confirmacao}</h1>
        </header>
        <Button tamanho="medium" larguraTotal href="/familia/programa/modulo/6">
          {TEXTOS_DEVOLVER.voltar}
        </Button>
      </section>
    );
  }

  // ===== Tela 3: avisar com calma =====
  return (
    <section className="familia-pergunta">
      {topo}
      <header className="familia-titulo">
        <h1 className="header-large">{TEXTOS_DEVOLVER.titulo3}</h1>
        <p className="text-large">{t(TEXTOS_DEVOLVER.texto3)}</p>
      </header>
      {escolhido && <p className="label-small-medium familia-texto-suave">{t(rotuloDoItemDevolvido(escolhido, outro))}</p>}
      <div className="familia-chips escala-chips" role="group" aria-label={TEXTOS_DEVOLVER.titulo3}>
        {FRASES_AVISO.map((opcao) => (
          <Button
            key={opcao}
            tamanho="small"
            redondo
            variante="secondary"
            onClick={() => {
              setFrase(opcao);
              focarCampo("devolver-frase");
            }}
          >
            {opcao}
          </Button>
        ))}
      </div>
      <InputText id="devolver-frase" rotulo={TEXTOS_DEVOLVER.campoFrase} value={frase} maxLength={MAXIMO_FRASE_DEVOLVER} autoComplete="off" onChange={setFrase} />
      <div className="familia-cartao">
        <p className="text-large">{t(TEXTOS_DEVOLVER.depois)}</p>
      </div>
      <Button tamanho="medium" larguraTotal disabled={!frase.trim()} carregando={salvando} onClick={() => void salvar()}>
        {TEXTOS_DEVOLVER.salvar}
      </Button>
    </section>
  );
}
