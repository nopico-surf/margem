"use client";

import { Button } from "@/components/ui/Button";
import { focarCampo } from "@/lib/familia/campo";

// Exemplos de como preencher um campo, sempre tocáveis e sempre antes do campo. Tocar chama onEscolher
// (quem usa substitui o texto ou, em campo de lista, acrescenta) e leva o foco para o campo.
type ExemplosTocaveisProps = {
  exemplos: readonly string[];
  onEscolher: (exemplo: string) => void;
  // id do campo que recebe o foco.
  idCampo: string;
  // O que já está no campo, ou os itens da lista: o exemplo igual fica marcado.
  valor?: string | readonly string[];
  // Nome do grupo para leitor de tela.
  rotulo?: string;
};

export function ExemplosTocaveis({ exemplos, onEscolher, idCampo, valor, rotulo = "Exemplos" }: ExemplosTocaveisProps) {
  const marcados: readonly string[] = typeof valor === "string" ? [valor] : (valor ?? []);

  return (
    <div className="familia-chips escala-chips" role="group" aria-label={rotulo}>
      {exemplos.map((exemplo) => (
        <Button
          key={exemplo}
          tamanho="small"
          redondo
          variante={marcados.includes(exemplo) ? "primary" : "secondary"}
          onClick={() => {
            onEscolher(exemplo);
            focarCampo(idCampo);
          }}
        >
          {exemplo}
        </Button>
      ))}
    </div>
  );
}
