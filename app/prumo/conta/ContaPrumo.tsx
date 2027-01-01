"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CardHeader } from "@/components/conversa/CardHeader";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { Button } from "@/components/ui/Button";
import { InputText } from "@/components/ui/InputText";
import { normalizarEmail } from "@/lib/pacientes/acesso";
import { provedoresPrumo } from "@/lib/prumo/config";
import { depoisDeEntrar, entrarComProvedor, guardarVolta, linkEnviado, pedirLinkPorEmail } from "@/lib/prumo/conta-cliente";
import { lerContatoPrumo } from "@/lib/prumo/respostas-cliente";
import { recarregarSemGtm } from "@/lib/sem-medicao";

// Entrada no programa do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T03), no padrão de /familia/entrar e do
// LoginSocial, com a sessão do Prumo. Três jeitos, nesta ordem: link no e-mail, Google e Facebook. Qualquer
// e-mail pode criar conta. Com a sessão já aberta (de login), segue direto. Nenhum evento no Mixpanel aqui: a
// lista do programa (lib/prumo/eventos.ts) não tem evento de login.
const TITULO = "Entrar no Prumo";
const DESCRICAO = "Digite o seu e-mail e a gente manda um link para você entrar, sem senha. Se for a primeira vez, a conta é criada nessa hora.";
const BOTAO_EMAIL = "Receber link";
const BOTAO_OUTRO_LINK = "Pedir outro link";
const ESPERA_OUTRO_LINK = "Dá para pedir outro em 1 minuto.";
const LIMITE = "Você já pediu vários links. Espere 1 hora para pedir outro, ou use uma das opções abaixo.";
const ERRO_LINK = "Não deu para mandar o link agora. Tente de novo em alguns minutos.";
const ERRO_LOGIN = "O login não abriu. Tente de novo ou use o link por e-mail.";

const ESPERA_OUTRO_LINK_MS = 60_000;

function IconeProvedor({ provedor }: { provedor: "google" | "facebook" }) {
  return <img className="familia-login-icone" src={`/icons/${provedor}.svg`} alt="" width={20} height={20} />;
}

export function ContaPrumo() {
  const router = useRouter();
  const busca = useSearchParams();
  const [pronto, setPronto] = useState(false);
  const [email, setEmail] = useState(() => busca.get("email") ?? lerContatoPrumo()?.email ?? "");
  const [enviadoPara, setEnviadoPara] = useState<string | null>(null);
  const [esperando, setEsperando] = useState(false);
  const [pedindo, setPedindo] = useState(false);
  const [entrando, setEntrando] = useState<"google" | "facebook" | null>(null);
  const [aviso, setAviso] = useState<string | null>(busca.get("erro") === "login" ? ERRO_LOGIN : null);
  const espera = useRef<ReturnType<typeof setTimeout> | null>(null);

  const emailValido = normalizarEmail(email) !== null;

  useEffect(() => {
    if (recarregarSemGtm()) return;
    if (busca.get("volta")) guardarVolta(busca.get("volta"));
    let ativo = true;
    (async () => {
      const fim = await depoisDeEntrar();
      if (!ativo) return;
      if (fim.tipo === "ir") router.replace(fim.destino);
      else setPronto(true);
    })();
    return () => {
      ativo = false;
      if (espera.current) clearTimeout(espera.current);
    };
    // Só na abertura: os parâmetros e o router não mudam o que a verificação faz.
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

  async function pedirLink(destino: string) {
    setPedindo(true);
    setAviso(null);
    const resultado = await pedirLinkPorEmail(destino);
    setPedindo(false);
    if (resultado === "limite") {
      setAviso(LIMITE);
      return;
    }
    if (resultado === "erro") {
      setAviso(ERRO_LINK);
      return;
    }
    setEnviadoPara(destino);
    setEsperando(true);
    if (espera.current) clearTimeout(espera.current);
    espera.current = setTimeout(() => setEsperando(false), ESPERA_OUTRO_LINK_MS);
  }

  async function entrar(provedor: "google" | "facebook") {
    setEntrando(provedor);
    setAviso(null);
    if (!(await entrarComProvedor(provedor))) {
      setEntrando(null);
      setAviso(ERRO_LOGIN);
    }
  }

  if (!pronto) return <EsqueletoFamilia />;

  return (
    <section className="familia-secao">
      <div className="familia-login">
        <CardHeader as="h1" title={TITULO} description={DESCRICAO} />

        {enviadoPara ? (
          <div className="familia-login-formulario">
            <p className="text-medium-regular">{linkEnviado(enviadoPara)}</p>
            <Button tamanho="medium" larguraTotal disabled={esperando} carregando={pedindo} onClick={() => pedirLink(enviadoPara)}>
              {BOTAO_OUTRO_LINK}
            </Button>
            {esperando && <p className="text-small-regular familia-texto-suave">{ESPERA_OUTRO_LINK}</p>}
          </div>
        ) : (
          <div className="familia-login-formulario">
            <InputText
              id="prumo-conta-email"
              rotulo="E-mail"
              tipo="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={setEmail}
            />
            <Button tamanho="medium" larguraTotal disabled={!emailValido} carregando={pedindo} onClick={() => pedirLink(normalizarEmail(email) ?? "")}>
              {BOTAO_EMAIL}
            </Button>
          </div>
        )}

        <div className="familia-login-botoes">
          {provedoresPrumo().map(({ id, rotulo }) => (
            <Button key={id} variante="secondary" tamanho="medium" larguraTotal carregando={entrando === id} onClick={() => entrar(id)}>
              <IconeProvedor provedor={id} />
              {rotulo}
            </Button>
          ))}
        </div>

        {aviso && (
          <p className="text-small-regular familia-erro" role="alert">
            {aviso}
          </p>
        )}
      </div>
    </section>
  );
}
