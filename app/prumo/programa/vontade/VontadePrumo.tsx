"use client";

import { useVoltaExercicio } from "@/lib/prumo/volta-exercicio";
import { PainelInferior } from "@/components/ui/PainelInferior";
import { TEXTOS_CONCLUIDO_PRUMO } from "@/lib/prumo/concluido";
import { useAbaConcluida } from "@/lib/prumo/use-aba-concluida";
import { useEtapaNaUrl } from "@/lib/familia/useEtapaNaUrl";
import { Fragment, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { ActionButton } from "@/components/ui/ActionButton";
import { Button } from "@/components/ui/Button";
import { GlifoPhone } from "@/components/icons/glifos";
import { TopoComProgresso } from "@/components/prumo/TopoComProgresso";
import { hrefTelefone, hrefWhatsappContato } from "@/lib/familia/plano-seguranca";
import { HREF_LP_PRUMO, HREF_PAINEL_PRUMO } from "@/lib/prumo/config";
import { guardarVolta } from "@/lib/prumo/conta-cliente";
import { clienteAuth } from "@/lib/prumo/auth-cliente";
import { diagnosticoAbreResultado, rotuloDaOpcao } from "@/lib/prumo/diagnostico";
import { rotuloDaSituacao } from "@/lib/prumo/diario";
import { trackPrumo } from "@/lib/prumo/eventos";
import {
  DESFECHOS,
  passosDaHora,
  PASSO_DE_ESPERA,
  PASSOS_COM_OPCOES,
  juntarEscolhas,
  sanitizarPlano,
  separarEscolhas,
  textosLivres,
  tituloDoPasso,
  type Rascunho,
  semNumero,
  TEXTOS_VONTADE_PRUMO as T,
  tituloAntigoDoGatilho,
  tituloDoGatilho,
  type Desfecho,
  type GuardadoNoAparelho,
  type PassoClassificado,
} from "@/lib/prumo/plano-vontade";
import { lerRespostasPrumo } from "@/lib/prumo/respostas-cliente";
import { recarregarSemGtm } from "@/lib/sem-medicao";
import { temTermoDeRisco } from "@/lib/prumo/risco";
import { temWhatsapp } from "@/lib/telefone";
import { chamar, guardarNoAparelho, lerDoAparelho, ROTA_VONTADE as ROTA } from "./armazenamento";
import { CamposDoPasso } from "./CamposDoPasso";
import { EditarPlanoVontade } from "./EditarPlanoVontade";

// Plano para a vontade forte (fila docs/prumo/P2-P4-fila.md, P3-T10), redesenhado na etapa 3 do painel. Sempre
// liberado, desde o primeiro dia. Duas formas: "agora" (padrão), a crise, e "editar" (?forma=editar).
//
// Crise: a primeira tela tem UMA ação ("Ver primeiro passo") e o CVV 188 e o SAMU 192 em texto. Depois, um
// passo por tela, "Passo n de N", com voltar; no fim, o que a pessoa escreveu (motivo, frase, contatos) e o
// "Como está a vontade agora?", neutro: sem culpa, sem zerar nada, sem contagem de dias. Na hora a pessoa vê 3 passos por vez e
// pode ver os outros (até 5).
//
// Sem rede: depois da primeira leitura, o plano fica também no aparelho (CHAVE_PLANO_VONTADE_PRUMO), e a forma
// "agora" abre de lá. Essa resposta sem rede fica guardado com a hora e vai na próxima abertura.
// ?origem=painel ou ?origem=modulo manda o prumo_plano_aberto (sem nada do plano).

const HREF_ESCORREGAR_DO_PLANO = "/prumo/programa/escorregar?origem=plano";
const HREF_VONTADE = "/prumo/programa/vontade";
const hrefCadastrar = (campo: string) => `${HREF_VONTADE}?forma=editar&campo=${campo}`;

async function mandarPendentes(dados: GuardadoNoAparelho) {
  if (!dados.pendentes.length) return dados;
  const resposta = await chamar(ROTA, { method: "POST", body: JSON.stringify({ acao: "desfecho", desfechos: dados.pendentes }) });
  // Só fica guardado o que não chegou por falta de rede ou falha do servidor; o que a rota recusou sai.
  if (resposta === "sem_rede" || !resposta || resposta.status >= 500) return dados;
  return { ...dados, pendentes: [] };
}

export function VontadePrumo() {
  const router = useRouter();
  const parametros = useSearchParams();
  const editar = parametros.get("forma") === "editar";
  const [dados, setDados] = useState<GuardadoNoAparelho | null>(null);
  const [desfecho, setDesfecho] = useState<Desfecho | null>(null);
  // O que está sendo tocado ou escrito em cada passo, antes de sair dele.
  const [rascunhos, setRascunhos] = useState<Record<string, Rascunho>>({});
  // Passo em que o texto escrito trouxe um termo de risco: os telefones aparecem antes de seguir.
  const [riscoNoPasso, setRiscoNoPasso] = useState<number | null>(null);
  const aba = useAbaConcluida();
  const volta = useVoltaExercicio(desfecho === "passou" || desfecho === "ainda_nao");
  // Início da espera de 15 minutos (horário do aparelho). Não é guardada: fechar a tela zera.
  const [esperaDesde, setEsperaDesde] = useState<number | null>(null);
  const [agora, setAgora] = useState(0);
  // Ao sair, a resposta some: voltando, os botões estão lá como da primeira vez (01/01/2027).
  useEffect(
    () => () => {
      setDesfecho(null);
      setEsperaDesde(null);
    },
    [],
  );
  // Crise: -1 é a primeira tela; de 0 em diante, um passo por tela; depois do último, o fim.
  const { etapa, irPara, trocar, concluir, voltar: voltarEtapa, podeVoltar } = useEtapaNaUrl(-1, () => null, true);
  const setEtapa = irPara;
  const etapaAnterior = () => (podeVoltar ? voltarEtapa() : trocar(etapa - 1));

  useEffect(() => {
    if (recarregarSemGtm()) return;
    let ativo = true;
    const origem = parametros.get("origem");
    if (origem === "painel" || origem === "modulo") trackPrumo("prumo_plano_aberto", { origem });
    // Primeiro o que está no aparelho: abre rápido, e sem rede é o que vale.
    const local = lerDoAparelho();
    if (local) setDados(local);
    (async () => {
      // Com o plano no aparelho, a tela nunca sai daqui por causa da sessão ou do servidor: é o pior momento.
      const sair = (destino: string, volta?: string) => {
        if (local || !ativo) return;
        if (volta) guardarVolta(volta);
        router.replace(destino);
      };
      const resposta = await chamar(ROTA);
      if (!ativo || resposta === "sem_rede") return;
      if (!resposta || resposta.status === 401) return sair("/prumo/conta", "/prumo/programa/vontade");
      if (resposta.status === 403) {
        const { error } = ((await resposta.json().catch(() => null)) ?? {}) as { error?: string };
        if (error === "sem_perfil") return sair("/prumo/programa/comecar");
        return sair(diagnosticoAbreResultado(lerRespostasPrumo()) ? "/prumo/resultado" : HREF_LP_PRUMO);
      }
      if (!resposta.ok) return;
      const lidos = (await resposta.json()) as Omit<GuardadoNoAparelho, "pendentes">;
      const novo = await mandarPendentes({ ...lidos, pendentes: lerDoAparelho()?.pendentes ?? [] });
      guardarNoAparelho(novo);
      if (ativo) setDados(novo);
    })();
    return () => {
      ativo = false;
    };
    // Só na abertura: o router e os parâmetros não mudam o que a leitura faz.
  }, []);

  useEffect(() => {
    if (esperaDesde === null) return;
    const relogio = window.setInterval(() => setAgora(Date.now()), 1000);
    return () => window.clearInterval(relogio);
  }, [esperaDesde]);

  if (!dados) return <EsqueletoFamilia />;

  const guardado = dados;
  const plano = guardado.plano;
  const contatos = plano.contatos.filter((contato) => contato.telefone);
  const passos = plano.na_hora;
  const classificados = passosDaHora(plano, guardado.opcoes);
  // O plano salvo para a situação do passo (pelo título, no jeito de hoje ou no antigo que ficou no aparelho).
  const gatilhoDoPasso = (classe: PassoClassificado) => {
    if (!classe.gatilho || !guardado.gatilho) return null;
    const titulos = [tituloDoGatilho(rotuloDaSituacao(classe.gatilho)), tituloAntigoDoGatilho(rotuloDaOpcao("gatilhos", classe.gatilho))];
    return titulos.includes(guardado.gatilho.titulo) ? guardado.gatilho : null;
  };
  const gatilhoCoberto = classificados.some((classe) => gatilhoDoPasso(classe));
  const cobertos = (tipo: PassoClassificado["tipo"]) => classificados.some((classe) => classe.tipo === tipo);
  const naTela = classificados.length;
  const restanteDaEspera = esperaDesde === null ? 0 : Math.max(0, Math.ceil((esperaDesde + 15 * 60 * 1000 - agora) / 1000));
  const noFim = etapa >= naTela;

  async function responder(escolhido: Desfecho) {
    setDesfecho(escolhido);
    if (escolhido === "passou") aba.abrir();
    const pendente = { desfecho: escolhido, quando: new Date().toISOString() };
    const resposta = await chamar(ROTA, { method: "POST", body: JSON.stringify({ acao: "desfecho", desfechos: [pendente] }) });
    if (resposta === "sem_rede" || (resposta && resposta.status >= 500)) {
      const atual = lerDoAparelho() ?? guardado;
      const novo = { ...atual, pendentes: [...atual.pendentes, pendente] };
      guardarNoAparelho(novo);
      setDados(novo);
    }
    if (escolhido === "usei") router.push(HREF_ESCORREGAR_DO_PLANO);
  }

  function recomecar() {
    setDesfecho(null);
    concluir(-1);
    window.scrollTo({ top: 0 });
  }

  // Do passo para o campo e de volta: o voltar do navegador reabre o passo; salvando, segue para o próximo.
  function voltarAosPassos(salvou: boolean) {
    // O setTimeout deixa o popstate do useEtapaNaUrl e o do Next rodarem antes de empilhar a etapa.
    if (salvou) window.addEventListener("popstate", () => window.setTimeout(() => setEtapa(etapa + 1)), { once: true });
    router.back();
  }

  // ===== Forma "editar" =====
  if (editar) {
    const campo = parametros.get("campo");
    return (
      <EditarPlanoVontade
        dados={guardado}
        aoSalvar={setDados}
        aoVerComoFica={() => router.push(HREF_VONTADE)}
        campoInicial={campo}
        aoVoltarAosPassos={campo && etapa >= 0 ? voltarAosPassos : undefined}
      />
    );
  }

  // ===== Crise: primeira tela, uma ação só =====
  if (etapa === -1) {
    return (
      <section className="familia-secao">
        <h1 className="header-large">{T.criseTitulo}</h1>
        <p className="header-small">{T.criseApoio}</p>
        <Button tamanho="medium" larguraTotal onClick={() => setEtapa(0)}>
          {T.comecar}
        </Button>
        <p className="text-medium-regular familia-texto-suave">{T.criseEmergencia}</p>
        <div className="familia-acoes">
          <ActionButton tamanho="medium" larguraTotal label={T.ligar192} icon="phone" href="tel:192" />
          <ActionButton tamanho="medium" larguraTotal label={T.ligar188} icon="phone" href="tel:188" />
        </div>
        {/* O único caminho para editar o plano: o item das Ferramentas saiu (01/01/2027). */}
        <div>
          <Button variante="transparent" tamanho="medium" semPadding href={`${HREF_VONTADE}?forma=editar`}>
            {T.editar}
          </Button>
        </div>
      </section>
    );
  }

  const voltar = <TopoComProgresso onVoltar={etapaAnterior} rotuloVoltar={T.voltar} />;

  // O que a pessoa já cadastrou para este passo: com conteúdo, ele vem em destaque (rotulo + conteudo) e a sugestão da
  // Margem fica abaixo como referência. Sem nada cadastrado, vale a sugestão e um botão para cadastrar (acao).
  type Detalhe = { rotulo: string | null; conteudo?: React.ReactNode; acao?: React.ReactNode; ligacao?: boolean };
  // De "Meus motivos": o que o uso tira e o que fica melhor usando menos.
  const extras = [
    { rotulo: "Você escreveu que o uso tira de você", texto: guardado.motivos?.tira },
    { rotulo: "Você escreveu que, usando menos, fica melhor", texto: guardado.motivos?.melhor },
  ].filter((item) => item.texto);
  const Extras = () =>
    extras.map((item) => (
      <p key={item.rotulo} className="text-large">
        <strong>{item.rotulo}:</strong> {item.texto}
      </p>
    ));

  const opcoesDoPasso = (bloco: string) => [...new Set([...(bloco === "NA_HORA_PESSOAS" ? (guardado.frases ?? []) : []), ...(PASSOS_COM_OPCOES[bloco]?.opcoes ?? [])])];
  const rascunhoDe = (bloco: string) => rascunhos[bloco] ?? separarEscolhas(plano.escolhas[bloco], opcoesDoPasso(bloco));

  // Ao sair do passo, o que foi tocado fica no aparelho na hora e vai para a conta sem segurar a tela.
  function guardarEscolhas() {
    const bloco = classificados[etapa]?.bloco;
    if (!bloco || !rascunhos[bloco]) return false;
    const limpo = sanitizarPlano({ ...plano, escolhas: { ...plano.escolhas, [bloco]: juntarEscolhas(rascunhos[bloco]) } });
    if (JSON.stringify(limpo.escolhas) === JSON.stringify(plano.escolhas)) return false;
    const novo = { ...guardado, plano: limpo };
    guardarNoAparelho(novo);
    setDados(novo);
    void chamar(ROTA, { method: "POST", body: JSON.stringify({ acao: "escolhas", escolhas: limpo.escolhas }) });
    return textosLivres(limpo, guardado.opcoes).some(temTermoDeRisco);
  }

  function seguir() {
    if (guardarEscolhas()) return setRiscoNoPasso(etapa);
    setEtapa(etapa + 1);
  }

  const espera =
    desfecho !== null ? null : esperaDesde === null ? (
      <Button variante="secondary" tamanho="medium" larguraTotal onClick={() => { setEsperaDesde(Date.now()); setAgora(Date.now()); }}>
        {T.esperar}
      </Button>
    ) : (
      <div className="familia-cartao">
        {restanteDaEspera > 0 ? (
          <>
            <p className="text-large">{T.esperando(`${Math.floor(restanteDaEspera / 60)}:${String(restanteDaEspera % 60).padStart(2, "0")}`)}</p>
            <div>
              <Button variante="transparent" tamanho="medium" semPadding onClick={() => setEsperaDesde(null)}>{T.pararEspera}</Button>
            </div>
          </>
        ) : (
          <p className="text-large" role="status">{T.passaram15}</p>
        )}
      </div>
    );

  function detalheDoPasso(classe: PassoClassificado): Detalhe {
    const cadastrar = (rotulo: string, href: string, ligacao = false): Detalhe => ({
      rotulo: null,
      ligacao,
      acao: (
        // Os campos do plano abrem sem recarregar, para salvar poder seguir do mesmo passo. O resto segue por link.
        <Button
          variante={ligacao ? "primary" : "secondary"}
          tamanho="medium"
          larguraTotal
          {...(href.startsWith(HREF_VONTADE) ? { onClick: () => router.push(href) } : { href })}
        >
          {ligacao && <GlifoPhone size={20} />}
          {rotulo}
        </Button>
      ),
    });
    if (classe.tipo === "motivo") {
      return plano.motivo ? { rotulo: T.seuMotivo, conteudo: <>{plano.motivo}<Extras /></> } : cadastrar(T.cadastrarMotivo, hrefCadastrar("motivo"));
    }
    if (classe.tipo === "frase") {
      return plano.frase ? { rotulo: T.suaFrase, conteudo: <span className="familia-fala">{plano.frase}</span> } : cadastrar(T.cadastrarFrase, hrefCadastrar("frase"));
    }
    if (classe.tipo === "contatos") {
      if (contatos.length) return { rotulo: T.quemChamar, conteudo: <ContatosDoPasso /> };
      const escolher = cadastrar(T.cadastrarContatos, hrefCadastrar("contatos"), true);
      return { ...escolher, acao: <>{<AvisoSemNumero />}{escolher.acao}</> };
    }
    return { rotulo: null };
  }

  // O título dos passos fixos (motivo, frase e quem chamar), que não vêm do texto do plano.
  const tituloDoFixo = (tipo: PassoClassificado["tipo"]) => (tipo === "motivo" ? T.seuMotivo : tipo === "frase" ? T.suaFrase : T.quemChamar);

  function AvisoSemNumero() {
    return semNumero(plano.contatos).map((contato) => (
      <p key={contato.nome} className="text-medium-regular familia-texto-suave">
        {T.semNumero(contato.nome)}
      </p>
    ));
  }

  function ContatosDoPasso() {
    return (
      <div className="familia-acoes">
        <AvisoSemNumero />
        {contatos.map((contato, indice) => {
          const nome = contato.nome || contato.telefone;
          return (
            <Fragment key={indice}>
              <p className="header-small">{nome}</p>
              {temWhatsapp(contato.telefone) && <ActionButton tamanho="medium" larguraTotal label={T.mandarWhatsapp} icon="whatsapp" href={hrefWhatsappContato(contato.telefone)} />}
              <ActionButton tamanho="medium" larguraTotal label={T.ligar} icon="phone" href={hrefTelefone(contato.telefone)} />
            </Fragment>
          );
        })}
      </div>
    );
  }

  // ===== Crise: um passo por tela =====
  if (!noFim) {
    const ultimoNaTela = etapa === naTela - 1;
    const classe = classificados[etapa];
    const detalhe = detalheDoPasso(classe);
    const botaoSeguir = (
      <div className="familia-acoes">
        <Button variante={detalhe.ligacao ? "secondary" : "primary"} tamanho="medium" larguraTotal onClick={seguir}>
          {ultimoNaTela ? T.irParaOFim : T.proximoPasso}
        </Button>
      </div>
    );
    const topoDoPasso = <TopoComProgresso onVoltar={() => { guardarEscolhas(); etapaAnterior(); }} rotuloVoltar={T.voltar} atual={etapa + 1} total={naTela} />;
    const comOpcoes = classe.bloco ? PASSOS_COM_OPCOES[classe.bloco] : undefined;
    if (classe.tipo === "espera" || comOpcoes) {
      const planejado = gatilhoDoPasso(classe);
      return (
        <section className="familia-pergunta prumo-fluxo">
          {topoDoPasso}
          <header className="familia-titulo">
            <h1 className="header-large">{comOpcoes?.titulo ?? PASSO_DE_ESPERA.titulo}</h1>
            {!comOpcoes && <p className="text-large">{PASSO_DE_ESPERA.apoio}</p>}
          </header>
          {planejado && (
            <div className="familia-cartao">
              <h2 className="header-small">{T.seuPlanoDoGatilho}</h2>
              <p className="text-large">{planejado.plano}</p>
            </div>
          )}
          {comOpcoes && classe.bloco ? (
            <>
              <CamposDoPasso passo={comOpcoes} opcoes={opcoesDoPasso(classe.bloco)} rascunho={rascunhoDe(classe.bloco)} onChange={(novo) => setRascunhos({ ...rascunhos, [classe.bloco as string]: novo })} />
              {comOpcoes.apoio && <p className="text-medium-regular familia-texto-suave">{comOpcoes.apoio}</p>}
            </>
          ) : (
            espera
          )}
          {riscoNoPasso === etapa && (
            <div className="familia-cartao familia-cartao-alerta">
              <p className="text-large">{T.criseEmergencia}</p>
              <div className="familia-acoes">
                <ActionButton tamanho="medium" larguraTotal label={T.ligar188} icon="phone" href="tel:188" />
                <ActionButton tamanho="medium" larguraTotal label={T.ligar192} icon="phone" href="tel:192" />
              </div>
            </div>
          )}
          {botaoSeguir}
        </section>
      );
    }
    return (
      <section className="familia-pergunta prumo-fluxo">
        {topoDoPasso}
        {detalhe.rotulo ? (
          <>
            <h1 className="header-large">{detalhe.rotulo}</h1>
            <div className="familia-cartao text-large">{detalhe.conteudo}</div>
            {classificados[etapa].indice !== null && (
              <p className="text-medium-regular familia-texto-suave">
                {T.sugestaoEditada}: {passos[etapa]}
              </p>
            )}
          </>
        ) : (
          <>
            <h1 className="header-large">{passos[etapa] ?? tituloDoFixo(classificados[etapa].tipo)}</h1>
            {detalhe.acao}
          </>
        )}
        {botaoSeguir}
      </section>
    );
  }

  // ===== Crise: o que a pessoa escreveu e como está a vontade =====
  return (
    <section className="familia-pergunta prumo-fluxo">
      {voltar}

      {/* Motivo, frase, contatos e plano do gatilho já aparecem dentro dos passos. Aqui só o que nenhum passo mostrou. */}
      {guardado.gatilho && !gatilhoCoberto && (
        <div className="familia-cartao">
          <h2 className="header-small">{guardado.gatilho.titulo}</h2>
          <p className="text-large">{guardado.gatilho.plano}</p>
        </div>
      )}

      {plano.motivo && !cobertos("motivo") && (
        <p className="text-large">
          <strong>{T.motivo}</strong> {plano.motivo}
        </p>
      )}

      {!cobertos("motivo") && <Extras />}

      {plano.frase && !cobertos("frase") && <p className="familia-fala text-large">{plano.frase}</p>}

      {plano.contatos.length > 0 && !cobertos("contatos") && <ContatosDoPasso />}

      {guardado.preparou && guardado.preparou.length > 0 && (
        <div className="familia-cartao">
          {guardado.preparou.map((item) => (
            <p key={item.rotulo} className="text-large">
              <strong>{item.rotulo}:</strong> {item.texto}
            </p>
          ))}
        </div>
      )}

      {guardado.gosta && guardado.gosta.length > 0 && (
        <div className="familia-cartao">
          <p className="text-large">{T.gostaLembrete(guardado.gosta)}</p>
        </div>
      )}

      {espera}

      <h1 className="header-large">{T.comoFoi}</h1>
      <p className="text-large">{T.comoFoiApoio}</p>
      {desfecho === null && (
        <div className="familia-opcoes" role="group" aria-label={T.comoFoi}>
          {DESFECHOS.map((opcao) => (
            <Button key={opcao} tamanho="medium" larguraTotal variante="secondary" onClick={() => void responder(opcao)}>
              {T.comoFoiOpcoes[opcao]}
            </Button>
          ))}
        </div>
      )}
      {desfecho === "passou" && (
        <p className="text-large" role="status">
          {T.depoisPassou}
        </p>
      )}
      {desfecho === "ainda_nao" && (
        <div className="familia-cartao" role="status">
          <p className="text-large">{T.depoisAindaNao}</p>
          <div className="familia-acoes">
            <ActionButton tamanho="medium" larguraTotal label={T.ligar188} icon="phone" href="tel:188" />
            <Button variante="secondary" tamanho="medium" larguraTotal onClick={recomecar}>
              {T.verDeNovo}
            </Button>
          </div>
        </div>
      )}

      <div>
        <Button variante="transparent" tamanho="medium" semPadding href={`${HREF_VONTADE}?forma=editar`}>
          {T.editar}
        </Button>
      </div>
      {volta?.()}
      <PainelInferior botoes={volta?.()} variante="concluido" visivel={aba.aberta} {...TEXTOS_CONCLUIDO_PRUMO.vontade} rotuloIr="Voltar ao início" hrefIr={HREF_PAINEL_PRUMO} onFechar={aba.fechar} />
    </section>
  );
}
