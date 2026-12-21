"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { GlifoArrowBack } from "@/components/icons/glifos";
import { Accordion } from "@/components/ui/Accordion";
import { Button } from "@/components/ui/Button";
import { InputText } from "@/components/ui/InputText";
import { ProgressoPasso } from "@/components/ui/ProgressoPasso";
import { ActionButton } from "@/components/ui/ActionButton";
import { VoltarPrumo } from "@/components/prumo/VoltarPrumo";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import {
  MAXIMO_IDEIAS,
  MAXIMO_TEXTO_PROBLEMA,
  TEXTOS_PROBLEMA,
  TOTAL_PASSOS_PROBLEMA,
  type Problema,
} from "@/lib/familia/problema";
import { TEXTOS_CHECKIN } from "@/lib/prumo/checkin";
import { chamarApi } from "@/lib/prumo/auth-cliente";
import { HREF_PAINEL_PRUMO } from "@/lib/prumo/config";
import { abrirFerramenta } from "@/lib/prumo/ferramentas-cliente";
import { HREFS_PAINEL_PRUMO } from "@/lib/prumo/painel";
import { TEXTOS_VONTADE_PRUMO } from "@/lib/prumo/plano-vontade";
import { PASSOS_PROBLEMA_PRUMO, PROBLEMAS_EXEMPLO_PRUMO, TEXTOS_PENSAMENTO_PRUMO as P } from "@/lib/prumo/problema";
import { temTermoDeRisco } from "@/lib/prumo/risco";
import { recarregarSemGtm } from "@/lib/sem-medicao";

// Resolver um problema em 8 passos (fila docs/prumo/P2-P4-fila.md, P3-T13, itens 1 e 2), cópia de ProblemaCliente
// do Fôlego com os exemplos do Prumo. Com ?etapa=pensamento, só as duas perguntas do registro de pensamento.
// Nenhum texto vai para a IA nem para o Mixpanel.
//
// [PENDÊNCIA DO FUNDADOR] Texto de erro ao salvar: a fila não traz. Por ora o botão só volta a ficar disponível.

const ROTA = "/api/prumo/programa/problema";
const VOLTA = HREFS_PAINEL_PRUMO.modulo(6);

type Tela = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | "salvo" | "ver";

// A tela de escolher o problema também é um passo: "Passo 1 de 9" (os 8 passos de lib/familia/problema + ela).
const TOTAL_TELAS = TOTAL_PASSOS_PROBLEMA + 1;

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

export function ProblemaPrumo() {
  const pensamento = useSearchParams().get("etapa") === "pensamento";
  return pensamento ? <Pensamento /> : <Passos />;
}

function Passos() {
  const router = useRouter();
  const [lido, setLido] = useState(false);
  const [tela, setTela] = useState<Tela>(0);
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
    if (recarregarSemGtm()) return;
    let ativo = true;
    (async () => {
      const resposta = await abrirFerramenta(router, `${HREF_PAINEL_PRUMO}/problema`, ROTA);
      if (!resposta || !ativo) return;
      const { problema: guardado } = (await resposta.json()) as { problema: Problema | null };
      if (!ativo) return;
      // Com um plano salvo, abre o plano; "Resolver outro problema" começa do zero.
      if (guardado) {
        setSalvo(guardado);
        setTela("ver");
      }
      setLido(true);
    })();
    return () => {
      ativo = false;
    };
    // Só na abertura: o router não muda o que a leitura faz.
  }, []);

  if (!lido) return <EsqueletoFamilia />;

  const dias = proximosDias();
  const quando = dia !== null && hora !== null ? (() => {
    const data = new Date(dias[dia].data);
    data.setHours(hora, 0, 0, 0);
    return data.toISOString();
  })() : null;

  function voltar() {
    if (typeof tela === "number" && tela > 0) return setTela((tela - 1) as Tela);
    router.push(VOLTA);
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
    const resposta = await chamarApi(ROTA, { method: "POST", body: JSON.stringify({ dados }) }).catch(() => null);
    setSalvando(false);
    if (!resposta?.ok) return;
    setSalvo(dados);
    setTela("salvo");
  }

  // Topo de toda tela de passos, como no check-in: voltar, barra e "Passo n de N".
  const topo = (
    <>
      <div className="familia-pergunta-topo">
        <button className="familia-voltar" type="button" aria-label="Voltar" onClick={voltar}>
          <GlifoArrowBack size={24} />
        </button>
      </div>
      {typeof tela === "number" && (
        <ProgressoPasso atual={tela + 1} total={TOTAL_TELAS} />
      )}
    </>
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
        <VoltarPrumo href={VOLTA} rotulo={TEXTOS_PROBLEMA.confirmacaoVoltar} />
        <header className="familia-titulo">
          <h1 className="header-large">{TEXTOS_PROBLEMA.planoTitulo}</h1>
        </header>
        {salvo && cartaoDoPlano(salvo)}
        <div className="familia-acoes">
          <Button tamanho="medium" larguraTotal href={VOLTA}>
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
              setTela(0);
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
          {PROBLEMAS_EXEMPLO_PRUMO.map((exemplo) => (
            <Button key={exemplo} tamanho="small" redondo variante={problema === exemplo ? "primary" : "secondary"} onClick={() => setProblema(exemplo)}>
              {exemplo}
            </Button>
          ))}
        </div>
        <InputText id="problema-proprio" rotulo={TEXTOS_PROBLEMA.campoProprio} value={problema} maxLength={MAXIMO_TEXTO_PROBLEMA} autoComplete="off" onChange={setProblema} />
        <Button tamanho="medium" larguraTotal disabled={!problema.trim()} onClick={() => setTela(1)}>
          {TEXTOS_PROBLEMA.continuar}
        </Button>
      </section>
    );
  }

  // ===== Telas 1 a 8 =====
  const passo = PASSOS_PROBLEMA_PRUMO[tela - 1];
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
    setTela((Number(tela) + 1) as Tela);
  }

  return (
    <section className="familia-pergunta">
      {topo}
      <header className="familia-titulo">
        <h1 className="header-large">{passo.titulo}</h1>
        <p className="text-large">{passo.pergunta}</p>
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
            <li key={linha}>{linha}</li>
          ))}
        </ul>
      </Accordion>

      <div className="familia-acoes">
        {tela === 2 && novaIdeia.trim() ? (
          // Com uma ideia escrita, o botão único é o de adicionar; depois dela, volta a ser "Continuar".
          <Button tamanho="medium" larguraTotal disabled={ideias.includes(novaIdeia.replace(/\s+/g, " ").trim()) || ideias.length >= MAXIMO_IDEIAS} onClick={adicionarIdeia}>
            {TEXTOS_PROBLEMA.adicionarIdeia}
          </Button>
        ) : tela < 8 ? (
          <Button tamanho="medium" larguraTotal disabled={!podeContinuar} onClick={avancar}>
            {TEXTOS_PROBLEMA.continuar}
          </Button>
        ) : (
          <Button tamanho="medium" larguraTotal carregando={salvando} onClick={() => void salvar()}>
            {TEXTOS_PROBLEMA.salvar}
          </Button>
        )}
        {(tela === 5 || tela === 6) && (
          <Button
            variante="transparent"
            tamanho="medium"
            larguraTotal
            onClick={() => {
              // Pular não guarda nada daquela pergunta.
              if (tela === 5) setRisco("");
              else setPlanoB("");
              avancar();
            }}
          >
            {TEXTOS_CHECKIN.pular}
          </Button>
        )}
      </div>
    </section>
  );
}

