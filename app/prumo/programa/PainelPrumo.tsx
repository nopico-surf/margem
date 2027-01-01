"use client";

import { esquecerExercicio } from "@/lib/prumo/volta-exercicio";
import { textoDeAbstinencia } from "@/lib/prumo/resultado";
import { guardarEntradaPrumo, HREF_CADASTRO_PRUMO } from "@/lib/prumo/entrada";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CardProfissionais } from "@/components/conversa/CardProfissionais";
import type { Especialidade } from "@/components/conversa/FiltroEspecialidade";
import { Accordion } from "@/components/ui/Accordion";
import { idProfissionaisPrumo, rolarAoCarrossel, TextoComLinks } from "@/components/prumo/LinkProfissional";
import { DiasDaMeta } from "@/components/familia/DiasDaMeta";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { ItemPrumo } from "@/components/prumo/ItemPrumo";
import { ActionButton } from "@/components/ui/ActionButton";
import { Button } from "@/components/ui/Button";
import { ProgressoPasso } from "@/components/ui/ProgressoPasso";
import { dataLocal, nomeDaArea, segundaDaSemana, TEXTOS_META, type Dia, type Meta } from "@/lib/familia/escala";
import { chamarApi } from "@/lib/prumo/auth-cliente";
import { HREF_LP_PRUMO, HREF_PAINEL_PRUMO } from "@/lib/prumo/config";
import { guardarVolta } from "@/lib/prumo/conta-cliente";
import { diagnosticoAbreResultado } from "@/lib/prumo/diagnostico";
import { TEXTOS_COMBINADO_PRUMO } from "@/lib/prumo/combinado";
import { hojeEmBrasilia } from "@/lib/prumo/diario";
import { trackPrumo } from "@/lib/prumo/eventos";
import {
  CHAVE_PAINEL_VISTO_PRUMO,
  cartoesDoPainel,
  destinoDoPasso,
  diaDeMes,
  ferramentasLiberadas,
  HREFS_PAINEL_PRUMO,
  PASSOS_DA_SEMANA,
  proximoPasso,
  publicadosDosModulos,
  seloDeFeito,
  seloDoRegistro,
  semanasDoPrograma,
  TOTAL_MODULOS_PRUMO,
  TEXTOS_PAINEL_PRUMO as T,
  voltouDepoisDeTempo,
  type Concluidos,
  type ExerciciosDasSemanas,
  type Iniciados,
  type MetaPrumo,
  type PassosFeitos,
} from "@/lib/prumo/painel";
import { lerRespostasPrumo } from "@/lib/prumo/respostas-cliente";
import { recarregarSemGtm } from "@/lib/sem-medicao";
import type { ProfissionalCadastrado } from "@/lib/supabase";
import { DiarioPrumo, type DadosDiarioPrumo } from "./diario/DiarioPrumo";
import { ERRO_DO_PROGRAMA, TENTAR_DE_NOVO, PRAZO_DA_LEITURA_MS } from "./useDadosDoPrograma";

// Painel do programa do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T04), enxuto, no modelo do PainelCliente do
// Fôlego. A ordem dos cartões sai de cartoesDoPainel (lib/prumo/painel.ts): alertas de segurança primeiro, o
// plano para a vontade e o "Se escorregar" sempre, desde o primeiro dia. Os destinos dos cartões são as telas das
// tarefas seguintes da fila (P3-T07 a P3-T16). O cartão 8 é o diário em linha (DiarioPrumo, P3-T06), e o
// combinado (cartão 7, P3-T09) marca o "Cumpri" do dia; de uma semana anterior, só o "Rever meu combinado".

export type ModuloDoPainelPrumo = { numero: number; titulo: string; descricao: string | null; minutos: number | null; publicado: boolean };

type Combinado = { semanaInicio: string; tipo: string; limite: string | null; dias: Dia[]; diasFeitos: string[] };

type Dados = {
  testador: boolean;
  autolesaoAlerta: boolean;
  abstinenciaAlerta: boolean;
  familias: string[];
  sessaoPendente?: boolean;
  meta: MetaPrumo | null;
  checkinPendente: boolean;
  concluidos: Concluidos;
  inicioSemana1?: string | null;
  passos?: PassosFeitos;
  passosEm?: Record<number, Record<number, string> | undefined>;
  exercicios?: ExerciciosDasSemanas;
  iniciados?: Iniciados;
  combinado: Combinado | null;
  metaSemana: Pick<Meta, "area" | "texto" | "dias" | "semana_inicio" | "dias_feitos"> | null;
  diario: DadosDiarioPrumo;
  ultimoRegistro?: string | null;
};

