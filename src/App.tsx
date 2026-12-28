import { useEffect, useRef, useState } from "react";
import { Fita } from "./components/Fita";
import { Editor } from "./components/Editor";
import { compilar, Engine } from "./core/engine";
import type { Erro, EstadoMaquina } from "./core/types";

type Tema = "verde" | "ambar";

export function App() {
  const [tema, setTema] = useState<Tema>("verde");
  function alternarTema() {
    let novoTema: Tema = tema === "verde" ? "ambar" : "verde";
    setTema(novoTema);
  }

  const [fita] = useState<(number | null)[]>([10, 0, -30, 13, null, 100, 42]);

  const [codigo, setCodigo] = useState<string>("READ\nINC\nWRITE\nPRINT\nEND");

  const engineRef = useRef<Engine | null>(null);
  const [estado, setEstado] = useState<EstadoMaquina | null>(null);
  const [linhaAtiva, setLinhaAtiva] = useState<number | null>(null);
  const [errosCompilacao, setErrosCompilacao] = useState<Erro[]>([]);

  const intervaloRef = useRef<number | null>(null);
  const [executando, setExecutando] = useState<boolean>(false);

  const podeExecutar =
    estado !== null &&
    estado.status !== "FINALIZADA" &&
    estado.status !== "ERRO";

  function sincronizarEstado() {
    if (engineRef.current) {
      setEstado(engineRef.current.getEstado());
      setLinhaAtiva(engineRef.current.getLinhaAtual());
    }
  }

  function aoCompilar() {
    pararExecucao();
    const resultado = compilar(codigo);
    if (!resultado.sucesso) {
      setErrosCompilacao(resultado.erros);
      engineRef.current = null;
      setEstado(null);
      setLinhaAtiva(null);
      return;
    }

    setErrosCompilacao([]);
    engineRef.current = new Engine(
      fita,
      resultado.instrucoes,
      resultado.rotulos,
    );
    sincronizarEstado();
  }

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

  function aoPasso() {
    pararExecucao();
    if (engineRef.current) {
      engineRef.current.passo();
      sincronizarEstado();
    }
  }

  function aoVoltar() {
    pararExecucao();
    if (engineRef.current) {
      engineRef.current.voltarPasso();
      sincronizarEstado();
    }
  }

  function aoResetar() {
    pararExecucao();
    if (engineRef.current) {
      engineRef.current.resetar();
      sincronizarEstado();
    }
  }

  function renderizarSaida() {
    if (estado && estado.out.length > 0)
      return estado.out.map((valor, index) => <p key={index}>&gt; {valor}</p>);
    if (estado?.status === "FINALIZADA" || estado?.status === "ERRO")
      return <p className="texto-espera">&gt; Nenhuma saída.</p>;
    return <p className="texto-espera">&gt; Aguardando execução...</p>;
  }

  function pararExecucao() {
    if (intervaloRef.current !== null) {
      window.clearInterval(intervaloRef.current);
      intervaloRef.current = null;
    }
    setExecutando(false);
  }
  useEffect(
    () => () => {
      if (intervaloRef.current !== null)
        window.clearInterval(intervaloRef.current);
    },
    [],
  );

  function aoExecutar() {
    if (!engineRef.current) return;
    if (executando || intervaloRef.current !== null) {
      pararExecucao();
      return;
    }
    if (
      engineRef.current.getEstado().status === "FINALIZADA" ||
      engineRef.current.getEstado().status === "ERRO"
    )
      return;

    setExecutando(true);
    intervaloRef.current = window.setInterval(() => {
      if (!engineRef.current) {
        pararExecucao();
        return;
      }
      engineRef.current.passo();
      sincronizarEstado();
      if (
        engineRef.current.getEstado().status === "FINALIZADA" ||
        engineRef.current.getEstado().status === "ERRO"
      )
        pararExecucao();
    }, 300);
  }

  function aoAlterarCodigo(novoCodigo: string) {
    setCodigo(novoCodigo);
    pararExecucao();
    engineRef.current = null;
    setEstado(null);
    setLinhaAtiva(null);
    setErrosCompilacao([]);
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
          <button className="botao">MANUAL</button>
        </div>
      </header>

      <section className="painel painel-fita">
        <h2 className="rotulo-painel">FITA MAGNÉTICA</h2>
        <Fita
          fita={estado ? estado.fita : fita}
          ponteiro={estado?.ponteiro ?? 0}
        />
      </section>

      <section className="painel barra-controles">
        <div className="grupo-botoes">
          <button className="botao" onClick={aoCompilar}>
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
          />
        </section>

        <div className="coluna-maquina">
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
