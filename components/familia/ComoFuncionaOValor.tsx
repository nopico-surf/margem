"use client";

import { useId, useRef } from "react";
import { GlifoClose } from "@/components/icons/glifos";
import { Button } from "@/components/ui/Button";
import { DIAS_PARA_DESISTIR } from "@/lib/familia/oferta";

// Link "Ver como funciona o valor" e o lightbox que ele abre (briefing 01c), na faixa verde-escura da
// oferta. Usado pela OfertaPrograma (LP) e pela VagasEncerradas (LP e resultado); quem usa registra o
// clique no próprio evento com onAbrir. `prumo` troca só as frases que não valem no Prumo: lá as partes se
// chamam semanas e não existe botão para pedir a devolução.
export function ComoFuncionaOValor({ onAbrir, prumo = false }: { onAbrir?: () => void; prumo?: boolean }) {
  const lightbox = useRef<HTMLDialogElement>(null);
  const idTitulo = useId();

  function abrir() {
    lightbox.current?.showModal();
    onAbrir?.();
  }

  return (
    <>
      <button type="button" className="oferta-programa-saiba-mais" onClick={abrir}>
        Ver como funciona o valor
      </button>
      <dialog
        ref={lightbox}
        className="oferta-programa-lightbox"
        aria-labelledby={idTitulo}
        onClick={(evento) => {
          if (evento.target === evento.currentTarget) lightbox.current?.close();
        }}
      >
        <div className="oferta-programa-lightbox-conteudo">
          <button type="button" className="oferta-programa-lightbox-x" aria-label="Fechar" onClick={() => lightbox.current?.close()}>
            <GlifoClose size={24} />
          </button>
          <h2 id={idTitulo}>Como funciona o valor</h2>
          <p>
            O programa é o mesmo em qualquer valor que você escolher: {prumo ? "as 8 semanas" : "os 8 módulos"}, as ferramentas e os treinos de conversa. Nada fica de fora se você pagar
            menos.
          </p>
          <p>Você escolhe dentro da faixa, sem precisar justificar.</p>
          <p>Quem pode pagar mais ajuda a manter o valor mínimo baixo para quem pode menos.</p>
          <p>É um pagamento só, no Pix. Não tem mensalidade e ninguém vai cobrar você de novo depois.</p>
          <p>Se não for para você, peça o dinheiro de volta em até {DIAS_PARA_DESISTIR} dias{prumo ? ", " : ". Num toque, "}sem precisar explicar por quê.</p>
          <Button tamanho="medium" larguraTotal onClick={() => lightbox.current?.close()}>
            Fechar
          </Button>
        </div>
      </dialog>
    </>
  );
}
