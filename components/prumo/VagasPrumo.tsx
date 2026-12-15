"use client";

import { useEffect, useId, type ReactNode } from "react";
import { CardProfissionais } from "@/components/conversa/CardProfissionais";
import type { ProfissionalCadastrado } from "@/lib/supabase";
import { ComoFuncionaOValor } from "@/components/familia/ComoFuncionaOValor";
import { GlifoCheckCircle, GlifoWhatsapp } from "@/components/icons/glifos";
import { Button } from "@/components/ui/Button";
import { MENOR_VALOR_OFERECIDO, VALOR_SUGERIDO, VALORES_PROGRAMA } from "@/lib/familia/oferta";
import { track } from "@/lib/mixpanel";
import { clicarCanalPrumo } from "@/lib/prumo/canal";
import { URL_CANAL_WHATSAPP_PRUMO } from "@/lib/prumo/config";
import { ITENS_INCLUIDOS_PRUMO } from "@/lib/prumo/oferta";

// Prumo com vagas encerradas (fila P1, T06): o que entra no lugar da compra, com o desenho da
// VagasEncerradas do Fôlego. Duas variações:
// - lp: no lugar do bloco "Valor para aderir ao programa:" da LP.
// - resultado: no fim do resultado do diagnóstico.
// Nunca em modal, sem barra fixa e sem nada que pressione a compra. Os eventos levam só a variação e a
// ação, nunca nada do diagnóstico.

type VagasPrumoProps = {
  variante: "lp" | "resultado";
  // Títulos dos módulos 1 a 8, na ordem (só no resultado).
  modulos?: string[];
  // Resultado com alerta ou aviso de segurança: acrescenta a frase sobre ter um profissional junto.
  seguranca?: boolean;
  // Lista do carrossel de psicólogos e psiquiatras (só no resultado com segurança).
  profissionais?: ProfissionalCadastrado[];
};

const MAXIMO = VALORES_PROGRAMA[VALORES_PROGRAMA.length - 1];

export function VagasPrumo({ variante, modulos = [], seguranca = false, profissionais }: VagasPrumoProps) {
  const idTitulo = useId();

  useEffect(() => {
    track("prumo_vagas_vista", { variacao: variante });
  }, [variante]);

  const clicar = (acao: string) => () => track("prumo_vagas_clicada", { variacao: variante, acao });

  const caixa = (secundario?: ReactNode) => (
    <div className="vagas-encerradas-caixa">
      <div className="vagas-encerradas-chamada">
        <h3 className="header-large">Vagas encerradas</h3>
        <p className="text-large vagas-encerradas-texto">
          Entre no grupo do Prumo no WhatsApp para saber quando vamos liberar novas vagas.
        </p>
        {variante === "resultado" && seguranca && (
          <>
            <p className="text-large vagas-encerradas-seguranca">
              Na sua situação, ter um profissional junto faz ainda mais diferença. Dá para falar com os psicólogos e psiquiatras parceiros da Margem agora,
              sem esperar o programa.
            </p>
          </>
        )}
      </div>
      <div className="vagas-encerradas-acoes">
        <Button
          tamanho="medium"
          larguraTotal
          href={URL_CANAL_WHATSAPP_PRUMO}
          alvoExterno
          disabled={!URL_CANAL_WHATSAPP_PRUMO}
          onClick={() => clicarCanalPrumo(variante)}
        >
          <GlifoWhatsapp size={20} />
          Entrar no grupo do WhatsApp
        </Button>
        <p className="text-small-regular familia-texto-suave">
          {variante === "lp"
            ? "No grupo, as outras pessoas conseguem ver o seu número. Se preferir, faça o diagnóstico grátis e receba o aviso só por e-mail."
            : "No grupo, as outras pessoas conseguem ver o seu número. Se preferir, receba o aviso só pelo e-mail que você deixou para ver o resultado."}
        </p>
        {secundario}
      </div>
    </div>
  );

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
        <ComoFuncionaOValor onAbrir={clicar("saiba_mais")} />
      </div>

      <div className="oferta-programa-corpo">
        {variante === "lp" ? (
          <>
            {caixa(
              <Button variante="secondary" tamanho="medium" larguraTotal href="/prumo/diagnostico" onClick={clicar("diagnostico")}>
                Começar pelo diagnóstico grátis
              </Button>,
            )}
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
            <div className="oferta-programa-rodape">
              <p>Enquanto isso, o diagnóstico, o seu plano para quando a vontade apertar e a página de ajuda continuam abertos, de graça.</p>
            </div>
          </>
        ) : (
          <>
            <p className="oferta-programa-texto">
              Você já tem o mapa do seu uso e um plano para quando a vontade apertar. Nas 8 semanas do Prumo, você aprende e treina o resto, um módulo por
              semana.
            </p>
            {modulos.length > 0 && (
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
            {caixa()}
          </>
        )}
      </div>
    </section>
    {variante === "resultado" && profissionais && (
      <CardProfissionais profissionais={profissionais} variante="home" id={`prumo-profissionais-vagas${idTitulo}`} origem="prumo-vagas" />
    )}
    </>
  );
}
