import { describe, it, expect } from "vitest";
import { compilar, Engine } from "../src/core/engine";
import type { Celula, Comando } from "../src/core/types";

function criarEngine(
  codigo: string,
  fita: Celula[],
  maxPassos?: number,
): Engine {
  const resultadoCompilacao = compilar(codigo);
  if (!resultadoCompilacao.sucesso) {
    throw new Error("Erro de compilação inesperado");
  }
  return new Engine(
    fita,
    resultadoCompilacao.instrucoes,
    resultadoCompilacao.rotulos,
    maxPassos,
  );
}

describe("função compilar com seu pipeline e regras de fase", () => {
  it("compilação com código válido deve ser bem sucedido", () => {
    const resultado = compilar(
      "comeco:\nREAD\nIF_ZERO fim\nIF_NEG pula\nPRINT\npula:\nRIGHT\nJUMP comeco\nfim:\nEND",
    );

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.instrucoes).toEqual([
        { comando: "READ", linha: 2 },
        { comando: "IF_ZERO", arg: "fim", linha: 3 },
        { comando: "IF_NEG", arg: "pula", linha: 4 },
        { comando: "PRINT", linha: 5 },
        { comando: "RIGHT", linha: 7 },
        { comando: "JUMP", arg: "comeco", linha: 8 },
        { comando: "END", linha: 10 },
      ]);
      expect(resultado.rotulos).toEqual({ comeco: 0, pula: 4, fim: 6 });
    }
  });

  it("propagação de erro léxico deve ser feito corretamente", () => {
    const resultado = compilar(
      "comeco:2\nREAD\nIF_ZERO fim\nIF_NEG pula\nPRINT\npula:\nRIGHT\nJUMP comeco\nfim:\nEND",
    );

    expect(resultado.sucesso).toBe(false);
    if (!resultado.sucesso) {
      expect(resultado.erros).toEqual([
        { tipo: "LÉXICO", linha: 1, mensagem: "Token inválido: '2'" },
      ]);
    }
  });

  it("propagação de erro sintático deve ser feito corretamente", () => {
    const resultado = compilar("READ; INC; inicio:");

    expect(resultado.sucesso).toBe(false);
    if (!resultado.sucesso) {
      expect(resultado.erros).toEqual([
        { tipo: "SINTÁTICO", linha: 1, mensagem: "Esperado um comando" },
      ]);
    }
  });

  it("propagação de erro semântico deve ser feito corretamente", () => {
    const resultado = compilar("READ; INC; JUMP fim");

    expect(resultado.sucesso).toBe(false);
    if (!resultado.sucesso) {
      expect(resultado.erros).toEqual([
        {
          tipo: "SEMÂNTICO",
          linha: 1,
          mensagem: "Rótulo 'fim' não foi declarado",
        },
      ]);
    }
  });

  it("comandos proibidos não devem ser usados", () => {
    const resultado = compilar("READ; INC\nDEC; END", {
      comandosProibidos: new Set<Comando>(["DEC", "INC"]),
    });

    expect(resultado.sucesso).toBe(false);
    if (!resultado.sucesso) {
      expect(resultado.erros).toEqual([
        {
          tipo: "SEMÂNTICO",
          linha: 1,
          mensagem: "Comando proibido: 'INC'",
        },
        {
          tipo: "SEMÂNTICO",
          linha: 2,
          mensagem: "Comando proibido: 'DEC'",
        },
      ]);
    }
  });

  it("comandos proibidos não utilizados deve ser válido", () => {
    const resultado = compilar("inicio: READ; INC; DEC; END", {
      comandosProibidos: new Set<Comando>(["WRITE"]),
    });

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.instrucoes).toEqual([
        { comando: "READ", linha: 1 },
        { comando: "INC", linha: 1 },
        { comando: "DEC", linha: 1 },
        { comando: "END", linha: 1 },
      ]);
      expect(resultado.rotulos).toEqual({ inicio: 0 });
    }
  });
});

