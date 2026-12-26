"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { GlifoArrowBack } from "@/components/icons/glifos";
import { Accordion } from "@/components/ui/Accordion";
import { Button } from "@/components/ui/Button";
import { InputText } from "@/components/ui/InputText";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { chamarApi } from "@/lib/familia/auth-cliente";
import { aplicarApelido } from "@/lib/familia/diagnostico";
import {
  MAXIMO_IDEIAS,
  MAXIMO_TEXTO_PROBLEMA,
  PASSOS_PROBLEMA,
  PROBLEMAS_EXEMPLO,
  TEXTOS_PROBLEMA,
  TOTAL_PASSOS_PROBLEMA,
  type Problema,
} from "@/lib/familia/problema";
import { track } from "@/lib/mixpanel";
import { voltarTela } from "@/lib/voltar";
import { useEtapaNaUrl } from "@/lib/familia/useEtapaNaUrl";

// "Resolver um problema em 8 passos" (briefing M6, C8; fila N13, T08). Um passo por tela, com a barra
// "Passo X de 8" e o card "Ver o exemplo", que segue o mesmo problema do início ao fim. O passo 8 (avaliar
// depois) aparece no fim como parte do plano e volta como pergunta no check-in. Pode ser feito quantas
// vezes a pessoa quiser. Salvar conclui o item do módulo 6.
//
// [PENDÊNCIA DO FUNDADOR] Texto de erro ao salvar: não está na especificação. Por ora o botão só volta a
// ficar disponível.

type Tela = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | "salvo" | "ver";

const HORAS = [8, 12, 18, 20, 22];

// Os próximos 7 dias, de hoje em diante, com o nome do dia.
function proximosDias() {
  const base = new Date();
  base.setHours(0, 0, 0, 0);
  return Array.from({ length: 7 }, (_, indice) => {
    const dia = new Date(base);
    dia.setDate(base.getDate() + indice);
    const nome = indice === 0 ? "Hoje" : indice === 1 ? "Amanhã" : dia.toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit" });
    return { data: dia, rotulo: nome };
  });
}

