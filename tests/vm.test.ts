import { describe, it, expect } from "vitest";
import { MaquinaVirtual } from "../src/core/vm";

describe("estados da VM", () => {
  it("deve inicializar Maquina Virtual corretamente", () => {
    const vm = new MaquinaVirtual([0, 0, 0, 0], [], {});

    const estado = vm.getEstado();
    expect(estado.fita).toEqual([0, 0, 0, 0]);
    expect(estado.mensagemErro).toBe(undefined);
    expect(estado.out).toEqual([]);
    expect(estado.passo).toBe(0);
    expect(estado.pc).toBe(0);
    expect(estado.ponteiro).toBe(0);
    expect(estado.registrador).toBe(0);
    expect(estado.status).toBe("PRONTA");
  });

  it("deve alterar só a fita lida, não mudando a original", () => {
    const fitaOriginal = [10, 20];
    const vm = new MaquinaVirtual(fitaOriginal, [{ comando: "READ" }], {});

    vm.passo();

    const estado = vm.getEstado();
    expect(estado.fita).toEqual([0, 20]);
    expect(fitaOriginal).toEqual([10, 20]);
  });

  it("comando END deve barrar passos extras de acontecerem", () => {
    const vm = new MaquinaVirtual(
      [10, 20, 30],
      [{ comando: "END" }, { comando: "READ" }],
      {},
    );

    vm.passo();
    vm.passo();

    const estado = vm.getEstado();
    expect(estado.status).toBe("FINALIZADA");
    expect(estado.pc).toBe(0);
    expect(estado.passo).toBe(1);
    expect(estado.fita).toEqual([10, 20, 30]);
  });

  it("rodar passo() sem haver mais instruções para executar deve gerar ERRO", () => {
    const vm = new MaquinaVirtual([10, 20, 30], [{ comando: "RIGHT" }], {});

    vm.passo();
    vm.passo();
    vm.passo();

    const estado = vm.getEstado();
    expect(estado.status).toBe("ERRO");
    expect(estado.mensagemErro).toEqual({
      tipo: "RUNTIME",
      linha: 1,
      mensagem: "PC fora dos limites",
    });
    expect(estado.fita).toEqual([10, 20, 30]);
    expect(estado.pc).toBe(1);
    expect(estado.passo).toBe(1);
    expect(estado.ponteiro).toBe(1);
  });
});

describe("propriedade do movimento circular", () => {
  it("sair do último índice e ir para posição 0", () => {
    const vm = new MaquinaVirtual(
      [10, 20, 30],
      [
        { comando: "RIGHT" },
        { comando: "RIGHT" },
        { comando: "RIGHT" },
        { comando: "END" },
      ],
      {},
    );

    while (vm.getEstado().status !== "FINALIZADA") {
      vm.passo();
    }

    const estado = vm.getEstado();
    expect(estado.ponteiro).toBe(0);
    expect(estado.passo).toBe(4);
  });

  it("sair da posição 0 e ir para o último índice da fita", () => {
    const vm = new MaquinaVirtual(
      [10, 20, 30],
      [{ comando: "LEFT" }, { comando: "END" }],
      {},
    );

    while (vm.getEstado().status !== "FINALIZADA") {
      vm.passo();
    }

    const estado = vm.getEstado();
    expect(estado.ponteiro).toBe(2);
    expect(estado.passo).toBe(2);
  });
});

