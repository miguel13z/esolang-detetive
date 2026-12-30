import { useEffect, useRef, useState } from "react";
import { compilar, Engine } from "../core/engine";
import type { Erro, EstadoMaquina } from "../core/types";

export function useEngine() {
  const engineRef = useRef<Engine | null>(null);
  const intervaloRef = useRef<number | null>(null);

  const [estado, setEstado] = useState<EstadoMaquina | null>(null);
  const [linhaAtiva, setLinhaAtiva] = useState<number | null>(null);
  const [errosCompilacao, setErrosCompilacao] = useState<Erro[]>([]);
  const [executando, setExecutando] = useState<boolean>(false);
  const podeExecutar =
    estado !== null &&
    estado.status !== "FINALIZADA" &&
    estado.status !== "ERRO";

  const linhasComErro = new Set<number>();
  if (errosCompilacao.length > 0) {
    for (const erro of errosCompilacao) {
      if (erro.linha > 0) {
        linhasComErro.add(erro.linha);
      }
    }
  } else if (estado?.mensagemErro && estado.mensagemErro.linha > 0) {
    linhasComErro.add(estado.mensagemErro.linha);
  }
  function sincronizarEstado() {
    if (engineRef.current) {
      setEstado(engineRef.current.getEstado());
      setLinhaAtiva(engineRef.current.getLinhaAtual());
    }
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

  function aoCompilar(codigo: string, fita: (number | null)[]) {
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

  function invalidar() {
    pararExecucao();
    engineRef.current = null;
    setEstado(null);
    setLinhaAtiva(null);
    setErrosCompilacao([]);
  }

  return {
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
  };
}
