"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { TextoComLinks } from "@/components/prumo/LinkProfissional";
import { EscolherPsicologo, TEXTOS_SESSAO } from "@/components/familia/EscolherPsicologo";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { Button } from "@/components/ui/Button";
import { chamarApi } from "@/lib/prumo/auth-cliente";
import { HREF_PAINEL_PRUMO } from "@/lib/prumo/config";
import { trackPrumo } from "@/lib/prumo/eventos";
import { abrirFerramenta } from "@/lib/prumo/ferramentas-cliente";
import { CHAVE_PLANO_VONTADE_PRUMO, lerGuardado } from "@/lib/prumo/plano-vontade";
import { lerRespostasPrumo } from "@/lib/prumo/respostas-cliente";
import { mensagemDaPrimeiraSessao } from "@/lib/consulta/agendamento";
import { montarResumo, TEXTOS_SESSAO_PRUMO as T } from "@/lib/prumo/sessao";
import type { ProfissionalCadastrado } from "@/lib/supabase";

// Tela da primeira sessão paga do Prumo (fila docs/prumo/P2-P4-fila.md, P4-T03). Copia a do Fôlego: o carrossel
// de psicólogos é o mesmo componente, com a rota, o texto de depois e a sessão de login do Prumo. Sem direito à
// sessão, volta ao painel. O resumo para o psicólogo é montado aqui, no aparelho, sem chamada ao servidor.

function guardado() {
  try {
    return lerGuardado(window.localStorage.getItem(CHAVE_PLANO_VONTADE_PRUMO));
  } catch {
    return null;
  }
}

export function SessaoPrumo({ profissionais }: { profissionais: ProfissionalCadastrado[] }) {
  const router = useRouter();
  const [pronto, setPronto] = useState(false);
  const [alerta, setAlerta] = useState(false);
  const [temResumo, setTemResumo] = useState(false);
  const [escolhido, setEscolhido] = useState(false);

  useEffect(() => {
    let ativo = true;
    (async () => {
      const resposta = await abrirFerramenta(router, "/prumo/programa/sessao", "/api/prumo/sessao");
      if (!resposta || !ativo) return;
      const dados = (await resposta.json().catch(() => null)) as { temDireito?: boolean; alerta?: boolean } | null;
      if (!ativo) return;
      if (!dados?.temDireito) return router.replace(HREF_PAINEL_PRUMO);
      setAlerta(dados.alerta === true);
      setTemResumo(montarResumo(lerRespostasPrumo(), guardado()) !== "");
      setPronto(true);
    })();
    return () => {
      ativo = false;
    };
    // Só na abertura.
  }, []);

  // Gera o texto no aparelho e baixa: nada disto passa pelo servidor nem pelo Mixpanel.
  function baixarResumo() {
    const texto = montarResumo(lerRespostasPrumo(), guardado());
    const endereco = URL.createObjectURL(new Blob([texto], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = endereco;
    link.download = "resumo-para-o-psicologo.txt";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(endereco), 1000);
  }

  if (!pronto) return <EsqueletoFamilia />;

  return (
    <>
      <section className="familia-secao">
        <h1 className="header-large">{escolhido ? TEXTOS_SESSAO.tituloEscolhido : TEXTOS_SESSAO.tituloDaRota}</h1>
      </section>
      {alerta && (
        <section className="familia-secao">
          <p className="text-large">
            <TextoComLinks texto={T.nivel1} />
          </p>
        </section>
      )}
      <section className="familia-secao">
        <p className="text-large">{T.menores}</p>
      </section>
      <EscolherPsicologo
        profissionais={profissionais}
        origem="prumo-sessao"
        id="prumo-sessao-profissionais"
        rotaSessao="/api/prumo/sessao"
        textoDepois={T.depois}
        chamarApi={chamarApi}
        mensagemDoContato={mensagemDaPrimeiraSessao}
        aoMudarEscolha={setEscolhido}
        aoEscolher={() => void trackPrumo("prumo_sessao_escolhida")}
      />
      {temResumo && (
        <section className="familia-secao">
          <Button variante="secondary" tamanho="medium" larguraTotal onClick={baixarResumo}>
            {T.baixarResumo}
          </Button>
        </section>
      )}
    </>
  );
}
