"use client";

import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { SideMenu } from "@/components/layout/SideMenu";
import { Footer } from "@/components/layout/Footer";
import { CardHeader } from "@/components/conversa/CardHeader";
import { ContainerConteudo } from "@/components/conversa/ContainerConteudo";
import { IconeAgendarWhatsapp } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { InputText } from "@/components/ui/InputText";
import { CONTATOS } from "@/lib/contatos";
import { ENTRADA, type Area } from "@/lib/pacientes/acesso";

// Tela de entrar por link no e-mail (fila docs/pacientes/P1-fila.md, T06, "Textos de /profissional/entrar").
// Serve /profissional/entrar e /admin/entrar: a fila não tem textos próprios para o login do admin, então
// ele usa os mesmos. Depois de enviar, o texto é sempre o mesmo, exista o e-mail ou não. Página sem
// medição (lib/sem-medicao.ts) e fora do Google.

const TITULO = "Área de quem atende pela Margem";
const TEXTO = "Digite o e-mail do seu cadastro. A gente manda um link de acesso, sem senha.";
const ROTULO_EMAIL = "E-mail";
const BOTAO_ENVIAR = "Enviar link de acesso";
const DEPOIS_DE_ENVIAR =
  "Se esse e-mail estiver num cadastro ativo, o link chega em instantes. Abre ele neste mesmo aparelho. Não chegou? Confere o spam.";
const ACESSO_NEGADO =
  "Esse acesso não está ligado a um cadastro ativo da Margem. Se achar que é engano, fala com a gente pelo WhatsApp.";
const BOTAO_WHATSAPP = "Falar com a Margem pelo WhatsApp";

const LINK_WHATSAPP = CONTATOS.find((contato) => contato.tipo === "whatsapp")!.href;

export function EntrarCliente({ area, negado = false }: { area: Area; negado?: boolean }) {
  const [menuAberto, setMenuAberto] = useState(false);
  const [email, setEmail] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);

  async function enviar() {
    if (enviando || email.trim() === "") return;
    setEnviando(true);
    try {
      await fetch(`${ENTRADA[area]}/link`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
    } catch {
      // Mesmo texto em qualquer caso (fila T06): a tela não diz se o e-mail existe.
    } finally {
      setEnviando(false);
      setEnviado(true);
    }
  }

  return (
    <main className="figma-result-page plano-pagina">
      <Header onOpenMenu={() => setMenuAberto(true)} mostrarProfissionais={false} />
      <SideMenu open={menuAberto} onClose={() => setMenuAberto(false)} rota={ENTRADA[area]} soContatos />

      {negado ? (
        <ContainerConteudo id="entrar-negado">
          <CardHeader as="h1" title={TITULO} description={ACESSO_NEGADO} />
          <Button tamanho="medium" larguraTotal href={LINK_WHATSAPP} alvoExterno>
            <IconeAgendarWhatsapp size={20} />
            {BOTAO_WHATSAPP}
          </Button>
        </ContainerConteudo>
      ) : enviado ? (
        <ContainerConteudo id="entrar-enviado">
          <CardHeader as="h1" title={TITULO} description={DEPOIS_DE_ENVIAR} />
        </ContainerConteudo>
      ) : (
        <ContainerConteudo id="entrar-formulario">
          <CardHeader as="h1" title={TITULO} description={TEXTO} />
          <InputText
            id="entrar-email"
            rotulo={ROTULO_EMAIL}
            tipo="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="send"
            maxLength={254}
            value={email}
            onChange={setEmail}
            onKeyDown={(evento) => {
              if (evento.key === "Enter") void enviar();
            }}
          />
          <Button tamanho="medium" larguraTotal carregando={enviando} disabled={email.trim() === ""} onClick={() => void enviar()}>
            {BOTAO_ENVIAR}
          </Button>
        </ContainerConteudo>
      )}

      <Footer compacto />
    </main>
  );
}
