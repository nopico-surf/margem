"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Header } from "@/components/layout/Header";
import { SideMenu } from "@/components/layout/SideMenu";
import { Footer } from "@/components/layout/Footer";
import { CardHeader } from "@/components/conversa/CardHeader";
import { ContainerConteudo } from "@/components/conversa/ContainerConteudo";
import { Button } from "@/components/ui/Button";
import { LoaderTela } from "@/components/ui/LoaderTela";
import { PainelInferior } from "@/components/ui/PainelInferior";
import { CardPlano } from "@/components/apoio/CardPlano";
import { DadosPixModal } from "@/components/apoio/DadosPixModal";
import { FormularioDadosPix } from "@/components/apoio/FormularioDadosPix";
import { TelaPix } from "@/components/apoio/TelaPix";
import { IconeConfirmado, IconeEditar } from "@/components/icons";
import { formatarCentavos } from "@/lib/apoio/formatar";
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
import type { PlanoBase, PlanoOpcional, Profissao } from "@/lib/apoio/planos";
import { CONTATOS } from "@/lib/contatos";

// Figma: Experiência do produto, seção "Fluxo - Serviços publicos e redes de apoio" (1534:28280).
// Quem chega pelo link pessoal passa por: plano base (1534:28281), turbinar (1537:29885), dados para o
// Pix (1537:36437), Pix (1537:36169) e código vencido (1542:40036). Os textos são os das telas mobile.
// A tela de dados, a do QR e o comportamento do Pix (contador, status, copiar) são compartilhados com
// o checkout do programa para familiares: FormularioDadosPix, TelaPix e lib/apoio/pix-cliente.ts.
//
// Nada desta página vai para Mixpanel ou dataLayer, e nome, CPF ou CNPJ e e-mail ficam só na memória
// da aba, para o "Gerar outro Pix" reaproveitar.

const ROTA = "/plano";
const LINK_WHATSAPP = CONTATOS.find((contato) => contato.tipo === "whatsapp")!.href;

const NOMES_BASE: Record<PlanoBase, string> = { bronze: "Bronze", prata: "Prata", ouro: "Ouro", diamante: "Diamante" };
const ORDEM_BASE: PlanoBase[] = ["bronze", "prata", "ouro", "diamante"];

const OPCIONAIS: Record<PlanoOpcional, { nome: string; descricao: string; complemento?: string }> = {
  destaque: {
    nome: "Destaque",
    descricao:
      "Um story fixo nos destaques do Instagram da Margem, com link para o seu perfil, e presença no carrossel mensal de quem atende pela Margem",
  },
  divulgacao: {
    nome: "Divulgação",
    descricao: "Tudo do destaque, mais:",
    complemento:
      "1 conteúdo seu por mês no Instagram da Margem, em collab, impulsionado com anúncio pago e direcionando ao seu perfil",
  },
  divulgacao_plus: {
    nome: "Divulgação Plus",
    descricao: "Tudo do divulgação, mais:",
    complemento:
      "2 conteúdos seu por mês no Instagram da Margem, em collab, impulsionado com anúncio pago e direcionando ao seu perfil",
  },
};
const ORDEM_OPCIONAL: PlanoOpcional[] = ["destaque", "divulgacao", "divulgacao_plus"];

const ERRO_ATIVACAO = "Não foi possível ativar seu perfil agora. Tente de novo daqui a alguns minutos.";

type DadosDoLink = {
  nome: string;
  profissao: Profissao;
  planoBaseEscolhido: PlanoBase | null;
  opcionalEscolhido: PlanoOpcional | null;
  planosBase: Record<PlanoBase, { centavos: number; vagas: number | null }>;
  planosOpcionais: Record<PlanoOpcional, { centavos: number }>;
  // O Bronze só aparece para quem ainda não pagou nenhum plano (ir para ele depois é downgrade).
  bronzeDisponivel?: boolean;
  email: string | null;
  // Só para quem já pagou: o plano de hoje e o próximo vencimento, para a troca de plano.
  planoAtual?: { planoBase: PlanoBase; opcional: PlanoOpcional | null } | null;
  proximoVencimento?: string | null;
};

type Etapa =
  | "carregando"
  | "link_invalido"
  | "plano_ja_ativo"
  | "base"
  | "opcional"
  | "resumo"
  | "dados"
  | "pix"
  | "expirado"
  | "recusado"
  | "pago_sem_autorizacao"
  | "tudo_feito"
  // Bronze sem opcional: nada a pagar, o perfil entra no ar.
  | "perfil_ativado"
  // Troca de plano, para quem já pagou (regra do Vitor: upgrade paga só a diferença na hora, downgrade
  // começa no próximo vencimento, sem devolução).
  | "meu_plano"
  | "resumo_troca"
  | "troca_confirmada";

const ETAPAS_DA_TROCA: Etapa[] = ["meu_plano", "resumo_troca", "troca_confirmada"];

