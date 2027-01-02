"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckBoxGroup } from "@/components/conversa/CheckBoxGroup";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { VoltarPrumo } from "@/components/prumo/VoltarPrumo";
import { Button } from "@/components/ui/Button";
import { InputText } from "@/components/ui/InputText";
import { guardarModoDiscreto, modoDiscretoLigado } from "@/lib/familia/modo-discreto";
import { mascararTelefone } from "@/lib/mascaras";
import { celularBrasileiro } from "@/lib/telefone";
import { limparAparelhoPrumo } from "@/lib/prumo/aparelho";
import { chamarApi, clienteAuth, sairLocal } from "@/lib/prumo/auth-cliente";
import { HREF_LP_PRUMO, HREF_PAINEL_PRUMO, PRUMO_CONTATO_HUMANO_LIGADO, TEXTO_CONSENTIMENTO_IA_PRUMO } from "@/lib/prumo/config";
import { ROTULOS_META_PRUMO, TEXTOS_AVISOS_PRUMO, TEXTOS_CONFIG_PRUMO as T, type Preferencia } from "@/lib/prumo/configuracoes";
import { guardarVolta } from "@/lib/prumo/conta-cliente";
import { diagnosticoAbreResultado, sanitizarRespostas } from "@/lib/prumo/diagnostico";
import { trackPrumo } from "@/lib/prumo/eventos";
import { metaDoPrograma, type MetaPrumo } from "@/lib/prumo/painel";
import { lerRespostasPrumo } from "@/lib/prumo/respostas-cliente";
import { recarregarSemGtm } from "@/lib/sem-medicao";

// Configurações do programa do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T16), no padrão das configurações do
// Fôlego. Modo discreto é do aparelho; o resto é da conta (PATCH /api/prumo/perfil), gravado na hora. Também é
// por aqui que a pessoa baixa e apaga os próprios dados (LGPD art. 8º, §5º e art. 18).
// Se salvar falhar, o interruptor volta ao que estava e a tela avisa.

const HREF_APAGAR = `${HREF_PAINEL_PRUMO}/configuracoes/apagar`;

type Perfil = {
  meta: string | null;
  respostas: unknown;
  whatsapp: string | null;
  consentimento_ia: boolean;
  consentimento_comunicacoes: boolean;
  avisos_email: boolean;
  avisos_whatsapp: boolean;
  contato_humano: boolean;
};

const COLUNA: Record<Preferencia, "consentimento_ia" | "consentimento_comunicacoes" | "avisos_email" | "avisos_whatsapp" | "contato_humano"> = {
  ia: "consentimento_ia",
  comunicacoes: "consentimento_comunicacoes",
  avisos_email: "avisos_email",
  avisos_whatsapp: "avisos_whatsapp",
  contato_humano: "contato_humano",
};

