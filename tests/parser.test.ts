import { describe, it, expect } from "vitest";
import { tokenizador } from "../src/core/lexer";
import { parser } from "../src/core/parser";

function parsear(codigo: string) {
  const resultadoLexer = tokenizador(codigo);
  if (!resultadoLexer.sucesso) {
    throw new Error("Erro léxico");
  }
  return parser(resultadoLexer.tokens);
}

describe("happy day com programas válidos", () => {
  it("instrução simples deve ser válida", () => {
    const resultado = parsear("READ");

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.instrucoes).toEqual([{ comando: "READ", linha: 1 }]);
      expect(resultado.rotulos).toEqual({});
    }
  });

  it("múltiplas instruções na mesma linha deve ser válida", () => {
    const resultado = parsear("READ; INC; PRINT");

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.instrucoes).toEqual([
        { comando: "READ", linha: 1 },
        { comando: "INC", linha: 1 },
        { comando: "PRINT", linha: 1 },
      ]);
      expect(resultado.rotulos).toEqual({});
    }
  });

  it("rótulo na mesma linha de comando deve ser válida", () => {
    const resultado = parsear("inicio: READ");

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.instrucoes).toEqual([{ comando: "READ", linha: 1 }]);
      expect(resultado.rotulos).toEqual({ inicio: 0 });
    }
  });

  it("rótulo em linha separada do comando deve ser válida", () => {
    const resultado = parsear("inicio:\nREAD");

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.instrucoes).toEqual([{ comando: "READ", linha: 2 }]);
      expect(resultado.rotulos).toEqual({ inicio: 0 });
    }
  });

  it("múltiplos rótulos na mesma linha deve ser válido", () => {
    const resultado = parsear("a: b: c: READ");

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.instrucoes).toEqual([{ comando: "READ", linha: 1 }]);
      expect(resultado.rotulos).toEqual({ a: 0, b: 0, c: 0 });
    }
  });

  it("múltiplos rótulos em linhas diferentes deve ser válido", () => {
    const resultado = parsear("a:\nb:\nc:\nREAD");

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.instrucoes).toEqual([{ comando: "READ", linha: 4 }]);
      expect(resultado.rotulos).toEqual({ a: 0, b: 0, c: 0 });
    }
  });

  it("palavras reservadas do JS deve ser rótulo válido", () => {
    const resultado = parsear("constructor: READ\nJUMP constructor");

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.instrucoes).toEqual([
        { comando: "READ", linha: 1 },
        { comando: "JUMP", arg: "constructor", linha: 2 },
      ]);
      expect(resultado.rotulos).toEqual({ constructor: 0 });
    }
  });

  it("programa completo em várias linhas deve ser válido", () => {
    const resultado = parsear(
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
});

describe("casos de borda", () => {
  it("programa vazio deve ser válido", () => {
    const resultado = parsear("");

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.instrucoes).toEqual([]);
      expect(resultado.rotulos).toEqual({});
    }
  });

  it("programa com quebra de linha e em branco deve ser válido", () => {
    const resultado = parsear("\n    \n  \t  \n \r\n");

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.instrucoes).toEqual([]);
      expect(resultado.rotulos).toEqual({});
    }
  });

  it("rótulo no final sem instrução deve ser válido", () => {
    const resultado = parsear("READ\nfim:");

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.instrucoes).toEqual([{ comando: "READ", linha: 1 }]);
      expect(resultado.rotulos).toEqual({ fim: 1 });
    }
  });
});

