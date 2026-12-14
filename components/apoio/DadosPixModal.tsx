"use client";

import { ModalHeader } from "@/components/protecao-de-dados/ModalHeader";
import { ModalSection } from "@/components/protecao-de-dados/ModalSection";
import { ModalFooter } from "@/components/protecao-de-dados/ModalFooter";

// Figma: Experiência do produto, "Dados e privacidade" (1538:39092), aberto pelo "Por que pedimos esses
// dados?" da tela do Pix. É o mesmo desenho do modal da /privacidade (logo e X em cima, título e
// seções), então compõe as mesmas peças; o Fechar fica preso embaixo, no cartão do painel inferior.
//
// `semNotaFiscal` (checkout do programa para familiares e /pagar, sem nota nem e-mail): fica só o CPF.
// `comWhatsapp` (só o /pagar pede o WhatsApp) acrescenta a explicação dele. O nome no banco aparece na
// própria tela do QR (TelaPix).
export function DadosPixModal({ onClose, semNotaFiscal = false, comWhatsapp = false }: { onClose: () => void; semNotaFiscal?: boolean; comWhatsapp?: boolean }) {
  return (
    <div className="dados-modal dados-pix-modal" role="dialog" aria-modal="true" aria-labelledby="dados-pix-modal-titulo">
      <ModalHeader onClose={onClose} />
      <div className="dados-modal-body">
        <h1 id="dados-pix-modal-titulo">Por que pedimos esses dados</h1>
        {!semNotaFiscal && (
          <ModalSection titulo="Nome completo">
            <p>A nota fiscal sai nesse nome</p>
          </ModalSection>
        )}
        <ModalSection titulo="CPF ou CNPJ">
          <p>O Pix exige o CPF ou CNPJ de quem paga. O dado não fica guardado na Margem.</p>
        </ModalSection>
        {!semNotaFiscal && (
          <ModalSection titulo="E-mail">
            <p>Para onde vai a nota fiscal mensalmente. Vem preenchido com o e-mail cadastrado.</p>
          </ModalSection>
        )}
        {comWhatsapp && (
          <ModalSection titulo="WhatsApp">
            <p>A Margem usa isso só pra saber que o pagamento é seu e avisar quem te atende. Nada de propaganda.</p>
          </ModalSection>
        )}
      </div>
      <div className="dados-modal-rodape painel-inferior-cartao">
        <ModalFooter onClose={onClose} />
      </div>
    </div>
  );
}