const ETAPAS_DA_PREVIA: Etapa[] = [
  ...ETAPAS_DA_TROCA,
  "link_invalido",
  "plano_ja_ativo",
  "base",
  "opcional",
  "resumo",
  "dados",
  "pix",
  "expirado",
  "recusado",
  "pago_sem_autorizacao",
  "tudo_feito",
  "perfil_ativado",
];

// Só em desenvolvimento: /plano#previa-{etapa} abre a tela com dados de exemplo, sem link e sem
// pagamento, para conferir o desenho. Em produção o endereço é tratado como um código qualquer.
const LINK_DA_PREVIA: DadosDoLink = {
  nome: "Profissional de exemplo",
  profissao: "psicologo",
  planoBaseEscolhido: "ouro",
  opcionalEscolhido: "destaque",
  planosBase: {
    bronze: { centavos: 0, vagas: 1 },
    prata: { centavos: 1999, vagas: 3 },
    ouro: { centavos: 3999, vagas: 8 },
    diamante: { centavos: 8999, vagas: null },
  },
  planosOpcionais: { destaque: { centavos: 15999 }, divulgacao: { centavos: 36999 }, divulgacao_plus: { centavos: 55999 } },
  bronzeDisponivel: true,
  email: "profissional@exemplo.com.br",
};

function etapaDaPrevia(endereco: string): Etapa | null {
  if (process.env.NODE_ENV === "production" || !endereco.startsWith("previa-")) return null;
  const etapa = endereco.slice("previa-".length) as Etapa;
  return ETAPAS_DA_PREVIA.includes(etapa) ? etapa : null;
}

// Na prévia da troca, quem já paga o Prata e escolhe o Ouro.
const PLANO_ATUAL_DA_PREVIA = { planoBase: "prata" as PlanoBase, opcional: null };

function textoDasVagas(vagas: number | null) {
  if (vagas === null) return "Vagas ilimitadas";
  return vagas === 1 ? "1 vaga aberta" : `${vagas} vagas abertas`;
}

// Valor de uma linha do resumo: "R$ 19,99 por mês", ou "Gratuito" para o Bronze.
function valorPorMes(centavos: number) {
  if (centavos === 0) return "Gratuito";
  return (
    <>
      R$ {formatarCentavos(centavos)} <small>por mês</small>
    </>
  );
}

// "Prata", "Ouro + Destaque": o nome do plano com o opcional, para o resumo e a confirmação da troca.
function nomeDoPlano(planoBase: PlanoBase, opcional: PlanoOpcional | null) {
  return opcional ? `${NOMES_BASE[planoBase]} + ${OPCIONAIS[opcional].nome}` : NOMES_BASE[planoBase];
}

// Data do próximo vencimento em dd/mm, no fuso de Brasília.
function diaEMes(iso: string | null | undefined) {
  if (!iso) return "";
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return "";
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "America/Sao_Paulo" }).format(data);
}

