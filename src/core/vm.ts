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
      this.setErro("PC fora dos limites");
      return;
    }

    this.estado.status = "RODANDO";
    this.estado.passo += 1;
    const instrucaoAtual = this.programa[this.estado.pc];
    const handler = this.instrucoes[instrucaoAtual.comando];
    const contexto: ContextoExecucao = {
      estadoAtual: this.estado,
      rotulos: this.rotulos,
      setErro: (msg: string) => this.setErro(msg),
    };

    handler(contexto, instrucaoAtual);
  }

  public getEstado(): EstadoMaquina {
    return this.estado;
  }

  private setErro(mensagem: string): void {
    this.estado.status = "ERRO";
    this.estado.mensagemErro = mensagem;
  }
}