describe("erros sintáticos", () => {
  it("rótulo sem dois pontos não deve ser válido", () => {
    const resultado = parsear("inicio READ");

    expect(resultado.sucesso).toBe(false);
    if (!resultado.sucesso) {
      expect(resultado.erros).toEqual([
        {
          tipo: "SINTÁTICO",
          linha: 1,
          mensagem: "Esperado ':' após o rótulo 'inicio'",
        },
      ]);
    }
  });

  it("comando único com ponto e vírgula não deve ser válido", () => {
    const resultado = parsear("READ;");

    expect(resultado.sucesso).toBe(false);
    if (!resultado.sucesso) {
      expect(resultado.erros).toEqual([
        {
          tipo: "SINTÁTICO",
          linha: 1,
          mensagem: "Esperado um comando",
        },
      ]);
    }
  });

  it("comando com ponto e vírgula duplo não deve ser válido", () => {
    const resultado = parsear("READ;;INC");

    expect(resultado.sucesso).toBe(false);
    if (!resultado.sucesso) {
      expect(resultado.erros).toEqual([
        {
          tipo: "SINTÁTICO",
          linha: 1,
          mensagem: "Esperado um comando",
        },
      ]);
    }
  });

  it("rótulo após ponto e vírgula não deve ser válido", () => {
    const resultado = parsear("READ; fim: INC");

    expect(resultado.sucesso).toBe(false);
    if (!resultado.sucesso) {
      expect(resultado.erros).toEqual([
        {
          tipo: "SINTÁTICO",
          linha: 1,
          mensagem: "Esperado um comando",
        },
      ]);
    }
  });

  it("JUMP, IF_ZERO e IF_NEG sem rótulos não deve ser válido", () => {
    const resultado = parsear("JUMP\nIF_ZERO\nIF_NEG\nREAD");

    expect(resultado.sucesso).toBe(false);
    if (!resultado.sucesso) {
      expect(resultado.erros).toEqual([
        {
          tipo: "SINTÁTICO",
          linha: 1,
          mensagem: "Esperado um rótulo após 'JUMP'",
        },
        {
          tipo: "SINTÁTICO",
          linha: 2,
          mensagem: "Esperado um rótulo após 'IF_ZERO'",
        },
        {
          tipo: "SINTÁTICO",
          linha: 3,
          mensagem: "Esperado um rótulo após 'IF_NEG'",
        },
      ]);
    }
  });

  it("token sobrando sem ponto e vírgula não deve ser válido", () => {
    const resultado = parsear("READ INC");

    expect(resultado.sucesso).toBe(false);
    if (!resultado.sucesso) {
      expect(resultado.erros).toEqual([
        {
          tipo: "SINTÁTICO",
          linha: 1,
          mensagem: "Token inesperado: 'INC'",
        },
      ]);
    }
  });

  it("linha começando com dois pontos não deve ser válido", () => {
    const resultado = parsear(":READ");

    expect(resultado.sucesso).toBe(false);
    if (!resultado.sucesso) {
      expect(resultado.erros).toEqual([
        {
          tipo: "SINTÁTICO",
          linha: 1,
          mensagem: "Token inesperado: ':'",
        },
      ]);
    }
  });

  it("linha começando com ponto e vírgula não deve ser válido", () => {
    const resultado = parsear(";READ");

    expect(resultado.sucesso).toBe(false);
    if (!resultado.sucesso) {
      expect(resultado.erros).toEqual([
        {
          tipo: "SINTÁTICO",
          linha: 1,
          mensagem: "Token inesperado: ';'",
        },
      ]);
    }
  });
});

describe("erros semânticos", () => {
  it("comandos desconhecidos não deve ser válido", () => {
    const resultado = parsear("ORDENE; EXECUTE");

    expect(resultado.sucesso).toBe(false);
    if (!resultado.sucesso) {
      expect(resultado.erros).toEqual([
        {
          tipo: "SEMÂNTICO",
          linha: 1,
          mensagem: "Comando desconhecido: 'ORDENE'",
        },
        {
          tipo: "SEMÂNTICO",
          linha: 1,
          mensagem: "Comando desconhecido: 'EXECUTE'",
        },
      ]);
    }
  });

  it("rótulos duplicados não deve ser válido", () => {
    const resultado = parsear("inicio: READ\ninicio:INC\ninicio: WRITE");

    expect(resultado.sucesso).toBe(false);
    if (!resultado.sucesso) {
      expect(resultado.erros).toEqual([
        {
          tipo: "SEMÂNTICO",
          linha: 2,
          mensagem: "Rótulo 'inicio' já foi declarado",
        },
        {
          tipo: "SEMÂNTICO",
          linha: 3,
          mensagem: "Rótulo 'inicio' já foi declarado",
        },
      ]);
    }
  });

  it("salto para rótulo inexistente não deve ser válido", () => {
    const resultado = parsear("JUMP inexistente");

    expect(resultado.sucesso).toBe(false);
    if (!resultado.sucesso) {
      expect(resultado.erros).toEqual([
        {
          tipo: "SEMÂNTICO",
          linha: 1,
          mensagem: "Rótulo 'inexistente' não foi declarado",
        },
      ]);
    }
  });
});

describe("recuperação de erros", () => {
  it("vários erros em diversas linhas devem ser capturados", () => {
    const resultado = parsear("inicio READ\nORDENE\nJUMP inexistente");

    expect(resultado.sucesso).toBe(false);
    if (!resultado.sucesso) {
      expect(resultado.erros).toEqual([
        {
          tipo: "SINTÁTICO",
          linha: 1,
          mensagem: "Esperado ':' após o rótulo 'inicio'",
        },
        {
          tipo: "SEMÂNTICO",
          linha: 2,
          mensagem: "Comando desconhecido: 'ORDENE'",
        },
        {
          tipo: "SEMÂNTICO",
          linha: 3,
          mensagem: "Rótulo 'inexistente' não foi declarado",
        },
      ]);
    }
  });

  it("argumento errado entre instruções inválidas não é captado", () => {
    const resultado = parsear("ORDENE x; EXECUTE");

    expect(resultado.sucesso).toBe(false);
    if (!resultado.sucesso) {
      expect(resultado.erros).toEqual([
        {
          tipo: "SEMÂNTICO",
          linha: 1,
          mensagem: "Comando desconhecido: 'ORDENE'",
        },
        {
          tipo: "SEMÂNTICO",
          linha: 1,
          mensagem: "Comando desconhecido: 'EXECUTE'",
        },
      ]);
    }
  });
});
