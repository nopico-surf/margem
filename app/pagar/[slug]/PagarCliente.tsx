"use client";

import { nomeDoAtendimento } from "@/lib/consulta/agendamento";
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
import { mascararReais } from "@/lib/mascaras";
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
// Nome e WhatsApp, pedidos na tela de dados junto com o CPF, identificam o paciente (fila
// docs/pacientes/P1-fila.md, T03; o servidor faz o resto em lib/pacientes/identificar.ts). Com "Lembrar
// neste aparelho" marcado, nome e WhatsApp ficam no localStorage ao gerar o Pix e voltam preenchidos na
// próxima vez; desmarcado, o que estava guardado é apagado. O CPF fica só na memória da aba, pra "Gerar um
// novo" reaproveitar. Página sem medição.

const ROTA = "/pagar";
const LINK_WHATSAPP = CONTATOS.find((contato) => contato.tipo === "whatsapp")!.href;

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
type Profissional = { nome: string; especialidade: string; minimo: number; maximo: number; opcoes: number[] };

async function consultarPagamento(id: string): Promise<StatusDoPix | null> {
  const resposta = await fetch(`/api/consulta/${id}/status`, { cache: "no-store" });
  return resposta.ok ? ((await resposta.json()) as StatusDoPix) : null;
}

// O agendamento pelo site (/agendar/<slug>) usa estas mesmas etapas como último passo, e mostra a própria
// tela quando o Pix é confirmado.
export type GanchosDoAgendamento = {
  onVoltarDoValor: () => void;
  // Pix gerado. O nome só vem com "Lembrar neste aparelho" marcado.
  onPixGerado: (pagamentoId: string, nome: string) => void;
  onPago: () => void;
};

