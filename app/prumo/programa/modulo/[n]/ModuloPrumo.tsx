"use client";

import { Fragment, useEffect, useId, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { CardProfissionais } from "@/components/conversa/CardProfissionais";
import type { Especialidade } from "@/components/conversa/FiltroEspecialidade";
import { DiasDaMeta } from "@/components/familia/DiasDaMeta";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { ExercicioSemana } from "@/components/familia/ExercicioSemana";
import { GlifoCheckCircle } from "@/components/icons/glifos";
import { Button } from "@/components/ui/Button";
import { dataLocal, diaMes, segundaDaSemana, type Dia } from "@/lib/familia/escala";
import { itensDoExercicio, type EstadoExercicio } from "@/lib/familia/exercicio-cliente";
import { condicoesBatem, opcoesDaEscolha, type BlocoMarkdown, type Contexto, type Trecho } from "@/lib/familia/markdown";
import { dataDoModulo } from "@/lib/familia/oferta";
import { chamarApi, clienteAuth } from "@/lib/prumo/auth-cliente";
import { HREF_LP_PRUMO, HREF_PAINEL_PRUMO } from "@/lib/prumo/config";
import { guardarVolta } from "@/lib/prumo/conta-cliente";
import type { ModuloPrumoDados } from "@/lib/prumo/conteudo";
import { diagnosticoAbreResultado } from "@/lib/prumo/diagnostico";
import { trackPrumo } from "@/lib/prumo/eventos";
import { HREF_ACAO_PRUMO, hrefTreinoPrumo, ROTULO_ACAO_PRUMO, TEXTOS_MODULO_PRUMO as T } from "@/lib/prumo/modulo";
import { diaDeMes, HREFS_PAINEL_PRUMO, TEXTOS_PAINEL_PRUMO, TOTAL_MODULOS_PRUMO, type Concluidos } from "@/lib/prumo/painel";
import { lerRespostasPrumo } from "@/lib/prumo/respostas-cliente";
import { recarregarSemGtm } from "@/lib/sem-medicao";
import type { ProfissionalCadastrado } from "@/lib/supabase";

// Tela do módulo do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T05): cópia enxuta do ModuloCliente do Fôlego,
// sem apelido, sem oferta, sem áudio e vídeo. O ":::escolha id=meta" grava a meta no perfil e muda na hora os
// blocos ":::se meta=". O resto dos ":::escolha" vive só na tela.

type Cabecalho = { numero: number; titulo: string; minutos: number | null };

type Dados = {
  modulo: ModuloPrumoDados;
  familias: string[];
  meta: string | null;
  alertas: string[];
  concluidos: Concluidos;
  feitos: EstadoExercicio;
  combinado: { semanaInicio: string; dias: Dia[]; diasFeitos: string[] } | null;
};

function Trechos({ trechos }: { trechos: Trecho[] }) {
  return (
    <>
      {trechos.map((trecho, indice) => (trecho.negrito ? <strong key={indice}>{trecho.texto}</strong> : <Fragment key={indice}>{trecho.texto}</Fragment>))}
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
};

function Blocos({ blocos, contexto, onEscolher, exercicio, resumo, carrossel }: BlocosProps) {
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
              <Button variante={bloco.botao ? "secondary" : "transparent"} tamanho="small" href={bloco.href} alvoExterno={bloco.href.startsWith("http")}>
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
              <Trechos trechos={bloco.trechos} />
            </p>
          );
        if (bloco.tipo === "lista") {
          const Lista = bloco.ordenada ? "ol" : "ul";
          return (
            <Lista key={indice} className="familia-lista text-large">
              {bloco.itens.map((item, posicao) => (
                <li key={posicao}>
                  <Trechos trechos={item} />
                </li>
              ))}
            </Lista>
          );
        }
        // Itens do exercício: todos juntos, com os botões (ExercicioSemana), no lugar do primeiro.
        if (bloco.tipo === "exercicio") return indice === posicaoDoExercicio ? <Fragment key={indice}>{exercicio}</Fragment> : null;
        if (bloco.tipo === "condicional") {
          if (!condicoesBatem(bloco.condicoes, contexto)) return null;
          return <Blocos key={indice} blocos={bloco.blocos} contexto={contexto} onEscolher={onEscolher} carrossel={carrossel} />;
        }
        // Variação (formato antigo do Fôlego): o contrato do Prumo não usa.
        return null;
      })}
    </>
  );
}