function lerUltimaVisita() {
  try {
    return window.localStorage.getItem(CHAVE_PAINEL_VISTO_PRUMO);
  } catch {
    return null;
  }
}

function guardarVisita() {
  try {
    window.localStorage.setItem(CHAVE_PAINEL_VISTO_PRUMO, new Date().toISOString());
  } catch {}
}

// "4 de janeiro" da semana seguinte, quando ela ainda não chegou e tem data.
function proximaData(semanas: ReturnType<typeof semanasDoPrograma>, numero: number) {
  const seguinte = semanas.find((semana) => semana.numero === numero + 1);
  return seguinte?.data ? diaDeMes(seguinte.data) : null;
}

export function PainelPrumo({
  modulos,
  avisoAbstinencia,
  profissionais,
}: {
  modulos: ModuloDoPainelPrumo[];
  avisoAbstinencia: string;
  profissionais: ProfissionalCadastrado[];
}) {
  const router = useRouter();
  const [dados, setDados] = useState<Dados | null>(null);
  const [falhou, setFalhou] = useState(false);
  const [deVolta, setDeVolta] = useState(false);
  const [retornoMeta, setRetornoMeta] = useState(false);
  // Qual marcação não gravou. A contagem remonta os dias, para o "Concluído em" não ficar na tela.
  const [naoSalvou, setNaoSalvou] = useState<"meta" | "combinado" | null>(null);
  const [marcacoesPerdidas, setMarcacoesPerdidas] = useState(0);
  const [psicologos, setPsicologos] = useState(false);
  const [psiquiatras, setPsiquiatras] = useState(false);

  useEffect(() => esquecerExercicio(), []);

  useEffect(() => {
    if (recarregarSemGtm()) return;
    // De qual botão a pessoa veio (?de=), para o cadastro.
    guardarEntradaPrumo(new URLSearchParams(window.location.search).get("de"));
    let ativo = true;
    const prazo = setTimeout(() => {
      if (ativo) setFalhou(true);
    }, PRAZO_DA_LEITURA_MS);
    (async () => {
      try {
        const paraOLogin = () => {
          guardarVolta(HREF_PAINEL_PRUMO);
          router.replace("/prumo/conta");
        };
        const resposta = await chamarApi("/api/prumo/programa/painel");
        if (!ativo) return;
        if (!resposta || resposta.status === 401) return paraOLogin();
        if (resposta.status === 403) {
          const { error } = ((await resposta.json().catch(() => null)) ?? {}) as { error?: string };
          if (!ativo) return;
          // Tem acesso mas ainda não aceitou: a primeira entrada (P3-T03).
          if (error === "sem_perfil") return router.replace("/prumo/programa/comecar");
          if (error === "sem_contato") return router.replace(HREF_CADASTRO_PRUMO);
          // Sem acesso: o resultado, se houver respostas no aparelho, senão a LP.
          return router.replace(diagnosticoAbreResultado(lerRespostasPrumo()) ? "/prumo/resultado" : HREF_LP_PRUMO);
        }
        if (!resposta.ok) return setFalhou(true);
        const lidos = (await resposta.json()) as Dados;
        if (!ativo) return;
        setDeVolta(voltouDepoisDeTempo(lerUltimaVisita()));
        guardarVisita();
        setDados(lidos);
        trackPrumo("prumo_painel_visto");
      } catch {
        if (ativo) setFalhou(true);
      }
    })();
    return () => {
      ativo = false;
      clearTimeout(prazo);
    };
    // Só na abertura: o router não muda o que a leitura faz.
  }, []);

  // Quem chegou por um link de "médico" ou "psicólogo" de outra tela (?profissionais=psiquiatra) já vê o carrossel aberto.
  useEffect(() => {
    if (!dados) return;
    const pedido = new URLSearchParams(window.location.search).get("profissionais");
    if (pedido !== "psicologo" && pedido !== "psiquiatra") return;
    if (pedido === "psicologo") setPsicologos(true);
    else setPsiquiatras(true);
    rolarAoCarrossel(idProfissionaisPrumo(pedido));
  }, [dados]);

  if (!dados && falhou) return (
    <div className="familia-secao">
      <p className="text-medium-regular" role="alert">{ERRO_DO_PROGRAMA}</p>
      <Button tamanho="medium" larguraTotal onClick={() => window.location.reload()}>{TENTAR_DE_NOVO}</Button>
    </div>
  );
  if (!dados) return <EsqueletoFamilia variante="painel" />;

  const hoje = dataLocal();
  const diario = dados.diario;
  const combinado = dados.combinado && dados.combinado.semanaInicio === segundaDaSemana(hoje) ? dados.combinado : null;
  // P3-T09, item 5: a partir da segunda semana, o "Rever meu combinado" abre com o anterior preenchido.
  const combinadoAnterior = !combinado && dados.combinado !== null && dados.combinado.semanaInicio < segundaDaSemana(hoje);
  const ferramentas = ferramentasLiberadas(dados.concluidos, dados.inicioSemana1 ?? null, dados.testador, Date.now(), dados.passos ?? {});
  const semanas = semanasDoPrograma(publicadosDosModulos(modulos), dados.concluidos, dados.passos ?? {}, dados.inicioSemana1 ?? null, dados.testador, Date.now(), dados.iniciados ?? {});
  // A semana de hoje; sem ela aberta (a seguinte ainda não chegou), a primeira não concluída, que mostra quando libera.
  const semanaAtual = semanas.find((semana) => semana.estado === "atual") ?? semanas.find((semana) => semana.estado !== "concluida") ?? null;
  const moduloAtual = semanaAtual ? modulos.find((item) => item.numero === semanaAtual.numero) : null;
  const cartoes = cartoesDoPainel({
    autolesaoAlerta: dados.autolesaoAlerta,
    abstinenciaAlerta: dados.abstinenciaAlerta,
    meta: dados.meta,
    checkinPendente: dados.checkinPendente,
    combinadoDaSemana: combinado !== null,
    combinadoAnterior,
    metaDaSemana: Boolean(dados.metaSemana),
    modulo1Concluido: Boolean(dados.concluidos[1]),
    ferramentas: ferramentas.length,
    sessaoPendente: dados.sessaoPendente === true,
  });

  const meta = dados.metaSemana;

  function marcacaoFalhou(qual: "meta" | "combinado") {
    setMarcacoesPerdidas((total) => total + 1);
    setNaoSalvou(qual);
  }

  async function alternarDia(data: string) {
    const marcou = !meta?.dias_feitos.includes(data);
    setNaoSalvou(null);
    const resposta = await chamarApi("/api/prumo/programa/meta-semana", { method: "PATCH", body: JSON.stringify({ data, hoje }) }).catch(() => null);
    if (!resposta?.ok) return marcacaoFalhou("meta");
    const { meta: nova } = (await resposta.json()) as { meta: Dados["metaSemana"] };
    setDados((anterior) => (anterior ? { ...anterior, metaSemana: nova } : anterior));
    setRetornoMeta(marcou);
  }

  // "Cumpri" num dia do combinado (P3-T09). Não existe "falhei": dia sem marca fica neutro.
  async function alternarDiaDoCombinado(data: string) {
    setNaoSalvou(null);
    const resposta = await chamarApi("/api/prumo/programa/combinado", { method: "PATCH", body: JSON.stringify({ data, hoje }) }).catch(() => null);
    if (!resposta?.ok) return marcacaoFalhou("combinado");
    const { combinado: novo } = (await resposta.json()) as { combinado: { dias_feitos: string[] } };
    setDados((anterior) => (anterior?.combinado ? { ...anterior, combinado: { ...anterior.combinado, diasFeitos: novo.dias_feitos } } : anterior));
  }

  // Habilita o carrossel da especialidade e rola até ele (links "médico" e "psicólogo" e os botões dos avisos).
  function abrirProfissionais(especialidade: Especialidade) {
    if (especialidade === "psicologo") setPsicologos(true);
    else setPsiquiatras(true);
    rolarAoCarrossel(idProfissionaisPrumo(especialidade));
  }

  function avisoDoPainel(id: (typeof cartoes)[number]) {
    if (id === "autolesao") {
      return (
        <div key={id} className="familia-cartao familia-cartao-alerta">
          <h2 className="header-medium">{T.autolesaoTitulo}</h2>
          <p className="text-large">{T.autolesaoTexto}</p>
          <div className="familia-acoes">
            <ActionButton tamanho="medium" larguraTotal label={T.ligar188} icon="phone" href="tel:188" />
            <Button variante="secondary" tamanho="medium" larguraTotal onClick={() => abrirProfissionais("psicologo")}>
              {T.verPsicologo}
            </Button>
          </div>
        </div>
      );
    }
    if (id === "abstinencia") {
      return (
        <div key={id} className="familia-cartao familia-cartao-alerta">
          <p className="text-large">
            <TextoComLinks texto={textoDeAbstinencia(avisoAbstinencia, dados?.familias ?? [])} aoAbrir={abrirProfissionais} />
          </p>
          <div className="familia-acoes">
            <Button variante="secondary" tamanho="medium" larguraTotal onClick={() => abrirProfissionais("psiquiatra")}>
              {T.verPsiquiatra}
            </Button>
          </div>
        </div>
      );
    }
    return (
      <div key={id} className="familia-cartao">
        <h2 className="header-medium">{T.sessaoTitulo}</h2>
        <Button tamanho="medium" larguraTotal href={HREFS_PAINEL_PRUMO.sessao}>
          {T.sessaoBotao}
        </Button>
      </div>
    );
  }

  const avisos = cartoes.filter((id) => id === "autolesao" || id === "abstinencia" || id === "sessao");

  function cartao(id: (typeof cartoes)[number]) {
    switch (id) {
      // Os avisos (autolesão, abstinência e sessão) ficam juntos, num trilho que arrasta (avisoDoPainel).
      case "autolesao":
      case "abstinencia":
      case "sessao":
        return null;
      case "vontade":
        return (
          <section key={id} className="familia-secao">
            {deVolta && <p className="text-large">{T.deVolta}</p>}
            <Button tamanho="medium" larguraTotal href={HREFS_PAINEL_PRUMO.vontadeDoPainel}>
              {T.vontade}
            </Button>
          </section>
        );
      case "escorregar":
        return (
          <section key={id} className="familia-secao">
            <Button variante="transparent" tamanho="medium" larguraTotal href={HREFS_PAINEL_PRUMO.escorregarDoPainel}>
              {T.escorregar}
            </Button>
          </section>
        );
      case "checkin":
        return (
          <section key={id} className="familia-secao">
            <div className="familia-cartao">
              <h2 className="header-medium">{T.checkinTitulo}</h2>
              <p className="text-medium-regular familia-texto-suave">{T.checkinApoio}</p>
              <Button tamanho="medium" larguraTotal href={HREFS_PAINEL_PRUMO.checkin}>
                {T.checkinBotao}
              </Button>
            </div>
          </section>
        );
      // O módulo da semana agora é o cartão "Hoje" no topo da página (semanaAtual).
      case "modulo":
        return null;
      case "combinado":
        if (!combinado) {
          return (
            <section key={id} className="familia-secao">
              <Button variante="secondary" tamanho="medium" larguraTotal href={HREFS_PAINEL_PRUMO.combinado}>
                {T.combinadoBotao}
              </Button>
            </section>
          );
        }
        return (
          <section key={id} className="familia-secao">
            <div className="familia-cartao">
              <h2 className="header-small">{T.combinadoTitulo}</h2>
              {combinado.tipo === "medico" ? (
                <p className="text-large">{TEXTOS_COMBINADO_PRUMO.tipos.medico}</p>
              ) : (
                <>
                  {combinado.tipo === "limite" && combinado.limite && <p className="text-large">{combinado.limite}</p>}
                  <DiasDaMeta contarFaltantes key={marcacoesPerdidas}
                    dias={combinado.dias}
                    diasFeitos={combinado.diasFeitos}
                    semanaInicio={combinado.semanaInicio}
                    hoje={hoje}
                    onAlternar={(data) => void alternarDiaDoCombinado(data)}
                  />
                  {naoSalvou === "combinado" && (
                    <p className="text-small-regular familia-erro" role="alert">
                      {T.falhaAoSalvar}
                    </p>
                  )}
                </>
              )}
              <Button variante="secondary" tamanho="medium" larguraTotal href={HREFS_PAINEL_PRUMO.combinado}>
                {T.combinadoBotao}
              </Button>
            </div>
          </section>
        );
      case "meta":
        return (
          meta && (
            <section key={id} className="familia-secao">
              <div className="familia-cartao">
                <h2 className="header-small">{T.metaTitulo}</h2>
                <span className="label-small-medium familia-texto-suave">{nomeDaArea(meta.area)}</span>
                <p className="text-large">{meta.texto}</p>
                <DiasDaMeta contarFaltantes key={marcacoesPerdidas}
                  dias={meta.dias}
                  diasFeitos={meta.dias_feitos}
                  semanaInicio={meta.semana_inicio ?? segundaDaSemana(hoje)}
                  hoje={hoje}
                  onAlternar={(data) => void alternarDia(data)}
                />
                {naoSalvou === "meta" && (
                  <p className="text-small-regular familia-erro" role="alert">
                    {T.falhaAoSalvar}
                  </p>
                )}
                <p className="text-medium-regular familia-texto-suave">{T.metaDica}</p>
                {retornoMeta && (
                  <p className="text-large" role="status">
                    {TEXTOS_META.feitoRetorno}
                  </p>
                )}
                <Button variante="secondary" tamanho="medium" larguraTotal href={HREFS_PAINEL_PRUMO.cuidado}>
                  {T.metaBotao}
                </Button>
              </div>
            </section>
          )
        );
      case "registro":
        // O diário em linha (P3-T06): o título "Como foi hoje?" e os 3 toques.
        return (
          <section key={id} className="familia-secao">
            <DiarioPrumo inicial={diario} emLinha />
          </section>
        );
      case "ferramentas":
        return (
          <section key={id} className="familia-secao">
            <h2 className="header-medium">{T.ferramentasTitulo}</h2>
            <div className="familia-acoes">
              {ferramentas.map((ferramenta) => (
                <Button key={ferramenta.id} variante="secondary" tamanho="medium" larguraTotal href={ferramenta.href}>
                  {ferramenta.rotulo}
                </Button>
              ))}
            </div>
          </section>
        );
      case "profissionais":
        return (
          <CardProfissionais key={id} profissionais={profissionais} variante="home" id="prumo-profissionais" origem="prumo-painel" titulo={T.profissionaisTitulo} />
        );
    }
  }

  return (
    <>
      {/* Segurança primeiro: os alertas e a sessão paga pendente continuam no topo. O resto do que havia aqui
          (plano da vontade, check-in, combinado, meta, diário) agora está em Ferramentas. */}
      {(avisos.length > 0 || psicologos || psiquiatras) && (
        <section className={avisos.length > 0 ? "familia-secao prumo-avisos-secao" : "familia-secao"}>
          {avisos.length > 0 && (
            <Accordion titulo="Avisos importantes">
              <div className="familia-secao prumo-avisos-conteudo">{avisos.map(avisoDoPainel)}</div>
            </Accordion>
          )}
          {psicologos && (
            <CardProfissionais profissionais={profissionais} variante="home" especialidades={["psicologo"]} id={idProfissionaisPrumo("psicologo")} origem="prumo-painel" />
          )}
          {psiquiatras && (
            <CardProfissionais profissionais={profissionais} variante="home" especialidades={["psiquiatra"]} id={idProfissionaisPrumo("psiquiatra")} origem="prumo-painel" />
          )}
        </section>
      )}

      <section className="familia-secao">
        <h1 className="header-large">{T.hojeTitulo}</h1>
        {semanaAtual && (
          <ProgressoPasso
            atual={semanaAtual.numero}
            valor={semanaAtual.numero - 1 + semanaAtual.passosFeitos.length / PASSOS_DA_SEMANA.length}
            total={TOTAL_MODULOS_PRUMO}
            contexto={T.semana(semanaAtual.numero)}
          />
        )}
      </section>

      {semanaAtual ? (
        <section className="familia-secao">
          <div className="familia-cartao familia-cartao-marca">
            <p className="text-small-regular">{T.semana(semanaAtual.numero)}</p>
            <h2 className="header-medium">{moduloAtual?.titulo ?? T.semana(semanaAtual.numero)}</h2>
            {!semanaAtual.abre ? (
              <p className="text-large">{semanaAtual.data ? T.liberaEm(diaDeMes(semanaAtual.data)) : T.emBreve}</p>
            ) : proximoPasso(semanaAtual.passosFeitos) === 4 && semanaAtual.contarEm && semanaAtual.passosBloqueados.includes(4) ? (
              <>
                <p className="text-large">{T.contarAbreEm(diaDeMes(semanaAtual.contarEm))}</p>
                <Button variante="secondary" tamanho="medium" larguraTotal href={HREFS_PAINEL_PRUMO.semana(semanaAtual.numero)}>
                  {T.reverSemana(semanaAtual.numero)}
                </Button>
              </>
            ) : proximoPasso(semanaAtual.passosFeitos) !== null ? (
              <>
                <p className="text-large">{T.proximoPasso(PASSOS_DA_SEMANA[(proximoPasso(semanaAtual.passosFeitos) ?? 1) - 1].minutos)}</p>
                <Button variante="secondary" tamanho="medium" larguraTotal href={destinoDoPasso(semanaAtual.numero, proximoPasso(semanaAtual.passosFeitos) ?? 1)}>
                  {PASSOS_DA_SEMANA[(proximoPasso(semanaAtual.passosFeitos) ?? 1) - 1].nome}
                </Button>
              </>
            ) : (
              <>
                <p className="text-large">{T.tudoFeito(proximaData(semanas, semanaAtual.numero))}</p>
                <Button variante="secondary" tamanho="medium" larguraTotal href={HREFS_PAINEL_PRUMO.semana(semanaAtual.numero)}>
                  {T.reverSemana(semanaAtual.numero)}
                </Button>
              </>
            )}
          </div>
          {semanaAtual.abre && (
            <>
              <h3 className="label-small-medium familia-texto-suave prumo-grupo-titulo">{T.passosTitulo}</h3>
              {semanaAtual.passosFeitos.length > 0 && <p className="text-medium-regular familia-texto-suave">{T.passosFeitos(semanaAtual.passosFeitos.length)}</p>}
              <div className="prumo-itens">
                {PASSOS_DA_SEMANA.map((passo) => {
                  const exercicios =
                    passo.numero === 2 && !semanaAtual.passosFeitos.includes(2) && !semanaAtual.aparencia.passosBloqueados.includes(2) ? dados.exercicios?.[semanaAtual.numero] : undefined;
                  return (
                  <ItemPrumo
                    key={passo.numero}
                    numero={passo.numero}
                    feito={semanaAtual.passosFeitos.includes(passo.numero)}
                    atual={passo.numero === proximoPasso(semanaAtual.passosFeitos)}
                    bloqueado={semanaAtual.aparencia.passosBloqueados.includes(passo.numero) && !semanaAtual.passosFeitos.includes(passo.numero)}
                    naoIniciado={!exercicios && !(semanaAtual.aparencia.passosBloqueados.includes(passo.numero) && !semanaAtual.passosFeitos.includes(passo.numero))}
                    aviso={exercicios ? T.exerciciosFeitos(exercicios.feitos, exercicios.total) : null}
                    href={
                      semanaAtual.passosBloqueados.includes(passo.numero) && !semanaAtual.passosFeitos.includes(passo.numero)
                        ? undefined
                        : destinoDoPasso(semanaAtual.numero, passo.numero)
                    }
                    titulo={`${passo.nome} (${passo.minutos} min)`}
                    apoio={
                      semanaAtual.aparencia.passosBloqueados.includes(passo.numero) && !semanaAtual.passosFeitos.includes(passo.numero)
                        ? passo.numero === 4 && semanaAtual.contarEm
                          ? T.liberaEm(diaDeMes(semanaAtual.contarEm))
                          : T.passoBloqueado
                        : undefined
                    }
                    selo={
                      !semanaAtual.passosFeitos.includes(passo.numero)
                        ? null
                        : passo.numero === 3
                          ? seloDoRegistro(dados.ultimoRegistro, hojeEmBrasilia())
                          : seloDeFeito(dados.passosEm?.[semanaAtual.numero]?.[passo.numero], hojeEmBrasilia())
                    }
                  />
                  );
                })}
              </div>
            </>
          )}
          <Button variante="secondary" tamanho="medium" larguraTotal href={HREFS_PAINEL_PRUMO.semanas}>
            {T.verAs8Semanas}
          </Button>
        </section>
      ) : (
        <section className="familia-secao">
          <div className="familia-cartao">
            <p className="text-large">{T.terminou}</p>
            <Button variante="secondary" tamanho="medium" larguraTotal href={HREFS_PAINEL_PRUMO.semanas}>
              {T.verAs8Semanas}
            </Button>
          </div>
        </section>
      )}

    </>
  );
}
