import { Suspense } from "react";
import { ContatosEmergencia } from "@/components/familia/ContatosEmergencia";
import { CuidadosAjudaAgora } from "@/components/prumo/CuidadosAjudaAgora";
import { CardHeader } from "@/components/conversa/CardHeader";
import { ActionButton } from "@/components/ui/ActionButton";
import { CONTATOS_PRUMO, ID_PROFISSIONAIS_AJUDA } from "@/lib/prumo/ajuda";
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
      <div className="familia-acoes">
        <ActionButton tamanho="medium" larguraTotal label="Ligar 192" icon="phone" href="tel:192" />
        <ActionButton tamanho="medium" larguraTotal label="Ligar 188" icon="phone" href="tel:188" />
      </div>
      <div className="familia-cartao familia-cartao-alerta">
        <h2 className="header-small">Quando ligar para o 192 na hora</h2>
        <ul className="familia-lista text-large">
          {SINAIS_192.map((sinal) => (
            <li key={sinal}>{sinal}</li>
          ))}
        </ul>
      </div>
      <CuidadosAjudaAgora />
      <Suspense fallback={<ContatosEmergencia contatos={CONTATOS_PRUMO} tipoRecurso="emergencia_prumo" />}>
        <Contatos />
      </Suspense>
    </section>
  );
}

async function Contatos() {
  return (
    <ContatosEmergencia
      contatos={CONTATOS_PRUMO}
      tipoRecurso="emergencia_prumo"
      profissionais={await buscarTodosProfissionaisAtivos()}
      idDosProfissionais={ID_PROFISSIONAIS_AJUDA}
      origemDosProfissionais="prumo-ajuda"
    />
  );
}
