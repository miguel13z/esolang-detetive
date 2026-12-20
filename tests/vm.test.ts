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
    expect(estado.mensagemErro).toBe("PC fora dos limites");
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
