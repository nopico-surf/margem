"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { GlifoArrowBack } from "@/components/icons/glifos";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { Button } from "@/components/ui/Button";
import { chamarApi, clienteAuth, sairLocal } from "@/lib/prumo/auth-cliente";
import { limparAparelhoPrumo } from "@/lib/prumo/aparelho";
import { HREF_PAINEL_PRUMO } from "@/lib/prumo/config";
import { TEXTOS_APAGAR_PRUMO as T } from "@/lib/prumo/configuracoes";
import { guardarVolta } from "@/lib/prumo/conta-cliente";
import { trackPrumo } from "@/lib/prumo/eventos";
import { recarregarSemGtm } from "@/lib/sem-medicao";
import { voltarTela } from "@/lib/voltar";

// Confirmação de apagar a conta do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T16), no modelo do ApagarContaCliente
// do Fôlego. Depois de apagar: sai da sessão só neste aparelho (a saída geral derrubaria o Fôlego de quem tem os
// dois), limpa o que o Prumo guardou nele e vai para /prumo/conta-apagada.

const HREF_CONFIGURACOES = `${HREF_PAINEL_PRUMO}/configuracoes`;

export function ApagarContaPrumo() {
  const router = useRouter();
  const [pronto, setPronto] = useState(false);
  const [apagando, setApagando] = useState(false);
  const [erro, setErro] = useState(false);

  function paraOLogin() {
    guardarVolta(HREF_CONFIGURACOES);
    router.replace("/prumo/conta");
  }

  useEffect(() => {
    if (recarregarSemGtm()) return;
    let ativo = true;
    (async () => {
      const { data } = (await clienteAuth()?.auth.getSession()) ?? { data: { session: null } };
      if (!ativo) return;
      if (!data.session || data.session.user.is_anonymous === true) return paraOLogin();
      setPronto(true);
    })();
    return () => {
      ativo = false;
    };
    // Só na abertura: o router não muda o que a verificação faz.
  }, []);

  async function apagar() {
    setApagando(true);
    setErro(false);
    const resposta = await chamarApi("/api/prumo/conta/apagar", { method: "POST" }).catch(() => null);
    if (resposta?.status === 401) return paraOLogin();
    if (!resposta?.ok) {
      setApagando(false);
      setErro(true);
      return;
    }
    trackPrumo("prumo_conta_apagada");
    await sairLocal().catch(() => {});
    limparAparelhoPrumo();
    router.replace("/prumo/conta-apagada");
  }

  if (!pronto) return <EsqueletoFamilia />;

  return (
    <section className="familia-pergunta">
      <div className="familia-pergunta-topo">
        <button className="familia-voltar" type="button" aria-label="Voltar" onClick={() => voltarTela(router, HREF_CONFIGURACOES)}>
          <GlifoArrowBack size={24} />
        </button>
      </div>
      <header className="familia-titulo">
        <h1 className="header-large">{T.titulo}</h1>
        <p className="text-large">{T.texto}</p>
      </header>
      <Button tamanho="medium" larguraTotal carregando={apagando} onClick={() => void apagar()}>
        {T.botao}
      </Button>
      {erro && (
        <p className="text-small-regular familia-erro" role="alert">
          {T.erro}
        </p>
      )}
      <Link className="painel-reembolso-link" href={HREF_CONFIGURACOES}>
        {T.desistir}
      </Link>
    </section>
  );
}
