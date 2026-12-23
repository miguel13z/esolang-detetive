export type Comando =
  | "RIGHT"
  | "LEFT"
  | "READ"
  | "WRITE"
  | "ADD"
  | "SUB"
  | "INC"
  | "DEC"
  | "JUMP"
  | "IF_ZERO"
  | "IF_NEG"
  | "PRINT"
  | "END";

export type Celula = number | null;

export interface Instrucao {
  comando: Comando;
  arg?: string;
  linha?: number;
}

export type Status = "PRONTA" | "RODANDO" | "FINALIZADA" | "ERRO";

export interface EstadoMaquina {
  fita: Celula[];
  ponteiro: number;
  registrador: number;
  pc: number;
  out: number[];
  status: Status;
  passo: number;
  mensagemErro?: Erro;
}

export type TipoErro = "LÉXICO" | "SINTÁTICO" | "SEMÂNTICO" | "RUNTIME";

export interface Erro {
  tipo: TipoErro;
  linha: number;
  mensagem: string;
}

export type TipoToken =
  | "COMANDO"
  | "IDENTIFICADOR"
  | "DOIS_PONTOS"
  | "PONTO_VIRGULA"
  | "QUEBRA_LINHA";

export interface Token {
  tipo: TipoToken;
  lexema: string;
  linha: number;
}

export type ResultadoLexer =
  | { sucesso: true; tokens: Token[] }
  | { sucesso: false; erros: Erro[] };

export type ResultadoParser =
  | {
      sucesso: true;
      instrucoes: Instrucao[];
      rotulos: Record<string, number>;
    }
  | { sucesso: false; erros: Erro[] };

export interface OpcoesCompilacao {
  comandosProibidos?: Set<Comando>;
}

export type ResultadoCompilacao = ResultadoParser;
