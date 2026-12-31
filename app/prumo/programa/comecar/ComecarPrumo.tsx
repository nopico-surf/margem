"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CardHeader } from "@/components/conversa/CardHeader";
import { CheckBoxGroup } from "@/components/conversa/CheckBoxGroup";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { Button } from "@/components/ui/Button";
import { InputText } from "@/components/ui/InputText";
import { guardarModoDiscreto, modoDiscretoLigado } from "@/lib/familia/modo-discreto";
import { mascararWhatsapp, normalizarWhatsapp } from "@/lib/familia/whatsapp";
import { chamarApi, clienteAuth, sairLocal } from "@/lib/prumo/auth-cliente";
import {
  HREF_LP_PRUMO,
  HREF_PAINEL_PRUMO,
  PRUMO_CONTATO_HUMANO_LIGADO,
  TEXTO_CONSENTIMENTO_COMUNICACOES_PRUMO,
  TEXTO_CONSENTIMENTO_CONTATO_HUMANO_PRUMO,
  TEXTO_CONSENTIMENTO_DADOS_PRUMO,
  TEXTO_CONSENTIMENTO_IA_PRUMO,
} from "@/lib/prumo/config";
import { TEXTOS_AVISOS_PRUMO, TEXTOS_CONFIG_PRUMO } from "@/lib/prumo/configuracoes";
import { HREF_CADASTRO_PRUMO } from "@/lib/prumo/entrada";
import { guardarVolta } from "@/lib/prumo/conta-cliente";
import { diagnosticoAbreResultado, type Respostas } from "@/lib/prumo/diagnostico";
import { trackPrumo } from "@/lib/prumo/eventos";
import { lerRespostasPrumo, salvarRespostasPrumo } from "@/lib/prumo/respostas-cliente";
import { recarregarSemGtm } from "@/lib/sem-medicao";

// Primeira entrada no programa do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T03): aparece para quem tem acesso e
// ainda não tem perfil (o perfil nasce com o aceite de dados). Uma tela só, rolável. As caixas 2 e 3 vêm
// desmarcadas, o aviso por WhatsApp e o modo discreto vêm desligados. Com o diagnóstico no aparelho, as respostas
// vão junto, cobertas pela caixa 1; sem ele, a pessoa faz o diagnóstico depois do aceite, e o fim dele volta para
// o painel. A caixa 4 (contato humano breve, P3-T15) só aparece com PRUMO_CONTATO_HUMANO_LIGADO.
const TITULO = "Antes de começar";
const PARAGRAFO_1 = "São 8 semanas. Em cada uma, você lê um texto, faz um exercício, anota como foi o dia e conta como foi a semana. Leva de 15 a 20 minutos. A próxima semana abre a cada 7 dias, contando do dia em que você começou. Para abrir, termine os 4 passos da atual.";
const PARAGRAFO_2 =
  'Se ficar uns dias sem entrar, dá para voltar de onde parou. Se a vontade apertar, toque em Vontade, na barra de baixo. Se você usar fora do combinado, abra "Se eu escorregar", em Ferramentas.';
const NOTA_CAIXAS = "Só a primeira caixa é obrigatória.";
const SUBTITULO = "Aviso de semana nova";
const LINHA_AVISOS = "A gente manda um e-mail quando abre uma semana nova. O aviso nunca fala de álcool, drogas ou apostas.";
const WHATSAPP_ROTULO = "Avisar também pelo WhatsApp";
const DISCRETO_ROTULO = 'Trocar o nome da aba por "Anotações"';
const BOTAO = "Começar o programa";
// Erro de salvar: o mesmo texto de /prumo/entrar.
const ERRO_SALVAR = "Não deu para salvar agora. Confira a conexão e tente de novo.";

