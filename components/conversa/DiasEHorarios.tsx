"use client";

import { CardHeader } from "@/components/conversa/CardHeader";
import { AvisoIA } from "@/components/familia/AvisoIA";
import { Button } from "@/components/ui/Button";
import {
  DIAS_DO_AGENDAMENTO,
  HORAS_DO_AGENDAMENTO,
  MINIMO_DE_DIAS,
  diasCompletos,
  type DiaDoAgendamento,
  type Disponibilidade,
} from "@/lib/consulta/agendamento";

// Dias e horários que a pessoa sugere antes de chamar o profissional. O mesmo no agendamento pelo site
// (/agendar) e na primeira sessão paga do Prumo e do Fôlego.
export function DiasEHorarios({
  primeiroNome,
  pronome,
  disponibilidade,
  onMudar,
  botao,
  onContinuar,
  titulo = "h2",
  antesDoPagamento = false,
}: {
  primeiroNome: string;
  pronome?: string | null;
  disponibilidade: Disponibilidade;
  onMudar: (nova: Disponibilidade) => void;
  botao: string;
  onContinuar: () => void;
  titulo?: "h1" | "h2";
  antesDoPagamento?: boolean;
}) {
  const completos = diasCompletos(disponibilidade);

  function alternarDia(dia: DiaDoAgendamento) {
    const nova = { ...disponibilidade };
    if (nova[dia]) delete nova[dia];
    else nova[dia] = [];
    onMudar(nova);
  }

  function alternarHora(dia: DiaDoAgendamento, hora: number) {
    const horas = disponibilidade[dia] ?? [];
    const novas = horas.includes(hora) ? horas.filter((h) => h !== hora) : [...horas, hora];
    onMudar({ ...disponibilidade, [dia]: novas });
  }

  return (
    <>
      <CardHeader
        as={titulo}
        title="Quais dias e horários funcionam melhor para você?"
        description={`Escolha pelo menos ${MINIMO_DE_DIAS} dias e os horários de cada um.`}
      />
      <AvisoIA>
        {antesDoPagamento ? "Depois do pagamento, os" : "Os"} dias e horários selecionados vão para {primeiroNome} em uma mensagem no WhatsApp. Caso não dê nesses, {pronome ? `${pronome} responde` : "a resposta vem"} com outras opções próximas das que você sugeriu.
      </AvisoIA>
      <div className="familia-chips" role="group" aria-label="Dias">
        {DIAS_DO_AGENDAMENTO.map((dia) => (
          <Button
            key={dia.id}
            tamanho="medium"
            redondo
            variante={disponibilidade[dia.id] ? "primary" : "secondary"}
            aria-pressed={Boolean(disponibilidade[dia.id])}
            onClick={() => alternarDia(dia.id)}
          >
            {dia.curto}
          </Button>
        ))}
      </div>
      {DIAS_DO_AGENDAMENTO.filter((dia) => disponibilidade[dia.id]).map((dia) => (
        <div className="agendar-dia" key={dia.id}>
          <h2 className="label-medium-bold">{dia.nome}</h2>
          <div className="familia-chips" role="group" aria-label={`Horários de ${dia.nome}`}>
            {HORAS_DO_AGENDAMENTO.map((hora) => {
              const marcada = disponibilidade[dia.id]!.includes(hora);
              return (
                <Button
                  key={hora}
                  tamanho="medium"
                  redondo
                  variante={marcada ? "primary" : "secondary"}
                  aria-pressed={marcada}
                  onClick={() => alternarHora(dia.id, hora)}
                >
                  {hora}h
                </Button>
              );
            })}
          </div>
        </div>
      ))}
      <p className="plano-nota" aria-live="polite">
        {completos} de {MINIMO_DE_DIAS} dias com horário
      </p>
      <Button tamanho="medium" larguraTotal disabled={completos < MINIMO_DE_DIAS} onClick={onContinuar}>
        {botao}
      </Button>
    </>
  );
}
