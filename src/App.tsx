import { useState } from "react";
import { Fita } from "./components/Fita";
import { Editor } from "./components/Editor";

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

  const [ponteiro, setPonteiro] = useState<number>(0);

  const [codigo, setCodigo] = useState<string>("READ\nINC\nWRITE\nPRINT\nEND");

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
        <Fita fita={fita} ponteiro={ponteiro} aoSelecionar={setPonteiro} />
      </section>

      <section className="painel barra-controles">
        <div className="grupo-botoes">
          <button className="botao">Compilar</button>
          <button className="botao">Voltar</button>
          <button className="botao">Passo</button>
          <button className="botao">Executar</button>
          <button className="botao">Resetar</button>
        </div>
        <span className="contador-passos">PASSO 000 / 1000</span>
      </section>

      <main className="area-principal">
        <section className="painel painel-editor">
          <h2 className="rotulo-painel">CÓDIGO</h2>
          <Editor codigo={codigo} aoAlterar={setCodigo} />
        </section>

        <div className="coluna-maquina">
          <section className="painel painel-estado">
            <h2 className="rotulo-painel">ESTADO</h2>
            <div className="visor-metricas">
              <div className="metrica">
                <span className="metrica-rotulo">REG</span>
                <span className="metrica-valor">0</span>
              </div>
              <div className="metrica">
                <span className="metrica-rotulo">PC</span>
                <span className="metrica-valor">00</span>
              </div>
              <div className="metrica">
                <span className="metrica-rotulo">STATUS</span>
                <span className="metrica-valor">PRONTA</span>
              </div>
            </div>
          </section>

          <section className="painel painel-saida">
            <h2 className="rotulo-painel">SAÍDA (OUT)</h2>
            <p className="texto-espera">&gt; Aguardando execução...</p>
          </section>

          <section className="painel painel-log">
            <h2 className="rotulo-painel">LOG / ERROS</h2>
            <p className="texto-espera">&gt; Sistema pronto.</p>
          </section>
        </div>
      </main>
    </div>
  );
}
