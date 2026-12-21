import { Suspense } from "react";
import { ContatosEmergencia } from "@/components/familia/ContatosEmergencia";
import { LinkProfissional } from "@/components/prumo/LinkProfissional";
import { CardHeader } from "@/components/conversa/CardHeader";
import { CONTATOS_PRUMO, TEXTOS_EMERGENCIA_PRUMO } from "@/lib/prumo/ajuda";
import { buscarTodosProfissionaisAtivos } from "@/lib/supabase";

const SINAIS_192 = [
  "Dificuldade para respirar, ou respiração muito lenta.",
  "Desmaio, ou a pessoa não acorda quando chamada.",
  "Convulsão.",
  "Dor ou aperto no peito.",
  "Confusão forte, agitação extrema ou corpo muito quente.",
];

// Página de segurança do Prumo (fila docs/prumo/P1-fila.md, T05) nivel-1, no padrão de /familia/seguranca.
// O carrossel de profissionais do fim espera a busca (cacheada); os contatos aparecem antes.
export default function AjudaAgoraPage() {
  return (
    <section className="familia-secao">
      <CardHeader
        as="h1"
        title="Precisa de ajuda agora?"
        description="Se você está passando mal ou pensando em se machucar, peça ajuda já. Você não precisa atravessar isso sem ninguém."
      />
      <div className="familia-cartao familia-cartao-alerta">
        <h2 className="header-small">Quando ligar para o 192 na hora</h2>
        <ul className="familia-lista text-large">
          {SINAIS_192.map((sinal) => (
            <li key={sinal}>{sinal}</li>
          ))}
        </ul>
      </div>
      <div className="familia-cartao">
        <h2 className="header-small">Se for parar de beber ou de tomar calmantes</h2>
        <p className="text-large">
          Se você bebe todos os dias, ou usa calmantes ou remédios para dor há um tempo, parar de uma vez pode causar tremores, confusão e até
          convulsão. Fale antes com um <LinkProfissional especialidade="psiquiatra">médico</LinkProfissional>, numa UBS ou com um{" "}
          <LinkProfissional especialidade="psiquiatra">psiquiatra parceiro</LinkProfissional>.
        </p>
      </div>
      {TEXTOS_EMERGENCIA_PRUMO.map((paragrafos) => (
        <div key={paragrafos[0]} className="familia-cartao familia-cartao-alerta">
          {paragrafos.map((paragrafo) => (
            <p key={paragrafo} className="text-large">
              {paragrafo}
            </p>
          ))}
        </div>
      ))}
      <Suspense fallback={<ContatosEmergencia contatos={CONTATOS_PRUMO} tipoRecurso="emergencia_prumo" />}>
        <Contatos />
      </Suspense>
    </section>
  );
}

async function Contatos() {
  return (
    <ContatosEmergencia contatos={CONTATOS_PRUMO} tipoRecurso="emergencia_prumo" profissionais={await buscarTodosProfissionaisAtivos()} />
  );
}