export function ComecarPrumo() {
  const router = useRouter();
  const [pronto, setPronto] = useState(false);
  const [dados, setDados] = useState(false);
  const [ia, setIa] = useState(false);
  const [comunicacoes, setComunicacoes] = useState(false);
  const [contatoHumano, setContatoHumano] = useState(false);
  const [avisoWhatsapp, setAvisoWhatsapp] = useState(false);
  const [whatsapp, setWhatsapp] = useState("");
  const [whatsappTocado, setWhatsappTocado] = useState(false);
  const [discreto, setDiscreto] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(false);

  const whatsappValido = normalizarWhatsapp(whatsapp) !== null;
  const liberado = dados && (!avisoWhatsapp || whatsappValido);

  useEffect(() => {
    if (recarregarSemGtm()) return;
    let ativo = true;
    (async () => {
      const { data } = (await clienteAuth()?.auth.getSession()) ?? { data: { session: null } };
      if (!data.session || data.session.user.is_anonymous === true) {
        guardarVolta("/prumo/programa/comecar");
        router.replace("/prumo/conta");
        return;
      }
      const resposta = await chamarApi("/api/prumo/perfil");
      // Sessão recusada pelo servidor: /prumo/conta sai dela e mostra o login.
      if (ativo && resposta?.status === 401) {
        guardarVolta("/prumo/programa/comecar");
        router.replace("/prumo/conta");
        return;
      }
      const perfil = resposta?.ok ? ((await resposta.json().catch(() => null)) as { perfil?: unknown; acesso?: boolean; motivo?: string } | null) : null;
      if (!ativo) return;
      // Sem acesso: o mesmo destino do painel (P3-T04).
      if (perfil?.motivo === "sem_contato") {
        router.replace(HREF_CADASTRO_PRUMO);
        return;
      }
      if (perfil && !perfil.acesso) {
        router.replace(diagnosticoAbreResultado(lerRespostasPrumo()) ? "/prumo/resultado" : HREF_LP_PRUMO);
        return;
      }
      if (perfil?.perfil) {
        router.replace(HREF_PAINEL_PRUMO);
        return;
      }
      setDiscreto(modoDiscretoLigado());
      setPronto(true);
    })();
    return () => {
      ativo = false;
    };
    // Só na abertura: o router não muda o que a verificação faz.
  }, []);

  async function comecar() {
    if (!liberado) return;
    setSalvando(true);
    setErro(false);
    let respostas = lerRespostasPrumo();
    // Diagnóstico feito em outro aparelho ou navegador: vem a cópia guardada com o contato.
    if (!diagnosticoAbreResultado(respostas)) {
      const copia = await chamarApi("/api/prumo/respostas");
      const lida = copia?.ok ? ((await copia.json().catch(() => null)) as { respostas?: Respostas | null } | null) : null;
      if (lida?.respostas) {
        respostas = lida.respostas;
        salvarRespostasPrumo(respostas);
      }
    }
    const comDiagnostico = diagnosticoAbreResultado(respostas);
    const resposta = await chamarApi("/api/prumo/perfil", {
      method: "POST",
      body: JSON.stringify({
        consentimentoDados: true,
        consentimentoIa: ia,
        consentimentoComunicacoes: comunicacoes,
        ...(PRUMO_CONTATO_HUMANO_LIGADO ? { contatoHumano } : {}),
        avisosWhatsapp: avisoWhatsapp,
        ...(avisoWhatsapp ? { whatsapp } : {}),
        ...(comDiagnostico ? { respostas } : {}),
      }),
    });
    if (!resposta?.ok) {
      setSalvando(false);
      setErro(true);
      return;
    }
    trackPrumo("prumo_aceite_concluido", { ia, comunicacoes });
    router.replace(comDiagnostico ? HREF_PAINEL_PRUMO : "/prumo/diagnostico?volta=programa");
  }

  async function sair() {
    await sairLocal().catch(() => {});
    router.replace(HREF_LP_PRUMO);
  }

  if (!pronto) return <EsqueletoFamilia />;

  return (
    <section className="familia-secao">
      <CardHeader as="h1" title={TITULO} />
      <p className="text-medium-regular">{PARAGRAFO_1}</p>
      <p className="text-medium-regular">{PARAGRAFO_2}</p>
      <p className="text-medium-regular familia-texto-suave">{NOTA_CAIXAS}</p>

      <div className="figma-checklist">
        <CheckBoxGroup item={TEXTO_CONSENTIMENTO_DADOS_PRUMO} selected={dados} onChange={setDados} />
        <CheckBoxGroup item={TEXTO_CONSENTIMENTO_IA_PRUMO} selected={ia} onChange={setIa} />
        <CheckBoxGroup item={TEXTO_CONSENTIMENTO_COMUNICACOES_PRUMO} selected={comunicacoes} onChange={setComunicacoes} />
        {PRUMO_CONTATO_HUMANO_LIGADO && (
          <CheckBoxGroup item={TEXTO_CONSENTIMENTO_CONTATO_HUMANO_PRUMO} selected={contatoHumano} onChange={setContatoHumano} />
        )}
      </div>

      <h2 className="header-small">{SUBTITULO}</h2>
      <p className="text-medium-regular">{LINHA_AVISOS}</p>

      {/* Os interruptores usam a mesma linha das caixas de cima (Figma: checkbox-group), como nas configurações do Fôlego. */}
      <div className="figma-checklist">
        <CheckBoxGroup item={WHATSAPP_ROTULO} selected={avisoWhatsapp} onChange={setAvisoWhatsapp} />
      </div>
      <p className="text-small-regular familia-texto-suave">{TEXTOS_AVISOS_PRUMO.whatsappNota}</p>
      {avisoWhatsapp && (
        <InputText
          id="prumo-comecar-whatsapp"
          rotulo="WhatsApp"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder={TEXTOS_AVISOS_PRUMO.whatsappExemplo}
          value={whatsapp}
          onChange={(valor) => setWhatsapp(mascararWhatsapp(valor))}
          onBlur={() => setWhatsappTocado(true)}
          erro={whatsappTocado && whatsapp !== "" && !whatsappValido ? TEXTOS_AVISOS_PRUMO.whatsappErro : undefined}
        />
      )}

      <div className="figma-checklist">
        <CheckBoxGroup
          item={DISCRETO_ROTULO}
          selected={discreto}
          onChange={(ligado) => {
            setDiscreto(ligado);
            guardarModoDiscreto(ligado);
          }}
        />
      </div>
      <p className="text-small-regular familia-texto-suave">{TEXTOS_AVISOS_PRUMO.discretoNota}</p>

      <Button tamanho="medium" larguraTotal disabled={!liberado} carregando={salvando} onClick={comecar}>
        {BOTAO}
      </Button>
      <Button variante="transparent" tamanho="medium" larguraTotal onClick={() => void sair()}>
        {TEXTOS_CONFIG_PRUMO.sair}
      </Button>
      {erro && (
        <p className="text-small-regular familia-erro" role="alert">
          {ERRO_SALVAR}
        </p>
      )}
    </section>
  );
}
