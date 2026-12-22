import { describe, it, expect } from "vitest";
import { tokenizador } from "../src/core/lexer";

describe("happy day com tokens válidos", () => {
  it("comando simples deve ser válido", () => {
    const programa = "READ";

    const resultado = tokenizador(programa);

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.tokens).toEqual([
        { tipo: "COMANDO", lexema: "READ", linha: 1 },
      ]);
    }
  });

  it("comando com _ deve ser válido", () => {
    const programa = "IF_ZERO";

    const resultado = tokenizador(programa);

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.tokens).toEqual([
        { tipo: "COMANDO", lexema: "IF_ZERO", linha: 1 },
      ]);
    }
  });

  it("rótulo simples deve ser válido", () => {
    const programa = "inicio";

    const resultado = tokenizador(programa);

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.tokens).toEqual([
        { tipo: "IDENTIFICADOR", lexema: "inicio", linha: 1 },
      ]);
    }
  });

  it("rótulo com underline e números deve ser válido", () => {
    const programa = "loop_13";

    const resultado = tokenizador(programa);

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.tokens).toEqual([
        { tipo: "IDENTIFICADOR", lexema: "loop_13", linha: 1 },
      ]);
    }
  });

  it("dois pontos deve ser válido", () => {
    const programa = ":";

    const resultado = tokenizador(programa);

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.tokens).toEqual([
        { tipo: "DOIS_PONTOS", lexema: ":", linha: 1 },
      ]);
    }
  });

  it("ponto e vírgula deve ser válido", () => {
    const programa = ";";

    const resultado = tokenizador(programa);

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.tokens).toEqual([
        { tipo: "PONTO_VIRGULA", lexema: ";", linha: 1 },
      ]);
    }
  });

  it("comando com uma letra deve ser válido", () => {
    const programa = "A";

    const resultado = tokenizador(programa);

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.tokens).toEqual([
        { tipo: "COMANDO", lexema: "A", linha: 1 },
      ]);
    }
  });

  it("rótulo com uma letra deve ser válido", () => {
    const programa = "a";

    const resultado = tokenizador(programa);

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.tokens).toEqual([
        { tipo: "IDENTIFICADOR", lexema: "a", linha: 1 },
      ]);
    }
  });

  it("rótulo com dois pontos deve ser válido", () => {
    // rótulos podem ter nomes de comandos, mas não é recomendado
    const programa = "read:";

    const resultado = tokenizador(programa);

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.tokens).toEqual([
        { tipo: "IDENTIFICADOR", lexema: "read", linha: 1 },
        { tipo: "DOIS_PONTOS", lexema: ":", linha: 1 },
      ]);
    }
  });

  it("tokens colados sem espaço deve ser válido", () => {
    const programa = "main:READ;INC";

    const resultado = tokenizador(programa);

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.tokens).toEqual([
        { tipo: "IDENTIFICADOR", lexema: "main", linha: 1 },
        { tipo: "DOIS_PONTOS", lexema: ":", linha: 1 },
        { tipo: "COMANDO", lexema: "READ", linha: 1 },
        { tipo: "PONTO_VIRGULA", lexema: ";", linha: 1 },
        { tipo: "COMANDO", lexema: "INC", linha: 1 },
      ]);
    }
  });

  it("comandos inexistentes devem ser válidos, responsabilidade passada para parser", () => {
    const programa = "ORDENE";

    const resultado = tokenizador(programa);

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.tokens).toEqual([
        { tipo: "COMANDO", lexema: "ORDENE", linha: 1 },
      ]);
    }
  });

  it("programa completo em várias linhas deve ser válido", () => {
    const programa =
      "inicio:\n\tREAD; INC\n\tIF_ZERO fim\n\tPRINT\nfim:\n\tEND";

    const resultado = tokenizador(programa);

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.tokens).toEqual([
        { tipo: "IDENTIFICADOR", lexema: "inicio", linha: 1 },
        { tipo: "DOIS_PONTOS", lexema: ":", linha: 1 },
        { tipo: "QUEBRA_LINHA", lexema: "\n", linha: 1 },
        { tipo: "COMANDO", lexema: "READ", linha: 2 },
        { tipo: "PONTO_VIRGULA", lexema: ";", linha: 2 },
        { tipo: "COMANDO", lexema: "INC", linha: 2 },
        { tipo: "QUEBRA_LINHA", lexema: "\n", linha: 2 },
        { tipo: "COMANDO", lexema: "IF_ZERO", linha: 3 },
        { tipo: "IDENTIFICADOR", lexema: "fim", linha: 3 },
        { tipo: "QUEBRA_LINHA", lexema: "\n", linha: 3 },
        { tipo: "COMANDO", lexema: "PRINT", linha: 4 },
        { tipo: "QUEBRA_LINHA", lexema: "\n", linha: 4 },
        { tipo: "IDENTIFICADOR", lexema: "fim", linha: 5 },
        { tipo: "DOIS_PONTOS", lexema: ":", linha: 5 },
        { tipo: "QUEBRA_LINHA", lexema: "\n", linha: 5 },
        { tipo: "COMANDO", lexema: "END", linha: 6 },
      ]);
    }
  });

  it("chamadas consecutivas do tokenizador devem ser isoladas", () => {
    tokenizador("READ @\nINC");
    const resultado = tokenizador("READ");

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.tokens).toEqual([
        { tipo: "COMANDO", lexema: "READ", linha: 1 },
      ]);
    }
  });
});

