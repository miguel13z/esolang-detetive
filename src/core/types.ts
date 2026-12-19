export type Comando =
    'RIGHT'     |
    'LEFT'      |
    'READ'      |
    'WRITE'     |
    'ADD'       |
    'SUB'       |
    'INC'       |
    'DEC'       |
    'JUMP'      |
    'IF_ZERO'   |
    'IF_NEG'    |
    'PRINT'     |
    'END';

export type Celula = number | null;

export interface Instrucao {
    comando: Comando;
    arg?: string;
    linha?: number;
}

export type Status = 'PRONTA' | 'RODANDO' | 'FINALIZADA' | 'ERRO';

export interface EstadoMaquina {
    fita: Celula[];
    ponteiro: number;
    registrador: number;
    pc: number;
    out: number[];
    status: Status;
    passo: number;
    mensagemErro?: string;
}