describe("alteração da memória e funcionamento da aritmética", () => {
  it("READ deve zerar célula lida", () => {
    const vm = new MaquinaVirtual([10, 20, 30], [{ comando: "READ" }], {});

    vm.passo();

    const estado = vm.getEstado();
    expect(estado.fita).toEqual([0, 20, 30]);
    expect(estado.registrador).toBe(10);
    expect(estado.passo).toBe(1);
    expect(estado.pc).toBe(1);
    expect(estado.ponteiro).toBe(0);
  });

  it("ADD deve zerar célula e somar valor ao registrador", () => {
    const vm = new MaquinaVirtual(
      [10, 20, 30],
      [{ comando: "READ" }, { comando: "RIGHT" }, { comando: "ADD" }],
      {},
    );

    vm.passo();
    vm.passo();
    vm.passo();

    const estado = vm.getEstado();
    expect(estado.fita).toEqual([0, 0, 30]);
    expect(estado.registrador).toBe(30);
    expect(estado.passo).toBe(3);
    expect(estado.pc).toBe(3);
    expect(estado.ponteiro).toBe(1);
  });

  it("SUB deve zerar célula e subtrair valor ao registrador", () => {
    const vm = new MaquinaVirtual([10, 20, 30], [{ comando: "SUB" }], {});

    vm.passo();

    const estado = vm.getEstado();
    expect(estado.fita).toEqual([0, 20, 30]);
    expect(estado.registrador).toBe(-10);
    expect(estado.passo).toBe(1);
    expect(estado.pc).toBe(1);
    expect(estado.ponteiro).toBe(0);
  });

  it("WRITE deve gravar valor na fita sem zerar registrador", () => {
    const vm = new MaquinaVirtual(
      [10, 20, 30],
      [{ comando: "READ" }, { comando: "RIGHT" }, { comando: "WRITE" }],
      {},
    );

    vm.passo();
    vm.passo();
    vm.passo();

    const estado = vm.getEstado();
    expect(estado.fita).toEqual([0, 10, 30]);
    expect(estado.passo).toBe(3);
    expect(estado.pc).toBe(3);
    expect(estado.ponteiro).toBe(1);
    expect(estado.registrador).toBe(10);
  });

  it("INC deve incrementar registrador em 1", () => {
    const vm = new MaquinaVirtual([10, 20, 30], [{ comando: "INC" }], {});

    vm.passo();

    const estado = vm.getEstado();
    expect(estado.passo).toBe(1);
    expect(estado.pc).toBe(1);
    expect(estado.ponteiro).toBe(0);
    expect(estado.registrador).toBe(1);
  });

  it("DEC deve decrementar registrador em 1", () => {
    const vm = new MaquinaVirtual([10, 20, 30], [{ comando: "DEC" }], {});

    vm.passo();

    const estado = vm.getEstado();
    expect(estado.passo).toBe(1);
    expect(estado.pc).toBe(1);
    expect(estado.ponteiro).toBe(0);
    expect(estado.registrador).toBe(-1);
  });

  it("READ em célula corrompida (null) deve entrar em ERRO", () => {
    const vm = new MaquinaVirtual([null, 10, 20], [{ comando: "READ" }], {});

    vm.passo();

    const estado = vm.getEstado();
    expect(estado.passo).toBe(1);
    expect(estado.pc).toBe(0);
    expect(estado.ponteiro).toBe(0);
    expect(estado.status).toBe("ERRO");
    expect(estado.mensagemErro).toEqual({
      linha: 1,
      mensagem: "Setor corrompido",
      tipo: "RUNTIME",
    });
  });

  it("WRITE em célula corrompida (null) deve entrar em ERRO", () => {
    const vm = new MaquinaVirtual([null, 10, 20], [{ comando: "WRITE" }], {});

    vm.passo();

    const estado = vm.getEstado();
    expect(estado.passo).toBe(1);
    expect(estado.pc).toBe(0);
    expect(estado.ponteiro).toBe(0);
    expect(estado.status).toBe("ERRO");
    expect(estado.mensagemErro).toEqual({
      linha: 1,
      mensagem: "Setor corrompido",
      tipo: "RUNTIME",
    });
  });

  it("ADD em célula corrompida (null) deve entrar em ERRO", () => {
    const vm = new MaquinaVirtual([null, 10, 20], [{ comando: "ADD" }], {});

    vm.passo();

    const estado = vm.getEstado();
    expect(estado.passo).toBe(1);
    expect(estado.pc).toBe(0);
    expect(estado.ponteiro).toBe(0);
    expect(estado.status).toBe("ERRO");
    expect(estado.mensagemErro).toEqual({
      linha: 1,
      mensagem: "Setor corrompido",
      tipo: "RUNTIME",
    });
  });

  it("SUB em célula corrompida (null) deve entrar em ERRO", () => {
    const vm = new MaquinaVirtual([null, 10, 20], [{ comando: "SUB" }], {});

    vm.passo();

    const estado = vm.getEstado();
    expect(estado.passo).toBe(1);
    expect(estado.pc).toBe(0);
    expect(estado.ponteiro).toBe(0);
    expect(estado.status).toBe("ERRO");
    expect(estado.mensagemErro).toEqual({
      linha: 1,
      mensagem: "Setor corrompido",
      tipo: "RUNTIME",
    });
  });
});

