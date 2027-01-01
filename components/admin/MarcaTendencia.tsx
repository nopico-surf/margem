// Marca de bom ou ruim do admin: compara um período com o anterior. Subiu é verde, caiu é vermelho.
import "./admin-graficos.css";

export function MarcaTendencia({ atual, anterior }: { atual: number; anterior: number }) {
  const sentido = atual > anterior ? "subiu" : atual < anterior ? "caiu" : "igual";
  return (
    <span className="marca-tendencia" data-sentido={sentido}>
      <span aria-hidden="true">{sentido === "subiu" ? "▲" : sentido === "caiu" ? "▼" : "●"}</span>
      {atual} nos últimos 7 dias, {anterior} nos 7 antes
    </span>
  );
}