export function PlanoCliente() {
  const [token, setToken] = useState("");
  const [etapa, setEtapa] = useState<Etapa>("carregando");
  const [link, setLink] = useState<DadosDoLink | null>(null);
  const [planoBase, setPlanoBase] = useState<PlanoBase | null>(null);
  const [opcional, setOpcional] = useState<PlanoOpcional | null>(null);
  const [nome, setNome] = useState("");
  const [cpfCnpj, setCpfCnpj] = useState("");
  const [email, setEmail] = useState("");
  const [errosDeCampo, setErrosDeCampo] = useState<Partial<Record<Campo, string>>>({});
  const [erroGeral, setErroGeral] = useState("");
  const [gerando, setGerando] = useState(false);
  const [ativando, setAtivando] = useState(false);
  const [menuAberto, setMenuAberto] = useState(false);
  const [dadosAbertos, setDadosAbertos] = useState(false);
  const [painelVisivel, setPainelVisivel] = useState(false);
  // Voltou pelo lápis do "Planos selecionados": a escolha leva de volta ao resumo, sem passar pela outra tela.
  const [editando, setEditando] = useState(false);
  // Quem já pagou tocou em "Trocar de plano": as telas de escolha levam ao resumo da troca.
  const [trocando, setTrocando] = useState(false);
  const gerandoRef = useRef(false);

  // Contador e consulta do status enquanto a tela do Pix está aberta. A consulta continua depois do
  // pagamento sem autorização: se a pessoa autorizar o Pix Automático no banco, a tela vira "tudo feito".
  const { pix, segundosRestantes, codigoCopiado, mostrarPix, mostrarPrevia, copiarCodigo } = usePix({
    naTela: etapa === "pix",
    // Segue conferindo depois do código vencido: o pagamento feito no fim do prazo entra atrasado.
    consultando: etapa === "pix" || etapa === "expirado" || etapa === "pago_sem_autorizacao",
    onExpirou: () => setEtapa("expirado"),
    onStatus: ({ status, pago }) => {
      if (status === "ativo") setEtapa(trocando ? "troca_confirmada" : "tudo_feito");
      else if (pago) setEtapa("pago_sem_autorizacao");
      else if (status === "expirado") setEtapa("expirado");
      else if (status === "recusado") setEtapa("recusado");
    },
  });

  // Trocar só o que vem depois do "#" não recarrega a página: recarrega aqui, para o código novo valer.
  useEffect(() => {
    const recarregar = () => window.location.reload();
    window.addEventListener("hashchange", recarregar);
    return () => window.removeEventListener("hashchange", recarregar);
  }, []);

  // O token vem depois do "#". Lido uma vez, na abertura.
  useEffect(() => {
    const doEndereco = decodeURIComponent(window.location.hash.slice(1)).trim();
    setToken(doEndereco);

    const previa = etapaDaPrevia(doEndereco);
    if (previa) {
      const daTroca = ETAPAS_DA_TROCA.includes(previa);
      setLink(
        daTroca
          ? { ...LINK_DA_PREVIA, planoAtual: PLANO_ATUAL_DA_PREVIA, proximoVencimento: new Date(Date.now() + 15 * 864e5).toISOString() }
          : LINK_DA_PREVIA,
      );
      setTrocando(daTroca && previa !== "meu_plano");
      setPlanoBase(daTroca ? (previa === "meu_plano" ? "prata" : "ouro") : LINK_DA_PREVIA.planoBaseEscolhido);
      setOpcional(daTroca ? null : LINK_DA_PREVIA.opcionalEscolhido);
      setEmail(LINK_DA_PREVIA.email ?? "");
      mostrarPrevia();
      setEtapa(previa);
      return;
    }

    fetch("/api/apoio/link", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: doEndereco }),
    })
      .then(async (resposta) => {
        const corpo = await resposta.json().catch(() => null);
        if (resposta.status === 409) return setEtapa("plano_ja_ativo");
        if (!resposta.ok || !corpo) return setEtapa("link_invalido");
        const dados = corpo as DadosDoLink;
        setLink(dados);
        setEmail(dados.email ?? "");
        // Quem já pagou abre no "Seu plano"; quem ainda não pagou, na escolha do plano.
        if (dados.planoAtual) {
          setPlanoBase(dados.planoAtual.planoBase);
          setOpcional(dados.planoAtual.opcional);
          setEtapa("meu_plano");
          return;
        }
        setPlanoBase(dados.planoBaseEscolhido);
        setOpcional(dados.opcionalEscolhido);
        setEtapa("base");
      })
      .catch(() => setEtapa("link_invalido"));
  }, []);

  // Cada troca de tela começa do topo.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [etapa]);

  // A barra do Continuar e a do Gerar Pix entram subindo quando o resumo e a tela de dados abrem
  // (anotações do Figma, 1537:35224 e 1537:36746).
  useEffect(() => {
    if (etapa !== "resumo" && etapa !== "resumo_troca" && etapa !== "meu_plano" && etapa !== "dados") {
      setPainelVisivel(false);
      return;
    }
    const quadro = requestAnimationFrame(() => setPainelVisivel(true));
    return () => cancelAnimationFrame(quadro);
  }, [etapa]);

  // `downgrade` só vale quando chamado como gerarPix(true): no onClick o primeiro argumento é o evento.
  const gerarPix = useCallback(async (downgrade?: unknown) => {
    if (gerandoRef.current || !planoBase) return;
    // Downgrade não cobra nada hoje, então o servidor não pede nome, CPF nem e-mail.
    const semDados = downgrade === true;

    // O botão nunca fica desabilitado: com algum campo vazio ou inválido, o toque mostra os erros na hora,
    // sem ir ao servidor.
    const invalidos = semDados
      ? []
      : (["nome", "cpfCnpj", "email"] as const).filter(
          (campo) => !campoValido(campo, campo === "nome" ? nome : campo === "cpfCnpj" ? cpfCnpj : email),
        );
    if (invalidos.length > 0) {
      setErrosDeCampo(Object.fromEntries(invalidos.map((campo) => [campo, ERRO_DO_CAMPO[campo]])));
      setEtapa("dados");
      return;
    }

    gerandoRef.current = true;
    setGerando(true);
    setErrosDeCampo({});
    setErroGeral("");

    try {
      const resposta = await fetch("/api/apoio/pix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          semDados
            ? { token, planoBase, opcional, troca: true }
            : { token, planoBase, opcional, nome, cpfCnpj, email, ...(trocando ? { troca: true } : {}) },
        ),
      });
      const corpo = (await resposta.json().catch(() => null)) as
        | { apoioId: string | null; qrCode: QrCodeDaRota | null }
        | { error?: string }
        | null;

      // Downgrade sem nada a pagar nem autorizar hoje: a troca já fica marcada para o próximo vencimento.
      if (resposta.ok && corpo && "apoioId" in corpo && !corpo.qrCode) {
        setEtapa("troca_confirmada");
        return;
      }

      if (resposta.ok && corpo && "apoioId" in corpo && corpo.apoioId && corpo.qrCode) {
        mostrarPix(corpo.apoioId, corpo.qrCode);
        setEtapa("pix");
        return;
      }

      const codigo = corpo && "error" in corpo ? corpo.error : undefined;
      if (codigo && codigo in ERROS_DE_CAMPO) {
        const chave = codigo as keyof typeof ERROS_DE_CAMPO;
        setErrosDeCampo({ [CAMPO_DO_ERRO[chave]]: ERROS_DE_CAMPO[chave] });
        setEtapa("dados");
      } else if (codigo === "link_invalido") {
        setEtapa("link_invalido");
      } else if (codigo === "plano_ja_ativo") {
        setEtapa("plano_ja_ativo");
      } else if (codigo === "troca_indisponivel") {
        // Sem mês pago valendo: não há o que trocar, a pessoa paga pelo fluxo normal.
        setTrocando(false);
        setEtapa("base");
      } else if (codigo === "plano_invalido" || codigo === "mesmo_plano") {
        setEtapa("base");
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
    // mostrarPix é recriada a cada render, mas só troca estado: fica de fora das dependências.
  }, [token, planoBase, opcional, nome, cpfCnpj, email, trocando]);

  // "Turbine sua presença" e "Planos selecionados" estão escondidas por enquanto (pedido do Vitor,
  // 13/11/2026): escolher o plano vai direto para os dados do Pix, ou ativa o Bronze gratuito. O
  // opcional escolhido no cadastro é descartado, pra ninguém pagar por um serviço que não viu. Na troca
  // de plano o resumo continua (mostra quanto se paga hoje e confirma o downgrade) e o opcional atual
  // fica como está. As telas seguem no código e na prévia (#previa-opcional, #previa-resumo). Pra
  // trazer de volta: aqui, o corpo volta a ser só `setPlanoBase(plano); setEtapa(editando ? "resumo" :
  // "opcional"); setEditando(false);`, e no VOLTA, `resumo` e `resumo_troca` voltam a "opcional" e
  // `dados` volta a `trocando ? "resumo_troca" : "resumo"`.
  function selecionarBase(plano: PlanoBase) {
    setPlanoBase(plano);
    setEditando(false);
    if (trocando) {
      setEtapa("resumo_troca");
      return;
    }
    setOpcional(null);
    setErroGeral("");
    if (link && link.planosBase[plano].centavos > 0) setEtapa("dados");
    else if (etapaDaPrevia(token)) setEtapa("perfil_ativado");
    else ativarSemPagamento(plano);
  }

  function selecionarOpcional(plano: PlanoOpcional | null) {
    setOpcional(plano);
    setEtapa(trocando ? "resumo_troca" : "resumo");
    setEditando(false);
  }

  function trocarDePlano() {
    setTrocando(true);
    setEtapa("base");
  }

  function editar(tela: "base" | "opcional") {
    setEditando(true);
    setEtapa(tela);
  }

  function mudarCampo(campo: Campo, valor: string) {
    if (campo === "nome") setNome(valor);
    // Só números (Figma: "Digite apenas números", 1545:40686). O CNPJ novo com letras fica de fora.
    if (campo === "cpfCnpj") setCpfCnpj(valor.replace(/\D/g, "").slice(0, 14));
    if (campo === "email") setEmail(valor);
    if (errosDeCampo[campo]) setErrosDeCampo((erros) => ({ ...erros, [campo]: undefined }));
    if (erroGeral) setErroGeral("");
  }

  // Ao sair do campo: vazio não acusa nada (a pessoa pode só estar passando), preenchido e inválido mostra o erro.
  function conferirCampo(campo: Campo) {
    const valor = campo === "nome" ? nome : campo === "cpfCnpj" ? cpfCnpj : email;
    if (valor.trim() === "" || campoValido(campo, valor)) return;
    setErrosDeCampo((erros) => ({ ...erros, [campo]: ERRO_DO_CAMPO[campo] }));
  }

  if (etapa === "carregando") return <LoaderTela />;
  // Enquanto o Pix é gerado, a tela inteira vira o loader (Figma: 1546:40761).
  if (gerando) return <LoaderTela texto="Fazendo a validação dos dados" />;
  if (ativando) return <LoaderTela />;
  // "Por que pedimos esses dados?" abre como a /privacidade: página própria, sem header, menu nem rodapé.
  if (dadosAbertos) {
    return (
      <main className="dados-page">
        <DadosPixModal onClose={() => setDadosAbertos(false)} />
      </main>
    );
  }

  const totalCentavos =
    link && planoBase
      ? link.planosBase[planoBase].centavos + (opcional ? link.planosOpcionais[opcional].centavos : 0)
      : 0;
  const total = formatarCentavos(totalCentavos);

  // Troca de plano: quanto o plano novo custa por mês contra o atual, e quanto se paga hoje (só a
  // diferença, quando o novo é maior; o servidor recalcula, aqui é só o que a tela mostra).
  const planoAtual = link?.planoAtual ?? null;
  const centavosAtual =
    link && planoAtual
      ? link.planosBase[planoAtual.planoBase].centavos + (planoAtual.opcional ? link.planosOpcionais[planoAtual.opcional].centavos : 0)
      : 0;
  const centavosHoje = Math.max(0, totalCentavos - centavosAtual);
  const ehUpgrade = totalCentavos > centavosAtual;
  const mesmoPlano = !!planoAtual && planoAtual.planoBase === planoBase && planoAtual.opcional === opcional;
  const vencimento = diaEMes(link?.proximoVencimento);
  const nomeNovo = planoBase ? nomeDoPlano(planoBase, opcional).toLowerCase() : "";
  const textoDoBotaoDaTroca = mesmoPlano
    ? "Escolher outro plano"
    : ehUpgrade
      ? "Continuar para o pagamento"
      : "Confirmar a troca de plano";
  // Upgrade vai para os dados do Pix; downgrade confirma direto, sem dado pessoal (nada é cobrado hoje).
  const continuarDaTroca = () => {
    if (mesmoPlano) setEtapa("base");
    else if (ehUpgrade) setEtapa("dados");
    else if (etapaDaPrevia(token)) setEtapa("troca_confirmada");
    else gerarPix(true);
  };
  // Bronze sem opcional não tem Pix: o resumo ativa o perfil direto, sem pedir dados.
  const semPagamento = !!planoBase && totalCentavos === 0;
  const textoDoBotaoDoResumo = semPagamento ? "Ativar meu perfil" : "Continuar para o pagamento";
  const continuarDoResumo = () => {
    setErroGeral("");
    if (!semPagamento) setEtapa("dados");
    else if (etapaDaPrevia(token)) setEtapa("perfil_ativado");
    else if (planoBase) ativarSemPagamento(planoBase);
  };
  // A mensagem de erro da ativação só existe no resumo: se o Bronze não ativar, ele abre com o erro e o
  // botão "Ativar meu perfil" para tentar de novo.
  function falhouAtivacao() {
    setErroGeral(ERRO_ATIVACAO);
    setEtapa("resumo");
  }
  // Recebe o plano porque é chamada no mesmo toque que escolhe o Bronze, antes de o estado atualizar.
  async function ativarSemPagamento(plano: PlanoBase) {
    if (gerandoRef.current) return;
    gerandoRef.current = true;
    setAtivando(true);
    try {
      const resposta = await fetch("/api/apoio/pix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, planoBase: plano, opcional: null }),
      });
      const corpo = (await resposta.json().catch(() => null)) as { gratuito?: boolean; error?: string } | null;
      if (resposta.ok && corpo?.gratuito) setEtapa("perfil_ativado");
      else if (corpo?.error === "link_invalido") setEtapa("link_invalido");
      else if (corpo?.error === "plano_ja_ativo") setEtapa("plano_ja_ativo");
      else if (corpo?.error === "plano_invalido") setEtapa("base");
      else falhouAtivacao();
    } catch {
      falhouAtivacao();
    } finally {
      gerandoRef.current = false;
      setAtivando(false);
    }
  }
  // O link volta a cobrar 7 dias antes do vencimento: é quando o plano menor é pago, pelo mesmo link.
  const reabreEm = diaEMes(link?.proximoVencimento ? new Date(new Date(link.proximoVencimento).getTime() - 7 * 864e5).toISOString() : null);
  const textoDoValor = trocando ? `Hoje você paga R$ ${formatarCentavos(centavosHoje)}` : `Valor total: R$ ${total} por mês`;
  const tituloDoPix = !trocando
    ? `Pague o seu plano de R$ ${total} para ativar seu perfil na Margem`
    : ehUpgrade
      ? `Pague R$ ${formatarCentavos(centavosHoje)} para ativar o plano ${nomeNovo}`
      : `Autorize o plano ${nomeNovo} no seu banco`;

  const VOLTA: Partial<Record<Etapa, Etapa>> = {
    base: trocando ? "meu_plano" : undefined,
    opcional: "base",
    resumo: "base",
    resumo_troca: "base",
    dados: trocando ? "resumo_troca" : "base",
  };
  const destinoDoVoltar = editando && (etapa === "base" || etapa === "opcional") ? "resumo" : VOLTA[etapa];
  const voltar = destinoDoVoltar
    ? () => {
        setEditando(false);
        if (destinoDoVoltar === "meu_plano") {
          setTrocando(false);
          if (planoAtual) {
            setPlanoBase(planoAtual.planoBase);
            setOpcional(planoAtual.opcional);
          }
        }
        setEtapa(destinoDoVoltar);
      }
    : undefined;
  const telaDoPix = etapa === "pix" || etapa === "expirado" || etapa === "recusado";
  const confirmado = etapa === "pago_sem_autorizacao" || etapa === "tudo_feito" || etapa === "troca_confirmada";

  return (
    <main className="figma-result-page plano-pagina" data-etapa={etapa}>
      <Header onOpenMenu={() => setMenuAberto(true)} onVoltar={voltar} mostrarProfissionais={false} semMenu={telaDoPix || confirmado || etapa === "perfil_ativado"} />
      <SideMenu open={menuAberto} onClose={() => setMenuAberto(false)} rota={ROTA} soContatos />

      {etapa === "link_invalido" && (
        <ContainerConteudo id="plano-aviso">
          <CardHeader as="h1" title="Esse link de pagamento não está mais valendo. Fale com a gente pelo WhatsApp para receber um novo." />
          <Button tamanho="medium" larguraTotal href={LINK_WHATSAPP} alvoExterno>
            Falar com a Margem no WhatsApp
          </Button>
        </ContainerConteudo>
      )}

      {etapa === "plano_ja_ativo" && (
        <ContainerConteudo id="plano-aviso">
          <CardHeader as="h1" title="Seu plano já está ativo." />
          <Button tamanho="medium" larguraTotal href="/inicio">
            Voltar para o início
          </Button>
        </ContainerConteudo>
      )}

      {/* Troca de plano: entrada de quem já pagou. Mesmo cartão do "Planos selecionados". */}
      {etapa === "meu_plano" && link && planoAtual && (
        <ContainerConteudo id="plano-meu">
          <CardHeader
            as="h1"
            title="Seu plano"
            description={vencimento ? `Próximo pagamento em ${vencimento}, pelo Pix Automático.` : undefined}
          />
          <section className="plano-resumo">
            <div className="plano-resumo-itens">
              <div className="plano-resumo-linha">
                <span>Plano {NOMES_BASE[planoAtual.planoBase].toLowerCase()}</span>
                <span className="plano-resumo-valor">{valorPorMes(link.planosBase[planoAtual.planoBase].centavos)}</span>
              </div>
              {planoAtual.opcional && (
                <div className="plano-resumo-linha">
                  <span>{OPCIONAIS[planoAtual.opcional].nome}</span>
                  <span className="plano-resumo-valor">
                    R$ {formatarCentavos(link.planosOpcionais[planoAtual.opcional].centavos)} <small>por mês</small>
                  </span>
                </div>
              )}
              <p className="plano-resumo-detalhe">{textoDasVagas(link.planosBase[planoAtual.planoBase].vagas)}</p>
            </div>
          </section>
          <div className="plano-resumo-acoes">
            <Button tamanho="medium" onClick={trocarDePlano}>
              Trocar de plano
            </Button>
          </div>
        </ContainerConteudo>
      )}

      {etapa === "base" && link && (
        <ContainerConteudo id="plano-base">
          <CardHeader as="h1" title="Escolha seu plano" />
          <div className="plano-cards">
            {ORDEM_BASE.filter((plano) => plano !== "bronze" || (link.bronzeDisponivel && !trocando)).map((plano) => (
              <CardPlano
                key={plano}
                arranjo="base"
                nome={NOMES_BASE[plano]}
                descricao={textoDasVagas(link.planosBase[plano].vagas)}
                centavos={link.planosBase[plano].centavos}
                destaque={!editando && !trocando && plano === "ouro"}
                selecionado={editando && plano === planoBase}
                atual={trocando && plano === planoAtual?.planoBase}
                onSelecionar={() => selecionarBase(plano)}
              />
            ))}
          </div>
          <p className="plano-nota">
            As vagas indicam o limite de pessoas em acompanhamento simultâneo que você pode manter no perfil
          </p>
          <p className="plano-nota">Se a experiência não for boa, você pode pedir reembolso em até 7 dias</p>
        </ContainerConteudo>
      )}

      {etapa === "opcional" && link && (
        <ContainerConteudo id="plano-opcional">
          <CardHeader as="h1" title="Turbine sua presença" description="Serviços opcionais para alavancar sua visibilidade e trazer mais clientes" />
          <div className="plano-cards">
            {ORDEM_OPCIONAL.map((plano) => (
              <CardPlano
                key={plano}
                arranjo="opcional"
                nome={OPCIONAIS[plano].nome}
                descricao={OPCIONAIS[plano].descricao}
                complemento={OPCIONAIS[plano].complemento}
                centavos={link.planosOpcionais[plano].centavos}
                destaque={!editando && !trocando && plano === "divulgacao"}
                selecionado={editando && plano === opcional}
                atual={trocando && plano === planoAtual?.opcional}
                onSelecionar={() => selecionarOpcional(plano)}
              />
            ))}
          </div>
          <p className="plano-nota">Como há aplicação direta de verba em mídia, não há reembolso do valor</p>
          <Button variante="transparent" tamanho="medium" larguraTotal onClick={() => selecionarOpcional(null)}>
            Continuar sem turbinar
          </Button>
        </ContainerConteudo>
      )}

      {/* Figma: "Planos selecionados" (1537:30190). O aviso "Você receberá um link…" é só do cadastro: quem
          chega pelo link já está pagando. */}
      {etapa === "resumo" && link && planoBase && (
        <ContainerConteudo id="plano-resumo">
          <CardHeader as="h1" title="Planos selecionados" description="Valor total dos planos selecionados no mês" />
          <section className="plano-resumo">
            <div className="plano-resumo-itens">
              <div className="plano-resumo-linha">
                <span>Plano {NOMES_BASE[planoBase].toLowerCase()}</span>
                <span className="plano-resumo-valor">
                  {valorPorMes(link.planosBase[planoBase].centavos)}
                  <button type="button" aria-label="Trocar o plano" onClick={() => editar("base")}>
                    <IconeEditar />
                  </button>
                </span>
              </div>
              {opcional && (
                <div className="plano-resumo-linha">
                  <span>{OPCIONAIS[opcional].nome}</span>
                  <span className="plano-resumo-valor">
                    R$ {formatarCentavos(link.planosOpcionais[opcional].centavos)} <small>por mês</small>
                    <button type="button" aria-label="Trocar o serviço opcional" onClick={() => editar("opcional")}>
                      <IconeEditar />
                    </button>
                  </span>
                </div>
              )}
            </div>
            <div className="plano-resumo-total">
              <span>Valor total</span>
              <span>
                {totalCentavos === 0 ? (
                  <strong>Gratuito</strong>
                ) : (
                  <>
                    <strong>R$ {total}</strong> <small>por mês</small>
                  </>
                )}
              </span>
            </div>
          </section>
          {erroGeral && (
            <p className="plano-erro" role="alert">
              {erroGeral}
            </p>
          )}
          <div className="plano-resumo-acoes">
            <Button tamanho="medium" onClick={continuarDoResumo}>
              {textoDoBotaoDoResumo}
            </Button>
          </div>
        </ContainerConteudo>
      )}

      {/* Resumo da troca: o mesmo cartão do "Planos selecionados", com o que se paga hoje. */}
      {etapa === "resumo_troca" && link && planoBase && planoAtual && (
        <ContainerConteudo id="plano-resumo-troca">
          <CardHeader as="h1" title="Troca de plano" />
          <section className="plano-resumo">
            <div className="plano-resumo-itens">
              <div className="plano-resumo-linha">
                <span>Plano atual: {nomeDoPlano(planoAtual.planoBase, planoAtual.opcional).toLowerCase()}</span>
                <span className="plano-resumo-valor">
                  R$ {formatarCentavos(centavosAtual)} <small>por mês</small>
                </span>
              </div>
              <div className="plano-resumo-linha">
                <span>Novo plano: {nomeNovo}</span>
                <span className="plano-resumo-valor">
                  R$ {total} <small>por mês</small>
                  <button type="button" aria-label="Escolher outro plano" onClick={() => setEtapa("base")}>
                    <IconeEditar />
                  </button>
                </span>
              </div>
            </div>
            <div className="plano-resumo-total">
              <span>Hoje você paga</span>
              <span>
                <strong>R$ {formatarCentavos(centavosHoje)}</strong>
              </span>
            </div>
          </section>
          <div className="plano-resumo-acoes">
            <p className="plano-nota">
              {mesmoPlano
                ? "Esse já é o seu plano."
                : ehUpgrade
                  ? `O plano novo vale assim que o pagamento for confirmado.${vencimento ? ` A partir de ${vencimento}, o Pix Automático cobra R$ ${total} por mês.` : ""}`
                  : `Você continua com o plano atual${vencimento ? ` até ${vencimento}` : ""}, e o Pix Automático dele é encerrado agora. O plano ${nomeNovo} custa R$ ${total} por mês e é pago por este mesmo link${reabreEm ? `, a partir de ${reabreEm}` : ""}.`}
            </p>
            <Button tamanho="medium" onClick={continuarDaTroca}>
              {textoDoBotaoDaTroca}
            </Button>
          </div>
        </ContainerConteudo>
      )}

      {etapa === "dados" && (
        <FormularioDadosPix
          comMascara
          id="plano-dados"
          campos={["nome", "cpfCnpj", "email"]}
          valores={{ nome, cpfCnpj, email }}
          erros={errosDeCampo}
          erroGeral={erroGeral}
          textoDoValor={textoDoValor}
          onMudar={mudarCampo}
          onConferir={conferirCampo}
          onGerar={gerarPix}
          onPorQue={() => setDadosAbertos(true)}
        />
      )}

      {/* Recusado reaproveita o card do código vencido (decidido com o Vitor), com o título e o texto
          da tela 7 do docs/apoio-telas.md. Sem o contador: o código não venceu, o banco recusou. */}
      {telaDoPix && pix && (
        <TelaPix
          id="plano-pix"
          pix={pix}
          titulo={tituloDoPix}
          segundosRestantes={segundosRestantes}
          mostrarContador={etapa !== "recusado"}
          vencido={
            etapa === "expirado"
              ? {
                  titulo: "O código Pix venceu",
                  texto: "O tempo do Pix acabou. Toque no botão “Gerar outro Pix” para gerar uma nova chave de pagamento",
                  botao: "Gerar outro Pix",
                }
              : etapa === "recusado"
                ? {
                    titulo: "O banco não confirmou o Pix Automático",
                    texto:
                      "Isso pode acontecer quando a autorização não é concluída no app do banco. Se o primeiro mês já saiu da sua conta, fale com a gente antes de gerar outro Pix, para não pagar duas vezes.",
                    botao: "Gerar outro Pix",
                  }
                : null
          }
          codigoCopiado={codigoCopiado}
          onCopiar={() => void copiarCodigo()}
          onGerarOutro={gerarPix}
          gerando={gerando}
        >
          {/* Figma: 1543:40400. */}
          <section className="cartao-pix">
            <CardHeader
              title="Autorize o Pix Automático no seu banco"
              description="Para que os pagamentos dos próximos meses aconteçam de forma simples e sem você precisar gerar um novo código a cada mês, lembre-se de confirmar a autorização do Pix Automático no aplicativo do seu banco"
            />
          </section>
        </TelaPix>
      )}

      {/* Figma: "Pix pago - sem autorizar automatico" (1543:40495) e "Tudo feito" (1543:40505). */}
      {/* Troca confirmada: o mesmo desenho do "Tudo feito", com o texto da troca. */}
      {etapa === "troca_confirmada" && (
        <ContainerConteudo id="plano-troca-confirmada">
          <div className="plano-confirmacao">
            <IconeConfirmado />
            <h1>{ehUpgrade ? `Plano ${nomeNovo} ativado` : "Troca de plano confirmada"}</h1>
          </div>
          <p className="plano-nota">
            {ehUpgrade
              ? `O plano novo já vale.${vencimento ? ` A partir de ${vencimento}, o Pix Automático cobra R$ ${total} por mês.` : ""}`
              : `O plano ${nomeNovo} começa${vencimento ? ` em ${vencimento}` : " no próximo vencimento"}. Para pagar os R$ ${total} por mês, abra este mesmo link${reabreEm ? ` a partir de ${reabreEm}` : " perto dessa data"}.`}
          </p>
        </ContainerConteudo>
      )}

      {/* Bronze sem opcional: o mesmo desenho do "Tudo feito". */}
      {etapa === "perfil_ativado" && (
        <ContainerConteudo id="plano-perfil-ativado">
          <div className="plano-confirmacao">
            <IconeConfirmado />
            <h1>Perfil ativado</h1>
          </div>
        </ContainerConteudo>
      )}

      {confirmado && etapa !== "troca_confirmada" && (
        <ContainerConteudo id="plano-confirmado">
          <div className="plano-confirmacao">
            <IconeConfirmado />
            <h1>Pix pago com sucesso</h1>
          </div>
          {etapa === "tudo_feito" ? (
            <div className="plano-confirmacao">
              <IconeConfirmado />
              <h2>Pix automático autorizado</h2>
            </div>
          ) : (
            <section className="plano-autorizar">
              <CardHeader
                title="Autorize o Pix Automático no seu banco"
                description="Para que os pagamentos dos próximos meses aconteçam de forma simples e sem você precisar gerar um novo código a cada mês, lembre-se de confirmar a autorização do Pix Automático no aplicativo do seu banco"
              />
            </section>
          )}
        </ContainerConteudo>
      )}

      <Footer compacto />

      {(etapa === "resumo" || etapa === "resumo_troca" || etapa === "meu_plano") && (
        <PainelInferior
          variante="continuar"
          visivel={painelVisivel}
          onContinuar={etapa === "resumo_troca" ? continuarDaTroca : etapa === "meu_plano" ? trocarDePlano : continuarDoResumo}
          texto={etapa === "resumo_troca" ? textoDoBotaoDaTroca : etapa === "meu_plano" ? "Trocar de plano" : textoDoBotaoDoResumo}
        />
      )}

      {etapa === "dados" && (
        <PainelInferior
          variante="pix"
          visivel={painelVisivel && !dadosAbertos}
          texto={textoDoValor}
          onGerar={gerarPix}
        />
      )}
    </main>
  );
}
