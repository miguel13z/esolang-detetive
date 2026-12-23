import { tokenizador } from "./lexer";
import { parser } from "./parser";
import type {
  Celula,
  Erro,
  EstadoMaquina,
  Instrucao,
  OpcoesCompilacao,
  ResultadoCompilacao,
} from "./types";
import { MaquinaVirtual } from "./vm";

export function compilar(
  codigo: string,
  opcoes?: OpcoesCompilacao,
): ResultadoCompilacao {
  const resultadoLexer = tokenizador(codigo);
  if (!resultadoLexer.sucesso) {
    return resultadoLexer;
  }

  const resultadoParser = parser(resultadoLexer.tokens);
  if (!resultadoParser.sucesso) {
    return resultadoParser;
  }

  if (opcoes?.comandosProibidos) {
    const erros: Erro[] = [];
    for (const instrucao of resultadoParser.instrucoes) {
      if (opcoes.comandosProibidos.has(instrucao.comando)) {
        erros.push({
          tipo: "SEMÂNTICO",
          linha: instrucao.linha ?? 1,
          mensagem: `Comando proibido: '${instrucao.comando}'`,
        });
      }
    }

    if (erros.length > 0) {
      return { sucesso: false, erros };
    }
  }

  return resultadoParser;
}

export class Engine {
  private fitaInicial: Celula[];
  private vm: MaquinaVirtual;
  private historico: EstadoMaquina[];
  private instrucoes: Instrucao[];
  private rotulos: Record<string, number>;
  private maxPassos: number;

  constructor(
    fitaInicial: Celula[],
    instrucoes: Instrucao[],
    rotulos: Record<string, number>,
    maxPassos?: number,
  ) {
    this.fitaInicial = [...fitaInicial];
    this.vm = new MaquinaVirtual(fitaInicial, instrucoes, rotulos);
    this.historico = [];
    this.instrucoes = instrucoes;
    this.rotulos = rotulos;
    this.maxPassos = maxPassos ?? 1000;
  }

  public getEstado() {
    return this.vm.getEstado();
  }

  public getLinhaAtual() {
    const pc = this.vm.getEstado().pc;
    return this.instrucoes[pc]?.linha ?? null;
  }

  public passo() {
    const estadoAnterior = this.vm.getEstado();
    if (
      estadoAnterior.status === "FINALIZADA" ||
      estadoAnterior.status === "ERRO"
    ) {
      return;
    }

    this.historico.push(estadoAnterior);
    this.vm.passo();

    const estadoAtual = this.vm.getEstado();
    if (
      estadoAtual.status === "RODANDO" &&
      estadoAtual.passo >= this.maxPassos
    ) {
      estadoAtual.status = "ERRO";
      estadoAtual.mensagemErro = {
        tipo: "RUNTIME",
        linha: this.getLinhaAtual() ?? 1,
        mensagem: "Limite de passos excedido",
      };
      this.vm.restaurarEstado(estadoAtual);
    }
  }

  public voltarPasso() {
    const ultimoEstado = this.historico.pop();
    if (!ultimoEstado) {
      return;
    }
    this.vm.restaurarEstado(ultimoEstado);
  }

  public executarTudo() {
    let status = this.vm.getEstado().status;
    while (status === "PRONTA" || status === "RODANDO") {
      this.passo();
      status = this.vm.getEstado().status;
    }
  }

  public resetar() {
    this.historico = [];
    this.vm = new MaquinaVirtual(
      this.fitaInicial,
      this.instrucoes,
      this.rotulos,
    );
  }
}
