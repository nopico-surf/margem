"use client";

import { Button } from "@/components/ui/Button";

export type Especialidade = "psicologo" | "psiquiatra";

export type OpcaoDoFiltro<T extends string> = { valor: T; rotulo: string };

export const OPCOES_ESPECIALIDADE: OpcaoDoFiltro<Especialidade>[] = [
  { valor: "psicologo", rotulo: "Psicólogos" },
  { valor: "psiquiatra", rotulo: "Médicos e psiquiatras" },
];

// Link antigo da aba de psiquiatras: `?especialidade=medicos-psiquiatras` (ou `psiquiatra`). Desde
// 03/12/2026 cada aba tem endereço próprio, e o valor na query só é lido pra abrir link antigo.
const VALOR_NA_URL: Record<Especialidade, string> = {
  psicologo: "psicologo",
  psiquiatra: "medicos-psiquiatras",
};

const CAMINHO_DA_ESPECIALIDADE: Record<Especialidade, string> = {
  psicologo: "/profissionais",
  psiquiatra: "/profissionais/psiquiatras",
};

export function urlDaEspecialidade(especialidade: Especialidade) {
  return CAMINHO_DA_ESPECIALIDADE[especialidade];
}

export function especialidadeDaUrl(valor: string | null): Especialidade {
  return valor === VALOR_NA_URL.psiquiatra || valor === "psiquiatra" ? "psiquiatra" : "psicologo";
}

type FiltroEspecialidadeProps<T extends string> = {
  opcoes: OpcaoDoFiltro<T>[];
  // Lista quando o filtro soma opções (/admin/pessoas).
  selecionada: T | T[];
  onChange: (valor: T) => void;
};

// Figma: `button-select`. O filtro é o botão x-small: selecionado é `primary`, o resto é `secondary`.
// Serve à /profissionais (especialidade) e à /redes-de-apoio (públicas e independentes).
export function FiltroEspecialidade<T extends string>({ opcoes, selecionada, onChange }: FiltroEspecialidadeProps<T>) {
  return (
    <div className="figma-filter-row">
      {opcoes.map(({ valor, rotulo }) => (
        <Button
          key={valor}
          tamanho="x-small"
          redondo
          variante={[selecionada].flat().includes(valor) ? "primary" : "secondary"}
          onClick={() => onChange(valor)}
        >
          {rotulo}
        </Button>
      ))}
    </div>
  );
}
