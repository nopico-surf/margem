"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CardProfissionais } from "@/components/conversa/CardProfissionais";
import { DiasDaMeta } from "@/components/familia/DiasDaMeta";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { ActionButton } from "@/components/ui/ActionButton";
import { Button } from "@/components/ui/Button";
import { dataLocal, nomeDaArea, segundaDaSemana, TEXTOS_META, type Dia, type Meta } from "@/lib/familia/escala";
import { chamarApi, clienteAuth } from "@/lib/prumo/auth-cliente";
import { HREF_LP_PRUMO, HREF_PAINEL_PRUMO, NOME_PRUMO } from "@/lib/prumo/config";
import { guardarVolta } from "@/lib/prumo/conta-cliente";
import { diagnosticoAbreResultado } from "@/lib/prumo/diagnostico";
import { TEXTOS_COMBINADO_PRUMO } from "@/lib/prumo/combinado";
import { trackPrumo } from "@/lib/prumo/eventos";
import {
  CHAVE_PAINEL_VISTO_PRUMO,
  cartoesDoPainel,
  diaDeMes,
  ferramentasLiberadas,
  HREFS_PAINEL_PRUMO,
  moduloDaSemana,
  TEXTOS_PAINEL_PRUMO as T,
  voltouDepoisDeTempo,
  type Concluidos,
  type MetaPrumo,
} from "@/lib/prumo/painel";
import { lerRespostasPrumo } from "@/lib/prumo/respostas-cliente";
import { recarregarSemGtm } from "@/lib/sem-medicao";
import type { ProfissionalCadastrado } from "@/lib/supabase";
import { DiarioPrumo, type DadosDiarioPrumo } from "./diario/DiarioPrumo";

// Painel do programa do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T04), enxuto, no modelo do PainelCliente do
// Fôlego. A ordem dos cartões sai de cartoesDoPainel (lib/prumo/painel.ts): alertas de segurança primeiro, o
// plano para a vontade e o "Se escorregar" sempre, desde o primeiro dia. Os destinos dos cartões são as telas das
// tarefas seguintes da fila (P3-T07 a P3-T16). O cartão 8 é o diário em linha (DiarioPrumo, P3-T06), e o
// combinado (cartão 7, P3-T09) marca o "Cumpri" do dia; de uma semana anterior, só o "Rever meu combinado".

export type ModuloDoPainelPrumo = { numero: number; titulo: string; minutos: number | null; publicado: boolean };

type Combinado = { semanaInicio: string; tipo: string; limite: string | null; dias: Dia[]; diasFeitos: string[] };

