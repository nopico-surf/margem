"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { VoltarPrumo } from "@/components/prumo/VoltarPrumo";
import { ItemPrumo } from "@/components/prumo/ItemPrumo";
import { Accordion } from "@/components/ui/Accordion";
import { CardProfissionais } from "@/components/conversa/CardProfissionais";
import { CheckBoxGroup } from "@/components/conversa/CheckBoxGroup";
import type { ProfissionalCadastrado } from "@/lib/supabase";
import { DiasDaMeta } from "@/components/familia/DiasDaMeta";
import { EscalaNota } from "@/components/familia/EscalaNota";
import { Button } from "@/components/ui/Button";
import { InputText } from "@/components/ui/InputText";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { TopoComProgresso } from "@/components/prumo/TopoComProgresso";
import { focarCampo, TEXTO_SUGESTOES } from "@/lib/familia/campo";
import {
  AREA_OPCIONAL,
  AREAS,
  areaMuitoBaixa,
  areaSugerida,
  CONFIANCA_MINIMA,
  dataLocal,
  DIAS,
  exemplosDaArea,
  MAXIMO_ACAO,
  juntarObstaculo,
  MAXIMO_PARTE_OBSTACULO,
  separarObstaculo,
  MOMENTOS,
  nomeDaArea,
  segundaDaSemana,
  tudoAlto,
  type AreaId,
  type Dia,
  type Escala,
  type Meta,
  type Momento,
  type Notas,
  type OrigemEscala,
} from "@/lib/familia/escala";
import { useEtapaNaUrl } from "@/lib/familia/useEtapaNaUrl";
import { useRascunho } from "@/lib/prumo/rascunho";
import { chamarApi } from "@/lib/prumo/auth-cliente";
import { HREF_PAINEL_PRUMO } from "@/lib/prumo/config";
import { TEXTOS_ESCALA_PRUMO as TEXTOS_ESCALA, TEXTOS_META_PRUMO as TEXTOS_META } from "@/lib/prumo/escala";
import { abrirFerramenta } from "@/lib/prumo/ferramentas-cliente";
import { recarregarSemGtm } from "@/lib/sem-medicao";

// Escala "Como está a sua vida" + meta pequena do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T07): cópia do
// EscalaCliente do Fôlego, sem apelido. Telas: 1 abertura, 2 a 9 uma área por tela, 10 resultado, 11 criar a
// meta, 12 meta salva.
//
// ?origem=modulo1 (padrão) | modulo7 (refazer e comparar) | painel
// ?etapa=meta: abre direto no resultado, com as notas da última escala.
// ?etapa=editar: abre a criação da meta preenchida com a meta ativa.
// ?etapa=criar: abre direto a criação da meta na área de nota mais baixa da última escala (meta_pequena).
//
// [PENDÊNCIA DO FUNDADOR] Texto de erro ao salvar: a fila não traz. Por ora o botão só volta a ficar disponível.

const ROTA_ESCALA = "/api/prumo/programa/escala";
const ROTA_META = "/api/prumo/programa/meta-semana";

type Etapa = { tela: "intro" } | { tela: "area"; indice: number } | { tela: "resultado" } | { tela: "meta"; passo: number } | { tela: "salva" };

const ID_CAMPO_ACAO = "prumo-meta-acao";
// Etapas da meta, sempre visíveis desde o começo (docs/prumo/prototipo-perguntas.html, família FORMULÁRIO).
const TOTAL_PASSOS_META = 4;

type Rascunho = {
  etapa: Etapa;
  notas: Notas;
  anterior: Notas | null;
  area: AreaId | null;
  texto: string;
  dias: Dia[];
  momento: Momento | null;
  confianca: number | null;
  manterConfianca: boolean;
  obstaculo: string;
  seAcontecer: string;
  editando: boolean;
  conferidos: boolean[];
  conferiu: boolean;
  metaSalva: Meta | null;
};

