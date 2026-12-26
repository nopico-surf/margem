"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { GlifoArrowBack } from "@/components/icons/glifos";
import { CheckBoxGroup } from "@/components/conversa/CheckBoxGroup";
import { Button } from "@/components/ui/Button";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { chamarApi, clienteAuth } from "@/lib/familia/auth-cliente";
import { fimDoPrazo, podeDesistir } from "@/lib/familia/oferta";
import { track } from "@/lib/mixpanel";
import { voltarTela } from "@/lib/voltar";

// Apagar a conta e tudo o que a pessoa guardou (fila N13, T10). O botão só habilita com a caixa marcada.
// Depois de apagar: sai da sessão, limpa as chaves folego_* e familia_* do navegador e vai para
// /familia/conta-apagada. Mixpanel: só o evento, sem id.
//
// [PENDÊNCIA DO FUNDADOR] Texto de erro ao apagar: não está na especificação. Por ora o botão só volta a
// ficar disponível.

const TEXTOS = {
  titulo: "Apagar a sua conta",
  oQue: "Isso apaga o seu diagnóstico, o diário, as frases, as metas, os treinos, o plano de segurança e o seu login no Fôlego. Não dá para desfazer.",
  pagamento: "O registro do pagamento continua guardado, sem ligação com a sua conta, porque a lei pede que pagamentos fiquem registrados.",
  prazo: (data: string) => `Você ainda pode pedir o dinheiro de volta até ${data}. Se quiser, peça antes de apagar, porque depois a gente não consegue encontrar a sua compra.`,
  pedirDevolucao: "Pedir o dinheiro de volta",
  caixa: "Entendi que não dá para desfazer.",
  botao: "Apagar minha conta e meus dados",
};

const PREFIXOS = ["folego_", "familia_", "familia-", "margem-familia"];

function limparNavegador() {
  for (const armazenamento of [window.localStorage, window.sessionStorage]) {
    try {
      for (const chave of Object.keys(armazenamento)) {
        if (PREFIXOS.some((prefixo) => chave.startsWith(prefixo))) armazenamento.removeItem(chave);
      }
    } catch {}
  }
}

export function ApagarContaCliente() {
  const router = useRouter();
  const [pronto, setPronto] = useState(false);
  const [prazoAte, setPrazoAte] = useState<string | null>(null);
  const [entendi, setEntendi] = useState(false);
  const [apagando, setApagando] = useState(false);

  useEffect(() => {
    (async () => {
      const resposta = await chamarApi("/api/familia/perfil");
      if (!resposta || resposta.status === 401) return router.replace("/familia/entrar");
      if (resposta.ok) {
        const perfil = (await resposta.json()) as { compra: { pagoEm: string } | null };
        if (perfil.compra && podeDesistir(perfil.compra.pagoEm)) setPrazoAte(fimDoPrazo(perfil.compra.pagoEm));
      }
      setPronto(true);
    })();
  }, [router]);

  async function apagar() {
    setApagando(true);
    const resposta = await chamarApi("/api/familia/conta/apagar", { method: "POST" });
    if (!resposta?.ok) return setApagando(false);
    track("conta_apagada");
    await clienteAuth()?.auth.signOut();
    limparNavegador();
    router.replace("/familia/conta-apagada");
  }

  if (!pronto) return <EsqueletoFamilia />;

  return (
    <section className="familia-pergunta">
      <div className="familia-pergunta-topo">
        <button className="familia-voltar" type="button" aria-label="Voltar" onClick={() => voltarTela(router, "/familia/programa/configuracoes")}>
          <GlifoArrowBack size={24} />
        </button>
      </div>
      <header className="familia-titulo">
        <h1 className="header-large">{TEXTOS.titulo}</h1>
        <p className="text-large">{TEXTOS.oQue}</p>
        <p className="text-large">{TEXTOS.pagamento}</p>
      </header>
      {prazoAte && (
        <div className="familia-cartao">
          <p className="text-large">{TEXTOS.prazo(prazoAte)}</p>
          <Link className="painel-reembolso-link" href="/familia/programa/devolucao">
            {TEXTOS.pedirDevolucao}
          </Link>
        </div>
      )}
      <div className="figma-checklist">
        <CheckBoxGroup item={TEXTOS.caixa} selected={entendi} onChange={setEntendi} />
      </div>
      <Button tamanho="medium" larguraTotal disabled={!entendi} carregando={apagando} onClick={() => void apagar()}>
        {TEXTOS.botao}
      </Button>
    </section>
  );
}
