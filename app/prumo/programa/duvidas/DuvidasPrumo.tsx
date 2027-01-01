"use client";

import { useState } from "react";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { Accordion } from "@/components/ui/Accordion";
import { Button } from "@/components/ui/Button";
import { CampoBusca } from "@/components/ui/CampoBusca";
import { buscarDuvidas, TEXTOS_DUVIDAS_PRUMO as T } from "@/lib/prumo/duvidas";
import { ERRO_DO_PROGRAMA, TENTAR_DE_NOVO, useDadosDoPrograma } from "../useDadosDoPrograma";

// Dúvidas do programa: campo de busca e as respostas em sanfona. O conteúdo vive em lib/prumo/duvidas.ts. O que a
// pessoa digita fica só na tela: não vai para a conta, para a IA nem para o Mixpanel.
export function DuvidasPrumo() {
  const { dados, falhou } = useDadosDoPrograma({});
  const [busca, setBusca] = useState("");
  if (falhou) return (
    <div className="familia-secao">
      <p className="text-medium-regular" role="alert">{ERRO_DO_PROGRAMA}</p>
      <Button tamanho="medium" larguraTotal onClick={() => window.location.reload()}>{TENTAR_DE_NOVO}</Button>
    </div>
  );
  if (!dados) return <EsqueletoFamilia variante="painel" />;

  const resultado = buscarDuvidas(busca);

  return (
    <section className="familia-pergunta">
      <header className="familia-titulo">
        <h1 className="header-large">{T.titulo}</h1>
        <p className="text-medium-regular familia-texto-suave">{T.intro}</p>
      </header>

      <CampoBusca id="duvidas-busca" rotulo={T.campo} value={busca} onChange={setBusca} />

      <div className="familia-pergunta" aria-live="polite">
        {resultado.map((duvida) => (
          <Accordion key={duvida.id} titulo={duvida.pergunta}>
            {duvida.resposta.map((paragrafo) => (
              <p key={paragrafo} className="text-medium-regular">{paragrafo}</p>
            ))}
            {duvida.links && (
              <div className="familia-acoes">
                {duvida.links.map((link) => (
                  <Button key={link.href} variante="secondary" tamanho="medium" larguraTotal href={link.href}>
                    {link.rotulo}
                  </Button>
                ))}
              </div>
            )}
          </Accordion>
        ))}
        {resultado.length === 0 && <p className="text-medium-regular familia-texto-suave">{T.nenhuma}</p>}
      </div>

      <p className="text-small-regular familia-texto-suave">{T.naoAchou}</p>
      <Button variante="secondary" tamanho="medium" larguraTotal href="/profissionais?de=prumo">
        Ver psicólogos parceiros
      </Button>
    </section>
  );
}
