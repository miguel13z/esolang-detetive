interface FitaProps {
  fita: (number | null)[];
  ponteiro: number;
  aoSelecionar?: (indice: number) => void;
}

export function Fita({ fita, ponteiro, aoSelecionar }: FitaProps) {
  return (
    <div className="trilho-fita">
      {fita.map((valor, indice) => (
        <div className="coluna-celula" key={indice}>
          <span className="indicador-cabecote" aria-hidden="true">
            {indice === ponteiro ? "▼" : ""}
          </span>
          <button
            type="button"
            aria-label={`Célula ${indice}, ${valor !== null ? valor : "nula"}`}
            aria-current={indice === ponteiro ? "step" : undefined}
            className={`celula ${indice === ponteiro ? "celula-ativa" : ""} ${valor === null ? "celula-nula" : ""}`}
            onClick={() => aoSelecionar?.(indice)}
          >
            <span className="celula-indice">{indice}</span>
            <span className="celula-valor">
              {valor !== null ? valor : "NULL"}
            </span>
          </button>
        </div>
      ))}
    </div>
  );
}
