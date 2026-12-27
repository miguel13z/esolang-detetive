import { useRef } from "react";

interface EditorProps {
  codigo: string;
  aoAlterar: (novoCodigo: string) => void;
  linhaAtiva?: number | null;
}

export function Editor({ codigo, aoAlterar, linhaAtiva }: EditorProps) {
  const colunaNumerosRef = useRef<HTMLDivElement>(null);
  const liberarProximoTabRef = useRef<boolean>(false);
  const totalLinhas = codigo.split("\n").length;
  const linhaAtivaValida =
    linhaAtiva != null && linhaAtiva >= 1 && linhaAtiva <= totalLinhas;

  function sincronizarScroll(event: React.UIEvent<HTMLTextAreaElement>) {
    if (colunaNumerosRef.current) {
      colunaNumerosRef.current.scrollTop = event.currentTarget.scrollTop;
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
        {Array.from({ length: totalLinhas }, (_, index) => (
          <span
            key={index}
            className={`numero-linha ${linhaAtiva === index + 1 ? "numero-linha-ativa" : ""}`}
          >
            {linhaAtiva === index + 1 ? "▶ " : ""}
            {String(index + 1).padStart(2, "0")}
          </span>
        ))}
      </div>
      <textarea
        className={`editor-texto ${linhaAtivaValida ? "com-linha-ativa" : ""}`}
        value={codigo}
        style={
          linhaAtivaValida
            ? ({ "--linha-ativa": linhaAtiva } as React.CSSProperties)
            : undefined
        }
        onChange={(e) => aoAlterar(e.target.value)}
        onScroll={sincronizarScroll}
        spellCheck={false}
        aria-label="Editor de código"
        placeholder="Digite suas instruções aqui..."
        onKeyDown={tratarTecla}
      ></textarea>
    </div>
  );
}
