import type {
  Token,
  TipoToken,
  Comando,
  Instrucao,
  Erro,
  ResultadoParser,
} from "./types";
import { INSTRUCOES_DEFAULT } from "./instrucoes";

const COMANDOS_ARGUMENTO = new Set<string>(["JUMP", "IF_ZERO", "IF_NEG"]);

export function parser(tokens: Token[]): ResultadoParser {
  const instrucoes: Instrucao[] = [];
  const rotulos: Record<string, number> = {};
  const erros: Erro[] = [];
  let posicao = 0;

  function peek() {
    return tokens[posicao];
  }

  function next() {
    const tokenAtual = peek();
    if (posicao < tokens.length) posicao++;
    return tokenAtual;
  }

  function check(tipo: TipoToken) {
    const tokenAtual = peek();
    if (tokenAtual !== undefined && tokenAtual.tipo === tipo) return true;
    return false;
  }

  function expect(tipo: TipoToken, mensagem: string) {
    if (check(tipo)) return next();

    const tokenAtual = peek();
    if (tokenAtual !== undefined)
      erros.push({ tipo: "SINTÁTICO", linha: tokenAtual.linha, mensagem });
    else {
      if (tokens.length > 0)
        erros.push({
          tipo: "SINTÁTICO",
          linha: tokens[tokens.length - 1].linha,
          mensagem,
        });
      else erros.push({ tipo: "SINTÁTICO", linha: 1, mensagem });
    }
    return null;
  }

  function syncLine() {
    while (peek() !== undefined && !check("QUEBRA_LINHA")) next();
  }

  function syncInstrucao() {
    while (
      peek() !== undefined &&
      !check("PONTO_VIRGULA") &&
      !check("QUEBRA_LINHA")
    ) {
      next();
    }
  }

  function parsePrograma() {
    if (peek() === undefined) return;
    parseLinha();
    while (check("QUEBRA_LINHA")) {
      next();
      parseLinha();
    }
  }

  function parseLinha() {
    while (check("IDENTIFICADOR")) {
      const resultado = parseRotulo();
      if (!resultado) {
        syncLine();
        return;
      }
    }

    if (peek() === undefined || check("QUEBRA_LINHA")) return;

    if (check("COMANDO")) {
      parseSeqInstrucoes();
      if (peek() !== undefined && !check("QUEBRA_LINHA")) {
        const tokenAtual = peek();
        erros.push({
          tipo: "SINTÁTICO",
          linha: tokenAtual.linha,
          mensagem: `Token inesperado: '${tokenAtual.lexema}'`,
        });
        syncLine();
      }
    } else {
      const tokenAtual = peek();
      erros.push({
        tipo: "SINTÁTICO",
        linha: tokenAtual.linha,
        mensagem: `Token inesperado: '${tokenAtual.lexema}'`,
      });
      syncLine();
    }
  }

  function parseRotulo() {
    const identificador = next();
    if (
      expect(
        "DOIS_PONTOS",
        `Esperado ':' após o rótulo '${identificador.lexema}'`,
      ) === null
    ) {
      return false;
    }

    if (Object.hasOwn(rotulos, identificador.lexema)) {
      erros.push({
        tipo: "SEMÂNTICO",
        linha: identificador.linha,
        mensagem: `Rótulo '${identificador.lexema}' já foi declarado`,
      });
    } else {
      rotulos[identificador.lexema] = instrucoes.length;
    }

    return true;
  }

  function parseSeqInstrucoes() {
    if (!parseInstrucao()) {
      syncInstrucao()
    }

    while (check("PONTO_VIRGULA")) {
      next();
      if (!parseInstrucao()) {
        syncInstrucao()
      }
    }
  }

  function parseInstrucao() {
    const comando = expect("COMANDO", "Esperado um comando");
    if (comando === null) return false;

    if (!(comando.lexema in INSTRUCOES_DEFAULT)) {
      erros.push({
        tipo: "SEMÂNTICO",
        linha: comando.linha,
        mensagem: `Comando desconhecido: '${comando.lexema}'`,
      });
      return false;
    }

    if (COMANDOS_ARGUMENTO.has(comando.lexema)) {
      const rotulo = expect(
        "IDENTIFICADOR",
        `Esperado um rótulo após '${comando.lexema}'`,
      );
      if (rotulo === null) return false;
      instrucoes.push({
        comando: comando.lexema as Comando,
        arg: rotulo.lexema,
        linha: comando.linha,
      });
    } else {
      instrucoes.push({
        comando: comando.lexema as Comando,
        linha: comando.linha,
      });
    }

    return true;
  }

  parsePrograma();
  for (const instrucao of instrucoes) {
    if (instrucao.arg && !Object.hasOwn(rotulos, instrucao.arg))
      erros.push({
        tipo: "SEMÂNTICO",
        linha: instrucao.linha ?? 1,
        mensagem: `Rótulo '${instrucao.arg}' não foi declarado`,
      });
  }

  if (erros.length > 0) return { sucesso: false, erros };
  return { sucesso: true, instrucoes, rotulos };
}