describe("engine com passo() e getLinhaAtual()", () => {
  it("estado inicial deve ser instanciado corretamente", () => {
    const engine = new Engine([], [], {});

    const estado = engine.getEstado();
    expect(estado.fita).toEqual([]);
    expect(estado.passo).toBe(0);
    expect(estado.pc).toBe(0);
    expect(estado.ponteiro).toBe(0);
    expect(estado.registrador).toBe(0);
    expect(estado.out).toEqual([]);
    expect(estado.status).toBe("PRONTA");
    expect(estado.mensagemErro).toBeUndefined();
    expect(engine.getLinhaAtual()).toBeNull();
  });

  it("passo() deve atualizar corretamente os estados da máquina e a linha atual", () => {
    const engine = criarEngine("READ\nINC\nWRITE\nPRINT\nEND", [10, 20, 30]);

    const estado1 = engine.getEstado();
    expect(estado1.fita).toEqual([10, 20, 30]);
    expect(estado1.passo).toBe(0);
    expect(estado1.out).toEqual([]);
    expect(estado1.registrador).toBe(0);
    expect(estado1.status).toBe("PRONTA");
    expect(engine.getLinhaAtual()).toBe(1);

    engine.passo();
    const estado2 = engine.getEstado();
    expect(estado2.fita).toEqual([0, 20, 30]);
    expect(estado2.passo).toBe(1);
    expect(estado2.out).toEqual([]);
    expect(estado2.registrador).toBe(10);
    expect(estado2.status).toBe("RODANDO");
    expect(engine.getLinhaAtual()).toBe(2);

    engine.passo();
    const estado3 = engine.getEstado();
    expect(estado3.fita).toEqual([0, 20, 30]);
    expect(estado3.passo).toBe(2);
    expect(estado3.out).toEqual([]);
    expect(estado3.registrador).toBe(11);
    expect(estado3.status).toBe("RODANDO");
    expect(engine.getLinhaAtual()).toBe(3);

    engine.passo();
    const estado4 = engine.getEstado();
    expect(estado4.fita).toEqual([11, 20, 30]);
    expect(estado4.passo).toBe(3);
    expect(estado4.out).toEqual([]);
    expect(estado4.registrador).toBe(11);
    expect(estado4.status).toBe("RODANDO");
    expect(engine.getLinhaAtual()).toBe(4);

    engine.passo();
    const estado5 = engine.getEstado();
    expect(estado5.fita).toEqual([11, 20, 30]);
    expect(estado5.passo).toBe(4);
    expect(estado5.out).toEqual([11]);
    expect(estado5.registrador).toBe(11);
    expect(estado5.status).toBe("RODANDO");
    expect(engine.getLinhaAtual()).toBe(5);

    engine.passo();
    const estado6 = engine.getEstado();
    expect(estado6.fita).toEqual([11, 20, 30]);
    expect(estado6.passo).toBe(5);
    expect(estado6.out).toEqual([11]);
    expect(estado6.registrador).toBe(11);
    expect(estado6.status).toBe("FINALIZADA");
    expect(engine.getLinhaAtual()).toBe(5);
  });

  it("após máquina estar FINALIZADA não é possível avançar passos", () => {
    const engine = criarEngine("READ\nINC\nWRITE\nPRINT\nEND", [10, 20, 30]);

    let status = engine.getEstado().status;
    while (status === "PRONTA" || status === "RODANDO") {
      engine.passo();
      status = engine.getEstado().status;
    }

    expect(status).toBe("FINALIZADA");
    engine.passo();

    const estado = engine.getEstado();
    expect(estado.passo).toBe(5);
    expect(estado.status).toBe("FINALIZADA");
  });

  it("após máquina estar em ERRO não é possível avançar passos", () => {
    const engine = criarEngine("READ\nINC\nWRITE\nPRINT\nEND", [null, 20, 30]);

    let status = engine.getEstado().status;
    while (status === "PRONTA" || status === "RODANDO") {
      engine.passo();
      status = engine.getEstado().status;
    }

    expect(status).toBe("ERRO");
    engine.passo();

    const estado = engine.getEstado();
    expect(estado.passo).toBe(1);
    expect(estado.status).toBe("ERRO");
  });

  it("getLinhaAtual() deve retornar null quando PC está fora dos limites", () => {
    const engine1 = new Engine([], [], {});
    const engine2 = new Engine([0, 0, 0], [{ comando: "JUMP", arg: "fim" }], {
      fim: 5,
    });
    engine2.passo();

    expect(engine1.getLinhaAtual()).toBeNull();
    expect(engine2.getLinhaAtual()).toBeNull();
  });
});

