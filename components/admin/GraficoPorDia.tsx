// Colunas de quantidade por dia, do admin. Sem biblioteca: a altura é a parte do maior dia.
// Com mais de uma série, as colunas ficam lado a lado, sem número em cima (não cabe), com legenda.
import "./admin-graficos.css";

export const SERIES = {
  cadastros: "Cadastros",
  entraram: "Entraram no programa",
  consultas: "Pagaram consulta",
} as const;

export type Serie = keyof typeof SERIES;

type Dia = { dia: string } & Partial<Record<Serie, number>>;

// "AAAA-MM-DD" para "DD/MM".
const curto = (dia: string) => `${dia.slice(8)}/${dia.slice(5, 7)}`;

export function GraficoPorDia({ dias, series, rotulo }: { dias: Dia[]; series: Serie[]; rotulo: string }) {
  const maior = Math.max(1, ...dias.flatMap((item) => series.map((serie) => item[serie] ?? 0)));
  const varias = series.length > 1;
  return (
    <figure className="grafico-dia">
      {varias && (
        <ul className="grafico-dia-legenda">
          {series.map((serie) => (
            <li key={serie} data-serie={serie}>
              {SERIES[serie]}
            </li>
          ))}
        </ul>
      )}
      <ul className="grafico-dia-colunas" aria-label={rotulo}>
        {dias.map((item) => {
          const texto = `${curto(item.dia)}: ${series.map((serie) => (varias ? `${SERIES[serie]} ${item[serie] ?? 0}` : (item[serie] ?? 0))).join(", ")}`;
          return (
            <li key={item.dia} title={texto} aria-label={texto}>
              <span className="grafico-dia-valor" aria-hidden="true">
                {!varias && (item[series[0]] ?? 0) > 0 ? item[series[0]] : ""}
              </span>
              <span className="grafico-dia-grupo">
                {series.map((serie) => (
                  <span key={serie} className="grafico-dia-coluna" data-serie={serie} style={{ height: `${((item[serie] ?? 0) / maior) * 100}%` }} />
                ))}
              </span>
            </li>
          );
        })}
      </ul>
      {dias.length > 0 && (
        <figcaption className="grafico-dia-eixo">
          <span>{curto(dias[0].dia)}</span>
          <span>{curto(dias[dias.length - 1].dia)}</span>
        </figcaption>
      )}
    </figure>
  );
}