describe("entradas ignoradas e quebra de linhas", () => {
  it("entrada vazia deve ser válida", () => {
    const programa = "";

    const resultado = tokenizador(programa);

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.tokens).toEqual([]);
    }
  });

  it("entrada só com espaços em branco deve ser válida", () => {
    const programa = "\t         \t           ";

    const resultado = tokenizador(programa);

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.tokens).toEqual([]);
    }
  });

  it("linha inteira de comentário deve ser válida", () => {
    const programa = "# esse programa deve ignorar essa linha\n";

    const resultado = tokenizador(programa);

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.tokens).toEqual([
        { tipo: "QUEBRA_LINHA", lexema: "\n", linha: 1 },
      ]);
    }
  });

  it("comentário depois de comando deve ser válida", () => {
    const programa = "READ # esse comando le valor da fita";

    const resultado = tokenizador(programa);

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.tokens).toEqual([
        { tipo: "COMANDO", lexema: "READ", linha: 1 },
      ]);
    }
  });

  it("comentário ao final do programa deve ser válida", () => {
    const programa = "READ\n# esse programa le valor da fita";

    const resultado = tokenizador(programa);

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.tokens).toEqual([
        { tipo: "COMANDO", lexema: "READ", linha: 1 },
        { tipo: "QUEBRA_LINHA", lexema: "\n", linha: 1 },
      ]);
    }
  });

  it("comentário entre comando e identificador do programa deve ser válida", () => {
    const programa =
      "IF_ZERO #esse programa deve ser valido, mas é barrado no parser inicio";

    const resultado = tokenizador(programa);

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.tokens).toEqual([
        { tipo: "COMANDO", lexema: "IF_ZERO", linha: 1 },
      ]);
    }
  });

  it("comentário colado a comando deve ser válida", () => {
    const programa = "READ#ISSOEVALIDO";

    const resultado = tokenizador(programa);

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.tokens).toEqual([
        { tipo: "COMANDO", lexema: "READ", linha: 1 },
      ]);
    }
  });

  it("quebra de linha do windows deve ser válida", () => {
    const programa = "READ\r\nINC";

    const resultado = tokenizador(programa);

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.tokens).toEqual([
        { tipo: "COMANDO", lexema: "READ", linha: 1 },
        { tipo: "QUEBRA_LINHA", lexema: "\r\n", linha: 1 },
        { tipo: "COMANDO", lexema: "INC", linha: 2 },
      ]);
    }
  });

  it("espaços horizontais são ignorados e deve ser válida", () => {
    const programa = "IF_ZERO          inicio";

    const resultado = tokenizador(programa);

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.tokens).toEqual([
        { tipo: "COMANDO", lexema: "IF_ZERO", linha: 1 },
        { tipo: "IDENTIFICADOR", lexema: "inicio", linha: 1 },
      ]);
    }
  });

  it("quebra de linhas múltiplas atualizam linha corretamente e deve ser válida", () => {
    const programa = "READ\n\n\nWRITE";

    const resultado = tokenizador(programa);

    expect(resultado.sucesso).toBe(true);
    if (resultado.sucesso) {
      expect(resultado.tokens).toEqual([
        { tipo: "COMANDO", lexema: "READ", linha: 1 },
        { tipo: "QUEBRA_LINHA", lexema: "\n", linha: 1 },
        { tipo: "QUEBRA_LINHA", lexema: "\n", linha: 2 },
        { tipo: "QUEBRA_LINHA", lexema: "\n", linha: 3 },
        { tipo: "COMANDO", lexema: "WRITE", linha: 4 },
      ]);
    }
  });
});

