"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { GlifoArrowBack } from "@/components/icons/glifos";
import { CheckBoxGroup } from "@/components/conversa/CheckBoxGroup";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { chamarApi } from "@/lib/familia/auth-cliente";
import { guardarModoDiscreto, modoDiscretoLigado } from "@/lib/familia/modo-discreto";
import { track } from "@/lib/mixpanel";
import { voltarTela } from "@/lib/voltar";

// Configurações e privacidade (fila N13, T10). Modo discreto (preferência do aparelho), avisos por e-mail e
// WhatsApp (da conta) e o caminho para apagar a conta.
//
// [PENDÊNCIA DO FUNDADOR] Texto de erro ao salvar um aviso: não está na especificação. Por ora o interruptor
// só volta ao que estava.

type Avisos = { email: boolean; whatsapp: boolean; whatsappFim: string | null; travadoWhatsapp: boolean };

const TEXTOS_CONFIG = {
  titulo: "Configurações e privacidade",
  discretoRotulo: "Modo discreto",
  discretoTexto: 'Troca o nome da aba do navegador por "Anotações" e cobre a tela com uma capa quando você volta de outro aplicativo ou de outra aba. Vale só para este aparelho.',
  avisosEmailRotulo: "Avisos por e-mail",
  avisosEmailTexto: "Um aviso quando o acesso é liberado e outro quando chega o módulo da semana.",
  avisosWhatsappRotulo: "Avisos por WhatsApp",
  avisosWhatsappTexto: (fim: string) => `Os mesmos avisos, no WhatsApp terminado em ${fim}.`,
  avisosWhatsappTravado: "Pelo que você contou no diagnóstico, o Fôlego não manda avisos pelo WhatsApp, para a sua segurança.",
  dadosTexto: "Você pode apagar a sua conta e tudo o que guardou no Fôlego quando quiser.",
  dadosLink: "Apagar minha conta e meus dados",
};

export function ConfiguracoesCliente() {
  const router = useRouter();
  const [avisos, setAvisos] = useState<Avisos | null>(null);
  const [discreto, setDiscreto] = useState(false);

  useEffect(() => {
    setDiscreto(modoDiscretoLigado());
    (async () => {
      const resposta = await chamarApi("/api/familia/avisos");
      if (!resposta || resposta.status === 401) return router.replace("/familia/entrar");
      if (!resposta.ok) return;
      setAvisos((await resposta.json()) as Avisos);
    })();
  }, [router]);

  async function mudarAviso(canal: "email" | "whatsapp", ligado: boolean) {
    if (!avisos) return;
    const anterior = avisos;
    setAvisos({ ...avisos, [canal]: ligado });
    const resposta = await chamarApi("/api/familia/avisos", { method: "PUT", body: JSON.stringify({ canal, ligado }) });
    if (!resposta?.ok) setAvisos(anterior);
    else track("aviso_alterado", { canal, ligado });
  }

  if (!avisos) return <EsqueletoFamilia />;

  return (
    <section className="familia-pergunta">
      <div className="familia-pergunta-topo">
        <button className="familia-voltar" type="button" aria-label="Voltar ao programa" onClick={() => voltarTela(router, "/familia/programa")}>
          <GlifoArrowBack size={24} />
        </button>
      </div>
      <header className="familia-titulo">
        <h1 className="header-large">{TEXTOS_CONFIG.titulo}</h1>
      </header>

      <div className="familia-cartao">
        <CheckBoxGroup
          item={TEXTOS_CONFIG.discretoRotulo}
          selected={discreto}
          onChange={(ligado) => {
            setDiscreto(ligado);
            guardarModoDiscreto(ligado);
          }}
        />
        <p className="text-medium-regular familia-texto-suave">{TEXTOS_CONFIG.discretoTexto}</p>
      </div>

      <div className="familia-cartao">
        <CheckBoxGroup item={TEXTOS_CONFIG.avisosEmailRotulo} selected={avisos.email} onChange={(ligado) => void mudarAviso("email", ligado)} />
        <p className="text-medium-regular familia-texto-suave">{TEXTOS_CONFIG.avisosEmailTexto}</p>
      </div>

      {avisos.whatsappFim && (
        <div className="familia-cartao">
          {avisos.travadoWhatsapp ? (
            <>
              <p className="label-medium-medium">{TEXTOS_CONFIG.avisosWhatsappRotulo}</p>
              <p className="text-medium-regular familia-texto-suave">{TEXTOS_CONFIG.avisosWhatsappTravado}</p>
            </>
          ) : (
            <>
              <CheckBoxGroup item={TEXTOS_CONFIG.avisosWhatsappRotulo} selected={avisos.whatsapp} onChange={(ligado) => void mudarAviso("whatsapp", ligado)} />
              <p className="text-medium-regular familia-texto-suave">{TEXTOS_CONFIG.avisosWhatsappTexto(avisos.whatsappFim)}</p>
            </>
          )}
        </div>
      )}

      <div className="familia-cartao">
        <p className="text-large">{TEXTOS_CONFIG.dadosTexto}</p>
        <Link className="painel-reembolso-link" href="/familia/programa/configuracoes/apagar">
          {TEXTOS_CONFIG.dadosLink}
        </Link>
      </div>
    </section>
  );
}
