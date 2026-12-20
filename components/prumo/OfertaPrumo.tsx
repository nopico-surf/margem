"use client";

import { useEffect, useId } from "react";
import { CardProfissionais } from "@/components/conversa/CardProfissionais";
import { ComoFuncionaOValor } from "@/components/familia/ComoFuncionaOValor";
import { SeloDevolucao } from "@/components/familia/SeloDevolucao";
import { GlifoCheckCircle } from "@/components/icons/glifos";
import { Button } from "@/components/ui/Button";
import {
  MENOR_VALOR_OFERECIDO,
  SESSAO_MAXIMA,
  SESSAO_MINIMA,
  VALOR_SUGERIDO,
  VALORES_PROGRAMA,
  VALORES_PROGRAMA_COM_ACOMPANHAMENTO,
} from "@/lib/familia/oferta";
import { track } from "@/lib/mixpanel";
import { ITENS_INCLUIDOS_PRUMO } from "@/lib/prumo/oferta";
import type { ProfissionalCadastrado } from "@/lib/supabase";

// Prumo com vagas abertas (fila P4, T01): entra no lugar do VagasPrumo quando vagasAbertas() é verdadeiro,
// com a mesma faixa e as mesmas classes (.oferta-programa-*). Duas variações:
// - lp: no lugar do bloco de vagas da LP.
// - resultado: no fim do resultado do diagnóstico.
// Nunca em modal, sem barra fixa, sem contador e sem nada que pressione a compra. Os eventos levam só a
// variação e o plano, nunca nada do diagnóstico, e nada vai para o dataLayer.

type OfertaPrumoProps = {
  variante: "lp" | "resultado";
  // Títulos dos módulos 1 a 8, na ordem (só no resultado).
  modulos?: string[];
  // Resultado com alerta de autolesão ou aviso de segurança: o caminho 2 vem primeiro, com a frase acima dele.
  seguranca?: boolean;
  // Lista do carrossel de psicólogos e psiquiatras (só no resultado com segurança).
  profissionais?: ProfissionalCadastrado[];
};

type Plano = "programa" | "acompanhamento";

const MINIMO = VALORES_PROGRAMA[0];
const MAXIMO = VALORES_PROGRAMA[VALORES_PROGRAMA.length - 1];
const MINIMO_COM_ACOMPANHAMENTO = VALORES_PROGRAMA_COM_ACOMPANHAMENTO[0];
const MAXIMO_COM_ACOMPANHAMENTO = VALORES_PROGRAMA_COM_ACOMPANHAMENTO[VALORES_PROGRAMA_COM_ACOMPANHAMENTO.length - 1];

const CAMINHOS: Array<{ plano: Plano; titulo: string; texto: string; botao: string }> = [
  {
    plano: "programa",
    titulo: "O Prumo",
    texto: `As 8 semanas, com leitura, ferramentas e treino de conversa. Você escolhe quanto pagar, de R$ ${MINIMO} a R$ ${MAXIMO}.`,
    botao: "Escolher meu valor e começar",
  },
  {
    plano: "acompanhamento",
    titulo: "O Prumo com acompanhamento",
    texto: `O programa com a primeira sessão com um psicólogo parceiro já incluída. O programa fica 20% mais barato, de R$ ${MINIMO_COM_ACOMPANHAMENTO} a R$ ${MAXIMO_COM_ACOMPANHAMENTO}, e você escolhe o valor da sessão, de R$ ${SESSAO_MINIMA} a R$ ${SESSAO_MAXIMA}.`,
    botao: "Escolher meu valor com a sessão",
  },
];

export function OfertaPrumo({ variante, modulos = [], seguranca = false, profissionais }: OfertaPrumoProps) {
  const idTitulo = useId();
  const comSeguranca = variante === "resultado" && seguranca;

  useEffect(() => {
    track("prumo_oferta_vista", { variacao: variante });
  }, [variante]);

  const clicar = (plano: Plano) => () => track("prumo_oferta_clicada", { variacao: variante, plano });

  const caminhos = comSeguranca ? [...CAMINHOS].reverse() : CAMINHOS;

  return (
    <>
      <section className="oferta-programa" data-variante={variante} aria-labelledby={idTitulo}>
        <div className="oferta-programa-faixa">
          <h2 id={idTitulo} className="oferta-programa-rotulo">
            Valor para aderir ao programa:
          </h2>
          <p className="oferta-programa-preco">
            R$ {MENOR_VALOR_OFERECIDO} a R$ {MAXIMO}
          </p>
          <p className="oferta-programa-apoio">Você escolhe quanto pagar, e o valor sugerido é R$ {VALOR_SUGERIDO}. Uma vez só, no Pix.</p>
          <ComoFuncionaOValor onAbrir={() => track("prumo_oferta_clicada", { variacao: variante, plano: "saiba_mais" })} />
        </div>

        <div className="oferta-programa-corpo">
          {variante === "resultado" && modulos.length > 0 && (
            <div className="oferta-programa-modulos">
              <h3 className="oferta-programa-subtitulo-urbanist">O que vem nas 8 semanas do Prumo</h3>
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

          <div className="oferta-programa-inclui">
            <div className="oferta-programa-planos">
              {caminhos.map((caminho) => (
                <div key={caminho.plano} className="oferta-programa-plano">
                  <div className="oferta-programa-plano-cabecalho">
                    <h3 className="oferta-programa-plano-nome">{caminho.titulo}</h3>
                  </div>
                  <p className="oferta-programa-nota">{caminho.texto}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="oferta-programa-fim">
            <SeloDevolucao />
            <div className="oferta-programa-acoes">
              {caminhos.map((caminho, indice) => (
                <Button
                  key={caminho.plano}
                  variante={indice === 0 ? "primary" : "secondary"}
                  tamanho="medium"
                  larguraTotal
                  href={`/prumo/checkout?plano=${caminho.plano}`}
                  onClick={clicar(caminho.plano)}
                >
                  {caminho.botao}
                </Button>
              ))}
              {variante === "lp" && (
                <Button variante="secondary" tamanho="medium" larguraTotal href="/prumo/diagnostico">
                  Começar pelo diagnóstico grátis
                </Button>
              )}
            </div>
          </div>

          <div className="oferta-programa-rodape">
            <p>Isto não é atendimento psicológico. É um programa de apoio, e você pode somar um profissional quando quiser.</p>
          </div>
        </div>
      </section>
      {comSeguranca && profissionais && (
        <CardProfissionais profissionais={profissionais} variante="home" id={`prumo-profissionais-oferta${idTitulo}`} origem="prumo-oferta" />
      )}
    </>
  );
}