describe("histórico e volta de passos da engine", () => {
  it("voltar um passo deve ser válido", () => {
    const engine = criarEngine("READ\nINC\nWRITE\nPRINT\nEND", [10, 20, 30]);

    for (let _ = 0; _ < 4; _++) {
      engine.passo();
    }

    const estadoAtual = engine.getEstado();
    expect(estadoAtual.fita).toEqual([11, 20, 30]);
    expect(estadoAtual.out).toEqual([11]);
    expect(estadoAtual.passo).toBe(4);
    expect(estadoAtual.pc).toBe(4);

    for (let _ = 0; _ < 3; _++) {
      engine.voltarPasso();
    }

    const estadoAnterior = engine.getEstado();
    expect(estadoAnterior.fita).toEqual([0, 20, 30]);
    expect(estadoAnterior.out).toEqual([]);
    expect(estadoAnterior.passo).toBe(1);
    expect(estadoAnterior.pc).toBe(1);
  });

  it("voltar até início deve ser válido", () => {
    const engine = criarEngine("READ\nINC\nWRITE\nPRINT\nEND", [10, 20, 30]);

    let status = engine.getEstado().status;
    while (status === "PRONTA" || status === "RODANDO") {
      engine.passo();
      status = engine.getEstado().status;
    }

    const estadoFinal = engine.getEstado();
    expect(estadoFinal.fita).toEqual([11, 20, 30]);
    expect(estadoFinal.out).toEqual([11]);
    expect(estadoFinal.passo).toBe(5);
    expect(estadoFinal.pc).toBe(4);

    for (let _ = 0; _ < 5; _++) {
      engine.voltarPasso();
    }

    const estadoInicial = engine.getEstado();
    expect(estadoInicial.fita).toEqual([10, 20, 30]);
    expect(estadoInicial.out).toEqual([]);
    expect(estadoInicial.passo).toBe(0);
    expect(estadoInicial.pc).toBe(0);
    expect(estadoInicial.status).toBe("PRONTA");
  });

  it("voltar sem histórico deve ser válido", () => {
    const engine = new Engine([], [], {});

    for (let _ = 0; _ < 3; _++) {
      engine.voltarPasso();
    }

    const estado = engine.getEstado();
    expect(estado.fita).toEqual([]);
    expect(estado.out).toEqual([]);
    expect(estado.passo).toBe(0);
    expect(estado.pc).toBe(0);
    expect(estado.status).toBe("PRONTA");
  });

  it("voltar a partir de máquina FINALIZADA deve ser válido", () => {
    const engine = criarEngine("READ\nINC\nWRITE\nPRINT\nEND", [10, 20, 30]);

    let status = engine.getEstado().status;
    while (status === "PRONTA" || status === "RODANDO") {
      engine.passo();
      status = engine.getEstado().status;
    }

    const estadoFinal = engine.getEstado();
    expect(estadoFinal.fita).toEqual([11, 20, 30]);
    expect(estadoFinal.out).toEqual([11]);
    expect(estadoFinal.passo).toBe(5);
    expect(estadoFinal.pc).toBe(4);
    expect(estadoFinal.status).toBe("FINALIZADA");

    engine.voltarPasso();

    const estadoAnterior = engine.getEstado();
    expect(estadoAnterior.fita).toEqual([11, 20, 30]);
    expect(estadoAnterior.out).toEqual([11]);
    expect(estadoAnterior.passo).toBe(4);
    expect(estadoAnterior.pc).toBe(4);
    expect(estadoAnterior.status).toBe("RODANDO");
  });

  it("voltar a partir de máquina em ERRO deve ser válido", () => {
    const engine = criarEngine("READ", [null, 20, 30]);

    let status = engine.getEstado().status;
    while (status === "PRONTA" || status === "RODANDO") {
      engine.passo();
      status = engine.getEstado().status;
    }

    const estadoFinal = engine.getEstado();
    expect(estadoFinal.fita).toEqual([null, 20, 30]);
    expect(estadoFinal.out).toEqual([]);
    expect(estadoFinal.passo).toBe(1);
    expect(estadoFinal.pc).toBe(0);
    expect(estadoFinal.status).toBe("ERRO");
    expect(estadoFinal.mensagemErro).toEqual({
      linha: 1,
      mensagem: "Setor corrompido",
      tipo: "RUNTIME",
    });

    engine.voltarPasso();

    const estadoAnterior = engine.getEstado();
    expect(estadoAnterior.fita).toEqual([null, 20, 30]);
    expect(estadoAnterior.out).toEqual([]);
    expect(estadoAnterior.passo).toBe(0);
    expect(estadoAnterior.pc).toBe(0);
    expect(estadoAnterior.status).toBe("PRONTA");
    expect(estadoAnterior.mensagemErro).toBeUndefined();
  });
});