// As etapas até a guardada, para o voltar continuar levando à anterior.
function caminhoAte(etapa: Etapa): Etapa[] {
  const ate = (total: number) => Array.from({ length: total }, (_, indice) => indice);
  if (etapa.tela === "area") return [{ tela: "intro" }, ...ate(etapa.indice + 1).map((indice) => ({ tela: "area" as const, indice }))];
  if (etapa.tela === "meta") return [{ tela: "resultado" }, ...ate(etapa.passo + 1).map((passo) => ({ tela: "meta" as const, passo }))];
  return [etapa];
}

function codificarEtapa(etapa: Etapa) {
  if (etapa.tela === "intro") return null;
  if (etapa.tela === "meta") return `meta-${etapa.passo + 1}`;
  return etapa.tela === "area" ? `area-${etapa.indice + 1}` : etapa.tela;
}

function lerParametros() {
  const busca = new URLSearchParams(window.location.search);
  const origem = (["modulo1", "modulo7", "painel"] as OrigemEscala[]).find((item) => item === busca.get("origem")) ?? "modulo1";
  return { origem, etapa: busca.get("etapa") };
}

// `profissionais`: carrossel de psicólogos quando alguma área tem nota muito baixa.
export function EscalaPrumo({ profissionais }: { profissionais: ProfissionalCadastrado[] }) {
  const router = useRouter();
  const [aberta, setAberta] = useState(false);
  const [origem, setOrigem] = useState<OrigemEscala>("modulo1");
  // Cada tela tem endereço próprio (?tela=area-3, ?tela=resultado...). Salvar a escala ou a meta desfaz
  // as etapas no histórico: voltar não reabre o que já foi salvo.
  const { etapa, irPara, trocar, concluir, voltar, podeVoltar, retomar } = useEtapaNaUrl<Etapa>({ tela: "intro" }, codificarEtapa, true);
  const rascunho = useRascunho<Rascunho>("escala");
  const [notas, setNotas] = useState<Notas>({});
  // Escala anterior, pro "módulo 1 → agora" do módulo 7.
  const [anterior, setAnterior] = useState<Notas | null>(null);
  const [salvandoEscala, setSalvandoEscala] = useState(false);

  // Meta
  const [area, setArea] = useState<AreaId | null>(null);
  const [texto, setTexto] = useState("");
  const [dias, setDias] = useState<Dia[]>([]);
  const [momento, setMomento] = useState<Momento | null>(null);
  const [confianca, setConfianca] = useState<number | null>(null);
  const [manterConfianca, setManterConfianca] = useState(false);
  const [obstaculo, setObstaculo] = useState("");
  const [seAcontecer, setSeAcontecer] = useState("");
  const [salvandoMeta, setSalvandoMeta] = useState(false);
  // Veio do "Editar" da conferência: o Continuar volta pra ela.
  const [editando, setEditando] = useState(false);
  // Conferência dos 3 itens antes de salvar (M1, 3.3). O ajuste só aparece depois que a pessoa mexe na conferência.
  const [conferidos, setConferidos] = useState([false, false, false]);
  const [conferiu, setConferiu] = useState(false);
  const [metaSalva, setMetaSalva] = useState<Meta | null>(null);
  // Meta ativa ao abrir a tela: ao escolher a mesma área, "Ver e editar" parte dela em vez de um campo vazio.
  const [metaAtiva, setMetaAtiva] = useState<Meta | null>(null);

  useEffect(() => {
    if (recarregarSemGtm()) return;
    let ativo = true;
    (async () => {
      const { origem: origemDaUrl, etapa: etapaDaUrl } = lerParametros();
      const resposta = await abrirFerramenta(router, `/prumo/programa/escala${window.location.search}`, ROTA_ESCALA);
      if (!resposta) return;
      const { escalas } = (await resposta.json()) as { escalas: Escala[] };
      const meta = await chamarApi(ROTA_META).then(async (r) => (r?.ok ? ((await r.json()) as { meta: Meta | null }).meta : null));
      const guardado = (await rascunho.ler())?.dados;
      if (!ativo) return;
      const ultima = escalas[0]?.notas ?? null;
      setOrigem(origemDaUrl);
      // Refazendo, a anterior é a última; abrindo uma escala já feita ("Ver a comparação"), é a de antes dela.
      if (origemDaUrl === "modulo7") setAnterior(etapaDaUrl ? (escalas[1]?.notas ?? null) : ultima);
      setMetaAtiva(meta);
      const sugerida = ultima ? areaSugerida(ultima) : null;
      if (guardado) {
        setNotas(guardado.notas);
        setAnterior(guardado.anterior);
        setArea(guardado.area);
        setTexto(guardado.texto);
        setDias(guardado.dias);
        setMomento(guardado.momento);
        setConfianca(guardado.confianca);
        setManterConfianca(guardado.manterConfianca);
        setObstaculo(guardado.obstaculo);
        setSeAcontecer(guardado.seAcontecer);
        setEditando(guardado.editando);
        setConferidos(guardado.conferidos);
        setConferiu(guardado.conferiu);
        setMetaSalva(guardado.metaSalva);
        retomar(caminhoAte(guardado.etapa));
        return setAberta(true);
      }
      trocar({ tela: "intro" });
      if (etapaDaUrl === "criar" && ultima && sugerida) {
        setNotas(ultima);
        // Meta ativa na mesma área: abre preenchida, é edição.
        if (meta && meta.area === sugerida) preencherMeta(meta);
        else setArea(sugerida);
        trocar({ tela: "meta", passo: 0 });
      } else if (etapaDaUrl === "criar" && ultima) {
        setNotas(ultima);
        trocar({ tela: "resultado" });
      } else if (etapaDaUrl === "editar" && meta) {
        if (ultima) setNotas(ultima);
        preencherMeta(meta);
        trocar({ tela: "meta", passo: 0 });
      } else if (etapaDaUrl === "meta" && ultima) {
        setNotas(ultima);
        trocar({ tela: "resultado" });
      }
      setAberta(true);
    })();
    return () => {
      ativo = false;
    };
    // Só na abertura: o router não muda o que a leitura faz.
  }, []);

  function preencherMeta(meta: Meta) {
    setArea(meta.area);
    setTexto(meta.texto);
    setDias(meta.dias);
    setMomento(meta.momento);
    setConfianca(meta.confianca);
    const partes = separarObstaculo(meta.obstaculo_plano);
    setObstaculo(partes.atrapalha);
    setSeAcontecer(partes.faz);
  }

  useEffect(() => {
    if (!aberta) return;
    const dados: Rascunho = { etapa, notas, anterior, area, texto, dias, momento, confianca, manterConfianca, obstaculo, seAcontecer, editando, conferidos, conferiu, metaSalva };
    // Resultado e meta salva já estão na conta: só voltam ao atualizar a página, senão não daria para refazer.
    if (etapa.tela === "resultado" || etapa.tela === "salva") rascunho.encerrar(dados);
    else rascunho.guardar(dados);
  });

  if (!aberta) return <EsqueletoFamilia />;

  const moduloDeVolta = origem === "modulo7" ? 7 : 1;

  async function terminarEscala(finais: Notas) {
    setSalvandoEscala(true);
    const resposta = await chamarApi(ROTA_ESCALA, { method: "POST", body: JSON.stringify({ origem, notas: finais }) });
    setSalvandoEscala(false);
    if (!resposta?.ok) return;
    concluir({ tela: "resultado" });
  }

  function avancarArea(indice: number, finais: Notas) {
    if (indice < AREAS.length - 1) irPara({ tela: "area", indice: indice + 1 });
    else void terminarEscala(finais);
  }

  function escolherArea(nova: AreaId) {
    if (metaAtiva && metaAtiva.area === nova && nova !== area) {
      // Área da meta que já existe: abre preenchida, é edição.
      preencherMeta(metaAtiva);
    } else {
      // Trocar de área limpa o texto, que era um exemplo (ou uma ideia) da área anterior.
      if (nova !== area) setTexto("");
      setArea(nova);
    }
    irPara({ tela: "meta", passo: 0 });
  }

  async function salvarMeta() {
    if (!area || !texto.trim() || dias.length === 0) return;
    setSalvandoMeta(true);
    const resposta = await chamarApi(ROTA_META, {
      method: "POST",
      body: JSON.stringify({
        meta: { area, texto, dias, momento, confianca, obstaculo_plano: juntarObstaculo(obstaculo, seAcontecer) },
        hoje: dataLocal(),
      }),
    });
    setSalvandoMeta(false);
    if (!resposta?.ok) return;
    setMetaSalva(((await resposta.json()) as { meta: Meta | null }).meta);
    concluir({ tela: "salva" });
  }

  // ===== Tela 1: abertura =====
  if (etapa.tela === "intro") {
    return (
      <section className="familia-pergunta">
        <VoltarPrumo href={`/prumo/programa/modulo/${moduloDeVolta}`} rotulo="Voltar ao módulo" />
        <header className="familia-titulo">
          <h1 className="header-large">{origem === "modulo7" ? TEXTOS_ESCALA.introTituloModulo7 : TEXTOS_ESCALA.introTitulo}</h1>
          <p className="text-large">{TEXTOS_ESCALA.introTexto}</p>
        </header>
        <Button tamanho="medium" larguraTotal onClick={() => irPara({ tela: "area", indice: 0 })}>
          Dar as notas
        </Button>
      </section>
    );
  }

  // ===== Telas 2 a 9: uma área por tela =====
  if (etapa.tela === "area") {
    const { indice } = etapa;
    const atual = AREAS[indice];
    const nota = notas[atual.id];
    return (
      <section className="familia-pergunta">
        <TopoComProgresso
          onVoltar={() => (podeVoltar ? voltar() : trocar({ tela: "intro" }))}
          rotuloVoltar="Voltar para a área anterior"
          atual={indice + 1}
          total={AREAS.length}
        />

        <header className="familia-titulo">
          <h1 className="header-large">{atual.nome}</h1>
          <p className="text-large">{atual.dica}</p>
        </header>
        <p className="label-medium-medium">{TEXTOS_ESCALA.pergunta}</p>
        <EscalaNota
          minimo={1}
          maximo={10}
          valor={typeof nota === "number" ? nota : null}
          onEscolher={(valor) => setNotas({ ...notas, [atual.id]: valor })}
          rotulo={`${atual.nome}: ${TEXTOS_ESCALA.pergunta}`}
          legendaMinimo={TEXTOS_ESCALA.legendaMin}
          legendaMaximo={TEXTOS_ESCALA.legendaMax}
        />
        <Button tamanho="medium" larguraTotal disabled={typeof nota !== "number"} carregando={salvandoEscala} onClick={() => avancarArea(indice, notas)}>
          Continuar
        </Button>
        {atual.id === AREA_OPCIONAL && (
          <Button
            variante="transparent"
            tamanho="medium" larguraTotal
            onClick={() => {
              const finais = { ...notas, [atual.id]: null };
              setNotas(finais);
              avancarArea(indice, finais);
            }}
          >
            {TEXTOS_ESCALA.naoSeAplica}
          </Button>
        )}
      </section>
    );
  }

  // ===== Tela 10: resultado =====
  if (etapa.tela === "resultado") {
    const sugerida = areaSugerida(notas);
    const muitoBaixa = areaMuitoBaixa(notas);
    const comparar = origem === "modulo7" && anterior;
    const textoResultado = tudoAlto(notas) ? TEXTOS_ESCALA.tudoAlto : comparar ? TEXTOS_ESCALA.resultadoTextoModulo7 : TEXTOS_ESCALA.resultadoTexto;
    return (
      <section className="familia-pergunta">
        <VoltarPrumo href={`/prumo/programa/modulo/${moduloDeVolta}`} rotulo="Voltar ao módulo" />
        <header className="familia-titulo">
          <h1 className="header-large">{TEXTOS_ESCALA.resultadoTitulo}</h1>
          <p className="text-large">{textoResultado}</p>
        </header>

        {sugerida && (
          <div className="familia-cartao familia-cartao-destaque">
            <h2 className="header-small">
              Comece por aqui: {nomeDaArea(sugerida)} · nota {notas[sugerida]}
            </h2>
            <Button tamanho="medium" larguraTotal onClick={() => escolherArea(sugerida)}>
              Criar minha meta
            </Button>
          </div>
        )}

        {muitoBaixa && (
          <>
            <div className="familia-cartao">
              <p className="text-large">{TEXTOS_ESCALA.muitoBaixo.replace("{{area_nome}}", nomeDaArea(muitoBaixa))}</p>
            </div>
            <CardProfissionais
              profissionais={profissionais}
              variante="home"
              especialidades={["psicologo"]}
              id="prumo-profissionais-escala"
              origem="prumo-escala"
              titulo="Profissionais que podem atender você"
            />
          </>
        )}

        <p className="text-medium-regular familia-texto-suave">{TEXTOS_ESCALA.outraArea}</p>
        <ul className="escala-resultado">
          {AREAS.map((item) => {
            const nota = notas[item.id];
            const antes = comparar ? anterior[item.id] : undefined;
            return (
              <li key={item.id}>
                <button type="button" className="escala-resultado-area" onClick={() => escolherArea(item.id)} data-area={item.id}>
                  <span className="label-small-medium">{item.nome}</span>
                  {typeof nota !== "number" ? (
                    <span className="text-medium-regular familia-texto-suave">{TEXTOS_ESCALA.naoSeAplica}</span>
                  ) : comparar ? (
                    <span className="label-small-medium">
                      {typeof antes === "number" ? antes : "-"} → {nota}
                    </span>
                  ) : (
                    <span className="escala-resultado-nota">
                      <ProgressBar atual={nota} total={10} rotulo={`${item.nome}: nota ${nota} de 10`} neutra />
                      <span className="label-small-medium">{nota}</span>
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    );
  }

  // ===== Tela 11: meta da semana, em 4 etapas =====
  if (etapa.tela === "meta" && area) {
    const passo = etapa.passo;
    // Sem os problemas do Fôlego: o exemplo que fala da outra pessoa não entra.
    const exemplos = exemplosDaArea(area, []);
    const podeSalvar = Boolean(texto.trim()) && dias.length > 0;
    const confiancaBaixa = confianca !== null && confianca < CONFIANCA_MINIMA && !manterConfianca;
    const podeContinuar = passo === 0 ? Boolean(texto.trim()) : passo === 1 ? dias.length > 0 : true;
    const ultimo = passo === TOTAL_PASSOS_META - 1;
    const rotuloMomento = MOMENTOS.find((item) => item.id === momento)?.rotulo;
    const irParaPasso = (novo: number) => {
      setEditando(true);
      trocar({ tela: "meta", passo: novo });
    };
    const continuar = () => {
      if (editando) {
        setEditando(false);
        trocar({ tela: "meta", passo: TOTAL_PASSOS_META - 1 });
      } else irPara({ tela: "meta", passo: passo + 1 });
    };
    return (
      <section className="familia-pergunta">
        <TopoComProgresso
          onVoltar={() => {
            if (editando) {
              setEditando(false);
              trocar({ tela: "meta", passo: TOTAL_PASSOS_META - 1 });
            } else if (podeVoltar) voltar();
            else if (passo > 0) trocar({ tela: "meta", passo: passo - 1 });
            else irPara({ tela: "resultado" });
          }}
          rotuloVoltar={passo === 0 ? "Voltar para o resultado" : "Voltar para a etapa anterior"}
          atual={passo + 1}
          total={TOTAL_PASSOS_META}
        />

        {passo === 0 && (
          <>
            <h1 className="header-large">{TEXTOS_META.titulo}</h1>
            <div className="escala-meta-area">
              <span className="escala-chip label-small-medium">{nomeDaArea(area)}</span>
              <Button variante="transparent" tamanho="small" onClick={() => (podeVoltar ? voltar() : irPara({ tela: "resultado" }))}>
                Escolher outra área
              </Button>
            </div>
            <p className="text-large">Uma meta pequena cumprida vale mais do que uma grande abandonada.</p>
            <Accordion titulo="Entender o porquê">
              <h2 className="header-small">{TEXTOS_META.porQueTitulo}</h2>
              {TEXTOS_META.porQueTexto.map((paragrafo) => (
                <p key={paragrafo} className="text-large">
                  {paragrafo}
                </p>
              ))}
              <p className="text-large">Uma meta que funciona é assim:</p>
              <ul className="familia-lista text-large">
                <li>
                  <strong>cabe na sua semana de verdade</strong>, até num dia ruim;
                </li>
                <li>
                  <strong>tem dia marcado</strong>;
                </li>
                <li>
                  <strong>{TEXTOS_META.dependeDeVoce}</strong>.
                </li>
              </ul>
            </Accordion>
            <p className="text-medium-regular familia-texto-suave">{TEXTO_SUGESTOES}</p>
            <div className="familia-chips escala-chips" role="group" aria-label={`Exemplos de meta para ${nomeDaArea(area)}`}>
              {exemplos.map((exemplo) => (
                <Button
                  key={exemplo}
                  variante="secondary"
                  tamanho="small"
                  redondo
                  onClick={() => {
                    setTexto(exemplo);
                    focarCampo(ID_CAMPO_ACAO);
                  }}
                >
                  {exemplo}
                </Button>
              ))}
            </div>
            <InputText id={ID_CAMPO_ACAO} rotulo={TEXTOS_META.campoAcaoRotulo} descricao={TEXTOS_META.campoAcaoDica} value={texto} maxLength={MAXIMO_ACAO} autoComplete="off" onChange={setTexto} />
          </>
        )}

        {passo === 1 && (
          <>
            <h1 className="header-large">{TEXTOS_META.campoQuandoRotulo}</h1>
            <div className="escala-meta-grupo">
              <div className="familia-chips escala-chips" role="group" aria-label={TEXTOS_META.campoQuandoRotulo}>
                {DIAS.map((dia) => (
                  <Button
                    key={dia.id}
                    variante={dias.includes(dia.id) ? "primary" : "secondary"}
                    tamanho="small"
                    redondo
                    // Sempre na ordem seg..dom, qualquer que seja a ordem dos toques.
                    onClick={() =>
                      setDias((atuais) => (atuais.includes(dia.id) ? atuais.filter((item) => item !== dia.id) : DIAS.map((d) => d.id).filter((id) => id === dia.id || atuais.includes(id))))
                    }
                  >
                    {dia.rotulo}
                  </Button>
                ))}
              </div>
              <p className="label-medium-medium">{TEXTOS_META.momentoRotulo}</p>
              <div className="familia-chips escala-chips" role="radiogroup" aria-label={TEXTOS_META.momentoRotulo}>
                {MOMENTOS.map((item) => (
                  <Button key={item.id} variante={momento === item.id ? "primary" : "secondary"} tamanho="small" redondo onClick={() => setMomento(momento === item.id ? null : item.id)}>
                    {item.rotulo}
                  </Button>
                ))}
              </div>
            </div>
          </>
        )}

        {passo === 2 && (
          <>
            <h1 className="header-large">{TEXTOS_META.confiancaPergunta}</h1>
            <EscalaNota
              minimo={0}
              maximo={10}
              valor={confianca}
              onEscolher={(valor) => {
                setConfianca(valor);
                setManterConfianca(false);
              }}
              rotulo={TEXTOS_META.confiancaPergunta}
              legendaMinimo={TEXTOS_META.confiancaLegendaMin}
              legendaMaximo={TEXTOS_META.confiancaLegendaMax}
            />
            {confiancaBaixa && (
              <div className="familia-cartao familia-cartao-destaque">
                <p className="text-large">{TEXTOS_META.confiancaBaixa}</p>
                <ul className="familia-lista text-large">
                  {TEXTOS_META.confiancaBaixaOpcoes.map((opcao) => (
                    <li key={opcao}>{opcao}</li>
                  ))}
                </ul>
                <Button tamanho="medium" larguraTotal onClick={() => irParaPasso(0)}>
                  Ajustar minha meta
                </Button>
                <Button variante="transparent" tamanho="medium" larguraTotal onClick={() => setManterConfianca(true)}>
                  Manter meta
                </Button>
              </div>
            )}
            <InputText
              id="prumo-meta-obstaculo"
              rotulo={TEXTOS_META.obstaculoRotulo}
              descricao={TEXTOS_META.obstaculoDica}
              value={obstaculo}
              maxLength={MAXIMO_PARTE_OBSTACULO}
              autoComplete="off"
              onChange={setObstaculo}
            />
            <InputText
              id="prumo-meta-se-acontecer"
              rotulo={TEXTOS_META.seAcontecerRotulo}
              descricao={TEXTOS_META.seAcontecerDica}
              value={seAcontecer}
              maxLength={MAXIMO_PARTE_OBSTACULO}
              autoComplete="off"
              onChange={setSeAcontecer}
            />
          </>
        )}

        {passo === 3 && (
          <>
            <h1 className="header-large">Confira a sua meta</h1>
            <div className="escala-resumo">
              <ItemPrumo rotulo={nomeDaArea(area)} titulo={texto} acao="Editar" onClick={() => irParaPasso(0)} />
              <ItemPrumo
                rotulo={TEXTOS_META.campoQuandoRotulo}
                titulo={DIAS.filter((d) => dias.includes(d.id)).map((d) => d.rotulo).join(", ")}
                apoio={rotuloMomento}
                acao="Editar"
                onClick={() => irParaPasso(1)}
              />
            </div>
            {/* Briefing M1, 3.3: conferência antes de salvar. Não é obrigatória e não impede de salvar. */}
            <div className="familia-cartao">
              <div className="figma-checklist">
                {TEXTOS_META.conferencia.map((item, indice) => (
                  <CheckBoxGroup
                    key={item}
                    item={item}
                    selected={conferidos[indice]}
                    onChange={(marcado) => {
                      setConferidos((atuais) => atuais.map((valor, posicao) => (posicao === indice ? marcado : valor)));
                      setConferiu(true);
                    }}
                  />
                ))}
              </div>
              {conferiu && conferidos.some((marcado) => !marcado) && (
                <p className="text-large" role="status">
                  {TEXTOS_META.conferenciaAjuste}
                </p>
              )}
            </div>
          </>
        )}

        {ultimo ? (
          <Button tamanho="medium" larguraTotal disabled={!podeSalvar} carregando={salvandoMeta} onClick={salvarMeta}>
            Salvar minha meta
          </Button>
        ) : (
          <Button tamanho="medium" larguraTotal disabled={!podeContinuar} onClick={continuar}>
            Continuar
          </Button>
        )}
      </section>
    );
  }

  // ===== Tela 12: meta salva =====
  const hoje = dataLocal();
  return (
    <section className="familia-pergunta">
      <span className="escala-selo label-small-medium">✓ Salvo</span>
      <p className="header-small" role="status">
        {TEXTOS_META.salva}
      </p>
      {metaSalva && (
        <div className="familia-cartao">
          <span className="label-small-medium familia-texto-suave">Sua meta · {nomeDaArea(metaSalva.area)}</span>
          <h2 className="header-small">{metaSalva.texto}</h2>
          <DiasDaMeta
            dias={metaSalva.dias}
            diasFeitos={metaSalva.dias_feitos}
            semanaInicio={metaSalva.semana_inicio ?? segundaDaSemana(hoje)}
            hoje={hoje}
            onAlternar={async (data) => {
              const resposta = await chamarApi(ROTA_META, { method: "PATCH", body: JSON.stringify({ data, hoje }) });
              if (resposta?.ok) setMetaSalva(((await resposta.json()) as { meta: Meta }).meta);
            }}
          />
        </div>
      )}
      <div className="familia-cartao">
        <p className="label-medium-medium">Onde achar</p>
        <p className="text-large">No painel, no cartão da meta. Dá para abrir de novo e mudar quando precisar.</p>
        <p className="label-medium-medium">O que vem agora</p>
        <p className="text-large">Voltar ao módulo e seguir o passo da semana. Nos dias combinados, toque no dia para marcar.</p>
      </div>
      <div className="familia-acoes">
        <Button tamanho="medium" larguraTotal href={`/prumo/programa/modulo/${moduloDeVolta}`}>
          Voltar ao módulo
        </Button>
        <Button variante="secondary" tamanho="medium" larguraTotal href={HREF_PAINEL_PRUMO}>
          Ver meu painel
        </Button>
      </div>
    </section>
  );
}
