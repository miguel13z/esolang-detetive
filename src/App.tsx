import { useState, useEffect, useRef } from "react";
import { Fita } from "./components/Fita";
import { Editor } from "./components/Editor";
import { Manual } from "./components/Manual";
import { useEngine } from "./hooks/useEngine";

type Tema = "verde" | "ambar";

export function App() {
  const [tema, setTema] = useState<Tema>("verde");
  function alternarTema() {
    let novoTema: Tema = tema === "verde" ? "ambar" : "verde";
    setTema(novoTema);
  }

  const [fita, setFita] = useState<(number | null)[]>([
    10,
    0,
    -30,
    13,
    null,
    100,
    42,
  ]);

  const [codigo, setCodigo] = useState<string>("READ\nINC\nWRITE\nPRINT\nEND");
  const {
    estado,
    linhaAtiva,
    errosCompilacao,
    executando,
    podeExecutar,
    aoCompilar,
    aoPasso,
    aoVoltar,
    aoResetar,
    aoExecutar,
    invalidar,
    linhasComErro,
  } = useEngine();

  const [manualAberto, setManualAberto] = useState<boolean>(false);
  useEffect(() => {
    function aoTeclar(evento: KeyboardEvent) {
      if (
        evento.target instanceof HTMLTextAreaElement ||
        evento.target instanceof HTMLInputElement
      )
        return;
      if (evento.key === "Escape") fecharManual();
    }
    if (!manualAberto) return;
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [manualAberto]);

  const refManual = useRef<HTMLButtonElement>(null);

  function renderizarLog() {
    if (errosCompilacao.length > 0) {
      return errosCompilacao.map((erro, index) => (
        <p className="texto-erro" key={index}>
          [{erro.tipo}] Linha {erro.linha}: {erro.mensagem}
        </p>
      ));
    }

    if (estado?.mensagemErro) {
      return (
        <p className="texto-erro">
          [{estado.mensagemErro.tipo}] Linha {estado.mensagemErro.linha}:{" "}
          {estado.mensagemErro.mensagem}
        </p>
      );
    }

    if (estado?.status === "FINALIZADA")
      return <p>&gt; Programa finalizado em {estado.passo} passos.</p>;
    if (estado) return <p>&gt; Programa compilado.</p>;
    return <p className="texto-espera">&gt; Sistema pronto.</p>;
  }

  function renderizarSaida() {
    if (estado && estado.out.length > 0)
      return estado.out.map((valor, index) => <p key={index}>&gt; {valor}</p>);
    if (estado?.status === "FINALIZADA" || estado?.status === "ERRO")
      return <p className="texto-espera">&gt; Nenhuma saída.</p>;
    return <p className="texto-espera">&gt; Aguardando execução...</p>;
  }

  function aoAlterarCodigo(novoCodigo: string) {
    setCodigo(novoCodigo);
    invalidar();
  }

  function aoAlterarCelula(indice: number, novoValor: number | null) {
    setFita(fita.map((valor, i) => (i === indice ? novoValor : valor)));
    invalidar();
  }

  function aoAdicionarCelula() {
    setFita([...fita, 0]);
    invalidar();
  }

  function aoRemoverCelula() {
    if (fita.length > 1) {
      setFita(fita.slice(0, -1));
      invalidar();
    }
  }

  function fecharManual() {
    setManualAberto(false);
    refManual.current?.focus();
  }

  return (
    <div className="terminal" data-tema={tema}>
      <header className="barra-topo">
        <h1 className="titulo-visor">
          ABRIGO 08 // OP-13 <span className="tag-modo">[SANDBOX]</span>
        </h1>
        <div className="acoes-topo">
          <button className="botao" onClick={alternarTema}>
            TEMA: {tema === "verde" ? "VERDE" : "ÂMBAR"}
          </button>
          <button
            className="botao"
            onClick={() => setManualAberto((aberto) => !aberto)}
            ref={refManual}
            aria-expanded={manualAberto}
            aria-controls="painel-manual"
          >
            MANUAL
          </button>
        </div>
      </header>

      <section className="painel painel-fita">
        <div className="cabecalho-fita">
          <div className="cabecalho-fita-esquerda">
            <h2 className="rotulo-painel">FITA MAGNÉTICA</h2>
            <span
              className="dica-fita"
              title="Clique em uma célula para editar · Vazio = NULL"
            >
              [EDITÁVEL]
            </span>
          </div>
          <div className="controles-fita">
            <span className="contador-fita">
              {String((estado ? estado.fita : fita).length).padStart(2, "0")}{" "}
              {(estado ? estado.fita : fita).length === 1
                ? "CÉLULA"
                : "CÉLULAS"}
            </span>
            <button
              type="button"
              className="botao-fita"
              onClick={aoRemoverCelula}
              disabled={executando || fita.length <= 1}
              aria-label="Remover última célula"
              title="Remover última célula"
            >
              -
            </button>
            <button
              type="button"
              className="botao-fita"
              onClick={aoAdicionarCelula}
              disabled={executando}
              aria-label="Adicionar célula"
              title="Adicionar célula"
            >
              +
            </button>
          </div>
        </div>
        <Fita
          fita={estado ? estado.fita : fita}
          ponteiro={estado?.ponteiro ?? 0}
          aoAlterarCelula={executando ? undefined : aoAlterarCelula}
        />
      </section>

      <section className="painel barra-controles">
        <div className="grupo-botoes">
          <button className="botao" onClick={() => aoCompilar(codigo, fita)}>
            Compilar
          </button>
          <button
            className="botao"
            onClick={aoVoltar}
            disabled={!estado || estado.passo === 0}
          >
            Voltar
          </button>
          <button className="botao" onClick={aoPasso} disabled={!podeExecutar}>
            Passo
          </button>
          <button
            className="botao"
            onClick={aoExecutar}
            disabled={!podeExecutar && !executando}
          >
            {executando ? "Pausar" : "Executar"}
          </button>
          <button className="botao" onClick={aoResetar} disabled={!estado}>
            Resetar
          </button>
        </div>
        <span className="contador-passos">
          PASSO {String(estado?.passo ?? 0).padStart(3, "0")} / 1000
        </span>
      </section>

      <main className="area-principal">
        <section className="painel painel-editor">
          <h2 className="rotulo-painel">CÓDIGO</h2>
          <Editor
            codigo={codigo}
            linhaAtiva={linhaAtiva}
            aoAlterar={aoAlterarCodigo}
            linhasComErro={linhasComErro}
          />
        </section>

        <div className="coluna-maquina">
          <Manual aberto={manualAberto} aoFechar={fecharManual} />
          <section className="painel painel-estado">
            <h2 className="rotulo-painel">ESTADO</h2>
            <div className="visor-metricas">
              <div className="metrica">
                <span className="metrica-rotulo">REG</span>
                <span className="metrica-valor">
                  {estado?.registrador ?? 0}
                </span>
              </div>
              <div className="metrica">
                <span className="metrica-rotulo">PC</span>
                <span className="metrica-valor">
                  {String(estado?.pc ?? 0).padStart(2, "0")}
                </span>
              </div>
              <div className="metrica">
                <span className="metrica-rotulo">STATUS</span>
                <span
                  className="metrica-valor"
                  data-status={estado?.status ?? "PRONTA"}
                >
                  {estado?.status ?? "PRONTA"}
                </span>
              </div>
            </div>
          </section>

          <section className="painel painel-saida">
            <h2 className="rotulo-painel">SAÍDA (OUT)</h2>
            {renderizarSaida()}
          </section>

          <section className="painel painel-log">
            <h2 className="rotulo-painel">LOG / ERROS</h2>
            {renderizarLog()}
          </section>
        </div>
      </main>
    </div>
  );
}