type Dados = {
  testador: boolean;
  autolesaoAlerta: boolean;
  abstinenciaAlerta: boolean;
  sessaoPendente?: boolean;
  meta: MetaPrumo | null;
  checkinPendente: boolean;
  concluidos: Concluidos;
  combinado: Combinado | null;
  metaSemana: Pick<Meta, "area" | "texto" | "dias" | "semana_inicio" | "dias_feitos"> | null;
  diario: DadosDiarioPrumo;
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
  const [deVolta, setDeVolta] = useState(false);
  const [retornoMeta, setRetornoMeta] = useState(false);
  const [psicologos, setPsicologos] = useState(false);
  const [psiquiatras, setPsiquiatras] = useState(false);

  useEffect(() => {
    if (recarregarSemGtm()) return;
    let ativo = true;
    (async () => {
      const paraOLogin = () => {
        guardarVolta(HREF_PAINEL_PRUMO);
        router.replace("/prumo/conta");
      };
      const { data } = (await clienteAuth()?.auth.getSession()) ?? { data: { session: null } };
      if (!data.session || data.session.user.is_anonymous === true) return paraOLogin();
      const resposta = await chamarApi("/api/prumo/programa/painel");
      if (!ativo) return;
      if (!resposta || resposta.status === 401) return paraOLogin();
      if (resposta.status === 403) {
        const { error } = ((await resposta.json().catch(() => null)) ?? {}) as { error?: string };
        if (!ativo) return;
        // Tem acesso mas ainda não aceitou: a primeira entrada (P3-T03).
        if (error === "sem_perfil") return router.replace("/prumo/programa/comecar");
        // Sem acesso: o resultado, se houver respostas no aparelho, senão a LP.
        return router.replace(diagnosticoAbreResultado(lerRespostasPrumo()) ? "/prumo/resultado" : HREF_LP_PRUMO);
      }
      if (!resposta.ok) return;
      const lidos = (await resposta.json()) as Dados;
      if (!ativo) return;
      setDeVolta(voltouDepoisDeTempo(lerUltimaVisita()));
      guardarVisita();
      setDados(lidos);
      trackPrumo("prumo_painel_visto");
    })();
    return () => {
      ativo = false;
    };
    // Só na abertura: o router não muda o que a leitura faz.
  }, []);

  if (!dados) return <EsqueletoFamilia variante="painel" />;

  const hoje = dataLocal();
  const diario = dados.diario;
  const combinado = dados.combinado && dados.combinado.semanaInicio === segundaDaSemana(hoje) ? dados.combinado : null;
  // P3-T09, item 5: a partir da segunda semana, o "Rever meu combinado" abre com o anterior preenchido.
  const combinadoAnterior = !combinado && dados.combinado !== null && dados.combinado.semanaInicio < segundaDaSemana(hoje);
  const ferramentas = ferramentasLiberadas(dados.concluidos, dados.testador);
  const modulo = moduloDaSemana(dados.concluidos, dados.testador);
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

  async function alternarDia(data: string) {
    const marcou = !meta?.dias_feitos.includes(data);
    const resposta = await chamarApi("/api/prumo/programa/meta-semana", { method: "PATCH", body: JSON.stringify({ data, hoje }) });
    if (!resposta?.ok) return;
    const { meta: nova } = (await resposta.json()) as { meta: Dados["metaSemana"] };
    setDados((anterior) => (anterior ? { ...anterior, metaSemana: nova } : anterior));
    setRetornoMeta(marcou);
  }

  // "Cumpri" num dia do combinado (P3-T09). Não existe "falhei": dia sem marca fica neutro.
  async function alternarDiaDoCombinado(data: string) {
    const resposta = await chamarApi("/api/prumo/programa/combinado", { method: "PATCH", body: JSON.stringify({ data, hoje }) });
    if (!resposta?.ok) return;
    const { combinado: novo } = (await resposta.json()) as { combinado: { dias_feitos: string[] } };
    setDados((anterior) => (anterior?.combinado ? { ...anterior, combinado: { ...anterior.combinado, diasFeitos: novo.dias_feitos } } : anterior));
  }

  function cartao(id: (typeof cartoes)[number]) {
    switch (id) {
      case "autolesao":
        return (
          <section key={id} className="familia-secao">
            <div className="familia-cartao familia-cartao-alerta">
              <h2 className="header-medium">{T.autolesaoTitulo}</h2>
              <p className="text-large">{T.autolesaoTexto}</p>
              <div className="familia-acoes">
                <ActionButton label={T.ligar188} icon="phone" href="tel:188" />
                <Button variante="secondary" tamanho="small" onClick={() => setPsicologos(true)}>
                  {T.verPsicologo}
                </Button>
              </div>
            </div>
            {psicologos && (
              <CardProfissionais profissionais={profissionais} variante="home" especialidades={["psicologo"]} id="prumo-profissionais-autolesao" origem="prumo-painel" />
            )}
          </section>
        );
      case "abstinencia":
        return (
          <section key={id} className="familia-secao">
            <div className="familia-cartao familia-cartao-alerta">
              <p className="text-large">{avisoAbstinencia}</p>
              <div className="familia-acoes">
                <Button variante="secondary" tamanho="small" onClick={() => setPsiquiatras(true)}>
                  {T.verPsiquiatra}
                </Button>
              </div>
            </div>
            {psiquiatras && (
              <CardProfissionais profissionais={profissionais} variante="home" especialidades={["psiquiatra"]} id="prumo-profissionais-abstinencia" origem="prumo-painel" />
            )}
          </section>
        );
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
            <Button variante="transparent" tamanho="small" href={HREFS_PAINEL_PRUMO.escorregarDoPainel}>
              {T.escorregar}
            </Button>
          </section>
        );
      case "sessao":
        return (
          <section key={id} className="familia-secao">
            <div className="familia-cartao">
              <h2 className="header-medium">{T.sessaoTitulo}</h2>
              <Button tamanho="medium" larguraTotal href={HREFS_PAINEL_PRUMO.sessao}>
                {T.sessaoBotao}
              </Button>
            </div>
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
      case "modulo": {
        const atual = modulo.tipo === "ler" ? modulos.find((item) => item.numero === modulo.numero) : null;
        return (
          <section key={id} className="familia-secao">
            <div className="familia-cartao">
              {modulo.tipo === "ler" && atual && (
                <>
                  <h2 className="header-small">{atual.titulo}</h2>
                  {atual.minutos !== null && <p className="text-medium-regular familia-texto-suave">{T.leitura(atual.minutos)}</p>}
                  {/* Módulo não publicado: o texto só sai para conta de teste, e sem texto não há botão. */}
                  {(atual.publicado || dados?.testador) && (
                    <Button tamanho="medium" larguraTotal href={HREFS_PAINEL_PRUMO.modulo(atual.numero)}>
                      {T.lerModulo(atual.numero)}
                    </Button>
                  )}
                </>
              )}
              {modulo.tipo === "chega" && <p className="text-large">{T.moduloChega(modulo.numero, diaDeMes(modulo.data))}</p>}
              {modulo.tipo === "terminou" && <p className="text-large">{T.terminou}</p>}
            </div>
          </section>
        );
      }
      case "combinado":
        if (!combinado) {
          return (
            <section key={id} className="familia-secao">
              <Button variante="secondary" tamanho="small" href={HREFS_PAINEL_PRUMO.combinado}>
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
                  <DiasDaMeta
                    dias={combinado.dias}
                    diasFeitos={combinado.diasFeitos}
                    semanaInicio={combinado.semanaInicio}
                    hoje={hoje}
                    onAlternar={(data) => void alternarDiaDoCombinado(data)}
                  />
                </>
              )}
              <Button variante="secondary" tamanho="small" href={HREFS_PAINEL_PRUMO.combinado}>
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
                <DiasDaMeta
                  dias={meta.dias}
                  diasFeitos={meta.dias_feitos}
                  semanaInicio={meta.semana_inicio ?? segundaDaSemana(hoje)}
                  hoje={hoje}
                  onAlternar={(data) => void alternarDia(data)}
                />
                <p className="text-medium-regular familia-texto-suave">{T.metaDica}</p>
                {retornoMeta && (
                  <p className="text-large" role="status">
                    {TEXTOS_META.feitoRetorno}
                  </p>
                )}
                <Button variante="secondary" tamanho="small" href={HREFS_PAINEL_PRUMO.meta}>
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
                <Button key={ferramenta.id} variante="secondary" tamanho="small" href={ferramenta.href}>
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
      <section className="familia-secao">
        <h1 className="header-large">{NOME_PRUMO}</h1>
      </section>

      {cartoes.map(cartao)}

      <section className="familia-secao painel-reembolso">
        <p className="text-medium-regular familia-texto-suave">
          <Link className="painel-reembolso-link" href={HREFS_PAINEL_PRUMO.configuracoes}>
            {T.configuracoes}
          </Link>
        </p>
        <p className="text-medium-regular familia-texto-suave">
          <Link className="painel-reembolso-link" href={HREFS_PAINEL_PRUMO.ajudaAgora}>
            {T.ajudaAgora}
          </Link>
        </p>
      </section>
    </>
  );
}
