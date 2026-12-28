import { useEffect, useRef } from "react";
import { CATEGORIAS, INSTRUCOES_MANUAL } from "../data/manual";
import type { Comando } from "../core/types";

interface ManualProps {
  aberto: boolean;
  aoFechar: () => void;
  comandosVisiveis?: Comando[];
  comandosProibidos?: Set<Comando>;
}

export function Manual({
  aberto,
  aoFechar,
  comandosVisiveis,
  comandosProibidos,
}: ManualProps) {
  const refBotao = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (aberto) refBotao.current?.focus();
  }, [aberto]);

  if (!aberto) return null;

  function renderizarInstrucoes() {
    return CATEGORIAS.map((categoria) => {
      const itens = INSTRUCOES_MANUAL.filter((instrucao) => {
        return (
          instrucao.categoria === categoria &&
          (!comandosVisiveis || comandosVisiveis.includes(instrucao.comando))
        );
      });
      if (itens.length === 0) return null;
      return (
        <div className="manual-grupo" key={categoria}>
          <h4 className="manual-categoria">{categoria}</h4>
          <ul className="manual-lista-comandos">
            {itens.map((instrucao) => {
              const proibido =
                comandosProibidos?.has(instrucao.comando) ?? false;
              return (
                <li
                  className={`manual-item ${proibido ? "manual-item-proibido" : ""}`}
                  key={instrucao.comando}
                >
                  <div className="manual-comando-linha">
                    <code className="manual-comando">{`${instrucao.comando}${instrucao.argumento ? " " + instrucao.argumento : ""}`}</code>
                    {instrucao.zeraCelula ? (
                      <span className="manual-tag">ZERA CÉLULA</span>
                    ) : null}
                    {proibido ? (
                      <span className="manual-tag manual-tag-restrito">
                        RESTRITO
                      </span>
                    ) : null}
                  </div>
                  <p className="manual-descricao">{instrucao.descricao}</p>
                </li>
              );
            })}
          </ul>
        </div>
      );
    });
  }

  return (
    <aside
      className="painel painel-manual"
      id="painel-manual"
      aria-labelledby="titulo-manual"
    >
      <div className="manual-topo">
        <h2 className="rotulo-painel" id="titulo-manual">
          MANUAL TÉCNICO // OP-13
        </h2>
        <button
          type="button"
          className="botao"
          onClick={aoFechar}
          ref={refBotao}
        >
          FECHAR
        </button>
      </div>

      <div className="manual-conteudo">
        <section className="manual-secao">
          <h3 className="manual-subtitulo">INSTRUÇÕES</h3>
          {renderizarInstrucoes()}
        </section>

        <section className="manual-secao">
          <h3 className="manual-subtitulo">ARQUITETURA</h3>
          <ul className="manual-lista">
            <li>
              Fita: circular (dá a volta nas pontas), começa no índice 0 e pode
              ter setores NULL
            </li>
            <li>REG: registrador único de cálculo e começa em 0</li>
            <li>
              PC: aponta para a próxima instrução e começa em 0; conta
              instruções, não linhas nem rótulos
            </li>
            <li>
              Leitura destrutiva: READ, ADD e SUB zeram a célula após a operação
            </li>
            <li>Limite: cada execução suporta até 1000 passos</li>
          </ul>
        </section>

        <section className="manual-secao">
          <h3 className="manual-subtitulo">SINTAXE E ERROS</h3>
          <ul className="manual-lista">
            <li>
              Rótulos: declarados com nome: (minúsculas obrigatórias); podem
              ficar sozinhos na linha ou antes de um comando
            </li>
            <li>Múltiplos comandos: separados por ; na mesma linha</li>
            <li>Comentários: tudo após # até o fim da linha é ignorado</li>
            <li>
              Setor corrompido: o ponteiro pode passar por células NULL, mas
              READ, WRITE, ADD e SUB geram erro de execução
            </li>
            <li>
              PC fora dos limites: erro de execução quando o programa acaba sem
              END
            </li>
          </ul>
        </section>

        <section className="manual-secao">
          <h3 className="manual-subtitulo">EXEMPLO</h3>
          <pre className="manual-exemplo">{`# Lê célula 0 da fita e conta desse valor até 1\nREAD\nloop:\n  IF_ZERO fim\n  PRINT\n  DEC\n  JUMP loop\nfim:\n  END`}</pre>
          <p className="manual-descricao">
            Se a célula 0 tiver 3, imprime 3, 2, 1 e zera a célula 0
          </p>
        </section>
      </div>
    </aside>
  );
}
