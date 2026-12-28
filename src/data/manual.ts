import type { Comando } from "../core/types";

export type CategoriaManual =
  | "Movimento"
  | "Memória"
  | "Aritmética"
  | "Controle"
  | "Sistema";

export interface InstrucaoManual {
  comando: Comando;
  categoria: CategoriaManual;
  argumento?: string;
  descricao: string;
  zeraCelula?: boolean;
}

export const CATEGORIAS: CategoriaManual[] = [
  "Movimento",
  "Memória",
  "Aritmética",
  "Controle",
  "Sistema",
];

export const INSTRUCOES_MANUAL: InstrucaoManual[] = [
  {
    categoria: "Movimento",
    comando: "RIGHT",
    descricao: "Avança o ponteiro 1 célula na fita",
  },
  {
    categoria: "Movimento",
    comando: "LEFT",
    descricao: "Recua o ponteiro 1 célula na fita",
  },
  {
    categoria: "Memória",
    comando: "READ",
    descricao: "Move o valor da célula atual para o REG e zera a célula",
    zeraCelula: true,
  },
  {
    categoria: "Memória",
    comando: "WRITE",
    descricao: "Copia o valor do REG para a célula atual mantendo o REG",
  },
  {
    categoria: "Aritmética",
    comando: "ADD",
    descricao: "Soma o valor da célula atual ao REG e zera a célula",
    zeraCelula: true,
  },
  {
    categoria: "Aritmética",
    comando: "SUB",
    descricao: "Subtrai o valor da célula atual do REG e zera a célula",
    zeraCelula: true,
  },
  {
    categoria: "Aritmética",
    comando: "INC",
    descricao: "Soma 1 direto no REG",
  },
  {
    categoria: "Aritmética",
    comando: "DEC",
    descricao: "Subtrai 1 direto no REG",
  },
  {
    categoria: "Controle",
    comando: "JUMP",
    descricao: "Pula a execução diretamente para a posição do rótulo",
    argumento: "<rótulo>",
  },
  {
    categoria: "Controle",
    comando: "IF_ZERO",
    descricao: "Pula para o rótulo apenas se REG = 0",
    argumento: "<rótulo>",
  },
  {
    categoria: "Controle",
    comando: "IF_NEG",
    descricao: "Pula para o rótulo apenas se REG < 0",
    argumento: "<rótulo>",
  },
  {
    categoria: "Sistema",
    comando: "PRINT",
    descricao: "Envia o valor atual do REG para a saída",
  },
  {
    categoria: "Sistema",
    comando: "END",
    descricao: "Encerra o programa com sucesso",
  },
];
