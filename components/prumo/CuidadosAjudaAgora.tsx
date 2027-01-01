"use client";

import { useEffect, useState } from "react";
import { Accordion } from "@/components/ui/Accordion";
import { EVENTO_ABRIR_ESPECIALIDADE } from "@/components/conversa/CardProfissionais";
import type { Especialidade } from "@/components/conversa/FiltroEspecialidade";
import { LinkProfissional } from "@/components/prumo/LinkProfissional";
import { ID_PROFISSIONAIS_AJUDA, TEXTOS_EMERGENCIA_PRUMO, separarCartoesDeAjuda, type CartaoDeAjudaPrumo } from "@/lib/prumo/ajuda";
import { familiasDasRespostas } from "@/lib/prumo/familias";
import { rotuloOutrosCuidados } from "@/lib/prumo/limite-avisos";
import { lerRespostasPrumo } from "@/lib/prumo/respostas-cliente";
import type { Familia } from "@/lib/prumo/diagnostico";

// Cartões por substância da /prumo/ajuda-agora: abertos só os das substâncias que a pessoa marcou no diagnóstico
// (as respostas ficam no aparelho); os demais, num dropdown fechado no fim. Sem diagnóstico, todos no dropdown.
function abrirProfissionais(especialidade: Especialidade) {
  window.dispatchEvent(new CustomEvent(EVENTO_ABRIR_ESPECIALIDADE, { detail: { id: ID_PROFISSIONAIS_AJUDA, especialidade } }));
}

function Cartao({ cartao }: { cartao: CartaoDeAjudaPrumo }) {
  if (cartao.emergencia === undefined) {
    return (
      <div className="familia-cartao">
        <h2 className="header-small">Se for parar de beber ou de tomar calmantes</h2>
        <p className="text-large">
          Se você bebe todos os dias, ou usa calmantes ou remédios para dor há um tempo, parar de uma vez pode causar tremores, confusão e até
          convulsão. Fale antes com um <LinkProfissional especialidade="psiquiatra" aoAbrir={abrirProfissionais}>médico</LinkProfissional>, numa UBS ou com um{" "}
          <LinkProfissional especialidade="psiquiatra" aoAbrir={abrirProfissionais}>psiquiatra parceiro</LinkProfissional>.
        </p>
      </div>
    );
  }
  return (
    <div className="familia-cartao familia-cartao-alerta">
      {TEXTOS_EMERGENCIA_PRUMO[cartao.emergencia].map((paragrafo) => (
        <p key={paragrafo} className="text-large">
          {paragrafo}
        </p>
      ))}
    </div>
  );
}

export function CuidadosAjudaAgora() {
  const [familias, setFamilias] = useState<Familia[]>([]);

  useEffect(() => {
    setFamilias(familiasDasRespostas(lerRespostasPrumo()));
  }, []);

  const { abertos, outros } = separarCartoesDeAjuda(familias);

  return (
    <>
      {abertos.map((cartao) => (
        <Cartao key={cartao.id} cartao={cartao} />
      ))}
      {outros.length > 0 && (
        <Accordion titulo={rotuloOutrosCuidados(outros.length)}>
          {outros.map((cartao) => (
            <Cartao key={cartao.id} cartao={cartao} />
          ))}
        </Accordion>
      )}
    </>
  );
}
