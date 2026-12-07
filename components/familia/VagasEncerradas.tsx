"use client";

import { useEffect, useId, type ReactNode } from "react";
import { ComoFuncionaOValor } from "@/components/familia/ComoFuncionaOValor";
import { ITENS_INCLUIDOS } from "@/components/familia/OfertaPrograma";
import { GlifoCheckCircle, GlifoWhatsapp } from "@/components/icons/glifos";
import { Button } from "@/components/ui/Button";
import { URL_GRUPO_WHATSAPP } from "@/lib/familia/config";
import { aplicarApelido } from "@/lib/familia/diagnostico";
import { MENOR_VALOR_OFERECIDO, VALOR_SUGERIDO, VALORES_PROGRAMA } from "@/lib/familia/oferta";
import { clicarGrupo } from "@/lib/familia/vagas";
import { track } from "@/lib/mixpanel";

// Fôlego com vagas encerradas (fila N14, docs/familia-briefings/N14-fila.md): o que entra no lugar da
// compra enquanto durar a validação. Três variações:
// - lp: no lugar do bloco "Quanto custa" da LP.
// - resultado: no lugar da oferta, no fim do resultado do diagnóstico.
// - checkout: a tela inteira do checkout, sem a faixa verde.
// Nunca em modal, sem barra fixa e sem nada que pressione a compra.

type VagasEncerradasProps = {
  variante: "lp" | "resultado" | "checkout";
  // "{{apelido}}" dos textos do resultado.
  apelido?: string;
  // Títulos dos módulos 1 a 8, na ordem (só no resultado).
  modulos?: string[];
  // Modo de segurança (só no resultado): acrescenta a frase sobre ter um profissional junto.
  seguranca?: boolean;
  // Só no checkout: troca o botão secundário.
  temDiagnostico?: boolean;
};

const MAXIMO = VALORES_PROGRAMA[VALORES_PROGRAMA.length - 1];
const TITULO = "Vagas encerradas";
const CONVITE = "Entre no grupo do WhatsApp para saber quando vamos liberar novas vagas.";

export function VagasEncerradas({ variante, apelido, modulos = [], seguranca = false, temDiagnostico = false }: VagasEncerradasProps) {
  const idTitulo = useId();

  useEffect(() => {
    track("vagas_encerradas_vista", { variacao: variante });
  }, [variante]);

  const clicar = (acao: string) => () => track("vagas_encerradas_clicada", { variacao: variante, acao });

  const botoes = (secundario: ReactNode) => (
    <div className="vagas-encerradas-acoes">
      <Button tamanho="medium" larguraTotal href={URL_GRUPO_WHATSAPP} alvoExterno onClick={() => clicarGrupo(variante)}>
        <GlifoWhatsapp size={20} />
        Entrar no grupo do WhatsApp
      </Button>
      {secundario}
    </div>
  );

  if (variante === "checkout") {
    return (
      <section className="vagas-encerradas-cartao" aria-labelledby={idTitulo}>
        <h1 id={idTitulo} className="header-large">
          {TITULO}
        </h1>
        <p className="text-large vagas-encerradas-texto">{CONVITE}</p>
        <p className="text-large vagas-encerradas-texto">Enquanto isso, o diagnóstico e um treino de conversa continuam abertos, de graça.</p>
        {botoes(
          <Button
            variante="secondary"
            tamanho="medium"
            larguraTotal
            href={temDiagnostico ? "/familia/resultado" : "/familia/diagnostico"}
            onClick={clicar(temDiagnostico ? "resultado" : "diagnostico")}
          >
            {temDiagnostico ? "Ver o meu resultado" : "Fazer o diagnóstico grátis"}
          </Button>,
        )}
      </section>
    );
  }

  const caixa = (secundario: ReactNode) => (
    <div className="vagas-encerradas-caixa">
      <div className="vagas-encerradas-chamada">
        <h3 className="header-large">{TITULO}</h3>
        <p className="text-large vagas-encerradas-texto">{CONVITE}</p>
        {variante === "resultado" && seguranca && (
          <p className="text-large vagas-encerradas-seguranca">
            Na sua situação, ter um profissional junto faz ainda mais diferença. Os psicólogos e psiquiatras parceiros da Margem estão mais acima, junto
            dos contatos de emergência.
          </p>
        )}
      </div>
      {botoes(secundario)}
    </div>
  );

  return (
    <section className="oferta-programa" data-variante={variante} aria-labelledby={idTitulo}>
      <div className="oferta-programa-faixa">
        <h2 id={idTitulo} className="oferta-programa-rotulo">
          Quanto custa
        </h2>
        <p className="oferta-programa-preco">
          R$ {MENOR_VALOR_OFERECIDO} a R$ {MAXIMO}
        </p>
        <p className="oferta-programa-apoio">Você escolhe quanto pagar, e o valor sugerido é R$ {VALOR_SUGERIDO}. Uma vez só, no Pix.</p>
        <ComoFuncionaOValor onAbrir={clicar("saiba_mais")} />
      </div>

      <div className="oferta-programa-corpo">
        {variante === "lp" ? (
          <>
            {caixa(
              <Button variante="secondary" tamanho="medium" larguraTotal href="/familia/diagnostico" onClick={clicar("diagnostico")}>
                Começar pelo diagnóstico grátis
              </Button>,
            )}
            <div className="oferta-programa-inclui">
              <h3 className="oferta-programa-subtitulo-urbanist">O que está incluído</h3>
              <ul className="oferta-programa-lista">
                {ITENS_INCLUIDOS.map((item) => (
                  <li key={item}>
                    <GlifoCheckCircle size={20} color="var(--colors-brand-primary-800)" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="oferta-programa-rodape">
              <p>Enquanto isso, o diagnóstico e um treino de conversa continuam abertos, de graça.</p>
            </div>
          </>
        ) : (
          <>
            <p className="oferta-programa-texto">
              {aplicarApelido(
                "Você já tem o mapa da situação e o roteiro da primeira conversa com {{apelido}}. Nas 8 semanas do Fôlego, você aprende e treina o que dizer e o que fazer, um módulo por semana.",
                apelido,
              )}
            </p>
            {modulos.length > 0 && (
              <div className="oferta-programa-modulos">
                <h3 className="oferta-programa-subtitulo-urbanist">O que vem nas 8 semanas do Fôlego</h3>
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
            {caixa(
              <Button variante="secondary" tamanho="medium" larguraTotal href="/familia/programa/simulador/primeira-conversa" onClick={clicar("treinar")}>
                Treinar o meu roteiro
              </Button>,
            )}
          </>
        )}
      </div>
    </section>
  );
}
