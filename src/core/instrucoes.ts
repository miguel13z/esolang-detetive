import type { Comando, EstadoMaquina, Instrucao } from "./types";

export interface ContextoExecucao {
  estadoAtual: EstadoMaquina;
  rotulos: Record<string, number>;
  setErro(mensagem: string): void;
}

export type HandlerInstrucao = (
  contexto: ContextoExecucao,
  instrucaoAtual: Instrucao,
) => void;

export const INSTRUCOES_DEFAULT: Record<Comando, HandlerInstrucao> = {
  RIGHT: ({ estadoAtual }) => {
    estadoAtual.ponteiro = (estadoAtual.ponteiro + 1) % estadoAtual.fita.length;
    estadoAtual.pc += 1;
  },

  LEFT: ({ estadoAtual }) => {
    estadoAtual.ponteiro =
      (estadoAtual.ponteiro - 1 + estadoAtual.fita.length) %
      estadoAtual.fita.length;
    estadoAtual.pc += 1;
  },

  READ: ({ estadoAtual, setErro }) => {
    const valor = estadoAtual.fita[estadoAtual.ponteiro];

    if (valor === null) {
      setErro("Setor corrompido");
      return;
    }

    estadoAtual.fita[estadoAtual.ponteiro] = 0;
    estadoAtual.registrador = valor;
    estadoAtual.pc += 1;
  },

  WRITE: ({ estadoAtual, setErro }) => {
    const valor = estadoAtual.fita[estadoAtual.ponteiro];

    if (valor === null) {
      setErro("Setor corrompido");
      return;
    }

    estadoAtual.fita[estadoAtual.ponteiro] = estadoAtual.registrador;
    estadoAtual.pc += 1;
  },

  ADD: ({ estadoAtual, setErro }) => {
    const valor = estadoAtual.fita[estadoAtual.ponteiro];

    if (valor === null) {
      setErro("Setor corrompido");
      return;
    }

    estadoAtual.fita[estadoAtual.ponteiro] = 0;
    estadoAtual.registrador += valor;
    estadoAtual.pc += 1;
  },

  SUB: ({ estadoAtual, setErro }) => {
    const valor = estadoAtual.fita[estadoAtual.ponteiro];

    if (valor === null) {
      setErro("Setor corrompido");
      return;
    }

    estadoAtual.fita[estadoAtual.ponteiro] = 0;
    estadoAtual.registrador -= valor;
    estadoAtual.pc += 1;
  },

  INC: ({ estadoAtual }) => {
    estadoAtual.registrador += 1;
    estadoAtual.pc += 1;
  },

  DEC: ({ estadoAtual }) => {
    estadoAtual.registrador -= 1;
    estadoAtual.pc += 1;
  },

  JUMP: ({ estadoAtual, rotulos, setErro }, instrucaoAtual) => {
    const nomeRotulo = instrucaoAtual.arg;

    if (!nomeRotulo) {
      setErro("Rótulo não passado como parâmetro");
      return;
    }
    if (!(nomeRotulo in rotulos)) {
      setErro("Rótulo não existe");
      return;
    }

    estadoAtual.pc = rotulos[nomeRotulo];
  },

  IF_ZERO: ({ estadoAtual, rotulos, setErro }, instrucaoAtual) => {
    if (estadoAtual.registrador !== 0) {
      estadoAtual.pc += 1;
      return;
    }

    const nomeRotulo = instrucaoAtual.arg;

    if (!nomeRotulo) {
      setErro("Rótulo não passado como parâmetro");
      return;
    }
    if (!(nomeRotulo in rotulos)) {
      setErro("Rótulo não existe");
      return;
    }

    estadoAtual.pc = rotulos[nomeRotulo];
  },

  IF_NEG: ({ estadoAtual, rotulos, setErro }, instrucaoAtual) => {
    if (estadoAtual.registrador >= 0) {
      estadoAtual.pc += 1;
      return;
    }

    const nomeRotulo = instrucaoAtual.arg;

    if (!nomeRotulo) {
      setErro("Rótulo não passado como parâmetro");
      return;
    }
    if (!(nomeRotulo in rotulos)) {
      setErro("Rótulo não existe");
      return;
    }

    estadoAtual.pc = rotulos[nomeRotulo];
  },

  PRINT: ({ estadoAtual }) => {
    estadoAtual.out.push(estadoAtual.registrador);
    estadoAtual.pc += 1;
  },

  END: ({ estadoAtual }) => {
    estadoAtual.status = "FINALIZADA";
  },
};
