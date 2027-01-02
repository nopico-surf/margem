"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CardProfissionais } from "@/components/conversa/CardProfissionais";
import { idProfissionaisPrumo, rolarAoCarrossel, TextoComLinks } from "@/components/prumo/LinkProfissional";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { TopoComProgresso } from "@/components/prumo/TopoComProgresso";
import { ActionButton } from "@/components/ui/ActionButton";
import { Button } from "@/components/ui/Button";
import { PainelInferior } from "@/components/ui/PainelInferior";
import { useAbaConcluida } from "@/lib/prumo/use-aba-concluida";
import { hrefTelefone, hrefWhatsappContato, type ContatoDoPlano } from "@/lib/familia/plano-seguranca";
import { useEtapaNaUrl } from "@/lib/familia/useEtapaNaUrl";
import { chamarApi, clienteAuth } from "@/lib/prumo/auth-cliente";
import { TEXTOS_PAINEL_PRUMO } from "@/lib/prumo/painel";
import { HREF_LP_PRUMO, HREF_PAINEL_PRUMO } from "@/lib/prumo/config";
import { voltarTela } from "@/lib/voltar";
import { guardarVolta } from "@/lib/prumo/conta-cliente";
import { diagnosticoAbreResultado } from "@/lib/prumo/diagnostico";
import { ANTES, rotuloDaSituacao } from "@/lib/prumo/diario";
import {
  avisosDaEscorregada,
  COMBINADOS_ESCORREGADA,
  ESTADOS_ESCORREGADA,
  origemDaEscorregada,
  PREFIRO_NAO_CONTAR,
  TEXTOS_ESCORREGAR_PRUMO as T,
  versaoCurta,
  type CombinadoEscorregada,
  type EstadoEscorregada,
} from "@/lib/prumo/escorregar";
import { trackPrumo } from "@/lib/prumo/eventos";
import { familiasDasRespostas } from "@/lib/prumo/familias";
import { CHAVE_PLANO_VONTADE_PRUMO, lerGuardado, semNumero, TEXTOS_VONTADE_PRUMO } from "@/lib/prumo/plano-vontade";
import { lerRespostasPrumo } from "@/lib/prumo/respostas-cliente";
import { recarregarSemGtm } from "@/lib/sem-medicao";
import type { ProfissionalCadastrado } from "@/lib/supabase";
import { temWhatsapp } from "@/lib/telefone";
import { Chips } from "../diario/DiarioPrumo";

// "Se escorregar" do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T11). Sempre liberado, desde o primeiro dia, fora
// da trava semanal. Etapas na URL (?tela=...): passo 1 (como você está agora), "passou-mal", "autolesao" (o fluxo
// para aqui) e os passos 2 a 6. ?versao=curta (módulo 1) mostra só os passos 1 a 3.
// ?origem=plano ("Acabei usando" do plano para a vontade) e ?origem=painel mandam a origem no
// prumo_escorregada_aberta; sem origem, os módulos.
//
// É a ferramenta de um momento difícil: o passo 1 e os contatos de emergência não dependem do servidor. Sem rede,
// os contatos saem do plano para a vontade guardado no aparelho e os avisos, do diagnóstico do aparelho.
// O que não chega ao servidor sem rede não volta a ser mandado. Sem conta (ou sem perfil) nada é gravado, e a
// tela não mostra erro nem "salvo" (01/01/2027).
// Interpretações, a confirmar: o passo 4 é um toque (o gatilho escolhido ou "Prefiro não contar agora") e grava o
// dia no diário nos dois casos; o passo 5 só aparece com combinado nesta semana; "Mudar meu combinado" abre o
// combinado (P3-T09) sem passar pelo passo 6.

const ROTA = "/api/prumo/programa/escorregar";
const HREF_AJUDA_AGORA = "/prumo/ajuda-agora";
const HREF_PLANO_VONTADE = "/prumo/programa/vontade";
const HREF_COMBINADO = "/prumo/programa/combinado";
const HREF_FICHA = "/prumo/programa/ficha";
const HREF_MODULO_1 = "/prumo/programa/semana/1";

// "nada": sem conta ou sem perfil, não havia o que gravar.
type Gravacao = "salvo" | "falhou" | "nada";

type Etapa = "1" | "passou_mal" | "autolesao" | "2" | "3" | "4" | "5" | "6";

