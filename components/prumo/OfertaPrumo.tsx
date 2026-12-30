"use client";

import { useEffect, useId, useState } from "react";
import { CardProfissionais } from "@/components/conversa/CardProfissionais";
import { ComoFuncionaOValor } from "@/components/familia/ComoFuncionaOValor";
import { SeloDevolucao } from "@/components/familia/SeloDevolucao";
import { GlifoCheckCircle } from "@/components/icons/glifos";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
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

// Marca só no aparelho: quem abriu a LP já sabe o que é o Prumo. Quem chega ao resultado sem ela vê a
// apresentação num card separado, antes do valor. Texto aprovado em 30/12/2026.
const CHAVE_VIU_LP = "margem-prumo-viu-lp";
const APRESENTACAO = {
  titulo: "Seu mapa de hoje continua no Prumo",
  texto:
    "Um programa online de 8 semanas, por conta própria: passar pela hora da vontade, dizer não sem se explicar e ter coisas boas no dia. Vale para álcool, outras drogas ou apostas.",
};

const MINIMO = VALORES_PROGRAMA[0];
const MAXIMO = VALORES_PROGRAMA[VALORES_PROGRAMA.length - 1];
const MINIMO_COM_ACOMPANHAMENTO = VALORES_PROGRAMA_COM_ACOMPANHAMENTO[0];

// O total mínimo do programa com acompanhamento: R$ 37 + R$ 75.
const TOTAL_MINIMO_COM_ACOMPANHAMENTO = MINIMO_COM_ACOMPANHAMENTO + SESSAO_MINIMA;

const CAMINHOS: Array<{ plano: Plano; titulo: string; selo?: string; preco: string; texto: string; forte?: string }> = [
  {
    plano: "programa",
    titulo: "Só o programa",
    preco: `R$ ${MINIMO} a R$ ${MAXIMO}`,
    texto: "As 8 semanas, com textos, exercícios, plano para a vontade e treino de conversa.",
  },
  {
    plano: "acompanhamento",
    titulo: "O Prumo com acompanhamento",
    selo: "20% de desconto no programa",
    preco: `A partir de R$ ${MINIMO_COM_ACOMPANHAMENTO} + sessão`,
    texto: `O programa com a primeira sessão com um psicólogo parceiro já incluída. Você escolhe o valor da sessão, de R$ ${SESSAO_MINIMA} a R$ ${SESSAO_MAXIMA}.`,
    forte: `O total começa em R$ ${TOTAL_MINIMO_COM_ACOMPANHAMENTO}, pago num Pix só.`,
  },
];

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

  const caminhos = comSeguranca ? [...CAMINHOS].reverse() : CAMINHOS;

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
          <p className="oferta-programa-preco">
            R$ {MINIMO} a R$ {MAXIMO}
          </p>
          <p className="oferta-programa-apoio">Você escolhe quanto pagar. O sugerido é R$ {VALOR_SUGERIDO}, num Pix só, sem mensalidade.</p>
          <ComoFuncionaOValor prumo onAbrir={() => track("prumo_oferta_clicada", { variacao: variante, plano: "saiba_mais" })} />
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
              <Badge color="primary" className="oferta-programa-selo-conteudo">O conteúdo é o mesmo em qualquer valor</Badge>
            </div>
          )}

          {comSeguranca && <p className="oferta-programa-seguranca">Na sua situação, ter um profissional junto faz ainda mais diferença.</p>}

          <div className="oferta-programa-inclui">
            <div className="oferta-programa-cabecalho-planos">
              <h3 className="oferta-programa-subtitulo-urbanist">Dois jeitos de fazer</h3>
              <p className="oferta-programa-nota">Você escolhe na próxima tela.</p>
            </div>
            <div className="oferta-programa-planos">
              {caminhos.map((caminho) => (
                <div key={caminho.plano} className="oferta-programa-plano">
                  <div className="oferta-programa-plano-cabecalho">
                    <h4 className="oferta-programa-plano-nome">{caminho.titulo}</h4>
                    {caminho.selo && <Badge color="primary">{caminho.selo}</Badge>}
                  </div>
                  <p className="oferta-programa-plano-preco">{caminho.preco}</p>
                  <p className="oferta-programa-nota">{caminho.texto}</p>
                  {caminho.forte && <p className="oferta-programa-nota oferta-programa-nota-forte">{caminho.forte}</p>}
                </div>
              ))}
            </div>
          </div>

          <div className="oferta-programa-fim">
            <SeloDevolucao />
            <div className="oferta-programa-acoes">
              <Button tamanho="medium" larguraTotal href="/prumo/checkout" onClick={clicar("escolher_valor")}>
                Escolher valor
              </Button>
              {variante === "lp" && (
                <Button variante="secondary" tamanho="medium" larguraTotal href="/prumo/diagnostico" className="familia-lp-so-desktop">
                  Fazer diagnóstico grátis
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
