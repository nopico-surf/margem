"use client";

import type { KeyboardEvent } from "react";
import { GlifoClose, GlifoSearch } from "@/components/icons/glifos";

// Campo de busca (01/01/2027): pílula como a das buscas de celular, com a lupa no começo, o texto de dentro
// no lugar do rótulo e o X quando há algo escrito. Campo de formulário continua sendo o InputText.
type CampoBuscaProps = {
  id: string;
  rotulo: string;
  value: string;
  onChange: (valor: string) => void;
  onKeyDown?: (evento: KeyboardEvent<HTMLInputElement>) => void;
  maxLength?: number;
};

export function CampoBusca({ id, rotulo, value, onChange, onKeyDown, maxLength = 80 }: CampoBuscaProps) {
  function limpar() {
    onChange("");
    document.getElementById(id)?.focus();
  }

  return (
    <div className="campo-busca">
      <GlifoSearch size={20} />
      <input
        id={id}
        type="search"
        value={value}
        placeholder={rotulo}
        aria-label={rotulo}
        onChange={(evento) => onChange(evento.target.value)}
        onKeyDown={onKeyDown}
        enterKeyHint="search"
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        maxLength={maxLength}
      />
      {value && (
        // Sem o preventDefault, tocar no X tira o foco do campo antes do clique (no blog ele está preso no teclado).
        <button type="button" className="campo-busca-limpar" onMouseDown={(evento) => evento.preventDefault()} onClick={limpar} aria-label="Limpar busca">
          <GlifoClose size={20} />
        </button>
      )}
    </div>
  );
}