type Dados = { apostas: boolean; tolerancia: boolean; contatos: ContatoDoPlano[]; combinado: boolean; gosta?: string[]; lugar?: string; mensagem?: string; forca?: string };

function codificarEtapa(etapa: Etapa) {
  if (etapa === "1") return null;
  return etapa === "passou_mal" ? "passou-mal" : etapa;
}

// O que o aparelho já sabe, para abrir sem esperar o servidor: os contatos do plano para a vontade guardado e os
// avisos pelo diagnóstico. Sem combinado: sem rede não dá para saber.
function dadosDoAparelho(): { dados: Dados; temPlano: boolean } {
  let contatos: ContatoDoPlano[] = [];
  let gosta: string[] = [];
  let temPlano = false;
  try {
    const guardado = lerGuardado(window.localStorage.getItem(CHAVE_PLANO_VONTADE_PRUMO));
    if (guardado) {
      contatos = guardado.plano.contatos;
      gosta = guardado.gosta ?? [];
      temPlano = true;
    }
  } catch {}
  return { dados: { ...avisosDaEscorregada(familiasDasRespostas(lerRespostasPrumo())), contatos, combinado: false, gosta }, temPlano };
}

// A linha desta vez, para quem sai do meio (Editar, plano) e volta ao mesmo passo. As ferramentas carregam a
// página de novo, por isso fica no aparelho e não na memória.
const CHAVE_EM_ABERTO = "margem-prumo-escorregada";

function lerEmAberto() {
  try {
    return window.sessionStorage.getItem(CHAVE_EM_ABERTO);
  } catch {
    return null;
  }
}

function guardarEmAberto(id: string | null) {
  try {
    if (id) window.sessionStorage.setItem(CHAVE_EM_ABERTO, id);
    else window.sessionStorage.removeItem(CHAVE_EM_ABERTO);
  } catch {}
}

