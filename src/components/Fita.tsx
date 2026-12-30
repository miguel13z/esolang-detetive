import { useEffect, useRef, useState } from "react";

interface FitaProps {
  fita: (number | null)[];
  ponteiro: number;
  aoSelecionar?: (indice: number) => void;
  aoAlterarCelula?: (indice: number, novoValor: number | null) => void;
}

export function Fita({
  fita,
  ponteiro,
  aoSelecionar,
  aoAlterarCelula,
}: FitaProps) {
  const [editandoIndice, setEditandoIndice] = useState<number | null>(null);
  const [textoEditado, setTextoEditado] = useState<string>("");
  const [erroEdicao, setErroEdicao] = useState<boolean>(false);

  const finalizandoRef = useRef<boolean>(false);
  const colunasRef = useRef<(HTMLDivElement | null)[]>([]);
  const botoesRef = useRef<(HTMLButtonElement | null)[]>([]);
  const tamanhoAnteriorRef = useRef<number>(fita.length);

  const editavel = aoAlterarCelula !== undefined;

  useEffect(() => {
    colunasRef.current[ponteiro]?.scrollIntoView({
      behavior: "smooth",
      inline: "nearest",
      block: "nearest",
    });
  }, [ponteiro]);

  useEffect(() => {
    if (fita.length > tamanhoAnteriorRef.current) {
      colunasRef.current[fita.length - 1]?.scrollIntoView({
        behavior: "smooth",
        inline: "nearest",
        block: "nearest",
      });
    }
    tamanhoAnteriorRef.current = fita.length;
  }, [fita.length]);

  function iniciarEdicao(indice: number, valor: number | null) {
    aoSelecionar?.(indice);
    if (!editavel) return;
    finalizandoRef.current = false;
    setErroEdicao(false);
    setEditandoIndice(indice);
    setTextoEditado(valor !== null ? String(valor) : "");
  }

  function tentarSalvar(indice: number): boolean {
    const limpo = textoEditado.trim();
    let novoValor: number | null;

    if (limpo === "" || limpo.toUpperCase() === "NULL") {
      novoValor = null;
    } else if (/^-?\d+$/.test(limpo)) {
      novoValor = Number(limpo);
    } else {
      return false;
    }

    if (novoValor !== fita[indice]) {
      aoAlterarCelula?.(indice, novoValor);
    }
    return true;
  }

  function tratarTeclaEdicao(
    event: React.KeyboardEvent<HTMLInputElement>,
    indice: number,
  ) {
    if (event.key === "Enter" || event.key === "Tab") {
      const valido = tentarSalvar(indice);
      if (!valido) {
        event.preventDefault();
        setErroEdicao(true);
        return;
      }

      const proximo = event.shiftKey ? indice - 1 : indice + 1;
      const temProximo = proximo >= 0 && proximo < fita.length;

      if (temProximo) {
        event.preventDefault();
        finalizandoRef.current = true;
        setErroEdicao(false);
        setEditandoIndice(proximo);
        setTextoEditado(fita[proximo] !== null ? String(fita[proximo]) : "");
      } else {
        if (event.key === "Enter") {
          event.preventDefault();
          requestAnimationFrame(() => botoesRef.current[indice]?.focus());
        }
        finalizandoRef.current = true;
        setErroEdicao(false);
        setEditandoIndice(null);
      }
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      finalizandoRef.current = true;
      setErroEdicao(false);
      setEditandoIndice(null);
      requestAnimationFrame(() => botoesRef.current[indice]?.focus());
    }
  }

  return (
    <div className="trilho-fita">
      {fita.map((valor, indice) => (
        <div
          className="coluna-celula"
          key={indice}
          ref={(el) => {
            colunasRef.current[indice] = el;
          }}
        >
          <span className="indicador-cabecote" aria-hidden="true">
            {indice === ponteiro ? "▼" : ""}
          </span>
          {editandoIndice === indice ? (
            <div
              className={`celula celula-editando ${indice === ponteiro ? "celula-ativa" : ""} ${valor === null ? "celula-nula" : ""} ${erroEdicao ? "celula-erro" : ""}`}
            >
              <span className="celula-indice">{indice}</span>
              <input
                className="celula-input"
                type="text"
                inputMode="numeric"
                autoFocus
                placeholder={valor === null ? "NULL" : undefined}
                value={textoEditado}
                onChange={(e) => {
                  setTextoEditado(e.target.value);
                  if (erroEdicao) setErroEdicao(false);
                }}
                onFocus={(e) => {
                  finalizandoRef.current = false;
                  e.currentTarget.select();
                }}
                onBlur={() => {
                  if (!finalizandoRef.current) {
                    tentarSalvar(indice);
                    setErroEdicao(false);
                    setEditandoIndice(null);
                  }
                }}
                onKeyDown={(e) => tratarTeclaEdicao(e, indice)}
                aria-label={`Editar valor da célula ${indice}`}
                aria-invalid={erroEdicao || undefined}
              />
            </div>
          ) : (
            <button
              type="button"
              ref={(el) => {
                botoesRef.current[indice] = el;
              }}
              aria-label={`Célula ${indice}, ${valor !== null ? valor : "nula"}`}
              aria-current={indice === ponteiro ? "step" : undefined}
              className={`celula ${editavel ? "celula-editavel" : ""} ${indice === ponteiro ? "celula-ativa" : ""} ${valor === null ? "celula-nula" : ""}`}
              onClick={() => iniciarEdicao(indice, valor)}
            >
              <span className="celula-indice">{indice}</span>
              <span className="celula-valor">
                {valor !== null ? valor : "NULL"}
              </span>
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