describe("erros léxicos", () => {
  it("símbolos inválidos devem ser barrados pelo lexer", () => {
    const programaInvalido = "IF_ZERO @";

    const resultado = tokenizador(programaInvalido);

    expect(resultado.sucesso).toBe(false);
    if (!resultado.sucesso) {
      expect(resultado.erros).toEqual([
        { tipo: "LÉXICO", linha: 1, mensagem: "Token inválido: '@'" },
      ]);
    }
  });

  it("números soltos devem ser barrados pelo lexer", () => {
    const programaInvalido = "IF_NEG fim\n13";

    const resultado = tokenizador(programaInvalido);

    expect(resultado.sucesso).toBe(false);
    if (!resultado.sucesso) {
      expect(resultado.erros).toEqual([
        { tipo: "LÉXICO", linha: 2, mensagem: "Token inválido: '13'" },
      ]);
    }
  });

  it("palavras misturadas devem ser barrados pelo lexer", () => {
    const programaInvalido = "ReAD";

    const resultado = tokenizador(programaInvalido);

    expect(resultado.sucesso).toBe(false);
    if (!resultado.sucesso) {
      expect(resultado.erros).toEqual([
        { tipo: "LÉXICO", linha: 1, mensagem: "Token inválido: 'ReAD'" },
      ]);
    }
  });

  it("palavras com inicial maiúsculas devem ser barrados pelo lexer", () => {
    const programaInvalido = "Inicio";

    const resultado = tokenizador(programaInvalido);

    expect(resultado.sucesso).toBe(false);
    if (!resultado.sucesso) {
      expect(resultado.erros).toEqual([
        { tipo: "LÉXICO", linha: 1, mensagem: "Token inválido: 'Inicio'" },
      ]);
    }
  });

  it("número no comando deve ser barrado pelo lexer", () => {
    const programaInvalido = "ADD2";

    const resultado = tokenizador(programaInvalido);

    expect(resultado.sucesso).toBe(false);
    if (!resultado.sucesso) {
      expect(resultado.erros).toEqual([
        { tipo: "LÉXICO", linha: 1, mensagem: "Token inválido: 'ADD2'" },
      ]);
    }
  });

  it("palavra começando com underline deve ser barrado pelo lexer", () => {
    const programaInvalido = "READ _inicio";

    const resultado = tokenizador(programaInvalido);

    expect(resultado.sucesso).toBe(false);
    if (!resultado.sucesso) {
      expect(resultado.erros).toEqual([
        { tipo: "LÉXICO", linha: 1, mensagem: "Token inválido: '_inicio'" },
      ]);
    }
  });

  it("erros em várias linhas devem ser identificados", () => {
    const programaInvalido = "READ @\nINC\nADD2 !";

    const resultado = tokenizador(programaInvalido);

    expect(resultado.sucesso).toBe(false);
    if (!resultado.sucesso) {
      expect(resultado.erros).toEqual([
        { tipo: "LÉXICO", linha: 1, mensagem: "Token inválido: '@'" },
        { tipo: "LÉXICO", linha: 3, mensagem: "Token inválido: 'ADD2'" },
        { tipo: "LÉXICO", linha: 3, mensagem: "Token inválido: '!'" },
      ]);
    }
  });
});