export function EscorregarPrumo({ profissionais }: { profissionais: ProfissionalCadastrado[] }) {
  const router = useRouter();
  const parametros = useSearchParams();
  const curta = versaoCurta(parametros);
  const origem = origemDaEscorregada(parametros);
  const { etapa, irPara, voltar, podeVoltar } = useEtapaNaUrl<Etapa>("1", codificarEtapa, true);
  const [dados, setDados] = useState<Dados | null>(null);
  const [psicologos, setPsicologos] = useState(false);
  const [salvando, setSalvando] = useState(false);
  // O passo 1 não avisa: os contatos de emergência não dividem a tela com um erro de gravação.
  const [naoSalvou, setNaoSalvou] = useState(false);
  // O passo 4 gravou: vale para a aba de concluído depois do passo 5.
  const [gravou, setGravou] = useState(false);
  // A linha de prumo_escorregadas desta vez (criada no passo 1).
  const id = useRef<string | null>(null);
  // O passo 1 ainda indo para o servidor: os passos seguintes esperam por ele.
  const primeiro = useRef<Promise<Gravacao> | null>(null);
  const estadoAtual = useRef<EstadoEscorregada>("bem");
  const aba = useAbaConcluida();

  useEffect(() => {
    if (recarregarSemGtm()) return;
    let ativo = true;
    const busca = new URLSearchParams(window.location.search);
    // Com ?tela na URL é a volta de onde a pessoa saiu; sem, é uma vez nova.
    const emAberto = lerEmAberto();
    if (busca.has("tela") && emAberto) id.current = emAberto;
    else {
      guardarEmAberto(null);
      trackPrumo("prumo_escorregada_aberta", { origem: origemDaEscorregada(busca) });
    }
    const local = dadosDoAparelho();
    (async () => {
      // Com o plano no aparelho, a tela nunca sai daqui por causa da sessão ou do servidor.
      const sair = (destino: string, volta?: string) => {
        if (local.temPlano || !ativo) return;
        if (volta) guardarVolta(volta);
        router.replace(destino);
      };
      const voltaDaqui = `/prumo/programa/escorregar${window.location.search}`;
      const { data } = (await clienteAuth()
        ?.auth.getSession()
        .catch(() => null)) ?? { data: { session: null } };
      if (!ativo) return;
      if ((!data.session || data.session.user.is_anonymous === true) && local.temPlano) {
        setDados(local.dados);
        return;
      }
      // O passo 1 abre já, com o que o aparelho sabe, e o servidor completa.
      setDados(local.dados);
      const resposta = await chamarApi(ROTA).catch(() => null);
      if (!ativo || !resposta) return;
      if (resposta.status === 401) return sair("/prumo/conta", voltaDaqui);
      if (resposta.status === 403) {
        const { error } = ((await resposta.json().catch(() => null)) ?? {}) as { error?: string };
        if (error === "sem_perfil") return sair("/prumo/programa/comecar");
        return sair(diagnosticoAbreResultado(lerRespostasPrumo()) ? "/prumo/resultado" : HREF_LP_PRUMO);
      }
      if (!resposta.ok) return;
      const lidos = (await resposta.json()) as Dados;
      if (ativo) setDados(lidos);
    })();
    return () => {
      ativo = false;
    };
    // Só na abertura: o router e os parâmetros não mudam o que a leitura faz.
  }, []);

  if (!dados) return <EsqueletoFamilia />;

  const contatos = dados.contatos.filter((contato) => contato.telefone);
  const temPlanoDaEscorregada = Boolean(dados.lugar || dados.mensagem);
  const destinoDeSaida = curta ? HREF_MODULO_1 : origem === "plano" ? HREF_PLANO_VONTADE : HREF_PAINEL_PRUMO;

  async function enviar(corpo: Record<string, unknown>): Promise<Gravacao> {
    const { data } = (await clienteAuth()
      ?.auth.getSession()
      .catch(() => null)) ?? { data: { session: null } };
    if (!data.session || data.session.user.is_anonymous === true) return "nada";
    const resposta = await chamarApi(ROTA, { method: "POST", body: JSON.stringify({ ...corpo, id: id.current }) }).catch(() => null);
    if (!resposta) return "falhou";
    const lido = ((await resposta.json().catch(() => null)) ?? {}) as { id?: string; error?: string };
    if (lido.error === "sem_perfil") return "nada";
    if (!resposta.ok) return "falhou";
    if (lido.id) {
      id.current = lido.id;
      guardarEmAberto(lido.id);
    }
    return "salvo";
  }

  // Passos 4 e 5: só mandam depois de a linha desta vez existir. Se o passo 1 falhou, ele vai de novo.
  async function enviarDepoisDoPrimeiro(corpo: Record<string, unknown>) {
    await primeiro.current;
    if (!id.current) {
      const resultado = await enviar({ acao: "estado", estado: estadoAtual.current });
      if (!id.current) return resultado;
    }
    return enviar(corpo);
  }

  async function escolherEstado(valor: string) {
    const estado = valor as EstadoEscorregada;
    // A tela segue na hora: os contatos de emergência não esperam o servidor.
    irPara(estado === "bem" ? "2" : estado);
    estadoAtual.current = estado;
    primeiro.current = enviar({ acao: "estado", estado });
    await primeiro.current;
  }

  async function contarAntes(valor: string) {
    setSalvando(true);
    const resultado = await enviarDepoisDoPrimeiro({ acao: "antes", antes: valor === PREFIRO_NAO_CONTAR ? [] : [valor] });
    // Segue mesmo sem gravar; o aviso aparece na tela seguinte.
    setNaoSalvou(resultado === "falhou");
    setGravou(resultado === "salvo");
    setSalvando(false);
    if (dados?.combinado) irPara("5");
    else {
      irPara("6");
    }
  }

  async function escolherCombinado(valor: string) {
    const combinado = valor as CombinadoEscorregada;
    setSalvando(true);
    const resultado = await enviarDepoisDoPrimeiro({ acao: "combinado", combinado });
    setNaoSalvou(resultado === "falhou");
    setSalvando(false);
    if (combinado === "menos") router.push(HREF_COMBINADO);
    else {
      irPara("6");
      if (resultado !== "salvo") setGravou(false);
    }
  }

  // Os passos numerados têm contagem. Sem combinado, o 5 é pulado; a versão curta vai até o 3. "Passando mal" e
  // autolesão são desvios de cuidado, sem contagem.
  const posicao = etapa === "6" && !dados.combinado ? 5 : Number(etapa) || undefined;
  const topo = (
    <TopoComProgresso
      onVoltar={() => (podeVoltar ? voltar() : voltarTela(router, destinoDeSaida))}
      rotuloVoltar="Voltar"
      atual={posicao}
      total={posicao ? (curta ? 3 : dados.combinado ? 6 : 5) : undefined}
    />
  );

  const carrossel = (
    <CardProfissionais profissionais={profissionais} variante="home" especialidades={["psicologo"]} id={idProfissionaisPrumo("psicologo")} origem="prumo-escorregar" />
  );

  // ===== Passo 1 =====
  if (etapa === "1") {
    return (
      <section className="familia-pergunta">
        {topo}
        <h1 className="header-large">{T.comoEsta}</h1>
        <Chips
          rotulo={T.comoEsta}
          opcoes={ESTADOS_ESCORREGADA.map((valor) => ({ valor, rotulo: T.estados[valor] }))}
          marcado={() => false}
          onEscolher={(valor) => void escolherEstado(valor)}
        />
        {/* Preencher com calma, sem contar como escorregada (01/01/2027). */}
        <div>
          <Button variante="transparent" tamanho="medium" semPadding href={`${HREF_FICHA}?id=escorregar`}>
            {temPlanoDaEscorregada ? T.editarPlano : T.montarPlano}
          </Button>
        </div>
      </section>
    );
  }

  // ===== "Estou passando mal" =====
  if (etapa === "passou_mal") {
    return (
      <section className="familia-pergunta">
        {topo}
        <div className="familia-cartao familia-cartao-alerta">
          <h1 className="text-large">{T.passouMal}</h1>
          <div className="familia-acoes">
            <ActionButton tamanho="medium" larguraTotal label={T.ligar192} icon="phone" href="tel:192" />
            <Button variante="secondary" tamanho="medium" larguraTotal href={HREF_AJUDA_AGORA}>
              {T.verOQueFazer}
            </Button>
          </div>
        </div>
        <Button variante="secondary" tamanho="medium" larguraTotal onClick={() => irPara("2")}>
          {T.continuarMelhor}
        </Button>
      </section>
    );
  }

  // ===== "Estou pensando em me machucar": o fluxo para aqui =====
  if (etapa === "autolesao") {
    return (
      <section className="familia-pergunta">
        {topo}
        <div className="familia-cartao familia-cartao-alerta">
          <h1 className="text-large">{T.autolesao}</h1>
          <div className="familia-acoes">
            <ActionButton tamanho="medium" larguraTotal label={T.ligar188} icon="phone" href="tel:188" />
            <ActionButton tamanho="medium" larguraTotal label={T.ligar192} icon="phone" href="tel:192" />
            <Button variante="secondary" tamanho="medium" larguraTotal onClick={() => setPsicologos(true)}>
              {T.verPsicologo}
            </Button>
          </div>
        </div>
        {psicologos && carrossel}
      </section>
    );
  }

  // ===== Passo 2 =====
  if (etapa === "2") {
    return (
      <section className="familia-pergunta">
        {topo}
        <h1 className="text-large">{dados.apostas ? T.aconteceApostas : T.acontece}</h1>
        <Button tamanho="medium" larguraTotal onClick={() => irPara("3")}>
          {T.verOQueFazer}
        </Button>
      </section>
    );
  }

  // ===== Passo 3 =====
  if (etapa === "3") {
    return (
      <section className="familia-pergunta">
        {topo}
        <h1 className="text-large">{T.tresCoisas}</h1>
        {(dados.lugar || dados.mensagem || dados.forca) && (
          <div className="familia-cartao">
            {[
              [T.ondeIr, dados.lugar],
              [T.mensagem, dados.mensagem],
              [T.forca, dados.forca],
            ].map(
              ([rotulo, texto]) =>
                texto && (
                  <p key={rotulo} className="text-large">
                    <strong>{rotulo}</strong> {texto}
                  </p>
                ),
            )}
            <div>
              <Button variante="transparent" tamanho="medium" semPadding href={`${HREF_FICHA}?id=${dados.lugar || dados.mensagem ? "escorregar" : "motivos"}&volta=escorregar`}>
                {T.editar}
              </Button>
            </div>
          </div>
        )}
        {!temPlanoDaEscorregada && (
          <Button variante="secondary" tamanho="medium" larguraTotal href={`${HREF_FICHA}?id=escorregar&volta=escorregar`}>
            {T.montarPlano}
          </Button>
        )}
        <div className="familia-acoes">
          {semNumero(dados.contatos).map((contato) => (
            <p key={contato.nome} className="text-medium-regular familia-texto-suave">
              {TEXTOS_VONTADE_PRUMO.semNumero(contato.nome)}
            </p>
          ))}
          {contatos.map((contato, indice) => {
            const nome = contato.nome || contato.telefone;
            return (
              <Fragment key={indice}>
                <p className="header-small">{nome}</p>
                {temWhatsapp(contato.telefone) && <ActionButton tamanho="medium" larguraTotal label={TEXTOS_VONTADE_PRUMO.mandarWhatsapp} icon="whatsapp" href={dados.mensagem ? `${hrefWhatsappContato(contato.telefone)}?text=${encodeURIComponent(dados.mensagem)}` : hrefWhatsappContato(contato.telefone)} />}
                <ActionButton tamanho="medium" larguraTotal label={TEXTOS_VONTADE_PRUMO.ligar} icon="phone" href={hrefTelefone(contato.telefone)} />
              </Fragment>
            );
          })}
        </div>
        {dados.gosta && dados.gosta.length > 0 && (
          <div className="familia-cartao">
            <p className="text-large">{TEXTOS_VONTADE_PRUMO.gostaLembrete(dados.gosta)}</p>
          </div>
        )}
        {dados.tolerancia && (
          <div className="familia-cartao familia-cartao-alerta">
            <p className="text-large">{T.tolerancia}</p>
          </div>
        )}
        {/* Seguir e abrir o plano ficam fora do bloco das pessoas (01/01/2027). */}
        <div className="familia-acoes">
          {curta ? (
            <Button variante="secondary" tamanho="medium" larguraTotal href={HREF_MODULO_1}>
              {T.voltarAoModulo}
            </Button>
          ) : (
            <Button tamanho="medium" larguraTotal onClick={() => irPara("4")}>
              {T.continuar}
            </Button>
          )}
          <Button variante="secondary" tamanho="medium" larguraTotal href={HREF_PLANO_VONTADE}>
            {T.abrirPlano}
          </Button>
        </div>
      </section>
    );
  }

  // ===== Passo 4 (opcional) =====
  if (etapa === "4") {
    return (
      <section className="familia-pergunta">
        {topo}
        <h1 className="header-medium">{T.contarAntes}</h1>
        <Chips
          rotulo={T.contarAntes}
          opcoes={[...ANTES.map((valor) => ({ valor, rotulo: rotuloDaSituacao(valor) })), { valor: PREFIRO_NAO_CONTAR, rotulo: T.prefiroNaoContar }]}
          marcado={() => false}
          onEscolher={salvando ? () => {} : (valor) => void contarAntes(valor)}
        />
      </section>
    );
  }

  // ===== Passo 5 (opcional) =====
  if (etapa === "5") {
    return (
      <section className="familia-pergunta">
        {topo}
        <h1 className="header-medium">{T.combinado}</h1>
        {naoSalvou && (
          <p className="text-small-regular familia-erro" role="alert">
            {TEXTOS_PAINEL_PRUMO.falhaAoSalvar}
          </p>
        )}
        <Chips
          rotulo={T.combinado}
          opcoes={COMBINADOS_ESCORREGADA.map((valor) => ({ valor, rotulo: T.combinados[valor] }))}
          marcado={() => false}
          onEscolher={salvando ? () => {} : (valor) => void escolherCombinado(valor)}
        />
      </section>
    );
  }

  // ===== Passo 6 =====
  return (
    <section className="familia-pergunta">
      {topo}
      <h1 className="text-large">
        <TextoComLinks texto={T.conversar} aoAbrir={() => rolarAoCarrossel(idProfissionaisPrumo("psicologo"))} />
      </h1>
      {naoSalvou && (
        <p className="text-small-regular familia-erro" role="alert">
          {TEXTOS_PAINEL_PRUMO.falhaAoSalvar}
        </p>
      )}
      {carrossel}
      {/* A animação não cobre os psicólogos: só abre no "Concluir", e só se gravou (01/01/2027). */}
      <Button tamanho="medium" larguraTotal onClick={() => (gravou ? aba.abrir() : router.push(HREF_PAINEL_PRUMO))}>
        {T.concluir}
      </Button>
      <PainelInferior variante="concluido" visivel={aba.aberta} {...T.salvo} rotuloIr={T.voltarAoPainel} hrefIr={HREF_PAINEL_PRUMO} onFechar={aba.fechar} />
    </section>
  );
}