describe("executar tudo e limite de passos da engine", () => {
  it("execução completa com sucesso deve ser válido", () => {
    const engine = criarEngine(
      "comeco:\nREAD\nIF_ZERO fim\nIF_NEG pula\nPRINT\npula:\nRIGHT\nJUMP comeco\nfim:\nEND",
      [1, -4, -5, 3, 2, -10, 0],
    );

    engine.executarTudo();

    const estado = engine.getEstado();
    expect(estado.fita).toEqual([0, 0, 0, 0, 0, 0, 0]);
    expect(estado.out).toEqual([1, 3, 2]);
    expect(estado.passo).toBe(36);
    expect(estado.pc).toBe(6);
    expect(estado.status).toBe("FINALIZADA");
  });

  it("programa com loop infinito deve dar ERRO por trava default de passos", () => {
    const engine = criarEngine("loop: INC\nJUMP loop", [10, 20, 30]);

    engine.executarTudo();

    const estado = engine.getEstado();
    expect(estado.passo).toBe(1000);
    expect(estado.status).toBe("ERRO");
    expect(estado.mensagemErro).toEqual({
      tipo: "RUNTIME",
      linha: 1,
      mensagem: "Limite de passos excedido",
    });
  });

  it("programa com loop infinito deve dar ERRO por trava de passos passada", () => {
    const engine = criarEngine("loop: INC\nJUMP loop", [10, 20, 30], 5);

    engine.executarTudo();

    const estado = engine.getEstado();
    expect(estado.passo).toBe(5);
    expect(estado.status).toBe("ERRO");
    expect(estado.mensagemErro).toEqual({
      tipo: "RUNTIME",
      linha: 2,
      mensagem: "Limite de passos excedido",
    });
  });

  it("programa que executa END exatamente no passo igual a maxPassos deve terminar como FINALIZADA", () => {
    const engine = criarEngine("RIGHT\nRIGHT\nEND", [10, 20, 30], 3);

    engine.executarTudo();

    const estado = engine.getEstado();
    expect(estado.passo).toBe(3);
    expect(estado.status).toBe("FINALIZADA");
    expect(estado.mensagemErro).toBeUndefined();
  });

  it("operações em célula corrompida devem resultar em ERRO mesmo executando tudo", () => {
    const engine = criarEngine(
      "comeco:\nREAD\nIF_ZERO fim\nIF_NEG pula\nPRINT\npula:\nRIGHT\nJUMP comeco\nfim:\nEND",
      [1, -4, -5, 3, null, 2, 0],
    );

    engine.executarTudo();

    const estado = engine.getEstado();
    expect(estado.fita).toEqual([0, 0, 0, 0, null, 2, 0]);
    expect(estado.status).toBe("ERRO");
    expect(estado.mensagemErro).toEqual({
      tipo: "RUNTIME",
      linha: 2,
      mensagem: "Setor corrompido",
    });
  });
});

