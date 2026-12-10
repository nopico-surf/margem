"use client";

import { useEffect, useRef, useState } from "react";
import { Header } from "@/components/layout/Header";
import { SideMenu } from "@/components/layout/SideMenu";
import { Footer } from "@/components/layout/Footer";
import { CardHeader } from "@/components/conversa/CardHeader";
import { CheckBoxGroup } from "@/components/conversa/CheckBoxGroup";
import { ContainerConteudo } from "@/components/conversa/ContainerConteudo";
import { DadosPixModal } from "@/components/apoio/DadosPixModal";
import { FormularioDadosPix } from "@/components/apoio/FormularioDadosPix";
import { TelaPix } from "@/components/apoio/TelaPix";
import { IconeConfirmado } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { InputText } from "@/components/ui/InputText";
import { LoaderTela } from "@/components/ui/LoaderTela";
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
  type StatusDoPix,
} from "@/lib/apoio/pix-cliente";
import { CONTATOS } from "@/lib/contatos";
import { normalizarWhatsapp } from "@/lib/pacientes/whatsapp";

// Pagamento da consulta pelo link do profissional: valor, dados, Pix e confirmação. As telas de dados, do
// QR e o comportamento do Pix (contador, status, copiar, código vencido) são os do /plano e do checkout
// do Fôlego (FormularioDadosPix, TelaPix, lib/apoio/pix-cliente.ts); a escolha do valor repete a da
// sessão do checkout do Fôlego (botões de valor e "Outro valor"). Os textos do valor vêm do "Como
// funciona o valor" do site (lib/profissionais/como-funciona.ts).
//
// Nome e WhatsApp vêm antes do valor e identificam o paciente (fila docs/pacientes/P1-fila.md, T03; o
// servidor faz o resto em lib/pacientes/identificar.ts). Com "Lembrar neste aparelho" marcado, os dois
// ficam no localStorage e voltam preenchidos na próxima vez; desmarcado, o que estava guardado é apagado.
// O CPF fica só na memória da aba, pra "Gerar um novo" reaproveitar. Página sem medição.

const ROTA = "/pagar";
const LINK_WHATSAPP = CONTATOS.find((contato) => contato.tipo === "whatsapp")!.href;

// Textos da T03.
const ERRO_NOME_VAZIO = "Escreve seu nome pra gente saber de quem é o pagamento.";
const ERRO_WHATSAPP = "Confere o número: precisa ter DDD e 8 ou 9 dígitos.";
const NOTA_IDENTIFICACAO = "A Margem usa isso só pra saber que o pagamento é seu e avisar quem te atende. Nada de propaganda.";

const CHAVE_LEMBRAR = "margem-pagar-paciente";
type Lembrado = { nome: string; whatsapp: string };

// localStorage pode não existir ou recusar (modo privado, cota, bloqueio): nesses casos a página só não lembra.
function lerLembrado(): Lembrado | null {
  try {
    const bruto = window.localStorage.getItem(CHAVE_LEMBRAR);
    if (!bruto) return null;
    const dados = JSON.parse(bruto) as Partial<Lembrado> | null;
    if (!dados || typeof dados.nome !== "string" || typeof dados.whatsapp !== "string") return null;
    return { nome: dados.nome, whatsapp: dados.whatsapp };
  } catch {
    return null;
  }
}

function guardarLembrado(dados: Lembrado) {
  try {
    window.localStorage.setItem(CHAVE_LEMBRAR, JSON.stringify(dados));
  } catch {
    // Sem como guardar: na próxima vez a pessoa preenche de novo.
  }
}

function esquecerLembrado() {
  try {
    window.localStorage.removeItem(CHAVE_LEMBRAR);
  } catch {
    // Sem acesso ao localStorage: não há o que apagar.
  }
}

type Etapa = "valor" | "dados" | "pix" | "expirado" | "confirmado" | "link_invalido";
type Profissional = { nome: string; minimo: number; maximo: number; opcoes: number[] };

async function consultarPagamento(id: string): Promise<StatusDoPix | null> {
  const resposta = await fetch(`/api/consulta/${id}/status`, { cache: "no-store" });
  return resposta.ok ? ((await resposta.json()) as StatusDoPix) : null;
}