export function PagarCliente({ slug, profissional, agendamento }: { slug: string; profissional: Profissional | null; agendamento?: GanchosDoAgendamento }) {
  const [etapa, setEtapa] = useState<Etapa>(profissional ? "valor" : "link_invalido");
  const [menuAberto, setMenuAberto] = useState(false);
  // O segundo valor da faixa é o sugerido: a tela já abre com ele escolhido.
  const valorSugerido = profissional?.opcoes[1] ?? null;
  const [valor, setValor] = useState<number | null>(valorSugerido);
  const [outroValorAberto, setOutroValorAberto] = useState(false);
  const [outroValor, setOutroValor] = useState("");
  const [erroOutroValor, setErroOutroValor] = useState("");
  const [nome, setNome] = useState("");
  const [cpfCnpj, setCpfCnpj] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [lembrar, setLembrar] = useState(true);
  const [errosDeCampo, setErrosDeCampo] = useState<Partial<Record<Campo, string>>>({});
  const [erroGeral, setErroGeral] = useState("");
  const [gerando, setGerando] = useState(false);
  const [dadosAbertos, setDadosAbertos] = useState(false);
  const [painelVisivel, setPainelVisivel] = useState(false);
  const gerandoRef = useRef(false);

  const { pix, segundosRestantes, codigoCopiado, mostrarPix, copiarCodigo } = usePix({
    naTela: etapa === "pix",
    // Segue conferindo depois do código vencido: o pagamento feito no fim do prazo entra atrasado.
    consultando: etapa === "pix" || etapa === "expirado",
    consultar: consultarPagamento,
    onExpirou: () => setEtapa("expirado"),
    onStatus: ({ status, pago }) => {
      if (pago || status === "pago") {
        if (agendamento) agendamento.onPago();
        else setEtapa("confirmado");
      }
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
    // Quem digita acima da faixa para no teto dela.
    const digitos = texto.replace(/\D/g, "").slice(0, 3);
    const numeros = Number(digitos) > maximo ? String(maximo) : digitos;
    setOutroValor(numeros);
    setErroOutroValor("");
    const numero = Number(numeros);
    setValor(valorNaFaixa(numero) ? numero : null);
  }

  function conferirOutroValor() {
    if (outroValor === "" || valorNaFaixa(Number(outroValor))) return;
    setErroOutroValor(`Escolha um valor entre R$ ${minimo} e R$ ${maximo}.`);
  }

  function mudarCampo(campo: Campo, texto: string) {
    if (campo === "nome") setNome(texto);
    if (campo === "cpfCnpj") setCpfCnpj(texto.replace(/\D/g, "").slice(0, 14));
    if (campo === "whatsapp") setWhatsapp(texto);
    if (errosDeCampo[campo]) setErrosDeCampo((erros) => ({ ...erros, [campo]: undefined }));
    if (erroGeral) setErroGeral("");
  }

  function textoDoCampo(campo: Campo) {
    return campo === "nome" ? nome : campo === "whatsapp" ? whatsapp : cpfCnpj;
  }

  function mudarLembrar(marcado: boolean) {
    setLembrar(marcado);
    if (!marcado) esquecerLembrado();
  }

  function conferirCampo(campo: Campo) {
    const texto = textoDoCampo(campo);
    if (texto.trim() === "" || campoValido(campo, texto)) return;
    setErrosDeCampo((erros) => ({ ...erros, [campo]: ERRO_DO_CAMPO[campo] }));
  }

  async function gerarPix() {
    if (gerandoRef.current || valor === null) return;
    const invalidos = (["nome", "cpfCnpj", "whatsapp"] as const).filter((campo) => !campoValido(campo, textoDoCampo(campo)));
    if (invalidos.length > 0) {
      setErrosDeCampo(Object.fromEntries(invalidos.map((campo) => [campo, ERRO_DO_CAMPO[campo]])));
      setEtapa("dados");
      return;
    }
    if (lembrar) guardarLembrado({ nome, whatsapp });
    else esquecerLembrado();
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
        agendamento?.onPixGerado(corpo.pagamentoId, lembrar ? nome.trim() : "");
        setEtapa("pix");
        return;
      }
      const codigo = corpo?.error;
      if (codigo && codigo in ERROS_DE_CAMPO) {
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
        <DadosPixModal semNotaFiscal comWhatsapp onClose={() => setDadosAbertos(false)} />
      </main>
    );
  }

  const textoDoValor = `Valor total: R$ ${valor ?? ""}`;
  const voltar = etapa === "dados" ? () => setEtapa("valor") : etapa === "valor" ? agendamento?.onVoltarDoValor : undefined;
  const semMenu = etapa === "pix" || etapa === "expirado" || etapa === "confirmado";

  return (
    <main className="figma-result-page plano-pagina" data-etapa={etapa}>
      <Header onOpenMenu={() => setMenuAberto(true)} onVoltar={voltar} mostrarProfissionais={false} semMenu={semMenu} />
      <SideMenu open={menuAberto} onClose={() => setMenuAberto(false)} rota={ROTA} soContatos />

      {etapa === "valor" && (
        <ContainerConteudo id="pagar-valor">
          <CardHeader
            as="h1"
            title={`Quanto você quer pagar na ${nomeDoAtendimento(profissional.especialidade)} com ${profissional.nome}`}
            description="Você escolhe quanto pagar dentro da faixa e não precisa explicar o motivo pra ninguém. Quem paga o mínimo e quem paga o máximo recebe o mesmo tempo, a mesma atenção e o mesmo sigilo."
          />
          <div className="familia-chips familia-valores" role="group" aria-label={`Valor da ${nomeDoAtendimento(profissional.especialidade)}`}>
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
              value={mascararReais(outroValor)}
              onChange={mudarOutroValor}
              onBlur={conferirOutroValor}
              erro={erroOutroValor || undefined}
              descricao={`De R$ ${minimo} a R$ ${maximo}`}
              inputMode="numeric"
              autoComplete="off"
              maxLength={6}
            />
          )}
          <Button tamanho="medium" larguraTotal disabled={valor === null} onClick={() => setEtapa("dados")}>
            Continuar para o pagamento
          </Button>
        </ContainerConteudo>
      )}

      {etapa === "dados" && (
        <FormularioDadosPix
          comMascara
          id="pagar-dados"
          campos={["nome", "cpfCnpj", "whatsapp"]}
          valores={{ nome, cpfCnpj, whatsapp, email: "" }}
          erros={errosDeCampo}
          erroGeral={erroGeral}
          textoDoValor={textoDoValor}
          onMudar={mudarCampo}
          onConferir={conferirCampo}
          onGerar={() => void gerarPix()}
          onPorQue={() => setDadosAbertos(true)}
        >
          {/* Mesmo checklist da /conversa e do login do Fôlego (Figma: checkbox-group). */}
          <div className="figma-checklist">
            <CheckBoxGroup item="Lembrar neste aparelho" selected={lembrar} onChange={mudarLembrar} />
          </div>
        </FormularioDadosPix>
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
          <p className="plano-nota">{profissional.nome} recebe o aviso de que a {nomeDoAtendimento(profissional.especialidade)} foi paga.</p>
        </ContainerConteudo>
      )}

      {etapa === "dados" && <PainelInferior variante="pix" visivel={painelVisivel && !dadosAbertos} texto={textoDoValor} onGerar={() => void gerarPix()} />}
      <Footer compacto />
    </main>
  );
}
