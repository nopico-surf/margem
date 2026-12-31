"use client";

import { useEffect } from "react";
import { GlifoLock } from "@/components/icons/glifos";
import { ItemPrumo } from "@/components/prumo/ItemPrumo";
import { Button } from "@/components/ui/Button";
import { guardarVolta } from "@/lib/prumo/conta-cliente";
import { guardarEntradaPrumo, HREF_CADASTRO_PRUMO } from "@/lib/prumo/entrada";
import { FERRAMENTAS_PRUMO, PASSOS_DA_SEMANA } from "@/lib/prumo/painel";

// Prévia do programa para quem não tem conta: mostra o que tem, tudo bloqueado. Qualquer toque leva ao cadastro,
// que vem preenchido para quem já deixou o contato neste aparelho.
const TITULO = "Prévia do programa";
const DESCRICAO = "O Prumo é gratuito. Para usar, cadastre nome, e-mail e WhatsApp.";
const BOTAO = "Fazer cadastro";

export function PreviaPrumo({ modulos }: { modulos: Array<{ numero: number; titulo: string }> }) {
  const destino = HREF_CADASTRO_PRUMO;

  useEffect(() => {
    guardarEntradaPrumo(new URLSearchParams(window.location.search).get("de") ?? "previa");
    guardarVolta("/prumo/programa/comecar");
  }, []);

  const cadeado = <GlifoLock size={20} />;

  return (
    <div className="prumo-previa">
      <section className="familia-secao">
        <h1 className="header-large">{TITULO}</h1>
        <p className="text-medium-regular">{DESCRICAO}</p>
        <Button tamanho="medium" larguraTotal href={destino}>
          {BOTAO}
        </Button>
      </section>

      <section className="familia-secao">
        <h2 className="header-medium">{`Semana 1: ${modulos[0]?.titulo ?? ""}`}</h2>
        <div className="prumo-itens">
          {PASSOS_DA_SEMANA.map((passo) => (
            <ItemPrumo key={passo.numero} numero={passo.numero} bloqueado href={destino} titulo={`${passo.nome} (${passo.minutos} min)`} aside={cadeado} />
          ))}
        </div>
      </section>

      <section className="familia-secao">
        <h2 className="header-medium">As próximas semanas</h2>
        <div className="prumo-itens">
          {modulos.slice(1).map((modulo) => (
            <ItemPrumo key={modulo.numero} numero={modulo.numero} bloqueado href={destino} titulo={modulo.titulo} aside={cadeado} />
          ))}
        </div>
      </section>

      <section className="familia-secao">
        <h2 className="header-medium">Ferramentas do programa</h2>
        <div className="prumo-itens">
          {FERRAMENTAS_PRUMO.map((ferramenta) => (
            <ItemPrumo key={ferramenta.id} bloqueado href={destino} titulo={ferramenta.rotulo} aside={cadeado} />
          ))}
        </div>
      </section>
    </div>
  );
}
