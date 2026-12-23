import { ActionButton } from "@/components/ui/ActionButton";

// O cartão de quem contou que pensou em se machucar, com o 188 e o 192. O mesmo no resultado e no diagnóstico.
export function AlertaAutolesao({ paragrafos }: { paragrafos: string[] }) {
  return (
    <div className="familia-cartao familia-cartao-alerta">
      {paragrafos.map((paragrafo) => (
        <p key={paragrafo} className="text-large">
          {paragrafo}
        </p>
      ))}
      <div className="familia-acoes">
        <ActionButton tamanho="medium" larguraTotal label="Ligar para o 188" icon="phone" href="tel:188" />
        <ActionButton tamanho="medium" larguraTotal label="Ligar 192" icon="phone" href="tel:192" />
      </div>
    </div>
  );
}
