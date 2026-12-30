import { useRef } from "react";

interface EditorProps {
  codigo: string;
  aoAlterar: (novoCodigo: string) => void;
  linhaAtiva?: number | null;
  linhasComErro?: Set<number>;
}

function formatarCodigo(codigo: string): string {
  let dentroDeRotulo = false;

  return codigo
    .split("\n")
    .flatMap((linha) => {
      const limpa = linha.trim();
      if (limpa === "") return [""];

      const indent = dentroDeRotulo ? "  " : "";

      if (limpa.startsWith("#")) {
        return [`${indent}${limpa}`];
      }

      const idxComentario = limpa.indexOf("#");
      const parteCodigo = (
        idxComentario >= 0 ? limpa.slice(0, idxComentario) : limpa
      ).trim();
      const parteComentario =
        idxComentario >= 0 ? limpa.slice(idxComentario).trim() : "";
      const sufixoComentario = parteComentario ? ` ${parteComentario}` : "";

      const rotulos: string[] = [];
      let resto = parteCodigo;

      while (true) {
        const match = resto.match(/^([^\s:;]+)\s*:\s*(.*)$/);
        if (!match) break;
        rotulos.push(`${match[1]}:`);
        resto = match[2].trim();
      }

      if (rotulos.length > 0) {
        dentroDeRotulo = true;
      }

      const indentInstrucao = dentroDeRotulo ? "  " : "";
      const instrucoes = resto
        .split(";")
        .map((trecho) => trecho.trim())
        .filter(Boolean)
        .map((trecho) => {
          const [opcode, ...args] = trecho.split(/\s+/);
          return `${indentInstrucao}${[opcode.toUpperCase(), ...args].join(" ")}`;
        });

      const linhasSaida = [...rotulos, ...instrucoes];
      if (linhasSaida.length === 0) {
        return [`${indent}${limpa}`];
      }

      linhasSaida[linhasSaida.length - 1] += sufixoComentario;
      return linhasSaida;
    })
    .join("\n");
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

  function substituirTrecho(
    textarea: HTMLTextAreaElement,
    inicio: number,
    fim: number,
    novoTexto: string,
    selInicio: number,
    selFim: number,
  ) {
    textarea.setSelectionRange(inicio, fim);
    const inseriu = document.execCommand("insertText", false, novoTexto);
    if (!inseriu) {
      const novoCodigo =
        codigo.slice(0, inicio) + novoTexto + codigo.slice(fim);
      aoAlterar(novoCodigo);
    }
    requestAnimationFrame(() => {
      textarea.setSelectionRange(selInicio, selFim);
    });
  }

  function obterLimitesBloco(inicio: number, fim: number) {
    const inicioBloco = codigo.lastIndexOf("\n", inicio - 1) + 1;
    const fimAjustado =
      fim > inicio && codigo[fim - 1] === "\n" ? fim - 1 : fim;
    const quebraDepois = codigo.indexOf("\n", fimAjustado);
    const fimBloco = quebraDepois === -1 ? codigo.length : quebraDepois;
    return { inicioBloco, fimBloco };
  }

  function tratarTecla(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    const textarea = event.currentTarget;
    const inicio = textarea.selectionStart;
    const fim = textarea.selectionEnd;
    const mod = event.ctrlKey || event.metaKey;

    if (mod && event.key.toLowerCase() === "s") {
      event.preventDefault();
      liberarProximoTabRef.current = false;

      const formatado = formatarCodigo(codigo);
      if (formatado === codigo) return;

      const novaPosicao = Math.min(inicio, formatado.length);
      substituirTrecho(
        textarea,
        0,
        codigo.length,
        formatado,
        novaPosicao,
        novaPosicao,
      );
      return;
    }

    if (mod && (event.key === ";" || event.key === "/")) {
      event.preventDefault();
      liberarProximoTabRef.current = false;

      const { inicioBloco, fimBloco } = obterLimitesBloco(inicio, fim);
      const linhas = codigo.slice(inicioBloco, fimBloco).split("\n");
      const todasComentadas = linhas.every(
        (l) => l.trim() === "" || l.trimStart().startsWith("#"),
      );

      const novasLinhas = linhas.map((linha) => {
        if (todasComentadas) {
          return linha.replace(/^(\s*)# ?/, "$1");
        }
        if (linha.trim() === "" && linhas.length > 1) return linha;
        return linha.replace(/^(\s*)/, "$1# ");
      });

      const novoBloco = novasLinhas.join("\n");
      const selInicio =
        inicio === fim ? inicioBloco + novoBloco.length : inicioBloco;
      const selFim = inicioBloco + novoBloco.length;

      substituirTrecho(
        textarea,
        inicioBloco,
        fimBloco,
        novoBloco,
        selInicio,
        selFim,
      );
      return;
    }

    if (event.key === "Tab") {
      if (liberarProximoTabRef.current) {
        liberarProximoTabRef.current = false;
        return;
      }

      event.preventDefault();

      if (!event.shiftKey && inicio === fim) {
        substituirTrecho(textarea, inicio, fim, "  ", inicio + 2, inicio + 2);
        return;
      }

      const { inicioBloco, fimBloco } = obterLimitesBloco(inicio, fim);
      const linhas = codigo.slice(inicioBloco, fimBloco).split("\n");

      if (!event.shiftKey) {
        const novoBloco = linhas.map((l) => `  ${l}`).join("\n");
        const novaSelInicio = inicio + 2;
        const novaSelFim = fim + 2 * linhas.length;
        substituirTrecho(
          textarea,
          inicioBloco,
          fimBloco,
          novoBloco,
          novaSelInicio,
          novaSelFim,
        );
      } else {
        let removidosPrimeira = 0;
        let removidosTotal = 0;

        const novasLinhas = linhas.map((linha, idx) => {
          const match = linha.match(/^ {1,2}/);
          const qtd = match ? match[0].length : 0;
          if (idx === 0) removidosPrimeira = qtd;
          removidosTotal += qtd;
          return linha.slice(qtd);
        });

        if (removidosTotal === 0) return;

        const novoBloco = novasLinhas.join("\n");
        const novaSelInicio = Math.max(inicioBloco, inicio - removidosPrimeira);
        const novaSelFim = Math.max(novaSelInicio, fim - removidosTotal);
        substituirTrecho(
          textarea,
          inicioBloco,
          fimBloco,
          novoBloco,
          novaSelInicio,
          novaSelFim,
        );
      }
      return;
    }

    if (event.key === "Enter") {
      liberarProximoTabRef.current = false;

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
      substituirTrecho(
        textarea,
        inicio,
        fim,
        textoInserir,
        inicio + textoInserir.length,
        inicio + textoInserir.length,
      );
      return;
    }

    if (event.key === "Backspace") {
      liberarProximoTabRef.current = false;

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
