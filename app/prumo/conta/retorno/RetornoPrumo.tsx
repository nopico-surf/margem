"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CardHeader } from "@/components/conversa/CardHeader";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { Button } from "@/components/ui/Button";
import { concluirRetorno } from "@/lib/prumo/conta-cliente";
import { trackPrumo } from "@/lib/prumo/eventos";
import { recarregarSemGtm } from "@/lib/sem-medicao";

// Volta do link de entrada por e-mail e do Google ou do Facebook (fila docs/prumo/P2-P4-fila.md, P3-T03). O
// cliente do Prumo troca o código pela sessão (PKCE) ou confere o token_hash do e-mail (verifyOtp), que vale em
// qualquer aparelho. Deu certo: grava o cookie de teste se a conta é de teste e
// segue para o programa. O link do e-mail que não abre (vencido ou já usado) mostra
// o aviso abaixo; o provedor que falha volta para /prumo/conta com o erro de lá.
const TITULO = "Este link não vale mais";
const TEXTO = "Cada link dura pouco tempo e só abre uma vez. Peça outro para entrar.";
const BOTAO = "Pedir outro link";

export function RetornoPrumo() {
  const router = useRouter();
  const [falhou, setFalhou] = useState(false);

  useEffect(() => {
    if (recarregarSemGtm()) return;
    let ativo = true;
    (async () => {
      const fim = await concluirRetorno();
      if (!ativo) return;
      if (fim.tipo === "ir") {
        trackPrumo("prumo_login_concluido");
        router.replace(fim.destino);
      }
      else if (fim.tipo === "sem_login") router.replace("/prumo/conta");
      else if (fim.tipo === "falhou" && fim.provedor) router.replace("/prumo/conta?erro=login");
      else if (fim.tipo === "falhou") setFalhou(true);
    })();
    return () => {
      ativo = false;
    };
    // Só na abertura: o router não muda o que a volta faz.
  }, []);

  if (!falhou) return <EsqueletoFamilia />;

  // O e-mail só volta preenchido se vier no endereço: o link de entrada não leva o e-mail, de propósito.
  function pedirOutro() {
    const email = new URLSearchParams(window.location.search).get("email");
    router.push(email ? `/prumo/conta?email=${encodeURIComponent(email)}` : "/prumo/conta");
  }

  return (
    <section className="familia-secao">
      <CardHeader as="h1" title={TITULO} description={TEXTO} />
      <Button tamanho="medium" larguraTotal onClick={pedirOutro}>
        {BOTAO}
      </Button>
    </section>
  );
}
