"use client";

import { useEffect, useState } from "react";
import { CardHeader } from "@/components/conversa/CardHeader";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { Accordion } from "@/components/ui/Accordion";
import { familiasDe } from "@/lib/prumo/diagnostico";
import { blocosDeCuidados, TODOS_OS_CUIDADOS } from "@/lib/prumo/cuidados";
import { lerRespostasPrumo } from "@/lib/prumo/respostas-cliente";
import { recarregarSemGtm } from "@/lib/sem-medicao";

type Exibicao = { blocos: string[]; abertos: boolean };

// Lê as respostas do aparelho e escolhe os cuidados no navegador (fila P1b, T08). Com diagnóstico completo,
// mostra só o bloco de cada família marcada, já aberto. Sem diagnóstico, ou com um que não marca nenhuma
// família com bloco de cuidados (só álcool, por exemplo), mostra a lista completa, cada seção fechada.
// Nada vai para o servidor e nenhum evento é enviado.
export function CuidadosPrumo({ blocos }: { blocos: Record<string, string[]> }) {
  const [exibicao, setExibicao] = useState<Exibicao | null>(null);

  useEffect(() => {
    if (recarregarSemGtm()) return;
    const respostas = lerRespostasPrumo();
    // Basta ter dito o que usa (as perguntas de segurança da semana 1): não pede o questionário inteiro.
    const dasRespostas = blocosDeCuidados(familiasDe(respostas), respostas.qual_droga);
    setExibicao(dasRespostas.length > 0 ? { blocos: dasRespostas, abertos: true } : { blocos: TODOS_OS_CUIDADOS, abertos: false });
  }, []);

  if (!exibicao) return <EsqueletoFamilia />;
  return (
    <section className="familia-secao">
      <CardHeader
        as="h1"
        title="Cuidados para usar com menos risco"
        description={exibicao.abertos ? "Estes são os cuidados para o que você marcou no mapa do seu uso." : "Escolha a substância para ver os cuidados."}
      />
      {exibicao.blocos.map((bloco) => (
        <Accordion key={bloco} titulo={(blocos[`${bloco}_TITULO`] ?? []).join(" ")} abertoAoCarregar={exibicao.abertos}>
          {(blocos[bloco] ?? []).map((paragrafo) => (
            <p key={paragrafo} className="text-large">
              {paragrafo}
            </p>
          ))}
        </Accordion>
      ))}
    </section>
  );
}