export function PagarCliente({ slug, profissional }: { slug: string; profissional: Profissional | null }) {
  const [etapa, setEtapa] = useState<Etapa>(profissional ? "valor" : "link_invalido");
  const [menuAberto, setMenuAberto] = useState(false);
  // O segundo valor da faixa é o sugerido: a tela já abre com ele escolhido.
  const valorSugerido = profissional?.opcoes[1] ?? null;
  const [valor, setValor] = useState<number | null>(valorSugerido);
  const [outroValorAberto, setOutroValorAberto] = useState(false);
  const [outroValor, setOutroValor] = useState("");
  const [erroOutroValor, setErroOutroValor] = useState("");
  const [nome, setNome] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [lembrar, setLembrar] = useState(true);
  const [erroNome, setErroNome] = useState("");
  const [erroWhatsapp, setErroWhatsapp] = useState("");
  const [cpfCnpj, setCpfCnpj] = useState("");
  const [errosDeCampo, setErrosDeCampo] = useState<Partial<Record<Campo, string>>>({});
  const [erroGeral, setErroGeral] = useState("");
  const [gerando, setGerando] = useState(false);
  const [dadosAbertos, setDadosAbertos] = useState(false);
  const [painelVisivel, setPainelVisivel] = useState(false);
  const gerandoRef = useRef(false);

  const { pix, segundosRestantes, codigoCopiado, mostrarPix, copiarCodigo } = usePix({
    naTela: etapa === "pix",
    consultando: etapa === "pix",
    consultar: consultarPagamento,
    onExpirou: () => setEtapa("expirado"),
    onStatus: ({ status, pago }) => {
      if (pago || status === "pago") setEtapa("confirmado");
      else if (status === "expirado") setEtapa("expirado");
    },
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [etapa]);

  // Depois de montar (o localStorage não existe no servidor): preenche o que estava guardado, sem
  // apagar o que a pessoa já tiver começado a digitar.
  useEffect(() => {
    const lembrado = lerLembrado();
    if (!lembrado) return;
    setNome((atual) => atual || lembrado.nome);
    setWhatsapp((atual) => atual || lembrado.whatsapp);
  }, []);

  // A barra do Gerar Pix entra subindo quando a tela de dados abre, como no /plano.
  useEffect(() => {
    if (etapa !== "dados") {
      setPainelVisivel(false);
      return;
    }
    const quadro = requestAnimationFrame(() => setPainelVisivel(true));
    return () => cancelAnimationFrame(quadro);
  }, [etapa]);

  if (!profissional || etapa === "link_invalido") {
    return (
      <main className="figma-result-page plano-pagina" data-etapa="link_invalido">
        <Header onOpenMenu={() => setMenuAberto(true)} mostrarProfissionais={false} />
        <SideMenu open={menuAberto} onClose={() => setMenuAberto(false)} rota={ROTA} soContatos />
        <ContainerConteudo id="pagar-aviso">
          <CardHeader as="h1" title="Esse link de pagamento não está mais valendo. Fale com a gente pelo WhatsApp para receber um novo." />
          <Button tamanho="medium" larguraTotal href={LINK_WHATSAPP} alvoExterno>
            Falar com a Margem no WhatsApp
          </Button>
        </ContainerConteudo>
        <Footer compacto />
      </main>
    );
  }

  const { minimo, maximo } = profissional;
  const valorNaFaixa = (numero: number) => Number.isInteger(numero) && numero >= minimo && numero <= maximo;

  function escolherValor(escolhido: number) {
    setValor(escolhido);
    setOutroValorAberto(false);
    setOutroValor("");
    setErroOutroValor("");
  }

  function abrirOutroValor() {
    setOutroValorAberto(true);
    setValor(null);
  }

  function mudarOutroValor(texto: string) {
    const numeros = texto.replace(/\D/g, "").slice(0, 3);
    setOutroValor(numeros);
    setErroOutroValor("");
    const numero = Number(numeros);
    setValor(valorNaFaixa(numero) ? numero : null);
  }

  function conferirOutroValor() {
    if (outroValor === "" || valorNaFaixa(Number(outroValor))) return;
    setErroOutroValor(`Escolha um valor entre R$ ${minimo} e R$ ${maximo}.`);
  }

  function mudarNome(texto: string) {
    setNome(texto);
    if (erroNome) setErroNome("");
  }

  function mudarWhatsapp(texto: string) {
    setWhatsapp(texto);
    if (erroWhatsapp) setErroWhatsapp("");
  }

  function conferirWhatsapp() {
    if (whatsapp.trim() === "" || normalizarWhatsapp(whatsapp)) return;
    setErroWhatsapp(ERRO_WHATSAPP);
  }

  function mudarLembrar(marcado: boolean) {
    setLembrar(marcado);
    if (!marcado) esquecerLembrado();
  }

  // Nome e WhatsApp são obrigatórios. Mostra os erros e devolve se dá pra seguir.
  function conferirIdentificacao() {
    const nomeOk = campoValido("nome", nome);
    const whatsappOk = normalizarWhatsapp(whatsapp) !== null;
    setErroNome(nomeOk ? "" : ERRO_NOME_VAZIO);
    setErroWhatsapp(whatsappOk ? "" : ERRO_WHATSAPP);
    return { nomeOk, whatsappOk };
  }

  function continuarParaPagamento() {
    if (valor === null) return;
    const { nomeOk, whatsappOk } = conferirIdentificacao();
    if (!nomeOk || !whatsappOk) {
      // Os campos ficam no topo e o botão no fim: leva a pessoa até o primeiro que falta.
      document.getElementById(nomeOk ? "pagar-whatsapp" : "pagar-nome")?.focus();
      return;
    }
    if (lembrar) guardarLembrado({ nome, whatsapp });
    else esquecerLembrado();
    setEtapa("dados");
  }

  function mudarCampo(campo: Campo, texto: string) {
    if (campo === "cpfCnpj") setCpfCnpj(texto.replace(/\D/g, "").slice(0, 14));
    if (errosDeCampo[campo]) setErrosDeCampo((erros) => ({ ...erros, [campo]: undefined }));
    if (erroGeral) setErroGeral("");
  }

  function conferirCampo(campo: Campo) {
    if (campo !== "cpfCnpj" || cpfCnpj.trim() === "" || campoValido(campo, cpfCnpj)) return;
    setErrosDeCampo((erros) => ({ ...erros, [campo]: ERRO_DO_CAMPO[campo] }));
  }

  async function gerarPix() {
    if (gerandoRef.current || valor === null) return;
    const { nomeOk, whatsappOk } = conferirIdentificacao();
    if (!nomeOk || !whatsappOk) {
      setEtapa("valor");
      return;
    }
    if (!campoValido("cpfCnpj", cpfCnpj)) {
      setErrosDeCampo({ cpfCnpj: ERRO_DO_CAMPO.cpfCnpj });
      setEtapa("dados");
      return;
    }
    gerandoRef.current = true;
    setGerando(true);
    setErrosDeCampo({});
    setErroGeral("");
    try {
      const resposta = await fetch("/api/consulta/pix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, valor, nome, whatsapp: normalizarWhatsapp(whatsapp), cpfCnpj }),
      });
      const corpo = (await resposta.json().catch(() => null)) as { pagamentoId?: string; qrCode?: QrCodeDaRota; error?: string } | null;
      if (resposta.ok && corpo?.pagamentoId && corpo.qrCode) {
        mostrarPix(corpo.pagamentoId, corpo.qrCode);
        setEtapa("pix");
        return;
      }
      const codigo = corpo?.error;
      if (codigo === "nome_invalido") {
        // O nome agora fica na tela do valor, com o erro da T03.
        setErroNome(ERRO_NOME_VAZIO);
        setEtapa("valor");
      } else if (codigo && codigo in ERROS_DE_CAMPO) {
        const chave = codigo as keyof typeof ERROS_DE_CAMPO;
        setErrosDeCampo({ [CAMPO_DO_ERRO[chave]]: ERROS_DE_CAMPO[chave] });
        setEtapa("dados");
      } else if (codigo === "link_invalido") {
        setEtapa("link_invalido");
      } else if (codigo === "valor_invalido") {
        setEtapa("valor");
      } else {
        setErroGeral(codigo === "dados_recusados" ? ERRO_DADOS_RECUSADOS : ERRO_PAGAMENTO_INDISPONIVEL);
        setEtapa("dados");
      }
    } catch {
      setErroGeral(ERRO_PAGAMENTO_INDISPONIVEL);
      setEtapa("dados");
    } finally {
      gerandoRef.current = false;
      setGerando(false);
    }
  }

  if (gerando) return <LoaderTela texto="Fazendo a validação dos dados" />;
  if (dadosAbertos) {
    return (
      <main className="dados-page">
        <DadosPixModal semNotaFiscal onClose={() => setDadosAbertos(false)} />
      </main>
    );
  }

  const textoDoValor = `Valor total: R$ ${valor ?? ""}`;
  const voltar = etapa === "dados" ? () => setEtapa("valor") : undefined;
  const semMenu = etapa === "pix" || etapa === "expirado" || etapa === "confirmado";

  return (
    <main className="figma-result-page plano-pagina" data-etapa={etapa}>
      <Header onOpenMenu={() => setMenuAberto(true)} onVoltar={voltar} mostrarProfissionais={false} semMenu={semMenu} />
      <SideMenu open={menuAberto} onClose={() => setMenuAberto(false)} rota={ROTA} soContatos />

      {etapa === "valor" && (
        <ContainerConteudo id="pagar-valor">
          <InputText id="pagar-nome" rotulo="Nome" value={nome} onChange={mudarNome} erro={erroNome || undefined} autoComplete="name" maxLength={100} />
          <InputText
            id="pagar-whatsapp"
            rotulo="WhatsApp com DDD"
            value={whatsapp}
            onChange={mudarWhatsapp}
            onBlur={conferirWhatsapp}
            erro={erroWhatsapp || undefined}
            inputMode="tel"
            autoComplete="tel"
            maxLength={20}
          />
          <p className="plano-nota">{NOTA_IDENTIFICACAO}</p>
          {/* Mesmo checklist da /conversa e do login do Fôlego (Figma: checkbox-group). */}
          <div className="figma-checklist">
            <CheckBoxGroup item="Lembrar neste aparelho" selected={lembrar} onChange={mudarLembrar} />
          </div>
          <CardHeader
            as="h1"
            title={`Quanto você quer pagar na consulta com ${profissional.nome}`}
            description="Você escolhe quanto pagar dentro da faixa e não precisa explicar o motivo pra ninguém. Quem paga o mínimo e quem paga o máximo recebe o mesmo tempo, a mesma atenção e o mesmo sigilo."
          />
          <div className="familia-chips familia-valores" role="group" aria-label="Valor da consulta">
            {profissional.opcoes.map((opcao) => (
              <Button
                key={opcao}
                tamanho="medium"
                redondo
                variante={!outroValorAberto && valor === opcao ? "primary" : "secondary"}
                aria-label={opcao === valorSugerido ? `R$ ${opcao}, sugerido` : `R$ ${opcao}`}
                onClick={() => escolherValor(opcao)}
              >
                R$ {opcao}
                {opcao === valorSugerido && <small> (sugerido)</small>}
              </Button>
            ))}
            <Button tamanho="medium" redondo variante="transparent" onClick={abrirOutroValor}>
              Outro valor
            </Button>
          </div>
          {outroValorAberto && (
            <InputText
              id="pagar-outro-valor"
              rotulo="Outro valor"
              value={outroValor}
              onChange={mudarOutroValor}
              onBlur={conferirOutroValor}
              erro={erroOutroValor || undefined}
              descricao={`De R$ ${minimo} a R$ ${maximo}`}
              inputMode="numeric"
              autoComplete="off"
              maxLength={3}
            />
          )}
          <Button tamanho="medium" larguraTotal disabled={valor === null} onClick={continuarParaPagamento}>
            Continuar para o pagamento
          </Button>
        </ContainerConteudo>
      )}

      {etapa === "dados" && (
        <FormularioDadosPix
          id="pagar-dados"
          campos={["cpfCnpj"]}
          valores={{ nome, cpfCnpj, email: "" }}
          erros={errosDeCampo}
          erroGeral={erroGeral}
          textoDoValor={textoDoValor}
          onMudar={mudarCampo}
          onConferir={conferirCampo}
          onGerar={() => void gerarPix()}
          onPorQue={() => setDadosAbertos(true)}
        />
      )}

      {(etapa === "pix" || etapa === "expirado") && pix && (
        <TelaPix
          id="pagar-pix"
          pix={pix}
          titulo="Pague com Pix"
          descricao="Abra o app do seu banco, escolha pagar com Pix e escaneie o código ou cole o código copiado."
          segundosRestantes={segundosRestantes}
          vencido={etapa === "expirado" ? { titulo: "O código expirou", botao: "Gerar um novo" } : null}
          codigoCopiado={codigoCopiado}
          onCopiar={() => void copiarCodigo()}
          onGerarOutro={() => void gerarPix()}
          gerando={gerando}
        />
      )}

      {etapa === "confirmado" && (
        <ContainerConteudo id="pagar-confirmado">
          <div className="plano-confirmacao">
            <IconeConfirmado />
            <h1>Pagamento confirmado</h1>
          </div>
          <p className="plano-nota">{profissional.nome} recebe o aviso de que a consulta foi paga.</p>
        </ContainerConteudo>
      )}

      {etapa === "dados" && <PainelInferior variante="pix" visivel={painelVisivel && !dadosAbertos} texto={textoDoValor} onGerar={() => void gerarPix()} />}
      <Footer compacto />
    </main>
  );
}
