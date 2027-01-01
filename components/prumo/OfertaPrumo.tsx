"use client";

import { useEffect, useId, useState } from "react";
import { CardProfissionais } from "@/components/conversa/CardProfissionais";
import { GlifoCheckCircle } from "@/components/icons/glifos";
import { Button } from "@/components/ui/Button";
import { VALOR_SUGERIDO } from "@/lib/familia/oferta";
import { track } from "@/lib/mixpanel";
import { hrefComecar } from "@/lib/prumo/entrada";
import { ITENS_INCLUIDOS_PRUMO } from "@/lib/prumo/oferta";
import type { ProfissionalCadastrado } from "@/lib/supabase";

// Prumo com vagas abertas (fila P4, T01) e gratuito desde 31/12/2026: entra no lugar do VagasPrumo quando
// vagasAbertas() é verdadeiro, com a mesma faixa e as mesmas classes (.oferta-programa-*). Duas variações:
// - lp: no lugar do bloco de vagas da LP.
// - resultado: no fim do resultado do diagnóstico.
// Nunca em modal, sem barra fixa, sem contador e sem nada que apresse a pessoa. Os eventos levam só a
// variação e a ação, nunca nada do diagnóstico, e nada vai para o dataLayer.

type OfertaPrumoProps = {
  variante: "lp" | "resultado";
  // Títulos dos módulos 1 a 8, na ordem (só no resultado).
  modulos?: string[];
  // Resultado com alerta de autolesão ou aviso de segurança: o caminho 2 vem primeiro, com a frase acima dele.
  seguranca?: boolean;
  // Lista do carrossel de psicólogos e psiquiatras (só no resultado com segurança).
  profissionais?: ProfissionalCadastrado[];
};

// Marca só no aparelho: quem abriu a LP já sabe o que é o Prumo. Quem chega ao resultado sem ela vê a
// apresentação num card separado, antes do valor. Texto aprovado em 30/12/2026.
const CHAVE_VIU_LP = "margem-prumo-viu-lp";
const APRESENTACAO = {
  titulo: "Seu mapa de hoje continua no Prumo",
  texto:
    "Um programa online de 8 semanas, por conta própria: passar pela hora da vontade, dizer não sem se explicar e ter coisas boas no dia. Vale para álcool, outras drogas ou apostas.",
};

export function OfertaPrumo({ variante, modulos = [], seguranca = false, profissionais }: OfertaPrumoProps) {
  const idTitulo = useId();
  const comSeguranca = variante === "resultado" && seguranca;

  // Começa como "já viu", para a apresentação não piscar em quem passou pela LP.
  const [viuLp, setViuLp] = useState(true);

  useEffect(() => {
    track("prumo_oferta_vista", { variacao: variante });
    try {
      if (variante === "lp") window.localStorage.setItem(CHAVE_VIU_LP, "1");
      else setViuLp(window.localStorage.getItem(CHAVE_VIU_LP) === "1");
    } catch {}
  }, [variante]);

  const clicar = (acao: string) => () => track("prumo_oferta_clicada", { variacao: variante, plano: acao });

  return (
    <>
      {variante === "resultado" && !viuLp && (
        <div className="oferta-programa">
          <div className="oferta-programa-faixa">
            <h2 className="oferta-programa-rotulo">{APRESENTACAO.titulo}</h2>
            <p className="oferta-programa-apoio">{APRESENTACAO.texto}</p>
          </div>
        </div>
      )}
      <section className="oferta-programa" data-variante={variante} aria-labelledby={idTitulo}>
        <div className="oferta-programa-faixa">
          <h2 id={idTitulo} className="oferta-programa-rotulo">
            Valor do programa
          </h2>
          <s className="oferta-programa-apoio">Era R$ {VALOR_SUGERIDO}</s>
          <p className="oferta-programa-preco">Agora o Prumo é gratuito</p>
          <p className="oferta-programa-apoio">O programa tem 8 semanas, e as ferramentas ficam liberadas para sempre.</p>
        </div>

        <div className="oferta-programa-corpo">
          {variante === "resultado" && modulos.length > 0 && (
            <div className="oferta-programa-modulos">
              <h3 className="oferta-programa-subtitulo-urbanist">O que tem em cada semana</h3>
              <ol className="oferta-programa-modulos-lista">
                {modulos.map((tituloDoModulo, indice) => (
                  <li key={tituloDoModulo}>
                    <span className="oferta-programa-modulo-numero">{indice + 1}</span>
                    <span>{tituloDoModulo}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {variante === "lp" && (
            <div className="oferta-programa-inclui">
              <h3 className="oferta-programa-subtitulo-urbanist">O que está incluído</h3>
              <ul className="oferta-programa-lista">
                {ITENS_INCLUIDOS_PRUMO.map((item) => (
                  <li key={item}>
                    <GlifoCheckCircle size={20} color="var(--colors-brand-primary-800)" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {comSeguranca && <p className="oferta-programa-seguranca">Na sua situação, ter um profissional junto faz ainda mais diferença.</p>}

          <div className="oferta-programa-fim">
            <div className="oferta-programa-acoes">
              <Button tamanho="medium" larguraTotal href={hrefComecar(variante === "lp" ? "pagina_valor" : "resultado")} onClick={clicar("comecar")}>
                {variante === "lp" ? "Entrar no Prumo grátis" : "Começar o programa"}
              </Button>
              {variante === "lp" && (
                <Button variante="secondary" tamanho="medium" larguraTotal href="/prumo/diagnostico" className="familia-lp-so-desktop">
                  Mapear meu uso
                </Button>
              )}
            </div>
          </div>

          <div className="oferta-programa-rodape">
            <p>O Prumo não é terapia. Você faz por conta própria e, se quiser, marca sessões com um psicólogo parceiro.</p>
          </div>
        </div>
      </section>
      {comSeguranca && profissionais && (
        <CardProfissionais profissionais={profissionais} variante="home" id={`prumo-profissionais-oferta${idTitulo}`} origem="prumo-oferta" />
      )}
    </>
  );
}