export function ConfiguracoesPrumo() {
  const router = useRouter();
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [discreto, setDiscreto] = useState(false);
  // O WhatsApp ligado sem número no perfil: pede o número, e a mudança só grava quando ele fica válido.
  const [pedindoNumero, setPedindoNumero] = useState(false);
  const [numero, setNumero] = useState("");
  const [numeroTocado, setNumeroTocado] = useState(false);
  const [baixando, setBaixando] = useState(false);
  const [saindo, setSaindo] = useState(false);
  const [apagadoAqui, setApagadoAqui] = useState(false);
  const [erroSalvar, setErroSalvar] = useState<Preferencia | null>(null);
  const [erroBaixar, setErroBaixar] = useState(false);

  useEffect(() => {
    if (recarregarSemGtm()) return;
    let ativo = true;
    setDiscreto(modoDiscretoLigado());
    (async () => {
      const paraOLogin = () => {
        guardarVolta(`${HREF_PAINEL_PRUMO}/configuracoes`);
        router.replace("/prumo/conta");
      };
      const { data } = (await clienteAuth()?.auth.getSession()) ?? { data: { session: null } };
      if (!data.session || data.session.user.is_anonymous === true) return paraOLogin();
      const resposta = await chamarApi("/api/prumo/perfil");
      if (!ativo) return;
      if (!resposta || resposta.status === 401) return paraOLogin();
      if (!resposta.ok) return;
      const lidos = (await resposta.json()) as { perfil: Perfil | null; acesso: boolean };
      if (!ativo) return;
      // Quem tem perfil vê a tela mesmo sem acesso ao programa: baixar e apagar não dependem dele.
      if (!lidos.perfil) {
        if (lidos.acesso) return router.replace(`${HREF_PAINEL_PRUMO}/comecar`);
        return router.replace(diagnosticoAbreResultado(lerRespostasPrumo()) ? "/prumo/resultado" : HREF_LP_PRUMO);
      }
      setPerfil(lidos.perfil);
    })();
    return () => {
      ativo = false;
    };
    // Só na abertura: o router não muda o que a leitura faz.
  }, []);

  async function mudar(campo: Preferencia, ligado: boolean, whatsapp?: string) {
    const coluna = COLUNA[campo];
    const antes = perfil?.[coluna] ?? false;
    setErroSalvar(null);
    setPerfil((atual) => (atual ? { ...atual, [coluna]: ligado } : atual));
    const resposta = await chamarApi("/api/prumo/perfil", {
      method: "PATCH",
      body: JSON.stringify({ campo, ligado, ...(whatsapp ? { whatsapp } : {}) }),
    }).catch(() => null);
    if (!resposta?.ok) {
      setPerfil((atual) => (atual ? { ...atual, [coluna]: antes } : atual));
      setErroSalvar(campo);
    }
  }

  function mudarWhatsapp(ligado: boolean) {
    if (ligado && !perfil?.whatsapp) return setPedindoNumero(true);
    setPedindoNumero(false);
    void mudar("avisos_whatsapp", ligado);
  }

  function digitarNumero(valor: string) {
    const novo = mascararTelefone(valor);
    setNumero(novo);
    const normalizado = celularBrasileiro(novo);
    if (normalizado && normalizado !== celularBrasileiro(numero)) void mudar("avisos_whatsapp", true, novo);
  }

  // Sair da conta: só encerra a sessão aqui. Apagar deste aparelho é outro botão.
  async function sair() {
    if (saindo) return;
    setSaindo(true);
    await sairLocal().catch(() => {});
    router.replace(HREF_LP_PRUMO);
  }

  async function baixar() {
    setBaixando(true);
    setErroBaixar(false);
    const resposta = await chamarApi("/api/prumo/conta/dados").catch(() => null);
    if (resposta?.ok) {
      const endereco = URL.createObjectURL(await resposta.blob());
      const link = document.createElement("a");
      link.href = endereco;
      link.download = "meus-dados.json";
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(endereco), 1000);
      trackPrumo("prumo_dados_baixados");
    } else setErroBaixar(true);
    setBaixando(false);
  }

  if (!perfil) return <EsqueletoFamilia />;

  const meta: MetaPrumo | null = metaDoPrograma(perfil.meta, perfil.respostas ? sanitizarRespostas(perfil.respostas) : null);
  const avisoDeErro = (texto: string) => (
    <p className="text-small-regular familia-erro" role="alert">
      {texto}
    </p>
  );
  const numeroInvalido = numeroTocado && numero !== "" && celularBrasileiro(numero) === null;

  return (
    <section className="familia-pergunta">
      <VoltarPrumo href={HREF_PAINEL_PRUMO} rotulo="Voltar ao programa" />
      <header className="familia-titulo">
        <h1 className="header-large">{T.titulo}</h1>
      </header>

      <div className="apoio-grupo">
        <h2 className="label-medium-medium familia-texto-suave">{T.grupoMeta}</h2>
      <div className="familia-cartao">
        {meta && <p className="text-large">{ROTULOS_META_PRUMO[meta]}</p>}
        <Button variante="secondary" tamanho="medium" larguraTotal href={`${HREF_PAINEL_PRUMO}/meta`}>
          {T.trocarMeta}
        </Button>
      </div>
      </div>

      <div className="apoio-grupo">
        <h2 className="label-medium-medium familia-texto-suave">{T.grupoAvisos}</h2>
      <div className="familia-cartao">
        <div className="figma-checklist">
          <CheckBoxGroup
            item={T.discreto}
            selected={discreto}
            onChange={(ligado) => {
              setDiscreto(ligado);
              guardarModoDiscreto(ligado);
            }}
          />
        </div>
        <p className="text-medium-regular familia-texto-suave">{TEXTOS_AVISOS_PRUMO.discretoNota}</p>
      </div>

      <div className="familia-cartao">
        <div className="figma-checklist">
          <CheckBoxGroup item={T.avisosEmail} selected={perfil.avisos_email} onChange={(ligado) => void mudar("avisos_email", ligado)} />
          <CheckBoxGroup item={T.avisosWhatsapp} selected={perfil.avisos_whatsapp || pedindoNumero} onChange={mudarWhatsapp} />
        </div>
        <p className="text-medium-regular familia-texto-suave">{TEXTOS_AVISOS_PRUMO.whatsappNota}</p>
        {pedindoNumero && (
          <InputText
            id="prumo-config-whatsapp"
            rotulo="WhatsApp"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder={TEXTOS_AVISOS_PRUMO.whatsappExemplo}
            value={numero}
            onChange={digitarNumero}
            onBlur={() => setNumeroTocado(true)}
            erro={numeroInvalido ? TEXTOS_AVISOS_PRUMO.whatsappErro : undefined}
          />
        )}
        {(erroSalvar === "avisos_email" || erroSalvar === "avisos_whatsapp") && avisoDeErro(T.erroSalvar)}
      </div>

      {PRUMO_CONTATO_HUMANO_LIGADO && (
        <div className="familia-cartao">
          <div className="figma-checklist">
            <CheckBoxGroup item={T.contatoHumano} selected={perfil.contato_humano} onChange={(ligado) => void mudar("contato_humano", ligado)} />
          </div>
          {erroSalvar === "contato_humano" && avisoDeErro(T.erroSalvar)}
        </div>
      )}

      </div>

      <div className="apoio-grupo">
        <h2 className="label-medium-medium familia-texto-suave">{T.grupoDados}</h2>
      <div className="familia-cartao">
        <div className="figma-checklist">
          <CheckBoxGroup item={T.ia} selected={perfil.consentimento_ia} onChange={(ligado) => void mudar("ia", ligado)} />
        </div>
        {/* Ligar grava este texto como aceito: por isso ele fica na tela. */}
        <p className="text-medium-regular familia-texto-suave">{TEXTO_CONSENTIMENTO_IA_PRUMO}</p>
        {erroSalvar === "ia" && avisoDeErro(T.erroSalvar)}
      </div>

      <div className="familia-cartao">
        <div className="figma-checklist">
          <CheckBoxGroup item={T.comunicacoes} selected={perfil.consentimento_comunicacoes} onChange={(ligado) => void mudar("comunicacoes", ligado)} />
        </div>
        {erroSalvar === "comunicacoes" && avisoDeErro(T.erroSalvar)}
      </div>

        <div className="familia-cartao">
          <Button variante="secondary" tamanho="medium" larguraTotal carregando={baixando} onClick={() => void baixar()}>
            {T.baixar}
          </Button>
          <p className="text-small-regular familia-texto-suave">{T.baixarExplicacao}</p>
          {erroBaixar && avisoDeErro(T.erroBaixar)}
        </div>

        <div className="familia-cartao">
          <Button variante="secondary" tamanho="medium" larguraTotal carregando={saindo} onClick={() => void sair()}>
            {T.sair}
          </Button>
          <p className="text-small-regular familia-texto-suave">{T.sairExplicacao}</p>
        </div>

        <div className="familia-cartao">
          <Button
            variante="secondary"
            tamanho="medium"
            larguraTotal
            onClick={() => {
              limparAparelhoPrumo();
              setApagadoAqui(true);
            }}
          >
            {T.apagarAqui}
          </Button>
          <p className="text-small-regular familia-texto-suave">{T.apagarAquiExplicacao}</p>
          {apagadoAqui && (
            <p className="text-small-regular" role="status">
              {T.apagadoAqui}
            </p>
          )}
        </div>
      </div>

      <div className="apoio-isolado">
        <Link className="painel-reembolso-link" href={HREF_APAGAR}>
          {T.apagar}
        </Link>
      </div>
    </section>
  );
}
