import { Fragment, type ReactNode } from "react";
import { Accordion } from "@/components/ui/Accordion";
import { Button } from "@/components/ui/Button";
import { TITULO_FAQ, type GrupoFaq } from "@/lib/profissionais/como-funciona";

// FAQ dos profissionais, no mesmo desenho do FAQ da LP do Fôlego. As respostas ficam no HTML porque o
// Accordion é um <details>.
export function FaqProfissionais({ grupos, entreGrupos }: { grupos: GrupoFaq[]; entreGrupos?: ReactNode }) {
  return (
    <section className="familia-lp-secao">
      <h2 className="home-secao-titulo">{TITULO_FAQ}</h2>
      {grupos.map((grupo, indice) => (
        <Fragment key={grupo.titulo}>
          {indice > 0 && entreGrupos}
          <div className="familia-lp-faq">
            <h3 className="header-small familia-lp-faq-subtitulo">{grupo.titulo}</h3>
            {grupo.perguntas.map((item) => (
              <Accordion key={item.pergunta} titulo={item.pergunta}>
                {item.resposta.split("\n").map((paragrafo) => (
                  <p key={paragrafo} className="text-medium-regular">
                    {paragrafo}
                  </p>
                ))}
                {item.link && (
                  <div className="familia-exercicio-acoes">
                    <Button variante="transparent" tamanho="small" href={item.link.href}>
                      {item.link.rotulo}
                    </Button>
                  </div>
                )}
              </Accordion>
            ))}
          </div>
        </Fragment>
      ))}
    </section>
  );
}