// Registro de pensamento (módulo 6). Termo de risco: mostra 188 e 192 e salva mesmo assim.
function Pensamento() {
  const router = useRouter();
  const [lido, setLido] = useState(false);
  const [pensamento, setPensamento] = useState("");
  const [resposta, setResposta] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [salvo, setSalvo] = useState(false);

  useEffect(() => {
    if (recarregarSemGtm()) return;
    let ativo = true;
    (async () => {
      const aberta = await abrirFerramenta(router, `${HREF_PAINEL_PRUMO}/problema?etapa=pensamento`, ROTA);
      if (aberta && ativo) setLido(true);
    })();
    return () => {
      ativo = false;
    };
    // Só na abertura.
  }, []);

  if (!lido) return <EsqueletoFamilia />;

  const risco = salvo && [pensamento, resposta].some(temTermoDeRisco);

  async function salvar() {
    setSalvando(true);
    const gravado = await chamarApi(ROTA, { method: "POST", body: JSON.stringify({ pensamento: { pensamento, resposta } }) }).catch(() => null);
    setSalvando(false);
    if (gravado?.ok) setSalvo(true);
  }

  function escrever(definir: (valor: string) => void) {
    return (valor: string) => {
      definir(valor);
      setSalvo(false);
    };
  }

  return (
    <section className="familia-pergunta">
      <div className="familia-pergunta-topo">
        <button className="familia-voltar" type="button" aria-label="Voltar" onClick={() => router.push(VOLTA)}>
          <GlifoArrowBack size={24} />
        </button>
      </div>
      <h1 className="header-large">{P.titulo}</h1>
      <InputText id="pensamento" rotulo={P.pensamento} value={pensamento} maxLength={MAXIMO_TEXTO_PROBLEMA} autoComplete="off" onChange={escrever(setPensamento)} />
      <InputText id="pensamento-resposta" rotulo={P.resposta} value={resposta} maxLength={MAXIMO_TEXTO_PROBLEMA} autoComplete="off" onChange={escrever(setResposta)} />
      {risco && (
        <div className="familia-cartao familia-cartao-alerta">
          <div className="familia-acoes">
            <ActionButton label={TEXTOS_VONTADE_PRUMO.ligar188} icon="phone" href="tel:188" />
            <ActionButton label={TEXTOS_VONTADE_PRUMO.ligar192} icon="phone" href="tel:192" />
          </div>
        </div>
      )}
      {salvo ? (
        <Button tamanho="medium" larguraTotal href={VOLTA}>
          {TEXTOS_PROBLEMA.confirmacaoVoltar}
        </Button>
      ) : (
        <Button tamanho="medium" larguraTotal disabled={!pensamento.trim() || !resposta.trim()} carregando={salvando} onClick={() => void salvar()}>
          {P.salvar}
        </Button>
      )}
    </section>
  );
}