function rotuloQuando(iso: string | null) {
  if (!iso) return "";
  return new Date(iso).toLocaleString("pt-BR", { weekday: "long", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}

export function ProblemaCliente() {
  const router = useRouter();
  const buscar = useSearchParams();
  const [apelido, setApelido] = useState<string | null>(null);
  const { etapa: tela, irPara, trocar, concluir, voltar: voltarEtapa, podeVoltar } = useEtapaNaUrl<Tela>(0, () => null);
  const [problema, setProblema] = useState("");
  const [ideias, setIdeias] = useState<string[]>([]);
  const [novaIdeia, setNovaIdeia] = useState("");
  const [riscadas, setRiscadas] = useState<string[]>([]);
  const [escolhida, setEscolhida] = useState("");
  const [risco, setRisco] = useState("");
  const [planoB, setPlanoB] = useState("");
  const [dia, setDia] = useState<number | null>(null);
  const [hora, setHora] = useState<number | null>(null);
  const [salvo, setSalvo] = useState<Problema | null>(null);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    (async () => {
      const resposta = await chamarApi("/api/familia/diagnostico");
      if (!resposta || resposta.status === 401) return router.replace("/familia/entrar");
      if (resposta.status === 404) return router.replace("/familia/diagnostico");
      if (!resposta.ok) return;
      const lido = (await resposta.json()) as { apelido: string };
      const guardado = await chamarApi("/api/familia/problema").then(async (r) => (r?.ok ? ((await r.json()) as { problema: Problema | null }).problema : null));
      // "Ver meu plano" abre o último plano; "Resolver outro problema" (?novo=1) começa do zero.
      if (guardado && buscar.get("novo") !== "1") {
        setSalvo(guardado);
        trocar("ver");
      }
      setApelido(lido.apelido);
    })();
  }, [router, buscar, trocar]);

  if (apelido === null) return <EsqueletoFamilia />;

  const t = (texto: string) => aplicarApelido(texto, apelido);
  const dias = proximosDias();
  const quando = dia !== null && hora !== null ? (() => {
    const data = new Date(dias[dia].data);
    data.setHours(hora, 0, 0, 0);
    return data.toISOString();
  })() : null;

  function voltar() {
    if (podeVoltar) return voltarEtapa();
    if (typeof tela === "number" && tela > 0) return trocar((tela - 1) as Tela);
    voltarTela(router, "/familia/programa/modulo/6");
  }

  function adicionarIdeia() {
    const texto = novaIdeia.replace(/\s+/g, " ").trim();
    if (!texto || ideias.includes(texto) || ideias.length >= MAXIMO_IDEIAS) return;
    setIdeias([...ideias, texto]);
    setNovaIdeia("");
  }

  async function salvar() {
    setSalvando(true);
    const dados: Problema = { problema, ideias, riscadas, escolhida, risco, plano_b: planoB, quando };
    const resposta = await chamarApi("/api/familia/problema", { method: "POST", body: JSON.stringify({ dados }) });
    setSalvando(false);
    if (!resposta?.ok) return;
    // Só o evento, nunca o texto.
    track("problema_8_passos_salvo");
    setSalvo(dados);
    concluir("salvo");
  }

  const topo = (
    <div className="familia-pergunta-topo">
      <button className="familia-voltar" type="button" aria-label="Voltar" onClick={voltar}>
        <GlifoArrowBack size={24} />
      </button>
    </div>
  );

  const cartaoDoPlano = (plano: Problema) => (
    <div className="familia-cartao">
      <h2 className="header-small">{TEXTOS_PROBLEMA.planoTitulo}</h2>
      <p className="text-large">
        <strong>{TEXTOS_PROBLEMA.planoProblema}:</strong> {plano.problema}
      </p>
      <p className="text-large">
        <strong>{TEXTOS_PROBLEMA.planoIdeia}:</strong> {plano.escolhida}
      </p>
      {plano.plano_b && (
        <p className="text-large">
          <strong>{TEXTOS_PROBLEMA.planoB}:</strong> {plano.plano_b}
        </p>
      )}
      {plano.quando && (
        <p className="text-large">
          <strong>{TEXTOS_PROBLEMA.planoQuando}:</strong> {rotuloQuando(plano.quando)}
        </p>
      )}
    </div>
  );

  // ===== Confirmação e "Ver meu plano" =====
  if (tela === "salvo" || tela === "ver") {
    return (
      <section className="familia-pergunta">
        <header className="familia-titulo">
          <h1 className="header-large">{TEXTOS_PROBLEMA.planoTitulo}</h1>
        </header>
        {salvo && cartaoDoPlano(salvo)}
        <div className="familia-acoes">
          <Button tamanho="medium" larguraTotal href="/familia/programa/modulo/6">
            {TEXTOS_PROBLEMA.confirmacaoVoltar}
          </Button>
          <Button
            variante="secondary"
            tamanho="medium"
            larguraTotal
            onClick={() => {
              setProblema("");
              setIdeias([]);
              setRiscadas([]);
              setEscolhida("");
              setRisco("");
              setPlanoB("");
              setDia(null);
              setHora(null);
              setSalvo(null);
              irPara(0);
            }}
          >
            {TEXTOS_PROBLEMA.resolverOutro}
          </Button>
        </div>
      </section>
    );
  }

  // ===== Tela 0: escolher o problema =====
  if (tela === 0) {
    return (
      <section className="familia-pergunta">
        {topo}
        <header className="familia-titulo">
          <h1 className="header-large">{TEXTOS_PROBLEMA.titulo0}</h1>
          <p className="text-large">{TEXTOS_PROBLEMA.texto0}</p>
        </header>
        <div className="familia-chips escala-chips" role="group" aria-label={TEXTOS_PROBLEMA.titulo0}>
          {PROBLEMAS_EXEMPLO.map((exemplo) => (
            <Button key={exemplo} tamanho="small" redondo variante={problema === t(exemplo) ? "primary" : "secondary"} onClick={() => setProblema(t(exemplo))}>
              {t(exemplo)}
            </Button>
          ))}
        </div>
        <InputText id="problema-proprio" rotulo={TEXTOS_PROBLEMA.campoProprio} value={problema} maxLength={MAXIMO_TEXTO_PROBLEMA} autoComplete="off" onChange={setProblema} />
        <Button tamanho="medium" larguraTotal disabled={!problema.trim()} onClick={() => irPara(1)}>
          {TEXTOS_PROBLEMA.continuar}
        </Button>
      </section>
    );
  }

  // ===== Telas 1 a 8 =====
  const passo = PASSOS_PROBLEMA[tela - 1];
  const livres = ideias.filter((ideia) => !riscadas.includes(ideia));

  const podeContinuar =
    tela === 2
      ? ideias.length > 0
      : tela === 3
        ? livres.length > 0
        : tela === 4
          ? Boolean(escolhida)
          : tela === 7
            ? quando !== null
            : tela === 1
              ? Boolean(problema.trim())
              : true;

  function avancar() {
    if (tela === 3 && escolhida && riscadas.includes(escolhida)) setEscolhida("");
    irPara((Number(tela) + 1) as Tela);
  }

  return (
    <section className="familia-pergunta">
      {topo}
      <div className="familia-titulo">
        <ProgressBar atual={tela} total={TOTAL_PASSOS_PROBLEMA} rotulo={TEXTOS_PROBLEMA.passo(tela)} />
        <p className="label-small-medium familia-texto-suave">{TEXTOS_PROBLEMA.passo(tela)}</p>
      </div>
      <header className="familia-titulo">
        <h1 className="header-large">{passo.titulo}</h1>
        <p className="text-large">{t(passo.pergunta)}</p>
        {passo.dica && <p className="text-medium-regular familia-texto-suave">{passo.dica}</p>}
      </header>

      {tela === 1 && <InputText id="problema-parte" rotulo={TEXTOS_PROBLEMA.campoResposta} value={problema} maxLength={MAXIMO_TEXTO_PROBLEMA} autoComplete="off" onChange={setProblema} />}

      {tela === 2 && (
        <>
          <InputText
            id="problema-ideia"
            rotulo={TEXTOS_PROBLEMA.campoResposta}
            value={novaIdeia}
            maxLength={MAXIMO_TEXTO_PROBLEMA}
            autoComplete="off"
            enterKeyHint="done"
            onChange={setNovaIdeia}
            onKeyDown={(evento) => {
              if (evento.key === "Enter") {
                evento.preventDefault();
                adicionarIdeia();
              }
            }}
          />
          <Button variante="secondary" tamanho="small" disabled={!novaIdeia.trim()} onClick={adicionarIdeia}>
            {TEXTOS_PROBLEMA.adicionarIdeia}
          </Button>
          {ideias.length > 0 && (
            <ul className="familia-lista text-large">
              {ideias.map((ideia) => (
                <li key={ideia}>{ideia}</li>
              ))}
            </ul>
          )}
        </>
      )}

      {tela === 3 && (
        <div className="familia-chips escala-chips" role="group" aria-label={passo.pergunta}>
          {ideias.map((ideia) => (
            <Button
              key={ideia}
              tamanho="small"
              redondo
              variante={riscadas.includes(ideia) ? "transparent" : "secondary"}
              aria-pressed={riscadas.includes(ideia)}
              onClick={() => setRiscadas(riscadas.includes(ideia) ? riscadas.filter((item) => item !== ideia) : [...riscadas, ideia])}
            >
              {riscadas.includes(ideia) ? <s>{ideia}</s> : ideia}
            </Button>
          ))}
        </div>
      )}

      {tela === 4 && (
        <div className="familia-chips escala-chips" role="radiogroup" aria-label={passo.pergunta}>
          {livres.map((ideia) => (
            <Button key={ideia} tamanho="small" redondo variante={escolhida === ideia ? "primary" : "secondary"} onClick={() => setEscolhida(ideia)}>
              {ideia}
            </Button>
          ))}
        </div>
      )}

      {tela === 5 && <InputText id="problema-risco" rotulo={TEXTOS_PROBLEMA.campoResposta} value={risco} maxLength={MAXIMO_TEXTO_PROBLEMA} autoComplete="off" onChange={setRisco} />}
      {tela === 6 && <InputText id="problema-planob" rotulo={TEXTOS_PROBLEMA.campoResposta} value={planoB} maxLength={MAXIMO_TEXTO_PROBLEMA} autoComplete="off" onChange={setPlanoB} />}

      {tela === 7 && (
        <>
          <div className="familia-chips escala-chips" role="radiogroup" aria-label="Dia">
            {dias.map((opcao, indice) => (
              <Button key={opcao.rotulo} tamanho="small" redondo variante={dia === indice ? "primary" : "secondary"} onClick={() => setDia(indice)}>
                {opcao.rotulo}
              </Button>
            ))}
          </div>
          <div className="familia-chips escala-chips" role="radiogroup" aria-label="Hora">
            {HORAS.map((opcao) => (
              <Button key={opcao} tamanho="small" redondo variante={hora === opcao ? "primary" : "secondary"} onClick={() => setHora(opcao)}>
                {`${opcao}h`}
              </Button>
            ))}
          </div>
        </>
      )}

      {tela === 8 && (
        <>
          {cartaoDoPlano({ problema, ideias, riscadas, escolhida, risco, plano_b: planoB, quando })}
        </>
      )}

      <Accordion titulo={TEXTOS_PROBLEMA.verExemplo}>
        <ul className="familia-lista text-large">
          {passo.exemplo.map((linha) => (
            <li key={linha}>{t(linha)}</li>
          ))}
        </ul>
      </Accordion>

      {tela < 8 ? (
        <Button tamanho="medium" larguraTotal disabled={!podeContinuar} onClick={avancar}>
          {TEXTOS_PROBLEMA.continuar}
        </Button>
      ) : (
        <Button tamanho="medium" larguraTotal carregando={salvando} onClick={() => void salvar()}>
          {TEXTOS_PROBLEMA.salvar}
        </Button>
      )}
    </section>
  );
}
