import type { Celula, Comando, EstadoMaquina, Instrucao } from "./types";
import {
  INSTRUCOES_DEFAULT,
  type HandlerInstrucao,
  type ContextoExecucao,
} from "./instrucoes";

export class MaquinaVirtual {
  private estado: EstadoMaquina;
  private programa: Instrucao[];
  private rotulos: Record<string, number>;
  private instrucoes: Record<Comando, HandlerInstrucao>;

  constructor(
    fita: Celula[],
    programa: Instrucao[],
    rotulos: Record<string, number>,
    instrucoes: Record<Comando, HandlerInstrucao> = INSTRUCOES_DEFAULT,
  ) {
    this.estado = {
      fita: [...fita],
      ponteiro: 0,
      registrador: 0,
      pc: 0,
      out: [],
      status: "PRONTA",
      passo: 0,
    };
    this.programa = programa;
    this.rotulos = rotulos;
    this.instrucoes = instrucoes;
  }

  public passo(): void {
    if (this.estado.status === "ERRO" || this.estado.status === "FINALIZADA") {
      return;
    }

    if (this.estado.pc >= this.programa.length || this.estado.pc < 0) {
      let linha;
      if (this.programa.length > 0) {
        linha = this.programa[this.programa.length - 1].linha ?? 1;
      } else {
        linha = 1;
      }

      this.setErro("PC fora dos limites", linha);
      return;
    }

    this.estado.status = "RODANDO";
    this.estado.passo += 1;
    const instrucaoAtual = this.programa[this.estado.pc];
    const handler = this.instrucoes[instrucaoAtual.comando];
    const contexto: ContextoExecucao = {
      estadoAtual: this.estado,
      rotulos: this.rotulos,
      setErro: (msg: string) => this.setErro(msg, instrucaoAtual.linha ?? 1),
    };

    handler(contexto, instrucaoAtual);
  }

  public getEstado(): EstadoMaquina {
    return structuredClone(this.estado);
  }

  public restaurarEstado(novoEstado: EstadoMaquina) {
    this.estado = structuredClone(novoEstado);
  }

  private setErro(mensagem: string, linha: number): void {
    this.estado.status = "ERRO";
    this.estado.mensagemErro = { tipo: "RUNTIME", linha, mensagem };
  }
}
