"use client";

import { useVoltaExercicio } from "@/lib/prumo/volta-exercicio";
import { Fragment, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { ActionButton } from "@/components/ui/ActionButton";
import { Button } from "@/components/ui/Button";
import { PainelInferior } from "@/components/ui/PainelInferior";
import { chamarApi } from "@/lib/prumo/auth-cliente";
import { HREF_LP_PRUMO, HREF_PAINEL_PRUMO } from "@/lib/prumo/config";
import { guardarVolta } from "@/lib/prumo/conta-cliente";
import { diagnosticoAbreResultado, rotuloDaOpcao } from "@/lib/prumo/diagnostico";
import {
  ANTES,
  CAMPOS_CONTEXTO,
  COM_QUEM,
  diasRegistraveis,
  hojeEmBrasilia,
  ONDE,
  QUANTIDADES,
  RESOLVEU,
  rotuloDaSituacao,
  TEXTOS_DIARIO_PRUMO as T,
  USOS,
  DIRECAO_VONTADE,
  VONTADES,
  type CampoContexto,
  type Contexto,
  type Opcao,
  type TipoQuantidade,
  type Uso,
} from "@/lib/prumo/diario";
import { trackPrumo } from "@/lib/prumo/eventos";
import { HREFS_PAINEL_PRUMO, TEXTOS_PAINEL_PRUMO } from "@/lib/prumo/painel";
import { lerRespostasPrumo } from "@/lib/prumo/respostas-cliente";
import { recarregarSemGtm } from "@/lib/sem-medicao";
import { marcarPassoDaSemanaNaUrl, semanaDaUrl } from "../useDadosDoPrograma";
import { useAbaConcluida } from "@/lib/prumo/use-aba-concluida";

// Diário de uso do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T06): um registro por dia, em até 3 toques. A mesma
// peça abre na tela /prumo/programa/diario e em linha no painel (cartão 8). No painel, os dados
// vêm da leitura única do painel (`inicial`); na tela, de GET /api/prumo/programa/diario.
// Sem texto livre, sem campo obrigatório, sem cobrança por dia vazio e nada em cor de erro.

// TEXTOS NOVOS (do protótipo prototipo-perguntas.html, família (c)), só da tela, a aprovar.
const TN = {
  ondeAchar: "Ele fica em Ferramentas, no Diário. Dá para mudar até 2 dias depois.",
  voltarInicio: "Voltar ao início",
  outroDia: "Registrar outro dia",
  dicaDia: "Escolha o dia.",
  dicaUso: 'Se tocar em "Não usei", já fica salvo.',
  // Aba de conclusão do passo 3.
  diaRegistrado: "Dia registrado",
  semanaConcluida: (semana: number) => `Semana ${semana} concluída`,
  faltaCheckin: "Falta só o check-in para fechar a semana.",
  fezOs4: "Você fez os 4 passos desta semana.",
  verSemana: (semana: number) => `Ver semana ${semana}`,
};

export type DadosDiarioPrumo = { tipo: TipoQuantidade; registrados: string[] };

const OPCOES_CONTEXTO: Record<CampoContexto, Opcao[]> = {
  com_quem: COM_QUEM,
  onde: ONDE,
  antes: ANTES.map((valor) => ({ valor, rotulo: rotuloDaSituacao(valor) })),
  resolveu: RESOLVEU.map((valor) => ({ valor, rotulo: rotuloDaOpcao("ganho", valor) })),
};

const CONTEXTO_VAZIO: Contexto = { com_quem: [], onde: [], antes: [], resolveu: [] };

// Também usado pelo mapa do uso (P3-T08).
export function Chips({
  rotulo,
  opcoes,
  marcado,
  onEscolher,
  multipla = false,
  direcao,
}: {
  rotulo: string;
  // Escala em ordem (da mais fraca à mais forte): diz para onde ela cresce.
  direcao?: string;
  opcoes: Opcao[];
  marcado: (valor: string) => boolean;
  onEscolher: (valor: string) => void;
  multipla?: boolean;
}) {
  const chips = (
    <div className="familia-chips" role={multipla ? "group" : "radiogroup"} aria-label={rotulo}>
      {opcoes.map((opcao) => (
        <Button key={opcao.valor} tamanho="small" redondo variante={marcado(opcao.valor) ? "primary" : "secondary"} onClick={() => onEscolher(opcao.valor)}>
          {opcao.rotulo}
        </Button>
      ))}
    </div>
  );
  if (!direcao) return chips;
  return (
    <>
      {chips}
      <p className="label-x-small familia-texto-suave">{direcao}</p>
    </>
  );
}

export function DiarioPrumo({ inicial, emLinha = false }: { inicial?: DadosDiarioPrumo; emLinha?: boolean }) {
  const router = useRouter();
  const [dados, setDados] = useState<DadosDiarioPrumo | null>(inicial ?? null);
  // O dia escolhido, pela posição: 0 hoje, 1 ontem, 2 anteontem. Na tela nenhum vem marcado; no cartão do painel,
  // que registra o dia de hoje de relance, o de hoje já vem.
  const [posicaoDoDia, setPosicaoDoDia] = useState<number | null>(emLinha ? 0 : null);
  const [uso, setUso] = useState<Uso | null>(null);
  const [quantidade, setQuantidade] = useState<string | null>(null);
  const [vontade, setVontade] = useState<number | null>(null);
  const [contarMais, setContarMais] = useState(false);
  const [contexto, setContexto] = useState<Contexto>(CONTEXTO_VAZIO);
  const [salvando, setSalvando] = useState(false);
  const [naoSalvou, setNaoSalvou] = useState(false);
  const [salvo, setSalvo] = useState<Uso | null>(null);
  // Aba de conclusão. Com o passo 3 novo, fala da semana; senão, só do dia. Fica com o último conteúdo enquanto desce.
  const [conclusao, setConclusao] = useState<{ semana: number; completa: boolean } | null>(null);
  const aba = useAbaConcluida();
  const volta = useVoltaExercicio(salvo !== null && !emLinha);
  // Ao sair, o "Dia registrado" some: voltando, a tela começa como da primeira vez (01/01/2027).
  useEffect(
    () => () => {
      setSalvo(null);
      setUso(null);
      setQuantidade(null);
      setVontade(null);
      setContarMais(false);
      setContexto(CONTEXTO_VAZIO);
      setPosicaoDoDia(emLinha ? 0 : null);
      setConclusao(null);
    },
    [],
  );

  useEffect(() => {
    if (inicial || recarregarSemGtm()) return;
    let ativo = true;
    (async () => {
      const paraOLogin = () => {
        guardarVolta("/prumo/programa/diario");
        router.replace("/prumo/conta");
      };
      const daSemana = semanaDaUrl();
      const resposta = await chamarApi(`/api/prumo/programa/diario${daSemana ? `?semana=${daSemana}` : ""}`);
      if (!ativo) return;
      if (!resposta || resposta.status === 401) return paraOLogin();
      if (resposta.status === 403) {
        const { error } = ((await resposta.json().catch(() => null)) ?? {}) as { error?: string };
        if (!ativo) return;
        if (error === "sem_perfil") return router.replace("/prumo/programa/comecar");
        // Passo da semana ainda bloqueado pela sequência: volta para a tela da semana (ou o painel, sem semana).
        if (error === "semana_anterior_pendente" || error === "passo_anterior_pendente" || error === "modulo_nao_chegou") {
          return router.replace(daSemana ? HREFS_PAINEL_PRUMO.semana(daSemana) : HREF_PAINEL_PRUMO);
        }
        return router.replace(diagnosticoAbreResultado(lerRespostasPrumo()) ? "/prumo/resultado" : HREF_LP_PRUMO);
      }
      if (!resposta.ok) return;
      const lidos = (await resposta.json()) as DadosDiarioPrumo;
      if (ativo) setDados(lidos);
    })();
    return () => {
      ativo = false;
    };
    // Só na abertura: o router não muda o que a leitura faz.
  }, []);

  if (!dados) return <EsqueletoFamilia />;

  const dias = diasRegistraveis(hojeEmBrasilia());
  const dia = posicaoDoDia === null ? null : dias[posicaoDoDia];
  const perguntaQuantidade = QUANTIDADES[dados.tipo];
  const Titulo = emLinha ? "h2" : "h1";

  function escolherDia(posicao: number | null) {
    setPosicaoDoDia(posicao);
    setUso(null);
    setQuantidade(null);
    setVontade(null);
    setContarMais(false);
    setContexto(CONTEXTO_VAZIO);
    setSalvo(null);
  }

  function alternarContexto(campo: CampoContexto, valor: string) {
    setContexto((atual) => ({ ...atual, [campo]: atual[campo].includes(valor) ? atual[campo].filter((item) => item !== valor) : [...atual[campo], valor] }));
  }

  async function salvar(usoEscolhido: Uso) {
    if (!dia) return;
    setSalvando(true);
    setNaoSalvou(false);
    const registro =
      usoEscolhido === "nao" ? { dia, uso: usoEscolhido } : { dia, uso: usoEscolhido, quantidade, vontade, contexto: contarMais ? contexto : null };
    const resposta = await chamarApi("/api/prumo/programa/diario", { method: "POST", body: JSON.stringify({ registro, semana: semanaDaUrl() }) }).catch(() => null);
    setSalvando(false);
    if (!resposta?.ok) return setNaoSalvou(true);
    trackPrumo("prumo_diario_registrado");
    void marcarPassoDaSemanaNaUrl(3).then((passo) => {
      // Sem comemorar por cima do aviso de quem passou mal, nem no cartão do painel.
      if (usoEscolhido === "passou_mal" || emLinha) return;
      setConclusao(passo?.nova ? passo : null);
      aba.abrir();
    });
    const diaSalvo = dia;
    setDados((atual) => (atual && !atual.registrados.includes(diaSalvo) ? { ...atual, registrados: [...atual.registrados, diaSalvo] } : atual));
    setSalvo(usoEscolhido);
  }

  function escolherUso(valor: string) {
    const escolhido = valor as Uso;
    setUso(escolhido);
    // "Não usei" grava com um toque.
    if (escolhido === "nao") void salvar("nao");
  }

  const conteudo = (
    <>
      <Titulo className={emLinha ? "header-small" : "header-large"}>{T.titulo}</Titulo>

      <p className="label-medium-medium">{T.dia}</p>
      <Chips
        rotulo={T.dia}
        opcoes={T.dias.map((rotulo, posicao) => ({ valor: String(posicao), rotulo }))}
        marcado={(valor) => posicaoDoDia !== null && valor === String(posicaoDoDia)}
        onEscolher={(valor) => escolherDia(Number(valor))}
      />

      {salvo ? (
        <>
          <p className="text-large" role="status">
            {salvo === "nao" ? T.registrado : T.registradoComUso}
          </p>
          {!emLinha && (
            <>
              <p className="text-large">{TN.ondeAchar}</p>
              {volta?.() ?? (
                <Button tamanho="medium" larguraTotal href={HREF_PAINEL_PRUMO}>
                  {TN.voltarInicio}
                </Button>
              )}
              <Button variante="secondary" tamanho="medium" larguraTotal onClick={() => escolherDia(emLinha ? 0 : null)}>
                {TN.outroDia}
              </Button>
            </>
          )}
        </>
      ) : (
        <>
          {dia && dados.registrados.includes(dia) && <p className="text-medium-regular familia-texto-suave">{T.jaRegistrado}</p>}

          {dia && (
            <>
              <p className="label-medium-medium">{T.usou}</p>
              <Chips rotulo={T.usou} opcoes={USOS} marcado={(valor) => valor === uso} onEscolher={salvando ? () => {} : escolherUso} />
            </>
          )}

          {uso === "passou_mal" && (
            <div className="familia-cartao familia-cartao-alerta">
              <p className="text-large">{T.passouMal}</p>
              <div className="familia-acoes">
                <ActionButton tamanho="medium" larguraTotal label={T.ligar192} icon="phone" href="tel:192" />
                <Button variante="secondary" tamanho="medium" larguraTotal href="/prumo/ajuda-agora">
                  {T.verOQueFazer}
                </Button>
              </div>
            </div>
          )}

          {(uso === "sim" || uso === "passou_mal") && (
            <>
              <p className="label-medium-medium">{perguntaQuantidade.pergunta}</p>
              <Chips rotulo={perguntaQuantidade.pergunta} opcoes={perguntaQuantidade.opcoes} marcado={(valor) => valor === quantidade} onEscolher={setQuantidade} />

              <p className="label-medium-medium">{T.vontade}</p>
              <Chips rotulo={T.vontade} direcao={DIRECAO_VONTADE} opcoes={VONTADES} marcado={(valor) => Number(valor) === vontade} onEscolher={(valor) => setVontade(Number(valor))} />

              <div>
                <Button variante="transparent" tamanho="medium" semPadding onClick={() => setContarMais((aberto) => !aberto)}>
                  {T.contarMais}
                </Button>
              </div>
              {contarMais &&
                CAMPOS_CONTEXTO.map((campo) => (
                  <Fragment key={campo}>
                    <p className="label-medium-medium">{T.perguntasContexto[campo]}</p>
                    <Chips
                      rotulo={T.perguntasContexto[campo]}
                      opcoes={OPCOES_CONTEXTO[campo]}
                      marcado={(valor) => contexto[campo].includes(valor)}
                      onEscolher={(valor) => alternarContexto(campo, valor)}
                      multipla
                    />
                  </Fragment>
                ))}

              {emLinha && naoSalvou && (
                <p className="text-small-regular familia-erro" role="alert">
                  {TEXTOS_PAINEL_PRUMO.falhaAoSalvar}
                </p>
              )}
              {emLinha && (
                <Button tamanho="medium" larguraTotal carregando={salvando} onClick={() => void salvar(uso)}>
                  {T.salvar}
                </Button>
              )}
            </>
          )}
          {!emLinha && (
            <div className="prumo-form-rodape prumo-form-rodape-fixo">
              {naoSalvou && (
                <p className="text-small-regular familia-erro" role="alert">
                  {TEXTOS_PAINEL_PRUMO.falhaAoSalvar}
                </p>
              )}
              <Button
                tamanho="medium"
                larguraTotal
                carregando={salvando}
                disabled={uso !== "sim" && uso !== "passou_mal"}
                onClick={() => (uso === "sim" || uso === "passou_mal") && void salvar(uso)}
              >
                {T.salvar}
              </Button>
              {!dia && <p className="text-medium-regular familia-texto-suave">{TN.dicaDia}</p>}
              {dia && uso === null && <p className="text-medium-regular familia-texto-suave">{TN.dicaUso}</p>}
            </div>
          )}
        </>
      )}
    </>
  );

  // No painel, dentro do cartão, com o mesmo espaço entre as perguntas que a tela tem.
  return emLinha ? (
    <div className="familia-cartao">
      <div className="familia-secao">{conteudo}</div>
    </div>
  ) : (
    <section className="familia-secao">
      {conteudo}
      <PainelInferior
        botoes={volta?.()}
        variante="concluido"
        visivel={aba.aberta}
        titulo={conclusao?.completa ? TN.semanaConcluida(conclusao.semana) : TN.diaRegistrado}
        apoio={conclusao ? (conclusao.completa ? TN.fezOs4 : TN.faltaCheckin) : TN.ondeAchar}
        rotuloIr={conclusao && !conclusao.completa ? TN.verSemana(conclusao.semana) : TN.voltarInicio}
        hrefIr={conclusao && !conclusao.completa ? HREFS_PAINEL_PRUMO.semana(conclusao.semana) : HREF_PAINEL_PRUMO}
        onFechar={aba.fechar}
      />
    </section>
  );
}
