"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CardHeader } from "@/components/conversa/CardHeader";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { Button } from "@/components/ui/Button";
import { InputText } from "@/components/ui/InputText";
import { PROVEDORES, type Provedor } from "@/lib/familia/config";
import { ativarDev, MODO_DEV_DISPONIVEL } from "@/lib/familia/dev";
import { mascararTelefone } from "@/lib/mascaras";
import { celularBrasileiro } from "@/lib/telefone";
import { trackPrumo } from "@/lib/prumo/eventos";
import { chamarApi, clienteAuth, entrarCom, entrarSemLogin, temSessaoPrumo } from "@/lib/prumo/auth-cliente";
import { depoisDeEntrar, guardarVolta, linkEnviado, pedirLinkPorEmail } from "@/lib/prumo/conta-cliente";
import { HREF_PAINEL_PRUMO } from "@/lib/prumo/config";
import { guardarEntradaPrumo, HREF_CADASTRO_PRUMO, lerEntradaPrumo } from "@/lib/prumo/entrada";
import { diagnosticoAbreResultado } from "@/lib/prumo/diagnostico";
import { concluirGoogle } from "@/lib/prumo/google-direto";
import { guardarContatoPrumo, lerContatoPrumo, lerRespostasPrumo } from "@/lib/prumo/respostas-cliente";
import { recarregarSemGtm } from "@/lib/sem-medicao";
import { dadosDoAnuncio } from "@/lib/origem-anuncio";

// Contato de quem fez o diagnóstico do Prumo, no mesmo jeito da tela do Fôlego (/familia/entrar), mas com o
// formulário em cima e o login com Google ou Facebook embaixo, só pra preencher mais rápido. Sem aceite. Os
// textos marcados como rascunho são do Fôlego adaptados à ordem nova [PENDÊNCIA DO FUNDADOR: confirmar].
// Daqui vai o contato (/api/prumo/contato), com as respostas, que o servidor guarda criptografadas para a pessoa
// não responder de novo em outro aparelho. A estatística já saiu, sem nada dela, quando o diagnóstico fechou.
const TITULO = "Seu resultado está pronto";
const DESCRICAO = "Preencha nome, e-mail e WhatsApp para ver.";
const BOTAO = "Ver meu resultado";
const LOGIN_CHAMADA = "Ou use uma conta para preencher nome e e-mail";
const WHATSAPP_EXEMPLO = "(11) 91234-5678";
const WHATSAPP_ERRO = `Confira o número, com DDD e 9 dígitos. Exemplo: ${WHATSAPP_EXEMPLO}`;
const EMAIL_ERRO = "Confira o e-mail. Exemplo: nome@email.com";
const FINALIDADE = "Usamos o seu contato para dar acesso ao Prumo e falar com você sobre ele.";
const LINK_PRIVACIDADE = "Ver política de privacidade";
const ERRO_SALVAR = "Não deu para salvar agora. Confira a conexão e tente de novo.";
const ERRO_LOGIN = "O login não abriu. Tente de novo ou preencha os campos acima.";
const RETORNO_LOGIN = "/prumo/entrar/retorno";
// Cadastro para começar o programa (?para=programa): mesma tela, sem o diagnóstico. A marca no aparelho
// sobrevive à ida ao Google ou ao Facebook.
const TITULO_PROGRAMA = "Antes de começar";
const DESCRICAO_PROGRAMA = "Preencha nome, e-mail e WhatsApp para começar.";
const BOTAO_PROGRAMA = "Começar o programa";
const SEM_CADASTRO = "Você pode conhecer o programa antes de se cadastrar. Para salvar suas respostas, você precisa se cadastrar.";
const VER_SEM_CADASTRO = "Ver o programa";
const CHAVE_PARA_PROGRAMA = "margem-prumo-para-programa";

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function IconeProvedor({ provedor }: { provedor: Provedor }) {
  return <img className="familia-login-icone" src={`/icons/${provedor}.svg`} alt="" width={20} height={20} />;
}

