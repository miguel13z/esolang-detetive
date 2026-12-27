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
        <div className="titulo-visor">
          ABRIGO 08 // OP-13 <span className="tag-modo">[SANDBOX]</span>
        </div>
        <div className="acoes-topo">
          <button className="botao" onClick={alternarTema}>
            TEMA: {tema === "verde" ? "VERDE" : "ÂMBAR"}
          </button>
          <button className="botao">MANUAL</button>
        </div>
      </header>

      <section className="painel painel-fita">
        <span className="rotulo-painel">FITA MAGNÉTICA</span>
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
          <span className="rotulo-painel">CÓDIGO</span>
          <Editor codigo={codigo} aoAlterar={setCodigo} linhaAtiva={2} />
        </section>

        <aside className="coluna-maquina">
          <section className="painel painel-estado">
            <span className="rotulo-painel">ESTADO</span>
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
            <span className="rotulo-painel">SAÍDA (OUT)</span>
            <p>&gt; Aguardando execução...</p>
          </section>

          <section className="painel painel-log">
            <span className="rotulo-painel">LOG / ERROS</span>
            <p>&gt; Sistema pronto.</p>
          </section>
        </aside>
      </main>
    </div>
  );
}
