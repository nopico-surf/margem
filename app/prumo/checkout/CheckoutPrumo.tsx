"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CardPlano } from "@/components/apoio/CardPlano";
import { DadosPixModal } from "@/components/apoio/DadosPixModal";
import { FormularioDadosPix } from "@/components/apoio/FormularioDadosPix";
import { TelaPix } from "@/components/apoio/TelaPix";
import { CardHeader } from "@/components/conversa/CardHeader";
import { ContainerConteudo } from "@/components/conversa/ContainerConteudo";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { SeloDevolucao } from "@/components/familia/SeloDevolucao";
import { Footer } from "@/components/layout/Footer";
import { GlifoArrowBack } from "@/components/icons/glifos";
import { IconeConfirmado, IconeEditar } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { InputText } from "@/components/ui/InputText";
import { Loader } from "@/components/ui/Loader";
import { PainelInferior } from "@/components/ui/PainelInferior";
import {
  CAMPO_DO_ERRO,
  ERRO_DADOS_RECUSADOS,
  ERRO_DO_CAMPO,
  ERRO_PAGAMENTO_INDISPONIVEL,
  ERROS_DE_CAMPO,
  campoValido,
  usePix,
  type Campo,
  type QrCodeDaRota,
} from "@/lib/apoio/pix-cliente";
import { useEtapaNaUrl } from "@/lib/familia/useEtapaNaUrl";
import {
  SESSAO_MAXIMA,
  SESSAO_MINIMA,
  VALORES_PROGRAMA,
  SESSAO_SUGERIDA,
  VALORES_SESSAO,
  montarCompra,
  valorDaSessaoValido,
  valorSugerido,
  valoresDoPrograma,
  type PlanoFamilia,
} from "@/lib/familia/oferta";
import { chamarApi, sessaoSemLogin } from "@/lib/prumo/auth-cliente";
import { HREF_LP_PRUMO, HREF_PAINEL_PRUMO } from "@/lib/prumo/config";
import { trackPrumo } from "@/lib/prumo/eventos";
import { vagasAbertas } from "@/lib/prumo/vagas";
import { voltarTela } from "@/lib/voltar";
import { dadosDoAnuncio } from "@/lib/origem-anuncio";

// Checkout do Prumo (fila docs/prumo/P2-P4-fila.md, P4-T02). Cópia enxuta de app/familia/checkout/CheckoutCliente.tsx
// (o Prumo não refatora o Fôlego): as mesmas etapas, os mesmos componentes do /plano (CardPlano, FormularioDadosPix,
// TelaPix, lib/apoio/pix-cliente.ts), os mesmos códigos de erro e as mesmas mensagens, com a régua de valores de
// lib/familia/oferta.ts. Diferenças: sessão e rotas do Prumo, plano vindo de ?plano=, os textos da fila e os eventos.
//
// Nome e CPF ficam só na memória da aba, pra "Gerar um novo" reaproveitar. No Mixpanel entram só a etapa e o plano
// (prumo_checkout_etapa e prumo_compra_concluida), nunca valor, nome, CPF ou e-mail. Nada vai pro dataLayer.
// Com as vagas fechadas (lib/prumo/vagas.ts), a tela volta para a LP.

const MINIMO_PROGRAMA = VALORES_PROGRAMA[0];
const MAXIMO_PROGRAMA = VALORES_PROGRAMA[VALORES_PROGRAMA.length - 1];
const COMECAR = "/prumo/programa/comecar";

const NOTA_FIXA = "O Prumo não é terapia. A sessão, se você escolher, é com um psicólogo parceiro.";
const NOTA_PRAZO = "Um Pix só, sem mensalidade. O programa tem 8 semanas, pode ser feito em até 10, e as ferramentas ficam liberadas para sempre.";

type Etapa = "carregando" | "plano" | "valor" | "sessao" | "resumo" | "dados" | "pix" | "expirado" | "confirmado";

// Onde a pessoa está no checkout, só nesta aba: atualizar não volta à primeira tela nem perde o Pix gerado.
// Nome e CPF não são guardados.
const CHAVE_CHECKOUT = "margem-prumo-checkout";
type Rascunho = {
  plano: PlanoFamilia;
  valor: number;
  sessao: number | null;
  etapa: Etapa;
  pix: { apoioId: string; payload: string; imagemBase64: string; expiraEm: number } | null;
};

