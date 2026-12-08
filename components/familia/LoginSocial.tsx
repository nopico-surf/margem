"use client";

import { useState, type ReactNode } from "react";
import { CardHeader } from "@/components/conversa/CardHeader";
import { CheckBoxGroup } from "@/components/conversa/CheckBoxGroup";
import { Button } from "@/components/ui/Button";
import { entrarCom } from "@/lib/familia/auth-cliente";
import { ativarDev, MODO_DEV_DISPONIVEL } from "@/lib/familia/dev";
import {
  CHAVE_CONSENTIMENTO_PENDENTE,
  LOGIN_GATE,
  PROVEDORES,
  TEXTO_CONSENTIMENTO_COMUNICACOES,
  TEXTO_CONSENTIMENTO_DADOS,
  type Provedor,
} from "@/lib/familia/config";
import { track } from "@/lib/mixpanel";

// Login só por provedor externo (briefing, seção 4.1). A Margem não guarda senha.
// Os dois consentimentos ficam aqui: o de dados é obrigatório (sem ele os botões não habilitam) e o
// de comunicações é opcional e vem desmarcado. A escolha vai pro localStorage antes do redirect e é
// gravada no perfil quando a pessoa volta (/familia/entrar/retorno).
//
// Antes do resultado, o login é opcional (dez/2026): quem usa formulario mostra, embaixo dos botões,
// os campos pra preencher à mão. Com vincular, é a conta sem login entrando com um provedor pra pagar:
// os consentimentos já foram aceitos e não aparecem.

const DESCRICAO_COM_FORMULARIO =
  "Entre com Google ou Facebook para preencher seus dados mais rápido, ou preencha abaixo. Não pedimos senha e não publicamos nada nas suas redes.";
const DESCRICAO_SO_LOGIN =
  "Entre para salvar seu resultado e continuar de onde parou. Não pedimos senha e não publicamos nada nas suas redes.";
const DESCRICAO_VINCULAR =
  "Para garantir seu acesso ao programa, entre com Google ou Facebook. Suas respostas e seu resultado continuam salvos. Não pedimos senha e não publicamos nada nas suas redes.";

// Logos de marca, fora do Figma: arquivos em /public/icons com as cores oficiais, os três no mesmo
// quadro de 20, pra ficarem do mesmo tamanho.
function IconeProvedor({ provedor }: { provedor: Provedor }) {
  return <img className="familia-login-icone" src={`/icons/${provedor}.svg`} alt="" width={20} height={20} />;
}

type Formulario = (props: { liberado: boolean; guardarConsentimento: () => void }) => ReactNode;

// O título vem de quem usa ("Seu resultado está pronto", "Antes de começar") e fica colado ao texto
// no padrão de título e subtítulo do site (CardHeader).
export function LoginSocial({ titulo, formulario, vincular = false }: { titulo: string; formulario?: Formulario; vincular?: boolean }) {
  const [dados, setDados] = useState(false);
  const [comunicacoes, setComunicacoes] = useState(false);
  const [entrando, setEntrando] = useState<Provedor | null>(null);
  const [falhou, setFalhou] = useState(false);
  const liberado = vincular || dados;

  function guardarConsentimento() {
    if (vincular) return;
    try {
      window.localStorage.setItem(CHAVE_CONSENTIMENTO_PENDENTE, JSON.stringify({ dados, comunicacoes }));
    } catch {}
  }

  async function entrar(provedor: Provedor) {
    if (!liberado) return;
    setEntrando(provedor);
    setFalhou(false);
    guardarConsentimento();
    track("login_solicitado", { provedor, gate: vincular ? "pagamento" : LOGIN_GATE });
    const resultado = await entrarCom(provedor);
    if (!resultado.ok) {
      setEntrando(null);
      setFalhou(true);
    }
  }

  const descricao = vincular ? DESCRICAO_VINCULAR : formulario ? DESCRICAO_COM_FORMULARIO : DESCRICAO_SO_LOGIN;

  return (
    <div className="familia-login">
      <CardHeader as="h1" title={titulo} description={descricao} />

      {/* Mesmo checklist da /conversa (Figma: checkbox-group). */}
      {!vincular && (
        <div className="figma-checklist">
          <CheckBoxGroup item={TEXTO_CONSENTIMENTO_DADOS} selected={dados} onChange={setDados} />
          <CheckBoxGroup item={`${TEXTO_CONSENTIMENTO_COMUNICACOES} (opcional)`} selected={comunicacoes} onChange={setComunicacoes} />
        </div>
      )}

      <div className="familia-login-botoes">
        {PROVEDORES.map(({ id, rotulo }) => (
          <Button key={id} variante="secondary" tamanho="medium" larguraTotal disabled={!liberado} carregando={entrando === id} onClick={() => entrar(id)}>
            <IconeProvedor provedor={id} />
            {rotulo}
          </Button>
        ))}
      </div>

      {falhou && (
        <p className="text-small-regular familia-erro" role="alert">
          Não foi possível abrir o login agora. Tente novamente.
        </p>
      )}

      {!vincular && formulario?.({ liberado, guardarConsentimento })}

      {/* SÓ DESENVOLVIMENTO, pra teste enquanto o login social não está ligado. Some no build de produção. */}
      {MODO_DEV_DISPONIVEL && (
        <Button
          variante="transparent"
          tamanho="medium"
          larguraTotal
          onClick={() => {
            ativarDev();
            window.location.reload();
          }}
        >
          Entrar sem login (só no localhost)
        </Button>
      )}
    </div>
  );
}