// Tela entre o diagnóstico e o resultado. Na volta do Google ou do Facebook (retorno), nome e e-mail vêm
// preenchidos e a pessoa só digita o WhatsApp.
export function EntrarPrumo() {
  const router = useRouter();
  const [pronto, setPronto] = useState(false);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [whatsappTocado, setWhatsappTocado] = useState(false);
  const [emailTocado, setEmailTocado] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [entrando, setEntrando] = useState<Provedor | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [paraPrograma, setParaPrograma] = useState(false);
  const [linkPara, setLinkPara] = useState<string | null>(null);

  const whatsappValido = celularBrasileiro(whatsapp) !== null;
  const completo = nome.trim() !== "" && EMAIL_VALIDO.test(email.trim()) && whatsappValido;

  useEffect(() => {
    if (recarregarSemGtm()) return;
    // Sem o diagnóstico completo no aparelho, não há o que mostrar: volta pro começo.
    const voltando = window.location.pathname === RETORNO_LOGIN;
    const programa = voltando
      ? window.sessionStorage.getItem(CHAVE_PARA_PROGRAMA) === "1"
      : new URLSearchParams(window.location.search).get("para") === "programa";
    window.sessionStorage.setItem(CHAVE_PARA_PROGRAMA, programa ? "1" : "0");
    setParaPrograma(programa);
    if (programa) guardarEntradaPrumo(new URLSearchParams(window.location.search).get("de"));
    // Quem já tem conta com contato não preenche de novo: segue para o programa.
    if (programa && !voltando) {
      depoisDeEntrar()
        .then((fim) => {
          if (fim.tipo === "ir" && fim.destino !== HREF_CADASTRO_PRUMO) router.replace(fim.destino);
        })
        .catch(() => {});
    }
    // Quem já deixou o contato neste aparelho (no diagnóstico ou antes) encontra os campos preenchidos.
    const guardado = lerContatoPrumo();
    setNome(guardado?.nome ?? "");
    setEmail(guardado?.email ?? "");
    setWhatsapp(mascararTelefone(guardado?.whatsapp ?? ""));
    if (!programa && !diagnosticoAbreResultado(lerRespostasPrumo())) {
      router.replace("/prumo/diagnostico");
      return;
    }
    let ativo = true;
    (async () => {
      if ((await concluirGoogle(clienteAuth())) === "falhou" && ativo) setErro(ERRO_LOGIN);
      const { data } = (await clienteAuth()?.auth.getSession()) ?? { data: { session: null } };
      const usuario = data.session?.user;
      if (ativo && usuario && usuario.is_anonymous !== true) {
        const completo = (usuario.user_metadata?.full_name ?? usuario.user_metadata?.name) as string | undefined;
        if (completo) setNome(completo.trim().replace(/\s+/g, " ").slice(0, 100));
        if (usuario.email) setEmail(usuario.email);
        if (voltando) trackPrumo("prumo_login_concluido");
      }
      if (ativo) setPronto(true);
    })();
    return () => {
      ativo = false;
    };
    // O router não muda o que a verificação faz.
  }, []);

  // Quem foi ao Google ou ao Facebook e tocou em "voltar" recebe a tela guardada pelo navegador, com o botão ainda
  // girando.
  useEffect(() => {
    const soltar = (evento: PageTransitionEvent) => {
      if (evento.persisted) setEntrando(null);
    };
    window.addEventListener("pageshow", soltar);
    return () => window.removeEventListener("pageshow", soltar);
  }, []);

  async function enviar() {
    setSalvando(true);
    setErro(null);
    const sessao = (await temSessaoPrumo()) || (await entrarSemLogin());
    const resposta = sessao
      ? await chamarApi("/api/prumo/contato", {
          method: "POST",
          body: JSON.stringify({ nome: nome.trim(), email: email.trim(), whatsapp, respostas: lerRespostasPrumo(), entrada: paraPrograma ? (lerEntradaPrumo() ?? "entrar") : "diagnostico", ...dadosDoAnuncio() }),
        })
      : null;
    if (!resposta?.ok) {
      setSalvando(false);
      setErro(ERRO_SALVAR);
      return;
    }
    guardarContatoPrumo({ nome: nome.trim(), email: email.trim(), whatsapp });
    trackPrumo("prumo_contato_enviado");
    // O resultado continua sendo montado com as respostas do aparelho.
    if (!paraPrograma) return router.replace("/prumo/resultado");
    // Com login, segue para o aceite; sem, o link no e-mail confirma e abre o programa.
    const { data } = (await clienteAuth()?.auth.getSession()) ?? { data: { session: null } };
    if (data.session && data.session.user.is_anonymous !== true) return router.replace("/prumo/programa/comecar");
    guardarVolta("/prumo/programa/comecar");
    const pedido = await pedirLinkPorEmail(email.trim());
    setSalvando(false);
    if (pedido === "enviado") setLinkPara(email.trim());
    else setErro(ERRO_SALVAR);
  }

  async function entrarComProvedor(provedor: Provedor) {
    setEntrando(provedor);
    setErro(null);
    trackPrumo("prumo_login_solicitado", { provedor });
    const resultado = await entrarCom(provedor, RETORNO_LOGIN);
    if (!resultado.ok) {
      setEntrando(null);
      setErro(ERRO_LOGIN);
    }
  }

  if (!pronto) return <EsqueletoFamilia />;
  if (linkPara)
    return (
      <section className="familia-secao">
        <p className="text-large" role="status">
          {linkEnviado(linkPara)}
        </p>
      </section>
    );

  return (
    <section className="familia-secao">
      <div className="familia-login">
        <CardHeader as="h1" title={paraPrograma ? TITULO_PROGRAMA : TITULO} description={paraPrograma ? DESCRICAO_PROGRAMA : DESCRICAO} />

        <div className="familia-login-formulario">
          <InputText id="prumo-nome" rotulo="Nome completo" autoComplete="name" maxLength={100} value={nome} onChange={setNome} />
          <InputText id="prumo-email" rotulo="E-mail" tipo="email" inputMode="email" autoComplete="email" value={email} onChange={setEmail} onBlur={() => setEmailTocado(true)} erro={emailTocado && email.trim() !== "" && !EMAIL_VALIDO.test(email.trim()) ? EMAIL_ERRO : undefined} />
          <InputText
            id="prumo-whatsapp"
            rotulo="WhatsApp"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder={WHATSAPP_EXEMPLO}
            value={whatsapp}
            onChange={(valor) => setWhatsapp(mascararTelefone(valor))}
            onBlur={() => setWhatsappTocado(true)}
            erro={whatsappTocado && whatsapp !== "" && !whatsappValido ? WHATSAPP_ERRO : undefined}
          />
          <Button tamanho="medium" larguraTotal disabled={!completo} carregando={salvando} onClick={enviar}>
            {paraPrograma ? BOTAO_PROGRAMA : BOTAO}
          </Button>
          <p className="text-small-regular familia-texto-suave">
            {FINALIDADE}{" "}
            <Link className="prumo-link-profissional" href="/privacidade">
              {LINK_PRIVACIDADE}
            </Link>
          </p>
        </div>

        <p className="text-medium-semibold">{LOGIN_CHAMADA}</p>
        <div className="familia-login-botoes">
          {PROVEDORES.map(({ id, rotulo }) => (
            <Button key={id} variante="secondary" tamanho="medium" larguraTotal carregando={entrando === id} onClick={() => entrarComProvedor(id)}>
              <IconeProvedor provedor={id} />
              {rotulo}
            </Button>
          ))}
        </div>

        {erro && (
          <p className="text-small-regular familia-erro" role="alert">
            {erro}
          </p>
        )}

        {/* SÓ DESENVOLVIMENTO, igual ao do Fôlego (components/familia/LoginSocial.tsx). Some no build de produção. */}
        {paraPrograma && (
          <>
            <p className="text-small-regular familia-texto-suave">{SEM_CADASTRO}</p>
            <div>
              <Button variante="transparent" tamanho="medium" semPadding href={HREF_PAINEL_PRUMO}>
                {VER_SEM_CADASTRO}
              </Button>
            </div>
          </>
        )}
        {MODO_DEV_DISPONIVEL && (
          <div>
            <Button
              variante="transparent"
              tamanho="medium"
              semPadding
              onClick={() => {
                ativarDev();
                router.replace("/prumo/resultado");
              }}
            >
              Entrar sem login (só no localhost)
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
