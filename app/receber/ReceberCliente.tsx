"use client";

import { useEffect, useRef, useState } from "react";
import { Header } from "@/components/layout/Header";
import { SideMenu } from "@/components/layout/SideMenu";
import { Footer } from "@/components/layout/Footer";
import { CardHeader } from "@/components/conversa/CardHeader";
import { ContainerConteudo } from "@/components/conversa/ContainerConteudo";
import { IconeAgendarWhatsapp, IconeConfirmado } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { InputText } from "@/components/ui/InputText";
import { LoaderTela } from "@/components/ui/LoaderTela";
import { CONTATOS } from "@/lib/contatos";

// Cadastro do profissional pra receber o pagamento das consultas pela Margem (app/api/consulta/subconta).
// O token vem depois do "#", como no /plano. O profissional abre a própria conta no Asaas e cola o Wallet ID
// dela. Quem já tem carteira vê o link inválido e pede qualquer alteração pelo WhatsApp. Página sem medição.

const ROTA = "/receber";
const LINK_WHATSAPP = CONTATOS.find((contato) => contato.tipo === "whatsapp")!.href;

const LINK_ASAAS = "https://www.asaas.com";

type Etapa = "carregando" | "formulario" | "enviado" | "link_invalido";

const ERRO_CODIGO = "Esse código não parece um Wallet ID. Confira no menu Integrações e não cole a chave de API.";
const ERRO_INDISPONIVEL = "Não foi possível enviar agora. Tente de novo daqui a alguns minutos.";
const WALLET_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function ReceberCliente() {
  const [etapa, setEtapa] = useState<Etapa>("carregando");
  const [menuAberto, setMenuAberto] = useState(false);
  const [token, setToken] = useState("");
  const [nome, setNome] = useState("");
  const [walletId, setWalletId] = useState("");
  const [erro, setErro] = useState("");
  const [erroGeral, setErroGeral] = useState("");
  const [enviando, setEnviando] = useState(false);
  const enviandoRef = useRef(false);

  // O token vem depois do "#". Lido uma vez, na abertura.
  useEffect(() => {
    const doEndereco = decodeURIComponent(window.location.hash.slice(1)).trim();
    if (!doEndereco) {
      setEtapa("link_invalido");
      return;
    }
    setToken(doEndereco);
    (async () => {
      try {
        const resposta = await fetch("/api/consulta/subconta", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: doEndereco, consultar: true }),
        });
        const corpo = (await resposta.json().catch(() => null)) as { nome?: string } | null;
        if (!resposta.ok || !corpo?.nome) {
          setEtapa("link_invalido");
          return;
        }
        setNome(corpo.nome);
        setEtapa("formulario");
      } catch {
        setEtapa("link_invalido");
      }
    })();
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [etapa]);

  async function enviar() {
    if (enviandoRef.current) return;
    const codigo = walletId.trim();
    if (!WALLET_ID.test(codigo)) {
      setErro(ERRO_CODIGO);
      return;
    }
    enviandoRef.current = true;
    setEnviando(true);
    setErroGeral("");
    try {
      const resposta = await fetch("/api/consulta/subconta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, walletId: codigo }),
      });
      const corpo = (await resposta.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (resposta.ok && corpo?.ok) setEtapa("enviado");
      else if (corpo?.error === "link_invalido") setEtapa("link_invalido");
      else if (corpo?.error === "campo_invalido") setErro(ERRO_CODIGO);
      else setErroGeral(ERRO_INDISPONIVEL);
    } catch {
      setErroGeral(ERRO_INDISPONIVEL);
    } finally {
      enviandoRef.current = false;
      setEnviando(false);
    }
  }

  if (etapa === "carregando") return <LoaderTela />;
  if (enviando) return <LoaderTela texto="Fazendo a validação dos dados" />;

  return (
    <main className="figma-result-page plano-pagina" data-etapa={etapa}>
      <Header onOpenMenu={() => setMenuAberto(true)} mostrarProfissionais={false} />
      <SideMenu open={menuAberto} onClose={() => setMenuAberto(false)} rota={ROTA} soContatos />

      {etapa === "link_invalido" && (
        <ContainerConteudo id="receber-aviso">
          <CardHeader as="h1" title="Seus dados já estão com a gente e esse link não é mais válido. Caso precise alterar algo, faça a solicitação por WhatsApp" />
          <Button tamanho="medium" larguraTotal href={LINK_WHATSAPP} alvoExterno>
            <IconeAgendarWhatsapp size={20} />
            Pedir alteração
          </Button>
        </ContainerConteudo>
      )}

      {etapa === "formulario" && (
        <ContainerConteudo id="receber-formulario">
          <CardHeader
            as="h1"
            title="Seus dados para receber pela Margem"
            description={`${nome}, você recebe a sua parte do valor que o paciente paga numa conta do Asaas, uma instituição de pagamento, e transfere o dinheiro para o seu banco. Abrir a conta é escolha sua: o contrato é direto com o Asaas, e a Margem não participa nem administra essa conta.`}
          />
          <p className="plano-nota">Crie sua conta no Asaas e envie os documentos pedidos. Depois que o Asaas aprovar a conta, volte a este link com o código.</p>
          <Button tamanho="medium" larguraTotal variante="secondary" href={LINK_ASAAS} alvoExterno>
            Abrir conta no Asaas
          </Button>
          <p className="plano-nota">
            No computador, entre no site do Asaas, abra Integrações e copie o Wallet ID (o código da sua carteira lá), depois cole no campo desta tela. Se não aparecer, peça ao suporte do Asaas. Nunca envie a chave de API, ela é uma senha técnica da conta.
          </p>
          <InputText
            id="receber-walletId"
            rotulo="Wallet ID"
            value={walletId}
            onChange={(valor) => {
              setWalletId(valor);
              setErro("");
              setErroGeral("");
            }}
            erro={erro || undefined}
            autoComplete="off"
            maxLength={60}
          />
          {erroGeral && (
            <p className="plano-erro" role="alert">
              {erroGeral}
            </p>
          )}
          <Button tamanho="medium" larguraTotal onClick={() => void enviar()}>
            Enviar Wallet ID
          </Button>
        </ContainerConteudo>
      )}

      {etapa === "enviado" && (
        <ContainerConteudo id="receber-enviado">
          <div className="plano-confirmacao">
            <IconeConfirmado />
            <h1>Wallet ID salvo</h1>
          </div>
          <p className="plano-nota">
            Agora a parte de cada consulta paga vai para a sua conta no Asaas, e você transfere para o seu banco quando quiser.
          </p>
        </ContainerConteudo>
      )}

      <Footer compacto />
    </main>
  );
}
