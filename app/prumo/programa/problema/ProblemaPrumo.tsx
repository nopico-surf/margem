"use client";

import { useVoltaExercicio } from "@/lib/prumo/volta-exercicio";
import { PainelInferior } from "@/components/ui/PainelInferior";
import { TEXTOS_CONCLUIDO_PRUMO } from "@/lib/prumo/concluido";
import { useAbaConcluida } from "@/lib/prumo/use-aba-concluida";
import { useEtapaNaUrl } from "@/lib/familia/useEtapaNaUrl";
import { useRascunho } from "@/lib/prumo/rascunho";
import { voltarTela } from "@/lib/voltar";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Accordion } from "@/components/ui/Accordion";
import { Button } from "@/components/ui/Button";
import { ExemplosTocaveis } from "@/components/ui/ExemplosTocaveis";
import { InputText } from "@/components/ui/InputText";
import { TopoComProgresso } from "@/components/prumo/TopoComProgresso";
import { ActionButton } from "@/components/ui/ActionButton";
import { VoltarPrumo } from "@/components/prumo/VoltarPrumo";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import {
  MAXIMO_IDEIAS,
  MAXIMO_TEXTO_PROBLEMA,
  TOTAL_PASSOS_PROBLEMA,
  type Problema,
} from "@/lib/familia/problema";
import { TEXTOS_CHECKIN } from "@/lib/prumo/checkin";
import { chamarApi } from "@/lib/prumo/auth-cliente";
import { HREF_PAINEL_PRUMO } from "@/lib/prumo/config";
import { abrirFerramenta } from "@/lib/prumo/ferramentas-cliente";
import { HREFS_PAINEL_PRUMO, TEXTOS_PAINEL_PRUMO } from "@/lib/prumo/painel";
import { TEXTOS_VONTADE_PRUMO } from "@/lib/prumo/plano-vontade";
import {
  agruparPensamentos,
  AVALIACOES_PROBLEMA_PRUMO,
  COMECOS_DE_RESPOSTA_PRUMO,
  RESPOSTAS_SUGERIDAS_PRUMO,
  PASSOS_PROBLEMA_PRUMO,
  PENSAMENTOS_COMUNS_PRUMO,
  PROBLEMAS_EXEMPLO_PRUMO,
  TEXTOS_PENSAMENTO_PRUMO as P,
  TEXTOS_PROBLEMA_PRUMO as TEXTOS_PROBLEMA,
  type PensamentoSalvo,
} from "@/lib/prumo/problema";
import { temTermoDeRisco } from "@/lib/prumo/risco";
import { recarregarSemGtm } from "@/lib/sem-medicao";

// Resolver um problema em 8 passos (fila docs/prumo/P2-P4-fila.md, P3-T13, itens 1 e 2), cópia de ProblemaCliente
// do Fôlego com os exemplos do Prumo. Com ?etapa=pensamento, só as duas perguntas do registro de pensamento.
// Nenhum texto vai para a IA nem para o Mixpanel.
//
// [PENDÊNCIA DO FUNDADOR] Texto de erro ao salvar: a fila não traz. Por ora o botão só volta a ficar disponível.

const ROTA = "/api/prumo/programa/problema";
const VOLTA = HREFS_PAINEL_PRUMO.semana(6);

type Tela = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | "salvo" | "ver";

// A tela de escolher o problema também é um passo: "Passo 1 de 9" (os 8 passos de lib/familia/problema + ela).
const TOTAL_TELAS = TOTAL_PASSOS_PROBLEMA + 1;

const HORAS = [8, 12, 18, 20, 22];

// Os passos com campo de texto: o exemplo vira botão. Nos outros, continua em "Ver um exemplo".
const CAMPO_DO_PASSO: Partial<Record<number, string>> = { 1: "problema-parte", 2: "problema-ideia", 5: "problema-risco", 6: "problema-planob" };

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

type Rascunho = {
  tela: number;
  problema: string;
  ideias: string[];
  novaIdeia: string;
  riscadas: string[];
  escolhida: string;
  risco: string;
  planoB: string;
  data: string | null;
  hora: number | null;
};

export function ProblemaPrumo() {
  const pensamento = useSearchParams().get("etapa") === "pensamento";
  return pensamento ? <Pensamento /> : <Passos />;
}

