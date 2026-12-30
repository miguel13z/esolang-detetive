import { useRef } from "react";

interface EditorProps {
  codigo: string;
  aoAlterar: (novoCodigo: string) => void;
  linhaAtiva?: number | null;
  linhasComErro?: Set<number>;
}

export function Editor({
  codigo,
  aoAlterar,
  linhaAtiva,
  linhasComErro,
}: EditorProps) {
  const colunaNumerosRef = useRef<HTMLDivElement>(null);
  const liberarProximoTabRef = useRef<boolean>(false);
  const destaquesRef = useRef<HTMLDivElement>(null);
  const totalLinhas = codigo.split("\n").length;

  function sincronizarScroll(event: React.UIEvent<HTMLTextAreaElement>) {
    if (colunaNumerosRef.current) {
      colunaNumerosRef.current.scrollTop = event.currentTarget.scrollTop;
    }
    if (destaquesRef.current) {
      destaquesRef.current.scrollTop = event.currentTarget.scrollTop;
    }
  }

  function tratarTecla(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Tab") {
      if (event.shiftKey || liberarProximoTabRef.current) {
        liberarProximoTabRef.current = false;
        return;
      }

      event.preventDefault();

      const textarea = event.currentTarget;
      const inicio = textarea.selectionStart;
      const fim = textarea.selectionEnd;

      if (inicio !== fim) return;

      const inseriu = document.execCommand("insertText", false, "  ");

      if (!inseriu) {
        const novoCodigo = codigo.slice(0, inicio) + "  " + codigo.slice(fim);
        aoAlterar(novoCodigo);

        requestAnimationFrame(() => {
          textarea.selectionStart = textarea.selectionEnd = inicio + 2;
        });
      }
      return;
    }

    if (event.key === "Enter") {
      liberarProximoTabRef.current = false;

      const textarea = event.currentTarget;
      const inicio = textarea.selectionStart;
      const fim = textarea.selectionEnd;
      const inicioLinha = codigo.lastIndexOf("\n", inicio - 1) + 1;
      const trecho = codigo.slice(inicioLinha, inicio);

      let espacos = trecho.match(/^ */)?.[0] ?? "";
      if (trecho.trimEnd().endsWith(":")) {
        espacos += "  ";
      }
      if (espacos.length === 0) {
        return;
      }
      event.preventDefault();

      const textoInserir = "\n" + espacos;
      const inseriu = document.execCommand("insertText", false, textoInserir);
      if (!inseriu) {
        const novoCodigo =
          codigo.slice(0, inicio) + textoInserir + codigo.slice(fim);
        aoAlterar(novoCodigo);
        requestAnimationFrame(() => {
          textarea.selectionStart = textarea.selectionEnd =
            inicio + textoInserir.length;
        });
      }

      return;
    }

    if (event.key === "Backspace") {
      liberarProximoTabRef.current = false;

      const textarea = event.currentTarget;
      const inicio = textarea.selectionStart;
      const fim = textarea.selectionEnd;

      if (inicio !== fim) {
        return;
      }

      const inicioLinha = codigo.lastIndexOf("\n", inicio - 1) + 1;
      const trecho = codigo.slice(inicioLinha, inicio);
      if (trecho.length === 0 || !/^ +$/.test(trecho)) {
        return;
      }

      const quantidade = Math.min(2, trecho.length);
      event.preventDefault();
      textarea.setSelectionRange(inicio - quantidade, inicio);
      const apagou = document.execCommand("delete");
      if (!apagou) {
        const novoCodigo =
          codigo.slice(0, inicio - quantidade) + codigo.slice(fim);
        aoAlterar(novoCodigo);
        requestAnimationFrame(() => {
          textarea.selectionStart = textarea.selectionEnd = inicio - quantidade;
        });
      }

      return;
    }

    if (event.key === "Escape") {
      liberarProximoTabRef.current = true;
      return;
    }

    liberarProximoTabRef.current = false;
  }

  return (
    <div className="editor-container">
      <div className="editor-numeros" ref={colunaNumerosRef} aria-hidden={true}>
        {Array.from({ length: totalLinhas }, (_, index) => {
          const numero = index + 1;
          const temErro = linhasComErro?.has(numero) ?? false;
          const ativa = linhaAtiva === numero;
          let classeExtra = "";
          let prefixo = "";

          if (temErro) {
            classeExtra = "numero-linha-erro";
            prefixo = "! ";
          } else if (ativa) {
            classeExtra = "numero-linha-ativa";
            prefixo = "▶ ";
          }

          return (
            <span key={index} className={`numero-linha ${classeExtra}`}>
              {prefixo}
              {String(numero).padStart(2, "0")}
            </span>
          );
        })}
      </div>
      <div className="editor-area">
        <div className="editor-destaques" ref={destaquesRef} aria-hidden={true}>
          {Array.from({ length: totalLinhas }, (_, index) => {
            const numero = index + 1;
            const temErro = linhasComErro?.has(numero) ?? false;
            const ativa = linhaAtiva === numero;
            let classeExtra = "";

            if (temErro) {
              classeExtra = "linha-destaque-erro";
            } else if (ativa) {
              classeExtra = "linha-destaque-ativa";
            }

            return (
              <div key={index} className={`linha-destaque ${classeExtra}`} />
            );
          })}
        </div>
        <textarea
          className={`editor-texto`}
          value={codigo}
          onChange={(e) => aoAlterar(e.target.value)}
          onScroll={sincronizarScroll}
          spellCheck={false}
          aria-label="Editor de código"
          placeholder="Digite suas instruções aqui..."
          onKeyDown={tratarTecla}
        ></textarea>
      </div>
    </div>
  );
}