// Resumo do módulo 8: a meta, o plano da vontade e o combinado desta semana. "Quando buscar mais ajuda", com
// CAPS AD, UBS e profissionais, já está no texto do módulo.
function ResumoDoPrumo({ meta, combinado }: { meta: string | null; combinado: Dados["combinado"] }) {
  const hoje = dataLocal();
  const atual = combinado && combinado.semanaInicio === segundaDaSemana(hoje) ? combinado : null;
  return (
    <div className="familia-cartao">
      {meta && T.rotulosDaMeta[meta] && <p className="text-large">{T.meta(T.rotulosDaMeta[meta])}</p>}
      <div className="familia-exercicio-acoes">
        <Button variante="secondary" tamanho="small" href={`${HREFS_PAINEL_PRUMO.vontade}?origem=modulo`}>
          {TEXTOS_PAINEL_PRUMO.vontade}
        </Button>
      </div>
      {atual && (
        <>
          <h3 className="header-small">{TEXTOS_PAINEL_PRUMO.combinadoTitulo}</h3>
          <DiasDaMeta dias={atual.dias} diasFeitos={atual.diasFeitos} semanaInicio={atual.semanaInicio} hoje={hoje} />
          <div className="familia-exercicio-acoes">
            <Button variante="secondary" tamanho="small" href={HREFS_PAINEL_PRUMO.combinado}>
              {TEXTOS_PAINEL_PRUMO.combinadoBotao}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

export function ModuloPrumo({ cabecalho, profissionais }: { cabecalho: Cabecalho; profissionais: ProfissionalCadastrado[] }) {
  const router = useRouter();
  const { numero } = cabecalho;
  // Sem texto: "chega" (a semana ainda não chegou, com a data) ou "fechado" (não publicado).
  const [semTexto, setSemTexto] = useState<{ tipo: "chega"; data: string | null } | { tipo: "fechado" } | null>(null);
  const [dados, setDados] = useState<Dados | null>(null);
  const [meta, setMeta] = useState<string | null>(null);
  const [escolhas, setEscolhas] = useState<Record<string, string>>({});
  const [feitos, setFeitos] = useState<EstadoExercicio>({});
  const [concluidoEm, setConcluidoEm] = useState<string | null>(null);
  const [concluindo, setConcluindo] = useState(false);
  const rota = `/api/prumo/programa/modulo/${numero}`;

  useEffect(() => {
    if (recarregarSemGtm()) return;
    let ativo = true;
    (async () => {
      const paraOLogin = () => {
        guardarVolta(`${HREF_PAINEL_PRUMO}/modulo/${numero}`);
        router.replace("/prumo/conta");
      };
      const { data } = (await clienteAuth()?.auth.getSession()) ?? { data: { session: null } };
      if (!data.session || data.session.user.is_anonymous === true) return paraOLogin();
      const resposta = await chamarApi(rota);
      if (!ativo) return;
      if (!resposta || resposta.status === 401) return paraOLogin();
      if (resposta.status === 404) return setSemTexto({ tipo: "fechado" });
      if (resposta.status === 403) {
        const { error, chegaEm } = ((await resposta.json().catch(() => null)) ?? {}) as { error?: string; chegaEm?: string | null };
        if (!ativo) return;
        if (error === "modulo_nao_chegou") return setSemTexto({ tipo: "chega", data: chegaEm ?? null });
        if (error === "sem_perfil") return router.replace("/prumo/programa/comecar");
        return router.replace(diagnosticoAbreResultado(lerRespostasPrumo()) ? "/prumo/resultado" : HREF_LP_PRUMO);
      }
      if (!resposta.ok) return;
      const lidos = (await resposta.json()) as Dados;
      if (!ativo) return;
      setMeta(lidos.meta);
      setFeitos(lidos.feitos);
      setConcluidoEm(lidos.concluidos[numero] ?? null);
      setDados(lidos);
      trackPrumo("prumo_modulo_aberto", { modulo: numero });
      void chamarApi(rota, { method: "POST", body: JSON.stringify({ acao: "iniciar" }) });
    })();
    return () => {
      ativo = false;
    };
    // Só na abertura: o router não muda o que a leitura faz.
  }, [numero]);

  const topo = (
    <header className="familia-titulo">
      <span className="label-small-medium familia-texto-suave">
        {T.rotulo(numero)}
        {dados && cabecalho.minutos ? T.leitura(cabecalho.minutos) : ""}
      </span>
      <h1 className="header-large">{cabecalho.titulo}</h1>
    </header>
  );
  const voltar = (
    <Button variante="transparent" tamanho="medium" larguraTotal href={HREF_PAINEL_PRUMO}>
      {T.voltar}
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
  if (!dados) return <EsqueletoFamilia variante="modulo" cabecalho={topo} />;

  const { modulo } = dados;
  const contexto: Contexto = {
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
  const itens = itensDoExercicio(modulo.blocos, contexto);

  async function escolher(id: string, valor: string) {
    if (id !== "meta") return setEscolhas((atuais) => ({ ...atuais, [id]: valor }));
    const anterior = meta;
    setMeta(valor);
    const resposta = await chamarApi("/api/prumo/programa/meta", { method: "POST", body: JSON.stringify({ meta: valor }) });
    // Não gravou: volta ao que está no perfil, para a tela não mostrar uma meta que não vale.
    if (!resposta?.ok) setMeta(anterior);
  }

  async function marcar(item: string) {
    if (feitos[item]) return;
    setFeitos((atual) => ({ ...atual, [item]: new Date().toISOString() }));
    await chamarApi(rota, { method: "POST", body: JSON.stringify({ acao: "marcar", item }) });
  }

  async function concluir() {
    setConcluindo(true);
    const resposta = await chamarApi(rota, { method: "POST", body: JSON.stringify({ acao: "concluir" }) });
    setConcluindo(false);
    if (resposta?.ok) {
      setConcluidoEm(new Date().toISOString());
      trackPrumo("prumo_modulo_concluido", { modulo: numero });
    }
  }

  // Fim do módulo: só o que vem depois. O próximo chega 7 dias depois do anterior, contando do módulo 1.
  const conclusaoDoPrimeiro = numero === 1 ? concluidoEm : (dados.concluidos[1] ?? null);
  const proxima = concluidoEm && numero < TOTAL_MODULOS_PRUMO ? dataDoModulo(numero + 1, conclusaoDoPrimeiro) : null;
  const depois =
    numero === TOTAL_MODULOS_PRUMO
      ? TEXTOS_PAINEL_PRUMO.terminou
      : proxima && proxima.getTime() > Date.now()
        ? TEXTOS_PAINEL_PRUMO.moduloChega(numero + 1, diaDeMes(proxima.toISOString()))
        : null;

  const carrossel = (especialidades: Especialidade[], chave: string) => (
    <CardProfissionais
      profissionais={profissionais}
      variante="home"
      especialidades={especialidades}
      id={`prumo-profissionais-${chave}`}
      origem={`prumo-modulo-${numero}`}
      titulo={T.profissionais}
    />
  );

  return (
    <article className="familia-secao familia-modulo">
      {topo}

      {modulo.regua && (
        <section className="familia-regua" aria-labelledby={`regua-${numero}`}>
          <h2 id={`regua-${numero}`} className="header-small">
            {T.regua}
          </h2>
          <p className="text-medium-regular">{modulo.regua}</p>
        </section>
      )}

      <Blocos
        blocos={modulo.blocos}
        contexto={contexto}
        onEscolher={(id, valor) => void escolher(id, valor)}
        exercicio={
          itens.length > 0 && (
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
              hrefTreino={hrefTreinoPrumo}
            />
          )
        }
        resumo={<ResumoDoPrumo meta={meta} combinado={dados.combinado} />}
        carrossel={carrossel}
      />

      <div className="familia-acoes">
        {!concluidoEm ? (
          <Button tamanho="medium" larguraTotal carregando={concluindo} onClick={() => void concluir()}>
            {T.concluir(numero)}
          </Button>
        ) : depois ? (
          <p className="text-large" role="status">
            {depois}
          </p>
        ) : (
          <span className="familia-status label-small-medium" data-estado="feito" role="status">
            <GlifoCheckCircle size={20} color="var(--colors-status-success-500)" />
            {T.concluidoEm(diaMes(concluidoEm))}
          </span>
        )}
        {voltar}
      </div>
    </article>
  );
}
