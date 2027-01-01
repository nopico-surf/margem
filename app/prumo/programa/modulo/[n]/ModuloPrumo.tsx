"use client";

import { esquecerExercicio, marcarExercicio } from "@/lib/prumo/volta-exercicio";
import { Fragment, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { voltarTela } from "@/lib/voltar";
import { CardProfissionais } from "@/components/conversa/CardProfissionais";
import type { Especialidade } from "@/components/conversa/FiltroEspecialidade";
import { DiasDaMeta } from "@/components/familia/DiasDaMeta";
import { LoaderTela } from "@/components/ui/LoaderTela";
import { ExercicioSemana } from "@/components/familia/ExercicioSemana";
import { GlifoCheckCircle, GlifoClose, GlifoGridView } from "@/components/icons/glifos";
import { Button } from "@/components/ui/Button";
import { PainelInferior } from "@/components/ui/PainelInferior";
import { TopoComProgresso } from "@/components/prumo/TopoComProgresso";
import { ItemPrumo } from "@/components/prumo/ItemPrumo";
import { LinkProfissional, rolarAoCarrossel } from "@/components/prumo/LinkProfissional";
import { dataLocal, diaMes, segundaDaSemana, type Dia } from "@/lib/familia/escala";
import { itensDoExercicio, type EstadoExercicio } from "@/lib/familia/exercicio-cliente";
import type { Problema } from "@/lib/familia/problema";
import { FICHAS, type CampoDaFicha, type DadosDaFicha } from "@/lib/prumo/fichas";
import { rotuloQuando, TEXTOS_PROBLEMA_PRUMO as TEXTOS_PROBLEMA } from "@/lib/prumo/problema";
import { condicoesBatem, opcoesDaEscolha, type BlocoMarkdown, type Contexto, type Trecho } from "@/lib/familia/markdown";
import { dataDoModulo } from "@/lib/familia/oferta";
import { chamarApi } from "@/lib/prumo/auth-cliente";
import { HREF_LP_PRUMO, HREF_PAINEL_PRUMO } from "@/lib/prumo/config";
import { guardarVolta } from "@/lib/prumo/conta-cliente";
import type { ModuloPrumoDados } from "@/lib/prumo/conteudo";
import { diagnosticoAbreResultado } from "@/lib/prumo/diagnostico";
import { trackPrumo } from "@/lib/prumo/eventos";
import { HREF_ACAO_PRUMO, hrefTreinoPrumo, ROTULO_ACAO_PRUMO, TEXTOS_MODULO_PRUMO as T } from "@/lib/prumo/modulo";
import { contarExercicios, exercicioFeito, montarPassos, posicaoDoPassoPedido } from "@/lib/prumo/passos-modulo";
import { diaDeMes, HREFS_PAINEL_PRUMO, passosFeitosDaSemana, semanaCompleta, TEXTOS_PAINEL_PRUMO, TOTAL_MODULOS_PRUMO, type Concluidos } from "@/lib/prumo/painel";
import { lerRespostasPrumo } from "@/lib/prumo/respostas-cliente";
import { recarregarSemGtm } from "@/lib/sem-medicao";
import { UM_DIA, useRascunho } from "@/lib/prumo/rascunho";
import type { ProfissionalCadastrado } from "@/lib/supabase";
import { gravarPasso } from "../../useDadosDoPrograma";

// Tela do módulo do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T05): cópia enxuta do ModuloCliente do Fôlego,
// sem apelido, sem oferta, sem áudio e vídeo. O ":::escolha id=meta" grava a meta no perfil e muda na hora os
// blocos ":::se meta=". O resto dos ":::escolha" vive só na tela.

type Cabecalho = { numero: number; titulo: string };

type Dados = {
  modulo: ModuloPrumoDados;
  familias: string[];
  meta: string | null;
  alertas: string[];
  concluidos: Concluidos;
  inicioSemana1: string | null;
  passos: number[];
  feitos: EstadoExercicio;
  combinado: { semanaInicio: string; dias: Dia[]; diasFeitos: string[] } | null;
  // Só no módulo 8, para o resumo.
  problema: Problema | null;
  pedido: DadosDaFicha | null;
  continuidade: DadosDaFicha | null;
  perguntarSeguranca?: boolean;
};

function Trechos({ trechos, aoAbrirProfissional }: { trechos: Trecho[]; aoAbrirProfissional: (especialidade: Especialidade) => void }) {
  return (
    <>
      {trechos.map((trecho, indice) => {
        // [médico](#profissionais:psiquiatra): o link abre o carrossel ali mesmo, logo depois do texto.
        if (trecho.profissional) {
          return (
            <LinkProfissional key={indice} especialidade={trecho.profissional} aoAbrir={aoAbrirProfissional}>
              {trecho.texto}
            </LinkProfissional>
          );
        }
        return trecho.negrito ? <strong key={indice}>{trecho.texto}</strong> : <Fragment key={indice}>{trecho.texto}</Fragment>;
      })}
    </>
  );
}

type BlocosProps = {
  blocos: BlocoMarkdown[];
  contexto: Contexto;
  onEscolher: (id: string, valor: string) => void;
  // Itens do exercício, desenhados no lugar do primeiro ":::exercicio" do texto (só no nível de cima).
  exercicio?: ReactNode;
  // Resumo das 8 semanas, no lugar da linha "@resumo" (fim do módulo 8).
  resumo?: ReactNode;
  // Carrossel de profissionais, no lugar de cada linha "@profissionais ..." (também dentro de ":::se").
  carrossel: (especialidades: Especialidade[], chave: string) => ReactNode;
  // Link de médico ou psicólogo no texto.
  aoAbrirProfissional: (especialidade: Especialidade) => void;
};

function Blocos({ blocos, contexto, onEscolher, exercicio, resumo, carrossel, aoAbrirProfissional }: BlocosProps) {
  const posicaoDoExercicio = exercicio ? blocos.findIndex((bloco) => bloco.tipo === "exercicio") : -1;
  // Separa o id de cada carrossel da página, também os de dentro de um ":::se".
  const prefixo = useId();
  return (
    <>
      {blocos.map((bloco, indice) => {
        if (bloco.tipo === "titulo") return <h2 key={indice} className="header-medium">{bloco.texto}</h2>;
        if (bloco.tipo === "resumo") return <Fragment key={indice}>{resumo}</Fragment>;
        if (bloco.tipo === "profissionais") return <Fragment key={indice}>{carrossel(bloco.especialidades, `${prefixo}${indice}`)}</Fragment>;
        if (bloco.tipo === "link")
          return (
            <div key={indice} className="familia-exercicio-acoes">
              <Button variante={bloco.botao ? "secondary" : "transparent"} tamanho="medium" larguraTotal={bloco.botao} semPadding={!bloco.botao} href={bloco.href} alvoExterno={bloco.href.startsWith("http")}>
                {bloco.rotulo}
              </Button>
            </div>
          );
        if (bloco.tipo === "escolha") {
          const { pergunta, opcoes } = opcoesDaEscolha(bloco);
          // A meta vem do perfil (ou da sugestão do diagnóstico), já marcada.
          const escolhida = bloco.id === "meta" ? contexto.meta : contexto.escolhas?.[bloco.id];
          return (
            <Fragment key={indice}>
              <h2 className="header-medium">{pergunta}</h2>
              <div className="familia-chips" role="group" aria-label={pergunta}>
                {opcoes.map((opcao) => (
                  <Button
                    key={opcao.valor}
                    tamanho="small"
                    redondo
                    variante={escolhida === opcao.valor ? "primary" : "secondary"}
                    onClick={() => onEscolher(bloco.id, opcao.valor)}
                  >
                    {opcao.rotulo}
                  </Button>
                ))}
              </div>
            </Fragment>
          );
        }
        if (bloco.tipo === "paragrafo")
          return (
            <p key={indice} className="text-large">
              <Trechos trechos={bloco.trechos} aoAbrirProfissional={aoAbrirProfissional} />
            </p>
          );
        if (bloco.tipo === "lista") {
          const Lista = bloco.ordenada ? "ol" : "ul";
          return (
            <Lista key={indice} className="familia-lista text-large">
              {bloco.itens.map((item, posicao) => (
                <li key={posicao}>
                  <Trechos trechos={item} aoAbrirProfissional={aoAbrirProfissional} />
                </li>
              ))}
            </Lista>
          );
        }
        // Itens do exercício: todos juntos, com os botões (ExercicioSemana), no lugar do primeiro.
        if (bloco.tipo === "exercicio") return indice === posicaoDoExercicio ? <Fragment key={indice}>{exercicio}</Fragment> : null;
        if (bloco.tipo === "condicional") {
          if (!condicoesBatem(bloco.condicoes, contexto)) return null;
          return <Blocos key={indice} blocos={bloco.blocos} contexto={contexto} onEscolher={onEscolher} carrossel={carrossel} aoAbrirProfissional={aoAbrirProfissional} />;
        }
        // Variação (formato antigo do Fôlego): o contrato do Prumo não usa.
        return null;
      })}
    </>
  );
}

// Uma resposta no resumo, com o rótulo do campo. Rótulo que é pergunta não leva dois-pontos.
function Resposta({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <p className="text-large">
      <strong>{rotulo.endsWith("?") ? rotulo : `${rotulo}:`}</strong> {valor}
    </p>
  );
}

// O que a pessoa escreveu numa ficha, na ordem dos campos dela. Campo sem resposta não aparece.
function FichaNoResumo({ id, dados }: { id: "pedido" | "continuidade"; dados: DadosDaFicha }) {
  const ficha = FICHAS[id];
  const acao = `ficha_${id}`;
  return (
    <>
      <h3 className="header-small">{ficha.titulo}</h3>
      {(ficha.campos as CampoDaFicha[]).map((campo) => {
        const valor = dados[campo.id];
        if (!valor) return null;
        if (typeof valor === "string") return <Resposta key={campo.id} rotulo={campo.rotulo} valor={valor} />;
        return (
          <Fragment key={campo.id}>
            <p className="text-large">
              <strong>{campo.rotulo}:</strong>
            </p>
            <ul className="familia-lista text-large">
              {valor.map((linha, indice) => (
                <li key={indice}>{typeof linha === "string" ? linha : Object.values(linha).filter(Boolean).join(", ")}</li>
              ))}
            </ul>
          </Fragment>
        );
      })}
      <div className="familia-exercicio-acoes">
        <Button variante="secondary" tamanho="medium" larguraTotal href={HREF_ACAO_PRUMO[acao]}>
          {ROTULO_ACAO_PRUMO[acao]}
        </Button>
      </div>
    </>
  );
}

// Resumo do módulo 8: a meta, o plano da vontade, o combinado desta semana e o que a pessoa escreveu no pedido de
// ajuda, no problema e no plano para os próximos meses. "Quando buscar mais ajuda", com CAPS AD, UBS e
// profissionais, já está no texto do módulo.
function ResumoDoPrumo({ meta, combinado, problema, pedido, continuidade }: { meta: string | null } & Pick<Dados, "combinado" | "problema" | "pedido" | "continuidade">) {
  const hoje = dataLocal();
  const atual = combinado && combinado.semanaInicio === segundaDaSemana(hoje) ? combinado : null;
  return (
    <div className="familia-cartao">
      {meta && T.rotulosDaMeta[meta] && <p className="text-large">{T.meta(T.rotulosDaMeta[meta])}</p>}
      <div className="familia-exercicio-acoes">
        <Button variante="secondary" tamanho="medium" larguraTotal href={HREF_ACAO_PRUMO.plano_vontade}>
          {TEXTOS_PAINEL_PRUMO.vontade}
        </Button>
      </div>
      {atual && (
        <>
          <h3 className="header-small">{TEXTOS_PAINEL_PRUMO.combinadoTitulo}</h3>
          <DiasDaMeta contarFaltantes dias={atual.dias} diasFeitos={atual.diasFeitos} semanaInicio={atual.semanaInicio} hoje={hoje} />
          <div className="familia-exercicio-acoes">
            <Button variante="secondary" tamanho="medium" larguraTotal href={HREFS_PAINEL_PRUMO.combinado}>
              {TEXTOS_PAINEL_PRUMO.combinadoBotao}
            </Button>
          </div>
        </>
      )}
      {pedido && <FichaNoResumo id="pedido" dados={pedido} />}
      {problema && (
        <>
          <h3 className="header-small">{TEXTOS_PROBLEMA.planoTitulo}</h3>
          {problema.problema && <Resposta rotulo={TEXTOS_PROBLEMA.planoProblema} valor={problema.problema} />}
          {problema.escolhida && <Resposta rotulo={TEXTOS_PROBLEMA.planoIdeia} valor={problema.escolhida} />}
          {problema.plano_b && <Resposta rotulo={TEXTOS_PROBLEMA.planoB} valor={problema.plano_b} />}
          {problema.quando && <Resposta rotulo={TEXTOS_PROBLEMA.planoQuando} valor={rotuloQuando(problema.quando)} />}
          <div className="familia-exercicio-acoes">
            <Button variante="secondary" tamanho="medium" larguraTotal href={HREF_ACAO_PRUMO.problema}>
              {ROTULO_ACAO_PRUMO.problema}
            </Button>
          </div>
        </>
      )}
      {continuidade && <FichaNoResumo id="continuidade" dados={continuidade} />}
    </div>
  );
}

// Leitura em passos (redesenho aprovado em docs/prumo/prototipo-modulo.html). O passo atual vive no endereço
// (?passo=3, contado de 1; ?passo=exercicio abre o passo do exercício) para a seta do header voltar um passo, e o
// último passo lido fica no aparelho (localStorage, por módulo) e na conta (rascunho), para a pessoa voltar de
// onde parou também em outro aparelho.
// "Ver partes" abre a lista para pular (?lista=1).

const TEXTOS = {
  contexto: (semana: number) => `Semana ${semana}`,
  verPartes: "Ver partes",
  fechar: "Fechar",
  partesDoTexto: "Partes do texto",
  continuar: "Continuar",
  concluirModulo: "Concluir leitura",
  voltarAoInicio: "Voltar ao início",
};

const chaveDoPasso = (modulo: number) => `prumo-modulo-${modulo}-passo`;

function lerPassoGuardado(modulo: number) {
  try {
    return window.localStorage.getItem(chaveDoPasso(modulo));
  } catch {
    return null;
  }
}

function guardarPasso(modulo: number, id: string | null) {
  try {
    if (id === null) window.localStorage.removeItem(chaveDoPasso(modulo));
    else window.localStorage.setItem(chaveDoPasso(modulo), id);
  } catch {
    // Sem armazenamento no aparelho, a leitura segue; só não lembra do passo.
  }
}

// O passo com o ":::escolha id=meta" só segue depois de a pessoa tocar em uma opção.
const pedeMeta = (passo: { blocos: BlocoMarkdown[] }) => passo.blocos.some((bloco) => bloco.tipo === "escolha" && bloco.id === "meta");

// Troca o passo no endereço sem empilhar no histórico (o Next acompanha o replaceState no useSearchParams).
function escreverPassoNaUrl(passo: number, lista: boolean) {
  const url = new URL(window.location.href);
  url.searchParams.set("passo", String(passo));
  if (lista) url.searchParams.set("lista", "1");
  else url.searchParams.delete("lista");
  window.history.replaceState(null, "", url.pathname + url.search);
}

export function ModuloPrumo({ cabecalho, profissionais }: { cabecalho: Cabecalho; profissionais: ProfissionalCadastrado[] }) {
  const router = useRouter();
  const parametros = useSearchParams();
  const { numero } = cabecalho;
  // Sem texto: "chega" (a semana ainda não chegou, com a data) ou "fechado" (não publicado).
  const [semTexto, setSemTexto] = useState<{ tipo: "chega"; data: string | null } | { tipo: "fechado" } | null>(null);
  const [dados, setDados] = useState<Dados | null>(null);
  const [meta, setMeta] = useState<string | null>(null);
  const [escolhas, setEscolhas] = useState<Record<string, string>>({});
  const [feitos, setFeitos] = useState<EstadoExercicio>({});
  const [concluidoEm, setConcluidoEm] = useState<string | null>(null);
  const [concluindo, setConcluindo] = useState(false);
  const [naoSalvou, setNaoSalvou] = useState(false);
  // Aba de conclusão: abre ao concluir a leitura ou o exercício. Com os 4 passos feitos é a da semana. Reler não
  // reabre. O tipo fica guardado enquanto a aba desce.
  const [tipoDaAba, setTipoDaAba] = useState<"modulo" | "exercicio" | "semana">("semana");
  const [abaConcluida, setAbaConcluida] = useState(false);
  // Carrosséis abertos pelos links "médico" e "psicólogo" do texto, no formato "passo:especialidade".
  const [profissionaisAbertos, setProfissionaisAbertos] = useState<string[]>([]);
  // Último passo lido neste aparelho: vale quando o endereço não pede um passo.
  const [passoGuardado, setPassoGuardado] = useState<string | null>(null);
  // O passo mais adiante que a pessoa já abriu nesta visita (posição). Junto com o guardado, é o alcance da lista.
  const [maisLonge, setMaisLonge] = useState(0);
  const titulo = useRef<HTMLHeadingElement>(null);
  // Passo 2 já mandado nesta visita, e se a aba da leitura acabou de abrir (para não trocar o texto dela).
  const passoDoisMandado = useRef(false);
  const acabouDeConcluir = useRef(false);
  const jaMostrou = useRef(false);
  const rota = `/api/prumo/programa/modulo/${numero}`;
  const rascunho = useRascunho<{ id: string | null }>(`modulo-${numero}`, 365 * UM_DIA);

  useEffect(() => {
    if (recarregarSemGtm()) return;
    esquecerExercicio();
    let ativo = true;
    (async () => {
      // O rascunho vai junto com o módulo: um esperando o outro somava até 1 s.
      const lendoRascunho = rascunho.ler().catch(() => null);
      const paraOLogin = () => {
        guardarVolta(`${HREF_PAINEL_PRUMO}/modulo/${numero}`);
        router.replace("/prumo/conta");
      };
      const resposta = await chamarApi(rota);
      if (!ativo) return;
      if (!resposta || resposta.status === 401) return paraOLogin();
      if (resposta.status === 404) return setSemTexto({ tipo: "fechado" });
      if (resposta.status === 403) {
        const { error, chegaEm } = ((await resposta.json().catch(() => null)) ?? {}) as { error?: string; chegaEm?: string | null };
        if (!ativo) return;
        if (error === "modulo_nao_chegou") return setSemTexto({ tipo: "chega", data: chegaEm ?? null });
        if (error === "semana_anterior_pendente") return router.replace(HREFS_PAINEL_PRUMO.semanas);
        if (error === "sem_perfil") return router.replace("/prumo/programa/comecar");
        return router.replace(diagnosticoAbreResultado(lerRespostasPrumo()) ? "/prumo/resultado" : HREF_LP_PRUMO);
      }
      if (!resposta.ok) return;
      const lidos = (await resposta.json()) as Dados;
      const naConta = (await lendoRascunho)?.dados.id;
      if (!ativo) return;
      // Semana já concluída: reler começa do primeiro passo, como da primeira vez (01/01/2027).
      const parou = lidos.concluidos[numero] ? null : (naConta ?? lerPassoGuardado(numero));
      rascunho.guardar({ id: parou });
      setPassoGuardado(parou);
      setMeta(lidos.meta);
      setFeitos(lidos.feitos);
      setConcluidoEm(lidos.concluidos[numero] ?? null);
      setDados(lidos);
      trackPrumo("prumo_modulo_aberto", { modulo: numero });
      void chamarApi(rota, { method: "POST", body: JSON.stringify({ acao: "iniciar" }) });
    })();
    return () => {
      ativo = false;
      // A tela sai mas fica guardada: sem isto, voltaria com a aba de conclusão aberta, ou mandaria de novo
      // para as perguntas de segurança já respondidas.
      setAbaConcluida(false);
      setDados((atual) => (atual?.perguntarSeguranca ? null : atual));
    };
    // Só na abertura: o router não muda o que a leitura faz.
  }, [numero]);

  // O passo e a lista vêm do endereço. Sem passo pedido, vale onde a pessoa parou (se o passo ainda existe: a meta
  // e a substância mudam quais passos aparecem) ou o primeiro. Abre direto, sem tela perguntando.
  const contexto = dados ? contextoDe(dados, meta, escolhas) : null;
  const montados = dados && contexto ? montarPassos(dados.modulo, contexto, cabecalho.titulo) : null;
  const passos = montados?.passos ?? [];
  const pedido = parametros.get("passo");
  const daLista = parametros.get("lista") === "1";
  const posicaoGuardada = passos.findIndex((item) => item.id === passoGuardado);
  // Sem pular: só dá para voltar, ou ir ao próximo do mais adiante já aberto. Com o módulo concluído, abre todos.
  // Sem meta escolhida, também não passa do passo dela, nem pela lista nem pelo endereço.
  const passoDaMeta = meta ? -1 : passos.findIndex(pedeMeta);
  const alcancado = Math.min(Math.max(0, passos.length - 1), Math.max(maisLonge, posicaoGuardada, 0) + 1);
  const alcance = concluidoEm ? Math.max(0, passos.length - 1) : passoDaMeta < 0 ? alcancado : Math.min(alcancado, passoDaMeta);
  const indice = Math.min(alcance, Math.max(0, posicaoDoPassoPedido(pedido, passos) ?? posicaoGuardada));

  // Semana 1 sem saber o que a pessoa usa: antes do texto, as perguntas de segurança (as respostas mudam os passos);
  // depois, volta aqui no passo 1.
  const pedirSeguranca = !!dados?.perguntarSeguranca;
  useEffect(() => {
    if (pedirSeguranca) router.replace("/prumo/diagnostico?volta=programa");
  }, [pedirSeguranca]);

  // O passo aberto conta como visto, venha do botão, da lista ou do endereço.
  useEffect(() => {
    setMaisLonge((atual) => Math.max(atual, indice));
  }, [indice]);

  // Põe o passo de verdade no endereço (quando veio sem, com "exercicio" ou fora da faixa), para a seta do header
  // saber voltar um passo.
  useEffect(() => {
    if (dados && !pedirSeguranca && passos.length && pedido !== String(indice + 1)) escreverPassoNaUrl(indice + 1, daLista);
  }, [dados, pedido, indice, daLista, passos.length]);

  // A cada passo novo, volta ao topo e leva o foco ao título (leitor de tela e teclado).
  useEffect(() => {
    if (!dados) return;
    if (jaMostrou.current) {
      window.scrollTo({ top: 0 });
      titulo.current?.focus({ preventScroll: true });
    }
    jaMostrou.current = true;
  }, [dados !== null, indice, daLista]);

  // Passo 2 da semana: só com o exercício feito, aqui ou nas ferramentas, e a leitura concluída.
  const temExercicio = !!montados?.passos.some((item) => item.exercicio);
  const exercicioPronto = !!dados && !!contexto && temExercicio && exercicioFeito(itensDoExercicio(dados.modulo.blocos, contexto), feitos);
  useEffect(() => {
    if (!exercicioPronto || !concluidoEm || passoDoisMandado.current || dados?.passos.includes(2)) return;
    passoDoisMandado.current = true;
    void gravarPasso(numero, 2, true).then((gravado) => {
      if (!gravado?.nova) return;
      setDados((atual) => (atual ? { ...atual, passos: [...atual.passos, 2] } : atual));
      if (gravado.completa) abrirAba("semana");
      else if (!acabouDeConcluir.current) abrirAba("exercicio");
    });
  }, [exercicioPronto, concluidoEm]);

  const topo = (
    <header className="familia-titulo">
      <span className="label-small-medium familia-texto-suave">
        {T.rotulo(numero)}
      </span>
      <h1 className="header-large">{cabecalho.titulo}</h1>
    </header>
  );
  const voltar = (
    <Button tamanho="medium" larguraTotal href={HREF_PAINEL_PRUMO}>
      {TEXTOS.voltarAoInicio}
    </Button>
  );

  if (semTexto) {
    return (
      <article className="familia-secao familia-modulo">
        {topo}
        {semTexto.tipo === "chega" && semTexto.data && <p className="text-large">{TEXTOS_PAINEL_PRUMO.moduloChega(numero, diaDeMes(semTexto.data))}</p>}
        <div className="familia-acoes">{voltar}</div>
      </article>
    );
  }
  // Só o spinner até saber se o texto abre: na semana 1 pode vir antes a ida para as perguntas.
  if (!dados || !contexto || !montados || pedirSeguranca) return <LoaderTela />;

  const { modulo } = dados;
  const { links, especialidades } = montados;
  const itens = itensDoExercicio(modulo.blocos, contexto);
  const passo = passos[indice];
  const total = passos.length;
  const ultimo = indice === total - 1;

  function ir(posicao: number) {
    const alvo = passos[Math.min(total - 1, Math.max(0, posicao))];
    if (!alvo) return;
    const posicaoAlvo = passos.indexOf(alvo);
    if (posicaoAlvo > alcance) return;
    guardarPasso(numero, alvo.id);
    rascunho.guardar({ id: alvo.id });
    setPassoGuardado(alvo.id);
    setMaisLonge((atual) => Math.max(atual, posicaoAlvo));
    escreverPassoNaUrl(Math.min(total, Math.max(1, posicao + 1)), false);
  }

  function abrirAba(tipo: "modulo" | "exercicio" | "semana") {
    setTipoDaAba(tipo);
    setAbaConcluida(true);
  }

  function abrirOuFecharLista() {
    escreverPassoNaUrl(indice + 1, !daLista);
  }

  async function escolher(id: string, valor: string) {
    if (id !== "meta") return setEscolhas((atuais) => ({ ...atuais, [id]: valor }));
    const anterior = meta;
    setMeta(valor);
    setNaoSalvou(false);
    const resposta = await chamarApi("/api/prumo/programa/meta", { method: "POST", body: JSON.stringify({ meta: valor }) }).catch(() => null);
    // Não gravou: volta ao que está no perfil, para a tela não mostrar uma meta que não vale.
    if (!resposta?.ok) {
      setMeta(anterior);
      setNaoSalvou(true);
    }
  }

  async function marcar(item: string) {
    if (feitos[item]) return;
    setFeitos((atual) => ({ ...atual, [item]: new Date().toISOString() }));
    setNaoSalvou(false);
    const resposta = await chamarApi(rota, { method: "POST", body: JSON.stringify({ acao: "marcar", item }) }).catch(() => null);
    if (!resposta?.ok) {
      setFeitos((atual) => Object.fromEntries(Object.entries(atual).filter(([chave]) => chave !== item)));
      setNaoSalvou(true);
    }
  }

  // O próximo módulo chega 7 dias depois do começo do 1, e a semana dele já pode ter chegado quando este é
  // concluído. Na primeira abertura do 1 a data ainda não veio na leitura.
  const inicioDoPrimeiro = dados.inicioSemana1 ?? (numero === 1 ? concluidoEm : null);
  const proxima = concluidoEm && numero < TOTAL_MODULOS_PRUMO ? dataDoModulo(numero + 1, inicioDoPrimeiro) : null;
  // Faltando passos, a data sozinha daria a entender que basta esperar.
  const faltamPassos = !!concluidoEm && !semanaCompleta(passosFeitosDaSemana(numero, { [numero]: concluidoEm }, { [numero]: dados.passos }));
  const depois = faltamPassos
    ? numero < TOTAL_MODULOS_PRUMO
      ? TEXTOS_PAINEL_PRUMO.programaIntro
      : null
    : numero === TOTAL_MODULOS_PRUMO
      ? TEXTOS_PAINEL_PRUMO.terminou
      : proxima && proxima.getTime() > Date.now()
        ? TEXTOS_PAINEL_PRUMO.moduloChega(numero + 1, diaDeMes(proxima.toISOString()))
        : null;

  async function concluir() {
    setConcluindo(true);
    setNaoSalvou(false);
    const resposta = await chamarApi(rota, { method: "POST", body: JSON.stringify({ acao: "concluir" }) }).catch(() => null);
    setConcluindo(false);
    if (!resposta?.ok) return setNaoSalvou(true);
    const agora = concluidoEm ?? new Date().toISOString();
    acabouDeConcluir.current = true;
    setConcluidoEm(agora);
    if (!concluidoEm) trackPrumo("prumo_modulo_concluido", { modulo: numero });
    // Com os outros passos já feitos, a aba é a da semana; senão, a do módulo.
    const feitosAgora = dados?.passos ?? [];
    abrirAba(semanaCompleta(passosFeitosDaSemana(numero, { [numero]: agora }, { [numero]: feitosAgora })) ? "semana" : "modulo");
  }

  // Aba de conclusão: o aviso do próximo módulo e para onde o botão leva.
  const proximoJaChegou = !!proxima && proxima.getTime() <= Date.now() && !faltamPassos;
  const textosDaAba = {
    modulo: { titulo: "Você terminou a leitura", apoio: "Veja o que falta para terminar a semana." },
    exercicio: { titulo: "Você terminou os exercícios", apoio: "O que você respondeu fica salvo em Ferramentas." },
    semana: { titulo: `Você terminou a semana ${numero}`, apoio: "O texto e os exercícios continuam aqui para rever." },
  }[tipoDaAba];
  const avisoDaAba = depois ?? (proximoJaChegou ? `A semana ${numero + 1} já abriu.` : undefined);

  const carrossel = (especialidadesDoCarrossel: Especialidade[], chave: string) => (
    <CardProfissionais
      profissionais={profissionais}
      variante="home"
      especialidades={especialidadesDoCarrossel}
      id={`prumo-profissionais-${chave}`}
      origem={`prumo-modulo-${numero}`}
      titulo={T.profissionais}
    />
  );

  // O link abre o carrossel da especialidade logo depois do texto do passo e rola até ele.
  const abrirProfissional = (especialidade: Especialidade) => {
    const chave = `${indice}:${especialidade}`;
    setProfissionaisAbertos((atuais) => (atuais.includes(chave) ? atuais : [...atuais, chave]));
    rolarAoCarrossel(`prumo-profissionais-link-${especialidade}`);
  };

  if (!passo) {
    return (
      <article className="familia-secao familia-modulo">
        {topo}
        <div className="familia-acoes">{voltar}</div>
      </article>
    );
  }

  // O topo é o mesmo com a lista fechada ou aberta: a seta, a barra e "Ver partes" com os quatro quadrados (ou "Fechar" com o X quando
  // aberta). A seta fecha a lista; com ela fechada, volta um passo e, no primeiro, sai para a semana.
  const primeiroPasso = indice === 0 && !daLista;
  const voltarUmPasso = () => {
    if (daLista) return abrirOuFecharLista();
    if (indice > 0) return ir(indice - 1);
    voltarTela(router, HREFS_PAINEL_PRUMO.semana(numero));
  };
  const topoDaLeitura = (
    <TopoComProgresso
      onVoltar={voltarUmPasso}
      rotuloVoltar={primeiroPasso ? TEXTOS_PAINEL_PRUMO.voltarASemana(numero) : "Voltar"}
      atual={indice + 1}
      total={total}
      contexto={TEXTOS.contexto(numero)}
      acao={
        <Button variante="secondary" tamanho="small" aria-expanded={daLista} onClick={abrirOuFecharLista}>
          {daLista ? <GlifoClose size={16} /> : <GlifoGridView size={16} />}
          {daLista ? TEXTOS.fechar : TEXTOS.verPartes}
        </Button>
      }
    />
  );

  if (daLista) {
    return (
      <article className="familia-secao familia-modulo prumo-leitura">
        {topoDaLeitura}
        <h1 ref={titulo} tabIndex={-1} className="header-large">
          {TEXTOS.partesDoTexto}
        </h1>
        <div className="prumo-leitura-lista">
          {passos.map((item, posicao) => (
            <ItemPrumo
              key={item.id}
              numero={posicao + 1}
              titulo={item.titulo}
              feito={posicao < indice}
              atual={posicao === indice}
              bloqueado={posicao > alcance}
              naoIniciado={posicao > indice && posicao <= alcance}
              apoio={posicao > alcance ? TEXTOS_PAINEL_PRUMO.passoBloqueado : undefined}
              onClick={() => ir(posicao)}
            />
          ))}
        </div>
      </article>
    );
  }

  return (
    <article className="familia-secao familia-modulo prumo-leitura">
      {topoDaLeitura}

      <div className="prumo-leitura-corpo">
        <h1 ref={titulo} tabIndex={-1} className="header-large">
          {passo.titulo}
        </h1>
        <Blocos
          blocos={passo.blocos}
          contexto={contexto}
          onEscolher={(id, valor) => void escolher(id, valor)}
          exercicio={
            itens.length > 0 && (
              // Marca de qual semana o exercício foi aberto, para ele terminar voltando para cá.
              <div
                className="familia-secao"
                // Palavra muito longa quebra dentro do cartão.
                style={{ overflowWrap: "anywhere" }}
                onClickCapture={(evento) => {
                  const href = (evento.target as Element).closest("a")?.getAttribute("href");
                  if (href?.startsWith("/prumo/programa/")) marcarExercicio(numero, href);
                }}
              >
              {contarExercicios(itens, feitos).feitos > 0 && (
                <p className="text-medium-regular familia-texto-suave" role="status">
                  {TEXTOS_PAINEL_PRUMO.exerciciosFeitos(contarExercicios(itens, feitos).feitos, contarExercicios(itens, feitos).total)}
                </p>
              )}
              <ExercicioSemana
                modulo={numero}
                itens={itens}
                estado={feitos}
                apelido=""
                contexto={contexto}
                onMarcar={(item) => void marcar(item)}
                profissionais={profissionais}
                hrefAcao={HREF_ACAO_PRUMO}
                rotuloAcao={ROTULO_ACAO_PRUMO}
                origemDosProfissionais="prumo"
                hrefTreino={hrefTreinoPrumo}
              />
              </div>
            )
          }
          resumo={
            // A mesma marca do exercício: a ferramenta aberta daqui termina voltando para esta semana.
            <div
              className="familia-secao"
              onClickCapture={(evento) => {
                const href = (evento.target as Element).closest("a")?.getAttribute("href");
                if (href?.startsWith("/prumo/programa/")) marcarExercicio(numero, href);
              }}
            >
              <ResumoDoPrumo meta={meta} combinado={dados.combinado} problema={dados.problema} pedido={dados.pedido} continuidade={dados.continuidade} />
            </div>
          }
          carrossel={carrossel}
          aoAbrirProfissional={abrirProfissional}
        />
        {profissionaisAbertos
          .filter((chave) => chave.startsWith(`${indice}:`))
          .map((chave) => chave.split(":")[1] as Especialidade)
          .map((especialidade) => carrossel([especialidade], `link-${especialidade}`))}

        {ultimo && links.length > 0 && (
          <div className="familia-acoes">
            {links.map((link) => (
              <Button key={link.href} variante="secondary" tamanho="medium" larguraTotal href={link.href} alvoExterno={link.href.startsWith("http")}>
                {link.rotulo}
              </Button>
            ))}
          </div>
        )}
      </div>

      {ultimo && concluidoEm && (
        <div className="prumo-leitura-corpo">
          {depois ? (
            <p className="text-large" role="status">
              {depois}
            </p>
          ) : (
            <span className="familia-status label-small-medium" data-estado="feito" role="status">
              <GlifoCheckCircle size={20} color="var(--colors-status-success-500)" />
              {T.concluidoEm(diaMes(concluidoEm))}
            </span>
          )}
        </div>
      )}

      {naoSalvou && (
        <div className="prumo-leitura-corpo">
          <p className="text-small-regular familia-erro" role="alert">
            {TEXTOS_PAINEL_PRUMO.falhaAoSalvar}
          </p>
        </div>
      )}

      {/* "Concluir leitura" continua depois de concluída: reler termina igual à primeira vez (01/01/2027). */}
      <div className="prumo-leitura-rodape">
        {ultimo ? (
          <Button tamanho="medium" larguraTotal carregando={concluindo} onClick={() => void concluir()}>
            {TEXTOS.concluirModulo}
          </Button>
        ) : (
          <Button tamanho="medium" larguraTotal disabled={!meta && pedeMeta(passo)} onClick={() => ir(indice + 1)}>
            {TEXTOS.continuar}
          </Button>
        )}
      </div>

      {/* Parceiros: só depois de concluir a semana, fora do meio da leitura. */}
      {ultimo && concluidoEm && carrossel(especialidades.length ? especialidades : ["psicologo", "psiquiatra"], "fim")}

      <PainelInferior
        variante="concluido"
        visivel={abaConcluida}
        titulo={textosDaAba.titulo}
        apoio={textosDaAba.apoio}
        aviso={tipoDaAba === "semana" ? avisoDaAba : undefined}
        rotuloIr={tipoDaAba !== "semana" ? `Ver semana ${numero}` : proximoJaChegou ? `Abrir semana ${numero + 1}` : "Voltar ao início"}
        hrefIr={tipoDaAba !== "semana" ? HREFS_PAINEL_PRUMO.semana(numero) : proximoJaChegou ? HREFS_PAINEL_PRUMO.modulo(numero + 1) : HREF_PAINEL_PRUMO}
        onFechar={() => setAbaConcluida(false)}
      />
    </article>
  );
}

function contextoDe(dados: Dados, meta: string | null, escolhas: Record<string, string>): Contexto {
  return {
    principal: "",
    problemas: [],
    seguranca: false,
    cautela: false,
    reacao: "",
    escolhas,
    familias: dados.familias,
    meta: meta ?? undefined,
    alertas: dados.alertas,
  };
}
