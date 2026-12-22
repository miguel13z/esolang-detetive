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

function pulaParaRotulo(
  { estadoAtual, rotulos, setErro }: ContextoExecucao,
  instrucaoAtual: Instrucao,
): void {
  const nomeRotulo = instrucaoAtual.arg;
  if (!nomeRotulo) {
    setErro(`Rótulo não informado para '${instrucaoAtual.comando}'`);
    return;
  }
  if (!Object.hasOwn(rotulos, nomeRotulo)) {
    setErro(`Rótulo '${nomeRotulo}' não existe`);
    return;
  }

  estadoAtual.pc = rotulos[nomeRotulo];
}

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

  JUMP: pulaParaRotulo,

  IF_ZERO: ({ estadoAtual, rotulos, setErro }, instrucaoAtual) => {
    if (estadoAtual.registrador !== 0) {
      estadoAtual.pc += 1;
      return;
    }

    pulaParaRotulo({ estadoAtual, rotulos, setErro }, instrucaoAtual);
  },

  IF_NEG: ({ estadoAtual, rotulos, setErro }, instrucaoAtual) => {
    if (estadoAtual.registrador >= 0) {
      estadoAtual.pc += 1;
      return;
    }

    pulaParaRotulo({ estadoAtual, rotulos, setErro }, instrucaoAtual);
  },

  PRINT: ({ estadoAtual }) => {
    estadoAtual.out.push(estadoAtual.registrador);
    estadoAtual.pc += 1;
  },

  END: ({ estadoAtual }) => {
    estadoAtual.status = "FINALIZADA";
  },
};