function lerRascunho() {
  try {
    return JSON.parse(window.sessionStorage.getItem(CHAVE_CHECKOUT) ?? "null") as Rascunho | null;
  } catch {
    return null;
  }
}

function guardarRascunho(rascunho: Rascunho | null) {
  try {
    if (rascunho) window.sessionStorage.setItem(CHAVE_CHECKOUT, JSON.stringify(rascunho));
    else window.sessionStorage.removeItem(CHAVE_CHECKOUT);
  } catch {}
}

function planoDaUrl(): PlanoFamilia | null {
  const plano = new URLSearchParams(window.location.search).get("plano");
  return plano === "programa" || plano === "acompanhamento" ? plano : null;
}

export function CheckoutPrumo() {
  const router = useRouter();
  const { etapa, irPara, trocar, concluir, voltar: voltarEtapa, podeVoltar: temEtapaAnterior, retomar } = useEtapaNaUrl<Etapa>(
    "carregando",
    (e) => (e === "carregando" || e === "plano" ? null : e),
    true,
  );
  const [plano, setPlano] = useState<PlanoFamilia>("programa");
  const [valor, setValor] = useState<number>(valorSugerido("programa"));
  const [sessao, setSessao] = useState<number | null>(null);
  const [outroValorAberto, setOutroValorAberto] = useState(false);
  const [outroValor, setOutroValor] = useState("");
  const [erroOutroValor, setErroOutroValor] = useState("");
  const [nome, setNome] = useState("");
  const [cpfCnpj, setCpfCnpj] = useState("");
  const [errosDeCampo, setErrosDeCampo] = useState<Partial<Record<Campo, string>>>({});
  const [erroGeral, setErroGeral] = useState("");
  const [gerando, setGerando] = useState(false);
  const [dadosAbertos, setDadosAbertos] = useState(false);
  const [painelVisivel, setPainelVisivel] = useState(false);
  // Voltou pelo lápis do resumo: a escolha leva de volta ao resumo, sem passar pela outra tela.
  const [editando, setEditando] = useState(false);
  const gerandoRef = useRef(false);

  const compra = montarCompra(plano, valor, sessao);

  const { pix, segundosRestantes, codigoCopiado, mostrarPix, copiarCodigo } = usePix({
    naTela: etapa === "pix",
    // Segue conferindo depois do código vencido: o pagamento feito no fim do prazo entra atrasado.
    consultando: etapa === "pix" || etapa === "expirado",
    onExpirou: () => trocar("expirado"),
    onStatus: ({ status, pago }) => {
      if (pago || status === "pago") {
        trocar("confirmado");
        trackPrumo("prumo_compra_concluida", { plano });
      } else if (status === "expirado" && etapa === "pix") trocar("expirado");
    },
  });

  // Endereço de volta do login: o checkout com o plano escolhido.
  function irParaConta(escolhido: PlanoFamilia | null) {
    const volta = escolhido ? `/prumo/checkout?plano=${escolhido}` : "/prumo/checkout";
    router.replace(`/prumo/conta?volta=${encodeURIComponent(volta)}`);
  }

  // Abre no valor do plano da URL (ou na escolha do plano). Sem conta com login vai para /prumo/conta e volta pra
  // cá; com acesso já liberado, para o painel (a conta de teste fica, pra testar a compra).
  useEffect(() => {
    (async () => {
      if (!vagasAbertas()) return router.replace(HREF_LP_PRUMO);
      const daUrl = planoDaUrl();
      if (await sessaoSemLogin()) return irParaConta(daUrl);
      const resposta = await chamarApi("/api/prumo/perfil");
      if (!resposta || resposta.status === 401) return irParaConta(daUrl);
      if (resposta.ok) {
        const dados = (await resposta.json().catch(() => null)) as { acesso?: boolean; testador?: boolean; perfil?: { nome?: string | null } | null } | null;
        if (dados?.acesso && !dados.testador) return router.replace(HREF_PAINEL_PRUMO);
        if (dados?.perfil?.nome) setNome(dados.perfil.nome);
      }
      const guardado = lerRascunho();
      if (guardado && (!daUrl || daUrl === guardado.plano)) return continuarDe(guardado);
      if (!daUrl) return trocar("plano");
      setPlano(daUrl);
      setValor(valorSugerido(daUrl));
      trocar("valor");
    })();
    // Só na abertura.
  }, []);

  function continuarDe(r: Rascunho) {
    setPlano(r.plano);
    setValor(r.valor);
    setSessao(r.sessao);
    if (r.sessao !== null && !VALORES_SESSAO.some((opcao) => opcao === r.sessao)) {
      setOutroValorAberto(true);
      setOutroValor(String(r.sessao));
    }
    if (r.etapa === "pix" && r.pix && r.pix.expiraEm > Date.now()) {
      mostrarPix(r.pix.apoioId, { ...r.pix, expiraEm: new Date(r.pix.expiraEm).toISOString() });
      return retomar(["pix"]);
    }
    const caminho: Etapa[] = ["valor"];
    if (r.etapa !== "valor") {
      if (r.plano === "acompanhamento") caminho.push("sessao");
      if (r.etapa !== "sessao") caminho.push("resumo");
      // Um Pix vencido volta ao resumo, para gerar outro.
      if (r.etapa === "dados") caminho.push("dados");
    }
    retomar(caminho);
  }

  useEffect(() => {
    if (etapa === "carregando" || etapa === "plano") return;
    if (etapa === "confirmado" || etapa === "expirado") return guardarRascunho(null);
    guardarRascunho({ plano, valor, sessao, etapa, pix });
  }, [etapa, plano, valor, sessao, pix]);

  // Cada troca de tela começa do topo, e cada etapa vista vai pro funil.
  useEffect(() => {
    window.scrollTo(0, 0);
    if (etapa !== "carregando") trackPrumo("prumo_checkout_etapa", { etapa, plano });
    // O plano entra como propriedade, mas o evento é da troca de etapa.
  }, [etapa]);

  // A barra do Continuar e a do Gerar Pix entram subindo quando o resumo e a tela de dados abrem, como no /plano.
  useEffect(() => {
    if (etapa !== "dados" && etapa !== "resumo") {
      setPainelVisivel(false);
      return;
    }
    const quadro = requestAnimationFrame(() => setPainelVisivel(true));
    return () => cancelAnimationFrame(quadro);
  }, [etapa]);

  function escolherPlano(escolhido: PlanoFamilia) {
    setPlano(escolhido);
    // Valor que não existe na régua nova cai no sugerido, nunca fica sem seleção.
    if (!valoresDoPrograma(escolhido).includes(valor)) setValor(valorSugerido(escolhido));
    irPara("valor");
  }

  function escolherSessao(escolhido: number) {
    setSessao(escolhido);
    setOutroValorAberto(false);
    setOutroValor("");
    setErroOutroValor("");
  }

  function editar(tela: "valor" | "sessao") {
    setEditando(true);
    irPara(tela);
  }

  function continuarDoValor() {
    if (editando || plano === "programa") irPara("resumo");
    else {
      if (sessao === null && !outroValorAberto) setSessao(SESSAO_SUGERIDA);
      irPara("sessao");
    }
    setEditando(false);
  }

  function abrirOutroValor() {
    setOutroValorAberto(true);
    setSessao(null);
  }

  function mudarOutroValor(texto: string) {
    const numeros = texto.replace(/\D/g, "").slice(0, 3);
    setOutroValor(numeros);
    setErroOutroValor("");
    const numero = Number(numeros);
    setSessao(valorDaSessaoValido(numero) ? numero : null);
  }

  function conferirOutroValor() {
    if (outroValor === "" || valorDaSessaoValido(Number(outroValor))) return;
    setErroOutroValor(`Escolha um valor entre R$ ${SESSAO_MINIMA} e R$ ${SESSAO_MAXIMA}.`);
  }

  function voltar() {
    if (temEtapaAnterior) voltarEtapa();
    else voltarTela(router, HREF_LP_PRUMO);
  }

  function mudarCampo(campo: Campo, texto: string) {
    if (campo === "nome") setNome(texto);
    if (campo === "cpfCnpj") setCpfCnpj(texto.replace(/\D/g, "").slice(0, 14));
    if (errosDeCampo[campo]) setErrosDeCampo((erros) => ({ ...erros, [campo]: undefined }));
    if (erroGeral) setErroGeral("");
  }

  function conferirCampo(campo: Campo) {
    const texto = campo === "nome" ? nome : cpfCnpj;
    if (texto.trim() === "" || campoValido(campo, texto)) return;
    setErrosDeCampo((erros) => ({ ...erros, [campo]: ERRO_DO_CAMPO[campo] }));
  }

  async function gerarPix() {
    if (gerandoRef.current) return;
    // O botão nunca fica desabilitado: com campo vazio ou inválido, o toque mostra os erros na hora.
    const invalidos = (["nome", "cpfCnpj"] as const).filter((campo) => !campoValido(campo, campo === "nome" ? nome : cpfCnpj));
    if (invalidos.length > 0) {
      setErrosDeCampo(Object.fromEntries(invalidos.map((campo) => [campo, ERRO_DO_CAMPO[campo]])));
      trocar("dados");
      return;
    }

    gerandoRef.current = true;
    setGerando(true);
    setErrosDeCampo({});
    setErroGeral("");
    try {
      const resposta = await chamarApi("/api/prumo/pix", {
        method: "POST",
        body: JSON.stringify({ plano, valor: compra.valorPrograma, valorSessao: compra.valorSessao, nome, cpfCnpj, ...dadosDoAnuncio() }),
      });
      if (!resposta || resposta.status === 401) {
        irParaConta(plano);
        return;
      }
      const corpo = (await resposta.json().catch(() => null)) as { apoioId?: string; qrCode?: QrCodeDaRota; error?: string } | null;
      if (resposta.ok && corpo?.apoioId && corpo.qrCode) {
        mostrarPix(corpo.apoioId, corpo.qrCode);
        concluir("pix");
        return;
      }
      const codigo = corpo?.error;
      if (codigo && codigo in ERROS_DE_CAMPO) {
        const chave = codigo as keyof typeof ERROS_DE_CAMPO;
        setErrosDeCampo({ [CAMPO_DO_ERRO[chave]]: ERROS_DE_CAMPO[chave] });
        trocar("dados");
      } else if (codigo === "acesso_ja_liberado") {
        router.replace(HREF_PAINEL_PRUMO);
      } else if (codigo === "valor_invalido") {
        trocar("plano");
      } else {
        setErroGeral(codigo === "dados_recusados" ? ERRO_DADOS_RECUSADOS : ERRO_PAGAMENTO_INDISPONIVEL);
        trocar("dados");
      }
    } catch {
      setErroGeral(ERRO_PAGAMENTO_INDISPONIVEL);
      trocar("dados");
    } finally {
      gerandoRef.current = false;
      setGerando(false);
    }
  }

  if (etapa === "carregando") return <EsqueletoFamilia variante="checkout" />;

  if (gerando) {
    return (
      <div className="plano-pagina familia-checkout" aria-busy="true">
        <ContainerConteudo id="prumo-carregando">
          <Loader />
        </ContainerConteudo>
      </div>
    );
  }

  // "Por que pedimos esses dados?" abre como no /plano: página própria por cima do fluxo.
  if (dadosAbertos) {
    return (
      <div className="dados-page">
        <DadosPixModal semNotaFiscal onClose={() => setDadosAbertos(false)} />
      </div>
    );
  }

  const textoDoValor = `Valor total: R$ ${compra.total}`;
  const podeVoltar = etapa === "plano" || etapa === "valor" || etapa === "sessao" || etapa === "resumo" || etapa === "dados";
  const continuarDoResumo = () => irPara("dados");
  const notaFixa = <p className="plano-nota plano-nota--normal">{NOTA_FIXA}</p>;

  return (
    <div className="plano-pagina familia-checkout" data-etapa={etapa}>
      {podeVoltar && (
        <div className="familia-checkout-topo">
          <button className="familia-voltar" type="button" aria-label="Voltar para a etapa anterior" onClick={voltar}>
            <GlifoArrowBack size={24} />
          </button>
        </div>
      )}

      {etapa === "plano" && (
        <ContainerConteudo id="prumo-plano">
          <CardHeader as="h1" title="Como você quer fazer o Prumo?" />
          <div className="plano-cards">
            <CardPlano
              arranjo="opcional"
              nome="Só o programa"
              descricao="As 8 semanas, com textos, exercícios e treino de conversa."
              faixa={{ valor: `R$ ${MINIMO_PROGRAMA} a R$ ${MAXIMO_PROGRAMA}` }}
              onSelecionar={() => escolherPlano("programa")}
            />
            <CardPlano
              arranjo="opcional"
              nome="O Prumo com acompanhamento"
              selo="20% de desconto"
              descricao="Tudo do programa de 8 semanas, mais:"
              complemento="a primeira sessão com um psicólogo parceiro, no valor que você escolher"
              faixa={{ antes: "A partir de ", valor: `R$ ${valoresDoPrograma("acompanhamento")[0]}`, depois: " + sessão" }}
              destaque
              onSelecionar={() => escolherPlano("acompanhamento")}
            />
          </div>
          <SeloDevolucao />
          {notaFixa}
        </ContainerConteudo>
      )}

      {etapa === "valor" && (
        <ContainerConteudo id="prumo-valor">
          <CardHeader
            as="h1"
            title="Quanto você quer pagar pelo programa?"
            description="O programa é o mesmo em qualquer valor. Quem paga mais ajuda quem pode pagar menos."
          />
          <div className="familia-chips familia-valores" role="group" aria-label="Valor do programa">
            {valoresDoPrograma(plano).map((opcao) => (
              <Button
                key={opcao}
                tamanho="medium"
                redondo
                variante={valor === opcao ? "primary" : "secondary"}
                aria-label={opcao === valorSugerido(plano) ? `R$ ${opcao}, sugerido` : `R$ ${opcao}`}
                onClick={() => setValor(opcao)}
              >
                R$ {opcao}
                {opcao === valorSugerido(plano) && <small> (sugerido)</small>}
              </Button>
            ))}
          </div>
          {plano === "programa" && <p className="plano-nota">{NOTA_PRAZO}</p>}
          <SeloDevolucao />
          <Button tamanho="medium" larguraTotal onClick={continuarDoValor}>
            {editando || plano === "programa" ? "Ver resumo" : "Escolher valor da sessão"}
          </Button>
        </ContainerConteudo>
      )}

      {etapa === "sessao" && (
        <ContainerConteudo id="prumo-sessao">
          <CardHeader
            as="h1"
            title="Quanto você quer pagar pela sessão?"
            description="A sessão é a mesma em qualquer valor: mesmo tempo, mesmo cuidado. Quem paga mais ajuda quem pode pagar menos."
          />
          <div className="familia-chips familia-valores" role="group" aria-label="Valor da sessão">
            {VALORES_SESSAO.map((opcao) => (
              <Button
                key={opcao}
                tamanho="medium"
                redondo
                variante={!outroValorAberto && sessao === opcao ? "primary" : "secondary"}
                aria-label={opcao === SESSAO_SUGERIDA ? `R$ ${opcao}, sugerido` : `R$ ${opcao}`}
                onClick={() => escolherSessao(opcao)}
              >
                R$ {opcao}
                {opcao === SESSAO_SUGERIDA && <small> (sugerido)</small>}
              </Button>
            ))}
            <Button tamanho="medium" redondo variante="transparent" onClick={abrirOutroValor}>
              Outro valor
            </Button>
          </div>
          {outroValorAberto && (
            <InputText
              id="prumo-outro-valor"
              rotulo="Outro valor"
              value={outroValor}
              onChange={mudarOutroValor}
              onBlur={conferirOutroValor}
              erro={erroOutroValor || undefined}
              descricao={`De R$ ${SESSAO_MINIMA} a R$ ${SESSAO_MAXIMA}`}
              inputMode="numeric"
              autoComplete="off"
              maxLength={3}
            />
          )}
          <SeloDevolucao />
          <Button tamanho="medium" larguraTotal disabled={sessao === null} onClick={() => { setEditando(false); irPara("resumo"); }}>
            Ver resumo
          </Button>
        </ContainerConteudo>
      )}

      {etapa === "resumo" && (
        <ContainerConteudo id="prumo-resumo">
          <CardHeader as="h1" title="Resumo do pagamento" description="Para trocar um valor, toque no lápis." />
          <section className="plano-resumo">
            <div className="plano-resumo-itens">
              <div className="plano-resumo-linha">
                <span>Programa de 8 semanas</span>
                <span className="plano-resumo-valor">
                  R$ {compra.valorPrograma}
                  <button type="button" aria-label="Trocar o valor do programa" onClick={() => editar("valor")}>
                    <IconeEditar />
                  </button>
                </span>
              </div>
              {compra.valorSessao !== null && (
                <div className="plano-resumo-linha">
                  <span>Primeira sessão com psicólogo</span>
                  <span className="plano-resumo-valor">
                    R$ {compra.valorSessao}
                    <button type="button" aria-label="Trocar o valor da sessão" onClick={() => editar("sessao")}>
                      <IconeEditar />
                    </button>
                  </span>
                </div>
              )}
            </div>
            <div className="plano-resumo-total">
              <span>Valor total</span>
              <strong>R$ {compra.total}</strong>
            </div>
          </section>
          <div className="plano-resumo-acoes">
            <p className="plano-nota">{NOTA_PRAZO}</p>
            <SeloDevolucao />
            <Button tamanho="medium" larguraTotal onClick={continuarDoResumo}>
              Preencher dados do Pix
            </Button>
          </div>
        </ContainerConteudo>
      )}

      {etapa === "dados" && (
        <FormularioDadosPix
          id="prumo-dados"
          titulo="Dados para o Pix"
          campos={["nome", "cpfCnpj"]}
          valores={{ nome, cpfCnpj, email: "" }}
          erros={errosDeCampo}
          erroGeral={erroGeral}
          textoDoValor={textoDoValor}
          onMudar={mudarCampo}
          onConferir={conferirCampo}
          onGerar={() => void gerarPix()}
          onPorQue={() => setDadosAbertos(true)}
        >
          <SeloDevolucao />
        </FormularioDadosPix>
      )}

      {(etapa === "pix" || etapa === "expirado") && pix && (
        <TelaPix
          id="prumo-pix"
          pix={pix}
          titulo="Pague com Pix"
          descricao="Quando o pagamento cair, esta tela avisa."
          segundosRestantes={segundosRestantes}
          vencido={etapa === "expirado" ? { titulo: "Este código venceu", botao: "Gerar novo Pix" } : null}
          codigoCopiado={codigoCopiado}
          onCopiar={() => void copiarCodigo()}
          onGerarOutro={() => void gerarPix()}
          gerando={gerando}
        >
          <SeloDevolucao />
        </TelaPix>
      )}

      {etapa === "confirmado" && (
        <ContainerConteudo id="prumo-confirmado">
          <div className="plano-confirmacao">
            <IconeConfirmado />
            <h1>Pagamento confirmado</h1>
          </div>
          <div className="familia-confirmado-textos">
            <p className="text-medium-regular">
              O seu acesso está aberto. A semana 1 começa com um texto de uns 8 minutos.
            </p>
            {plano === "acompanhamento" && <p className="text-medium-regular">Depois, escolha o psicólogo da sua sessão.</p>}
          </div>
          <div className="familia-acoes">
            <Button tamanho="medium" larguraTotal href={COMECAR}>
              Começar o programa
            </Button>
          </div>
        </ContainerConteudo>
      )}

      {etapa === "resumo" && <PainelInferior variante="continuar" visivel={painelVisivel} texto="Preencher dados do Pix" onContinuar={continuarDoResumo} />}
      {etapa === "dados" && <PainelInferior variante="pix" visivel={painelVisivel && !dadosAbertos} texto={textoDoValor} onGerar={() => void gerarPix()} />}
      <Footer compacto />
    </div>
  );
}
