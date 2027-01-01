// Colunas de quantidade por dia, do admin. Sem biblioteca: a altura é a parte do maior dia.
import "./admin-graficos.css";

type Dia = { dia: string; quantidade: number };

// "AAAA-MM-DD" para "DD/MM".
const curto = (dia: string) => `${dia.slice(8)}/${dia.slice(5, 7)}`;

export function GraficoPorDia({ dias, rotulo }: { dias: Dia[]; rotulo: string }) {
  const maior = Math.max(1, ...dias.map((item) => item.quantidade));
  return (
    <figure className="grafico-dia">
      <ul className="grafico-dia-colunas" aria-label={rotulo}>
        {dias.map(({ dia, quantidade }) => (
          <li key={dia} title={`${curto(dia)}: ${quantidade}`} aria-label={`${curto(dia)}: ${quantidade}`}>
            <span className="grafico-dia-valor" aria-hidden="true">
              {quantidade > 0 ? quantidade : ""}
            </span>
            <span className="grafico-dia-coluna" style={{ height: `${(quantidade / maior) * 100}%` }} />
          </li>
        ))}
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
