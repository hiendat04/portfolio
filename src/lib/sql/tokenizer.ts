/** Lexer for the SQL subset the case-study console accepts. */

export type TokenType =
  | "identifier"
  | "quoted-identifier"
  | "number"
  | "string"
  | "operator"
  | "punct"
  | "keyword"
  | "eof";

export type Token = {
  type: TokenType;
  /** Original text, minus quotes for quoted identifiers and strings. */
  value: string;
  /** Upper-cased value, for keyword comparisons. */
  upper: string;
  start: number;
  end: number;
};

export class SqlError extends Error {
  position: number;
  hint?: string;

  constructor(message: string, position: number, hint?: string) {
    super(message);
    this.name = "SqlError";
    this.position = position;
    this.hint = hint;
  }
}

export const KEYWORDS = new Set([
  "SELECT", "DISTINCT", "FROM", "AS", "JOIN", "INNER", "LEFT", "ON",
  "WHERE", "GROUP", "BY", "HAVING", "ORDER", "ASC", "DESC", "LIMIT", "OFFSET",
  "AND", "OR", "NOT", "IN", "BETWEEN", "LIKE", "IS", "NULL", "TRUE", "FALSE",
]);

const OPERATORS = ["<>", "<=", ">=", "!=", "=", "<", ">", "+", "-", "*", "/", "%", "||"];

function isDigit(ch: string) {
  return ch >= "0" && ch <= "9";
}

function isIdentStart(ch: string) {
  return /[A-Za-z_]/.test(ch);
}

function isIdentPart(ch: string) {
  return /[A-Za-z0-9_]/.test(ch);
}

export function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  function push(type: TokenType, value: string, start: number, end: number) {
    tokens.push({ type, value, upper: value.toUpperCase(), start, end });
  }

  while (i < input.length) {
    const ch = input[i];

    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }

    // -- line comment
    if (ch === "-" && input[i + 1] === "-") {
      while (i < input.length && input[i] !== "\n") i += 1;
      continue;
    }

    // /* block comment */
    if (ch === "/" && input[i + 1] === "*") {
      const start = i;
      i += 2;
      while (i < input.length && !(input[i] === "*" && input[i + 1] === "/")) i += 1;
      if (i >= input.length) throw new SqlError("Unterminated comment", start);
      i += 2;
      continue;
    }

    if (ch === "'") {
      const start = i;
      i += 1;
      let value = "";
      while (i < input.length) {
        if (input[i] === "'") {
          if (input[i + 1] === "'") {
            value += "'";
            i += 2;
            continue;
          }
          break;
        }
        value += input[i];
        i += 1;
      }
      if (i >= input.length) {
        throw new SqlError("Unterminated string literal", start, "Add a closing '");
      }
      i += 1;
      push("string", value, start, i);
      continue;
    }

    if (ch === '"') {
      const start = i;
      i += 1;
      let value = "";
      while (i < input.length && input[i] !== '"') {
        value += input[i];
        i += 1;
      }
      if (i >= input.length) {
        throw new SqlError("Unterminated quoted identifier", start, 'Add a closing "');
      }
      i += 1;
      push("quoted-identifier", value, start, i);
      continue;
    }

    if (isDigit(ch) || (ch === "." && isDigit(input[i + 1] ?? ""))) {
      const start = i;
      while (i < input.length && isDigit(input[i])) i += 1;
      if (input[i] === ".") {
        i += 1;
        while (i < input.length && isDigit(input[i])) i += 1;
      }
      push("number", input.slice(start, i), start, i);
      continue;
    }

    if (isIdentStart(ch)) {
      const start = i;
      while (i < input.length && isIdentPart(input[i])) i += 1;
      const value = input.slice(start, i);
      push(KEYWORDS.has(value.toUpperCase()) ? "keyword" : "identifier", value, start, i);
      continue;
    }

    const operator = OPERATORS.find((op) => input.startsWith(op, i));
    if (operator) {
      push("operator", operator, i, i + operator.length);
      i += operator.length;
      continue;
    }

    if (ch === "(" || ch === ")" || ch === "," || ch === "." || ch === ";") {
      push("punct", ch, i, i + 1);
      i += 1;
      continue;
    }

    throw new SqlError(`Unexpected character ${JSON.stringify(ch)}`, i);
  }

  push("eof", "", input.length, input.length);
  return tokens;
}