describe("reset da engine e isolamento do estado", () => {
  it("após rodar um programa que modifica todos os estados, o reset deve restaurar tudo", () => {
    const engine = criarEngine(
      "comeco:\nREAD\nIF_ZERO fim\nIF_NEG pula\nPRINT\npula:\nRIGHT\nJUMP comeco\nfim:\nEND",
      [1, -4, -5, 3, 2, -10, 0],
    );

    engine.executarTudo();
    const estadoFinal = engine.getEstado();
    expect(estadoFinal.fita).toEqual([0, 0, 0, 0, 0, 0, 0]);
    expect(estadoFinal.out).toEqual([1, 3, 2]);
    expect(estadoFinal.passo).toBe(36);
    expect(estadoFinal.pc).toBe(6);
    expect(estadoFinal.status).toBe("FINALIZADA");

    engine.resetar();
    const estadoInicial = engine.getEstado();
    expect(estadoInicial.fita).toEqual([1, -4, -5, 3, 2, -10, 0]);
    expect(estadoInicial.out).toEqual([]);
    expect(estadoInicial.passo).toBe(0);
    expect(estadoInicial.pc).toBe(0);
    expect(estadoInicial.status).toBe("PRONTA");
  });

  it("após resetar, voltar passos não deve restaurar nada da execução anterior", () => {
    const engine = criarEngine(
      "comeco:\nREAD\nIF_ZERO fim\nIF_NEG pula\nPRINT\npula:\nRIGHT\nJUMP comeco\nfim:\nEND",
      [1, -4, -5, 3, 2, -10, 0],
    );

    engine.executarTudo();
    const estadoFinal = engine.getEstado();
    expect(estadoFinal.fita).toEqual([0, 0, 0, 0, 0, 0, 0]);
    expect(estadoFinal.out).toEqual([1, 3, 2]);
    expect(estadoFinal.passo).toBe(36);
    expect(estadoFinal.pc).toBe(6);
    expect(estadoFinal.status).toBe("FINALIZADA");

    engine.resetar();
    for (let _ = 0; _ < 3; _++) {
      engine.voltarPasso();
    }

    const estadoInicial = engine.getEstado();
    expect(estadoInicial.fita).toEqual([1, -4, -5, 3, 2, -10, 0]);
    expect(estadoInicial.out).toEqual([]);
    expect(estadoInicial.passo).toBe(0);
    expect(estadoInicial.pc).toBe(0);
    expect(estadoInicial.status).toBe("PRONTA");
  });

  it("fita inicial deve ser fixa mesmo que seja alterada por fora", () => {
    const fita = [10, 20, 30];
    const engine = criarEngine("READ\nINC\nINC\nWRITE\nEND", fita);

    fita[0] = 99999;
    engine.executarTudo();
    engine.resetar();

    const estado = engine.getEstado();
    expect(estado.fita).toEqual([10, 20, 30]);
  });

  it("mudar estado da máquina pelo getEstado() não deve alterar estado da máquina", () => {
    const engine = criarEngine("READ\nINC\nINC\nWRITE\nEND", [10, 20, 30]);

    const estadoAlterado = engine.getEstado();
    estadoAlterado.fita[0] = 9999999;
    estadoAlterado.passo = 1000000;
    estadoAlterado.registrador = 2;
    estadoAlterado.status = "ERRO";
    estadoAlterado.out.push(131313);

    const estadoReal = engine.getEstado();
    expect(estadoReal.fita).toEqual([10, 20, 30]);
    expect(estadoReal.passo).toBe(0);
    expect(estadoReal.registrador).toBe(0);
    expect(estadoReal.status).toBe("PRONTA");
    expect(estadoReal.out).toEqual([]);
  });
});