describe("funcionamento controle de fluxo", () => {
  it("JUMP deve pular corretamente quando rótulo existir", () => {
    const vm = new MaquinaVirtual(
      [10, 20, 30, 40, 50],
      [
        { comando: "RIGHT" },
        { comando: "RIGHT" },
        { comando: "RIGHT" },
        { comando: "JUMP", arg: "INICIO" },
        { comando: "END" },
      ],
      { INICIO: 0 },
    );

    for (let _ = 0; _ < 5; _++) {
      vm.passo();
    }

    const estado = vm.getEstado();
    expect(estado.passo).toBe(5);
    expect(estado.pc).toBe(1);
    expect(estado.ponteiro).toBe(4);
    expect(estado.status).toBe("RODANDO");
  });

  it("JUMP deve dar ERRO ao pular pra rótulo inexistente", () => {
    const vm = new MaquinaVirtual(
      [10, 20, 30],
      [
        { comando: "RIGHT" },
        { comando: "RIGHT" },
        { comando: "JUMP", arg: "INEXISTENTE" },
      ],
      {},
    );

    for (let _ = 0; _ < 3; _++) {
      vm.passo();
    }

    const estado = vm.getEstado();
    expect(estado.passo).toBe(3);
    expect(estado.pc).toBe(2);
    expect(estado.status).toBe("ERRO");
    expect(estado.mensagemErro).toEqual({
      linha: 1,
      mensagem: "Rótulo 'INEXISTENTE' não existe",
      tipo: "RUNTIME",
    });
  });

  it("JUMP deve dar ERRO se não houver parâmetro", () => {
    const vm = new MaquinaVirtual(
      [10, 20, 30],
      [{ comando: "JUMP" }, { comando: "RIGHT" }, { comando: "RIGHT" }],
      {},
    );

    for (let _ = 0; _ < 3; _++) {
      vm.passo();
    }

    const estado = vm.getEstado();
    expect(estado.passo).toBe(1);
    expect(estado.pc).toBe(0);
    expect(estado.status).toBe("ERRO");
    expect(estado.mensagemErro).toEqual({
      linha: 1,
      mensagem: "Rótulo não informado para 'JUMP'",
      tipo: "RUNTIME",
    });
  });

  it("IF_ZERO deve pular corretamente quando condição for verdadeira e rótulo existir", () => {
    const vm = new MaquinaVirtual(
      [10, 20, 30],
      [
        { comando: "IF_ZERO", arg: "ADICAO" },
        { comando: "DEC" },
        { comando: "DEC" },
        { comando: "DEC" },
        { comando: "INC" },
        { comando: "END" },
      ],
      { ADICAO: 4 },
    );

    while (
      vm.getEstado().status !== "FINALIZADA" &&
      vm.getEstado().status !== "ERRO"
    ) {
      vm.passo();
    }

    const estado = vm.getEstado();
    expect(estado.passo).toBe(3);
    expect(estado.pc).toBe(5);
    expect(estado.registrador).toBe(1);
  });

  it("IF_ZERO deve seguir fluxo sequencial quando condição for falsa", () => {
    const vm = new MaquinaVirtual(
      [10, 20, 30],
      [
        { comando: "INC" },
        { comando: "IF_ZERO", arg: "ADICAO" },
        { comando: "DEC" },
        { comando: "DEC" },
        { comando: "DEC" },
        { comando: "END" },
      ],
      { ADICAO: 4 },
    );

    while (
      vm.getEstado().status !== "FINALIZADA" &&
      vm.getEstado().status !== "ERRO"
    ) {
      vm.passo();
    }

    const estado = vm.getEstado();
    expect(estado.passo).toBe(6);
    expect(estado.pc).toBe(5);
    expect(estado.registrador).toBe(-2);
  });

  it("IF_ZERO deve seguir fluxo sequencial quando condição for falsa e rótulo não existir por causa do lazy evaluation", () => {
    const vm = new MaquinaVirtual(
      [10, 20, 30],
      [
        { comando: "INC" },
        { comando: "IF_ZERO", arg: "INEXISTENTE" },
        { comando: "DEC" },
        { comando: "DEC" },
        { comando: "DEC" },
        { comando: "END" },
      ],
      {},
    );

    while (
      vm.getEstado().status !== "FINALIZADA" &&
      vm.getEstado().status !== "ERRO"
    ) {
      vm.passo();
    }

    const estado = vm.getEstado();
    expect(estado.passo).toBe(6);
    expect(estado.pc).toBe(5);
    expect(estado.registrador).toBe(-2);
  });

  it("IF_ZERO deve dar ERRO quando condição for verdadeira e não houver rótulo", () => {
    const vm = new MaquinaVirtual(
      [10, 20, 30],
      [
        { comando: "IF_ZERO", arg: "INEXISTENTE" },
        { comando: "DEC" },
        { comando: "DEC" },
        { comando: "DEC" },
        { comando: "INC" },
        { comando: "END" },
      ],
      {},
    );

    while (
      vm.getEstado().status !== "FINALIZADA" &&
      vm.getEstado().status !== "ERRO"
    ) {
      vm.passo();
    }

    const estado = vm.getEstado();
    expect(estado.passo).toBe(1);
    expect(estado.pc).toBe(0);
    expect(estado.registrador).toBe(0);
    expect(estado.status).toBe("ERRO");
    expect(estado.mensagemErro).toEqual({
      linha: 1,
      mensagem: "Rótulo 'INEXISTENTE' não existe",
      tipo: "RUNTIME",
    });
  });

  it("IF_ZERO deve dar ERRO se não houver parâmetro", () => {
    const vm = new MaquinaVirtual(
      [10, 20, 30],
      [
        { comando: "IF_ZERO" },
        { comando: "DEC" },
        { comando: "DEC" },
        { comando: "DEC" },
        { comando: "INC" },
        { comando: "END" },
      ],
      {},
    );

    for (let _ = 0; _ < 6; _++) {
      vm.passo();
    }

    const estado = vm.getEstado();
    expect(estado.passo).toBe(1);
    expect(estado.pc).toBe(0);
    expect(estado.status).toBe("ERRO");
    expect(estado.mensagemErro).toEqual({
      linha: 1,
      mensagem: "Rótulo não informado para 'IF_ZERO'",
      tipo: "RUNTIME",
    });
  });

  it("IF_NEG deve pular corretamente quando condição for verdadeira e rótulo existir", () => {
    const vm = new MaquinaVirtual(
      [10, 20, 30],
      [
        { comando: "DEC" },
        { comando: "IF_NEG", arg: "ADICAO" },
        { comando: "DEC" },
        { comando: "DEC" },
        { comando: "DEC" },
        { comando: "INC" },
        { comando: "END" },
      ],
      { ADICAO: 5 },
    );

    while (
      vm.getEstado().status !== "FINALIZADA" &&
      vm.getEstado().status !== "ERRO"
    ) {
      vm.passo();
    }

    const estado = vm.getEstado();
    expect(estado.passo).toBe(4);
    expect(estado.pc).toBe(6);
    expect(estado.registrador).toBe(0);
  });

  it("IF_NEG deve seguir fluxo sequencial quando condição for falsa", () => {
    const vm = new MaquinaVirtual(
      [10, 20, 30],
      [
        { comando: "IF_NEG", arg: "ADICAO" },
        { comando: "DEC" },
        { comando: "DEC" },
        { comando: "DEC" },
        { comando: "INC" },
        { comando: "END" },
      ],
      { ADICAO: 4 },
    );

    while (
      vm.getEstado().status !== "FINALIZADA" &&
      vm.getEstado().status !== "ERRO"
    ) {
      vm.passo();
    }

    const estado = vm.getEstado();
    expect(estado.passo).toBe(6);
    expect(estado.pc).toBe(5);
    expect(estado.registrador).toBe(-2);
  });

  it("IF_NEG deve seguir fluxo sequencial quando condição for falsa e rótulo não existir por causa do lazy evaluation", () => {
    const vm = new MaquinaVirtual(
      [10, 20, 30],
      [
        { comando: "IF_NEG", arg: "INEXISTENTE" },
        { comando: "DEC" },
        { comando: "DEC" },
        { comando: "DEC" },
        { comando: "INC" },
        { comando: "END" },
      ],
      {},
    );

    while (
      vm.getEstado().status !== "FINALIZADA" &&
      vm.getEstado().status !== "ERRO"
    ) {
      vm.passo();
    }

    const estado = vm.getEstado();
    expect(estado.passo).toBe(6);
    expect(estado.pc).toBe(5);
    expect(estado.registrador).toBe(-2);
  });

  it("IF_NEG deve dar ERRO quando condição for verdadeira e não houver rótulo", () => {
    const vm = new MaquinaVirtual(
      [10, 20, 30],
      [
        { comando: "DEC" },
        { comando: "IF_NEG", arg: "INEXISTENTE" },
        { comando: "DEC" },
        { comando: "DEC" },
        { comando: "INC" },
        { comando: "END" },
      ],
      {},
    );

    while (
      vm.getEstado().status !== "FINALIZADA" &&
      vm.getEstado().status !== "ERRO"
    ) {
      vm.passo();
    }

    const estado = vm.getEstado();
    expect(estado.passo).toBe(2);
    expect(estado.pc).toBe(1);
    expect(estado.registrador).toBe(-1);
    expect(estado.status).toBe("ERRO");
    expect(estado.mensagemErro).toEqual({
      linha: 1,
      mensagem: "Rótulo 'INEXISTENTE' não existe",
      tipo: "RUNTIME",
    });
  });

  it("IF_NEG deve dar ERRO se não houver parâmetro", () => {
    const vm = new MaquinaVirtual(
      [10, 20, 30],
      [
        { comando: "DEC" },
        { comando: "IF_NEG" },
        { comando: "DEC" },
        { comando: "DEC" },
        { comando: "INC" },
        { comando: "END" },
      ],
      {},
    );

    for (let _ = 0; _ < 6; _++) {
      vm.passo();
    }

    const estado = vm.getEstado();
    expect(estado.passo).toBe(2);
    expect(estado.pc).toBe(1);
    expect(estado.status).toBe("ERRO");
    expect(estado.mensagemErro).toEqual({
      linha: 1,
      mensagem: "Rótulo não informado para 'IF_NEG'",
      tipo: "RUNTIME",
    });
  });
});

describe("funcionamento prático da VM", () => {
  it("filtrar números positivos dos negativos e printar os números positivos", () => {
    const vm = new MaquinaVirtual(
      [4, -2, 7, -5, 1, 0],
      [
        { comando: "READ" },
        { comando: "IF_ZERO", arg: "FIM" },
        { comando: "IF_NEG", arg: "PULA" },
        { comando: "PRINT" },
        { comando: "RIGHT" },
        { comando: "JUMP", arg: "COMECO" },
        { comando: "END" },
      ],
      { FIM: 6, PULA: 4, COMECO: 0 },
    );

    while (
      vm.getEstado().status !== "FINALIZADA" &&
      vm.getEstado().status !== "ERRO"
    ) {
      vm.passo();
    }

    const estado = vm.getEstado();
    expect(estado.fita).toEqual([0, 0, 0, 0, 0, 0]);
    expect(estado.out).toEqual([4, 7, 1]);
    expect(estado.passo).toBe(31);
    expect(estado.pc).toBe(6);
    expect(estado.ponteiro).toBe(5);
    expect(estado.registrador).toBe(0);
    expect(estado.status).toBe("FINALIZADA");
  });
});