function Passos() {
  const router = useRouter();
  const [lido, setLido] = useState(false);
  const { etapa: tela, irPara, trocar, concluir, voltar: voltarEtapa, podeVoltar, retomar } = useEtapaNaUrl<Tela>(0, () => null, true);
  const rascunho = useRascunho<Rascunho>("problema");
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
  const aba = useAbaConcluida();
  const volta = useVoltaExercicio(tela === "salvo" || tela === "ver");
  const [salvando, setSalvando] = useState(false);
  const [naoSalvou, setNaoSalvou] = useState(false);

  useEffect(() => {
    if (recarregarSemGtm()) return;
    let ativo = true;
    (async () => {
      const resposta = await abrirFerramenta(router, `${HREF_PAINEL_PRUMO}/problema`, ROTA);
      if (!resposta || !ativo) return;
      const { problema: guardado } = (await resposta.json()) as { problema: Problema | null };
      const emAndamento = (await rascunho.ler())?.dados;
      if (!ativo) return;
      if (guardado) setSalvo(guardado);
      if (emAndamento) {
        const r = emAndamento;
        setProblema(r.problema);
        setIdeias(r.ideias);
        setNovaIdeia(r.novaIdeia);
        setRiscadas(r.riscadas);
        setEscolhida(r.escolhida);
        setRisco(r.risco);
        setPlanoB(r.planoB);
        // O dia é guardado como data: o índice de "Hoje, Amanhã..." muda de um dia para o outro.
        const posicao = proximosDias().findIndex((item) => item.data.toISOString() === r.data);
        setDia(posicao < 0 ? null : posicao);
        setHora(r.hora);
        const ate = posicao < 0 && r.tela > 7 ? 7 : r.tela;
        retomar(Array.from({ length: ate + 1 }, (_, indice) => indice as Tela));
      } else {
        // Com um plano salvo, abre o plano; "Resolver outro problema" começa do zero.
        trocar(guardado ? "ver" : 0);
      }
      setLido(true);
    })();
    return () => {
      ativo = false;
    };
    // Só na abertura: o router não muda o que a leitura faz.
  }, []);

  useEffect(() => {
    if (!lido) return;
    if (typeof tela !== "number") return rascunho.apagar();
    const data = dia === null ? null : proximosDias()[dia].data.toISOString();
    rascunho.guardar({ tela, problema, ideias, novaIdeia, riscadas, escolhida, risco, planoB, data, hora });
  }, [lido, tela, problema, ideias, novaIdeia, riscadas, escolhida, risco, planoB, dia, hora]);

  if (!lido) return <EsqueletoFamilia />;

  const dias = proximosDias();
  const quando = dia !== null && hora !== null ? (() => {
    const data = new Date(dias[dia].data);
    data.setHours(hora, 0, 0, 0);
    return data.toISOString();
  })() : null;

  function voltar() {
    if (typeof tela === "number" && tela > 0) return podeVoltar ? voltarEtapa() : trocar((tela - 1) as Tela);
    voltarTela(router, VOLTA);
  }

  function adicionarIdeia() {
    const texto = novaIdeia.replace(/\s+/g, " ").trim();
    if (!texto || ideias.includes(texto) || ideias.length >= MAXIMO_IDEIAS) return;
    setIdeias([...ideias, texto]);
    setNovaIdeia("");
  }

  async function salvar() {
    setSalvando(true);
    setNaoSalvou(false);
    const dados: Problema = { problema, ideias, riscadas, escolhida, risco, plano_b: planoB, quando };
    const resposta = await chamarApi(ROTA, { method: "POST", body: JSON.stringify({ dados }) }).catch(() => null);
    setSalvando(false);
    if (!resposta?.ok) return setNaoSalvou(true);
    setSalvo(dados);
    aba.abrir();
    concluir("salvo");
  }

  async function avaliar(avaliacao: string) {
    if (!salvo) return;
    setNaoSalvou(false);
    // O plano recém-salvo ainda não tem id: lê de volta antes de avaliar.
    let id = salvo.id;
    if (!id) {
      const lido = await chamarApi(ROTA).catch(() => null);
      if (lido?.ok) id = ((await lido.json()) as { problema: Problema | null }).problema?.id;
    }
    const resposta = id ? await chamarApi(ROTA, { method: "PATCH", body: JSON.stringify({ id, avaliacao }) }).catch(() => null) : null;
    if (!resposta?.ok) return setNaoSalvou(true);
    setSalvo({ ...salvo, id, avaliacao });
  }

  // Topo de toda tela de passos, como no check-in: voltar, barra e "Passo n de N".
  const topo = (
    <TopoComProgresso
      onVoltar={voltar}
      rotuloVoltar="Voltar"
      atual={typeof tela === "number" ? tela + 1 : undefined}
      total={typeof tela === "number" ? TOTAL_TELAS : undefined}
    />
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
        {salvo && (
          <div className="familia-secao">
            <p className="label-medium-medium">{TEXTOS_PROBLEMA.comoFoi}</p>
            <div className="familia-chips" role="radiogroup" aria-label={TEXTOS_PROBLEMA.comoFoi}>
              {AVALIACOES_PROBLEMA_PRUMO.map((opcao) => (
                <Button key={opcao} tamanho="small" redondo variante={salvo.avaliacao === opcao ? "primary" : "secondary"} onClick={() => void avaliar(opcao)}>
                  {opcao}
                </Button>
              ))}
            </div>
            {naoSalvou && (
              <p className="text-small-regular familia-erro" role="alert">
                {TEXTOS_PAINEL_PRUMO.falhaAoSalvar}
              </p>
            )}
          </div>
        )}
        <div className="familia-acoes">
          {volta?.() ?? (
            <Button tamanho="medium" larguraTotal href={VOLTA}>
              {TEXTOS_PROBLEMA.confirmacaoVoltar}
            </Button>
          )}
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
              trocar(0);
            }}
          >
            {TEXTOS_PROBLEMA.resolverOutro}
          </Button>
        </div>
        <PainelInferior botoes={volta?.()} variante="concluido" visivel={aba.aberta} {...TEXTOS_CONCLUIDO_PRUMO.problema} rotuloIr={TEXTOS_PROBLEMA.confirmacaoVoltar} hrefIr={VOLTA} onFechar={aba.fechar} />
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
        <ExemplosTocaveis exemplos={PROBLEMAS_EXEMPLO_PRUMO} valor={problema} idCampo="problema-proprio" rotulo={TEXTOS_PROBLEMA.titulo0} onEscolher={setProblema} />
        <InputText id="problema-proprio" rotulo={TEXTOS_PROBLEMA.campoProprio} value={problema} maxLength={MAXIMO_TEXTO_PROBLEMA} autoComplete="off" onChange={setProblema} />
        <Button tamanho="medium" larguraTotal disabled={!problema.trim()} onClick={() => irPara(1)}>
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

  // No passo 2 o exemplo entra na lista (sem repetir); nos outros, substitui o texto do campo.
  function escolherExemplo(exemplo: string) {
    if (tela === 1) setProblema(exemplo);
    else if (tela === 5) setRisco(exemplo);
    else if (tela === 6) setPlanoB(exemplo);
    else if (!ideias.includes(exemplo) && ideias.length < MAXIMO_IDEIAS) setIdeias([...ideias, exemplo]);
  }

  const idCampo = CAMPO_DO_PASSO[Number(tela)];

  function avancar() {
    if (tela === 3 && escolhida && riscadas.includes(escolhida)) setEscolhida("");
    irPara((Number(tela) + 1) as Tela);
  }

  return (
    <section className="familia-pergunta">
      {topo}
      <header className="familia-titulo">
        <h1 className="header-large">{passo.titulo}</h1>
        <p className="text-large">{passo.pergunta}</p>
        {passo.dica && <p className="text-medium-regular familia-texto-suave">{passo.dica}</p>}
      </header>

      {idCampo && (
        <>
          <p className="text-medium-regular familia-texto-suave">{TEXTOS_PROBLEMA.toqueExemplo}</p>
          <ExemplosTocaveis
            exemplos={passo.exemplo}
            valor={tela === 1 ? problema : tela === 2 ? ideias : tela === 5 ? risco : planoB}
            idCampo={idCampo}
            rotulo={passo.titulo}
            onEscolher={escolherExemplo}
          />
        </>
      )}

      {tela === 1 && <InputText id="problema-parte" rotulo={TEXTOS_PROBLEMA.campos[1]} value={problema} maxLength={MAXIMO_TEXTO_PROBLEMA} autoComplete="off" onChange={setProblema} />}

      {tela === 2 && (
        <>
          <InputText
            id="problema-ideia"
            rotulo={TEXTOS_PROBLEMA.campos[2]}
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
        <div className="familia-chips escala-chips" role="group" aria-label={passo.titulo}>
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
        <div className="familia-chips escala-chips" role="radiogroup" aria-label={passo.titulo}>
          {livres.map((ideia) => (
            <Button key={ideia} tamanho="small" redondo variante={escolhida === ideia ? "primary" : "secondary"} onClick={() => setEscolhida(ideia)}>
              {ideia}
            </Button>
          ))}
        </div>
      )}

      {tela === 5 && <InputText id="problema-risco" rotulo={TEXTOS_PROBLEMA.campos[5]} value={risco} maxLength={MAXIMO_TEXTO_PROBLEMA} autoComplete="off" onChange={setRisco} />}
      {tela === 6 && <InputText id="problema-planob" rotulo={TEXTOS_PROBLEMA.campos[6]} value={planoB} maxLength={MAXIMO_TEXTO_PROBLEMA} autoComplete="off" onChange={setPlanoB} />}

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

      {!idCampo && passo.exemplo.length > 0 && (
        <Accordion titulo={TEXTOS_PROBLEMA.verExemplo}>
          <ul className="familia-lista text-large">
            {passo.exemplo.map((linha) => (
              <li key={linha}>{linha}</li>
            ))}
          </ul>
        </Accordion>
      )}

      <div className="familia-acoes">
        {naoSalvou && (
          <p className="text-small-regular familia-erro" role="alert">
            {TEXTOS_PAINEL_PRUMO.falhaAoSalvar}
          </p>
        )}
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
          <div>
            <Button
              variante="transparent"
              tamanho="medium"
              semPadding
              onClick={() => {
                // Pular não guarda nada daquela pergunta.
                if (tela === 5) setRisco("");
                else setPlanoB("");
                avancar();
              }}
            >
              {TEXTOS_CHECKIN.pular}
            </Button>
          </div>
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
  const [naoSalvou, setNaoSalvou] = useState(false);
  const [salvo, setSalvo] = useState(false);
  const [salvos, setSalvos] = useState<PensamentoSalvo[]>([]);
  const aba = useAbaConcluida();
  const volta = useVoltaExercicio(salvo);

  async function lerSalvos(resposta: Response | null) {
    if (resposta?.ok) setSalvos(((await resposta.json()) as { pensamentos: PensamentoSalvo[] }).pensamentos);
  }

  useEffect(() => {
    if (recarregarSemGtm()) return;
    let ativo = true;
    (async () => {
      const aberta = await abrirFerramenta(router, `${HREF_PAINEL_PRUMO}/problema?etapa=pensamento`, ROTA);
      if (!aberta || !ativo) return;
      await lerSalvos(aberta);
      if (ativo) setLido(true);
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
    setNaoSalvou(false);
    const gravado = await chamarApi(ROTA, { method: "POST", body: JSON.stringify({ pensamento: { pensamento, resposta } }) }).catch(() => null);
    setSalvando(false);
    if (!gravado?.ok) return setNaoSalvou(true);
    setSalvo(true);
    if (![pensamento, resposta].some(temTermoDeRisco)) aba.abrir();
    await lerSalvos(await chamarApi(ROTA).catch(() => null));
  }

  function escrever(definir: (valor: string) => void) {
    return (valor: string) => {
      definir(valor);
      setSalvo(false);
    };
  }

  // Pensamento da lista tem respostas prontas; o que a pessoa escreveu ganha começos de frase.
  const prontas = RESPOSTAS_SUGERIDAS_PRUMO[pensamento];
  const sugestoes = prontas ?? (pensamento.trim() ? COMECOS_DE_RESPOSTA_PRUMO : []);
  const convite = prontas ? P.respostasProntas : P.comecos;

  // Trocar de pensamento limpa a resposta pronta do anterior. O que a pessoa escreveu fica.
  function escolher(frase: string) {
    escrever(setPensamento)(frase);
    if (Object.values(RESPOSTAS_SUGERIDAS_PRUMO).some((lista) => lista.includes(resposta))) setResposta("");
  }

  return (
    <section className="familia-pergunta">
      <TopoComProgresso onVoltar={() => voltarTela(router, VOLTA)} rotuloVoltar="Voltar" />
      <header className="familia-titulo">
        <h1 className="header-large">{P.titulo}</h1>
        <p className="text-large">{P.explicacao}</p>
      </header>
      <p className="text-medium-regular familia-texto-suave">{P.comuns}</p>
      <ExemplosTocaveis exemplos={PENSAMENTOS_COMUNS_PRUMO} valor={pensamento} idCampo="pensamento" rotulo={P.comuns} onEscolher={escolher} />
      <InputText id="pensamento" rotulo={P.pensamento} value={pensamento} maxLength={MAXIMO_TEXTO_PROBLEMA} autoComplete="off" onChange={escolher} />
      {sugestoes.length > 0 && (
        <>
          <p className="text-medium-regular familia-texto-suave">{convite}</p>
          <div className="familia-acoes" role="group" aria-label={convite}>
            {sugestoes.map((frase) => (
              <Button key={frase} tamanho="medium" larguraTotal variante={resposta.trim() === frase ? "primary" : "secondary"} onClick={() => escrever(setResposta)(prontas ? frase : `${frase} `)}>
                {frase}
              </Button>
            ))}
          </div>
        </>
      )}
      {/* Sem as respostas sugeridas acima, o exemplo precisa da própria linha de instrução. */}
      {sugestoes.length === 0 && <p className="text-medium-regular familia-texto-suave">{TEXTOS_PROBLEMA.toqueExemplo}</p>}
      <ExemplosTocaveis exemplos={[P.respostaExemplo]} valor={resposta} idCampo="pensamento-resposta" rotulo={P.resposta} onEscolher={escrever(setResposta)} />
      <InputText id="pensamento-resposta" rotulo={P.resposta} value={resposta} maxLength={MAXIMO_TEXTO_PROBLEMA} autoComplete="off" onChange={escrever(setResposta)} />
      {risco && (
        <div className="familia-cartao familia-cartao-alerta">
          <div className="familia-acoes">
            <ActionButton tamanho="medium" larguraTotal label={TEXTOS_VONTADE_PRUMO.ligar188} icon="phone" href="tel:188" />
            <ActionButton tamanho="medium" larguraTotal label={TEXTOS_VONTADE_PRUMO.ligar192} icon="phone" href="tel:192" />
          </div>
        </div>
      )}
      {salvo && (
        <p className="text-large" role="status">
          {P.salva}
        </p>
      )}
      {naoSalvou && (
        <p className="text-small-regular familia-erro" role="alert">
          {TEXTOS_PAINEL_PRUMO.falhaAoSalvar}
        </p>
      )}
      {salvo ? (
        <div className="familia-acoes">
          {volta?.() ?? (
            <Button tamanho="medium" larguraTotal href={VOLTA}>
              {TEXTOS_PROBLEMA.confirmacaoVoltar}
            </Button>
          )}
          <Button
            variante="secondary"
            tamanho="medium"
            larguraTotal
            onClick={() => {
              setPensamento("");
              setResposta("");
              setSalvo(false);
            }}
          >
            {P.outro}
          </Button>
        </div>
      ) : (
        <Button tamanho="medium" larguraTotal disabled={!pensamento.trim() || !resposta.trim()} carregando={salvando} onClick={() => void salvar()}>
          {P.salvar}
        </Button>
      )}
      {salvos.length > 0 && (
        <>
          <h2 className="header-medium">{P.meus}</h2>
          {agruparPensamentos(salvos).map((item) => (
            <div key={item.id} className="familia-cartao">
              <p className="text-large">
                <strong>{item.pensamento}</strong>
              </p>
              <p className="text-large">{item.resposta}</p>
              {item.vezes > 1 && <p className="text-medium-regular familia-texto-suave">{P.vezes(item.vezes)}</p>}
            </div>
          ))}
        </>
      )}
      <PainelInferior botoes={volta?.()} variante="concluido" visivel={aba.aberta} {...TEXTOS_CONCLUIDO_PRUMO.pensamento} rotuloIr={TEXTOS_PROBLEMA.confirmacaoVoltar} hrefIr={VOLTA} onFechar={aba.fechar} />
    </section>
  );
}
