"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LoginSocial } from "@/components/familia/LoginSocial";
import { Button } from "@/components/ui/Button";
import { InputText } from "@/components/ui/InputText";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { entrarSemLogin, provedorAtual, sessaoSemLogin } from "@/lib/familia/auth-cliente";
import { concluirEntrada, conferirVinculo, temSessao, type DepoisDoLogin, type Informado } from "@/lib/familia/fluxo-cliente";
import { mascararWhatsapp, normalizarWhatsapp } from "@/lib/familia/whatsapp";
import { CardHeader } from "@/components/conversa/CardHeader";
import { track } from "@/lib/mixpanel";

type Estado = "verificando" | "login" | "vincular" | "dados" | "email" | "erro";

// Textos da tela de dados (primeiro login). Rascunho a confirmar.
const DADOS_TITULO = "Confirme seus dados";
const DADOS_DESCRICAO = "A gente usa o seu WhatsApp só para falar com você sobre o programa, sempre com mensagem discreta.";
const DADOS_BOTAO = "Salvar dados e continuar";
const WHATSAPP_EXEMPLO = "(11) 91234-5678";
const WHATSAPP_ERRO = `Confira o número, com DDD e 9 dígitos. Exemplo: ${WHATSAPP_EXEMPLO}`;

// Login opcional antes do resultado (dez/2026): os mesmos campos da tela de dados, embaixo dos botões.
const SEM_LOGIN_CHAMADA = "Ou preencha seus dados";
const SEM_LOGIN_BOTAO = "Ver meu resultado";
const SEM_LOGIN_ERRO = "Não foi possível salvar seus dados agora. Tente novamente.";
// O checkout (e o acesso gratuito) exige login: quem viu o resultado sem login entra aqui.
const VINCULAR_TITULO = "Falta só entrar na sua conta";

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Tela de login (Q13 do diagnóstico) e volta do provedor. Com sessão aberta, segue direto.
export function EntrarCliente({ retorno = false }: { retorno?: boolean }) {
  const router = useRouter();
  const [estado, setEstado] = useState<Estado>("verificando");
  const [email, setEmail] = useState("");
  const [nome, setNome] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [whatsappTocado, setWhatsappTocado] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [falhouSemLogin, setFalhouSemLogin] = useState(false);

  const whatsappValido = normalizarWhatsapp(whatsapp) !== null;
  const completo = nome.trim() !== "" && EMAIL_VALIDO.test(email.trim()) && whatsappValido;

  function tratar(resultado: DepoisDoLogin) {
    if (resultado.tipo === "ir") router.replace(resultado.destino);
    else if (resultado.tipo === "precisa_dados") {
      setNome(resultado.sugestao.nome);
      setEmail(resultado.sugestao.email);
      setEstado("dados");
    } else if (resultado.tipo === "precisa_email") setEstado("email");
    else if (resultado.tipo === "precisa_vincular") setEstado("vincular");
    else if (resultado.tipo === "erro") setEstado("erro");
    else setEstado("login");
  }

  async function seguir(informado?: Informado) {
    setSalvando(true);
    const resultado = await concluirEntrada(informado);
    // Sem o número: só avisa que a pessoa informou.
    if (informado?.whatsapp && resultado.tipo === "ir") track("whatsapp_informado");
    tratar(resultado);
    setSalvando(false);
  }

  // Sem Google nem Facebook: abre a conta sem login (fica neste aparelho) e grava como a tela de dados.
  async function preencherSemLogin(guardarConsentimento: () => void) {
    guardarConsentimento();
    setSalvando(true);
    setFalhouSemLogin(false);
    const pronto = (await temSessao()) || (await entrarSemLogin());
    if (!pronto) {
      setSalvando(false);
      setFalhouSemLogin(true);
      return;
    }
    track("entrada_sem_login");
    await seguir({ nome: nome.trim(), email: email.trim(), whatsapp });
  }

  useEffect(() => {
    let ativo = true;
    (async () => {
      const logado = await temSessao();
      if (!ativo) return;
      if (retorno) {
        const vinculo = await conferirVinculo();
        // A conta do provedor já existia: a página vai pro login dele, que volta pra cá.
        if (vinculo === "conta_existente" || !ativo) return;
      }
      if (!logado) {
        setEstado("login");
        return;
      }
      if (retorno && !(await sessaoSemLogin())) track("login_concluido", { provedor: (await provedorAtual()) ?? "desconhecido" });
      tratar(await concluirEntrada());
    })();
    return () => {
      ativo = false;
    };
    // tratar e o router não mudam o que a verificação faz.
  }, [retorno]);

  // Nome, e-mail e WhatsApp: os mesmos na tela de dados e no preenchimento sem login.
  const camposDados = (
    <>
      <InputText id="familia-nome" rotulo="Nome completo" autoComplete="name" maxLength={100} value={nome} onChange={setNome} />
      <InputText id="familia-email" rotulo="E-mail" tipo="email" inputMode="email" autoComplete="email" value={email} onChange={setEmail} />
      <InputText
        id="familia-whatsapp"
        rotulo="WhatsApp"
        inputMode="tel"
        autoComplete="tel-national"
        placeholder={WHATSAPP_EXEMPLO}
        value={whatsapp}
        onChange={(valor) => setWhatsapp(mascararWhatsapp(valor))}
        onBlur={() => setWhatsappTocado(true)}
        erro={whatsappTocado && whatsapp !== "" && !whatsappValido ? WHATSAPP_ERRO : undefined}
      />
    </>
  );

  if (estado === "verificando") {
    return (
      <EsqueletoFamilia />
    );
  }

  if (estado === "dados") {
    return (
      <section className="familia-secao">
        <CardHeader as="h1" title={DADOS_TITULO} description={DADOS_DESCRICAO} />
        {camposDados}
        <Button
          tamanho="medium"
          larguraTotal
          disabled={!completo}
          carregando={salvando}
          onClick={() => seguir({ nome: nome.trim(), email: email.trim(), whatsapp })}
        >
          {DADOS_BOTAO}
        </Button>
      </section>
    );
  }

  if (estado === "email") {
    const valido = EMAIL_VALIDO.test(email.trim());
    return (
      <section className="familia-secao">
        <CardHeader
          as="h1"
          title="Qual é o seu e-mail?"
          description="O login não trouxe o seu e-mail. A gente só usa o e-mail para mandar o acesso ao programa e os avisos, com assunto discreto."
        />
        <InputText id="familia-email" rotulo="E-mail" tipo="email" inputMode="email" autoComplete="email" value={email} onChange={setEmail} />
        <Button tamanho="medium" larguraTotal disabled={!valido} carregando={salvando} onClick={() => seguir({ email: email.trim() })}>
          Salvar e-mail e continuar
        </Button>
      </section>
    );
  }

  if (estado === "erro") {
    return (
      <section className="familia-secao">
        <p className="text-medium-regular" role="alert">
          Não foi possível salvar suas respostas agora. Tente novamente.
        </p>
        <Button tamanho="medium" larguraTotal carregando={salvando} onClick={() => seguir()}>
          Tentar salvar as respostas de novo
        </Button>
      </section>
    );
  }

  if (estado === "vincular") {
    return (
      <section className="familia-secao">
        <LoginSocial titulo={VINCULAR_TITULO} vincular />
      </section>
    );
  }

  return (
    <section className="familia-secao">
      <LoginSocial
        titulo="Seu resultado está pronto"
        formulario={({ liberado, guardarConsentimento }) => (
          <div className="familia-login-formulario">
            <p className="text-medium-semibold">{SEM_LOGIN_CHAMADA}</p>
            {camposDados}
            <Button
              tamanho="medium"
              larguraTotal
              disabled={!liberado || !completo}
              carregando={salvando}
              onClick={() => preencherSemLogin(guardarConsentimento)}
            >
              {SEM_LOGIN_BOTAO}
            </Button>
            {falhouSemLogin && (
              <p className="text-small-regular familia-erro" role="alert">
                {SEM_LOGIN_ERRO}
              </p>
            )}
          </div>
        )}
      />
    </section>
  );
}
