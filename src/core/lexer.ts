import type { TipoToken, Token, Erro, ResultadoLexer } from "./types";

interface RegraLexica {
  tipo: TipoToken | null;
  regex: RegExp;
}

const REGRAS: RegraLexica[] = [
  { tipo: null, regex: /[ \t]+/y },
  { tipo: null, regex: /#[^\r\n]*/y },
  { tipo: "QUEBRA_LINHA", regex: /\r?\n/y },
  { tipo: "PONTO_VIRGULA", regex: /;/y },
  { tipo: "DOIS_PONTOS", regex: /:/y },
  { tipo: "IDENTIFICADOR", regex: /[a-z][a-z0-9_]*(?![a-zA-Z0-9_])/y },
  { tipo: "COMANDO", regex: /[A-Z][A-Z_]*(?![a-zA-Z0-9_])/y },
];

const REGEX_PALAVRA_INVALIDA = /[a-zA-Z0-9_]+/y;

export function tokenizador(codigoFonte: string): ResultadoLexer {
  const tokens: Token[] = [];
  const erros: Erro[] = [];
  let posicao = 0;
  let linha = 1;

  while (posicao < codigoFonte.length) {
    let encontrou = false;
    for (const regra of REGRAS) {
      regra.regex.lastIndex = posicao;
      const match = regra.regex.exec(codigoFonte);

      if (match !== null) {
        const lexema = match[0];

        if (regra.tipo !== null) {
          tokens.push({ tipo: regra.tipo, lexema, linha });
        }

        if (regra.tipo === "QUEBRA_LINHA") linha++;

        posicao += lexema.length;
        encontrou = true;
        break;
      }
    }

    if (!encontrou) {
      REGEX_PALAVRA_INVALIDA.lastIndex = posicao;
      const matchInvalido = REGEX_PALAVRA_INVALIDA.exec(codigoFonte);
      const invalido = matchInvalido ? matchInvalido[0] : codigoFonte[posicao];

      erros.push({
        tipo: "LÉXICO",
        linha: linha,
        mensagem: `Token inválido: '${invalido}'`,
      });
      posicao += invalido.length;
    }
  }

  if (erros.length > 0) return { sucesso: false, erros };
  return { sucesso: true, tokens };
}
