/** Recursive-descent parser producing the AST that `execute` walks. */

import { SqlError, tokenize, type Token } from "@/lib/sql/tokenizer";

export type Literal = { kind: "literal"; value: string | number | boolean | null };
export type ColumnRef = { kind: "column"; table?: string; name: string; start: number };
export type FunctionCall = {
  kind: "function";
  name: string;
  distinct: boolean;
  star: boolean;
  args: Expression[];
  start: number;
};
export type Unary = { kind: "unary"; op: "-" | "NOT"; operand: Expression };
export type Binary = { kind: "binary"; op: string; left: Expression; right: Expression; start: number };
export type InList = { kind: "in"; negated: boolean; operand: Expression; list: Expression[] };
export type Between = { kind: "between"; negated: boolean; operand: Expression; low: Expression; high: Expression };
export type IsNull = { kind: "is-null"; negated: boolean; operand: Expression };

export type Expression =
  | Literal
  | ColumnRef
  | FunctionCall
  | Unary
  | Binary
  | InList
  | Between
  | IsNull;

export type SelectItem =
  | { kind: "star"; table?: string }
  | { kind: "expression"; expression: Expression; alias?: string };

export type TableRef = { name: string; alias?: string; start: number };

export type Join = { type: "inner" | "left"; table: TableRef; on: Expression };

export type OrderItem = { expression: Expression; direction: "asc" | "desc" };

export type SelectStatement = {
  distinct: boolean;
  items: SelectItem[];
  from: TableRef;
  joins: Join[];
  where?: Expression;
  groupBy: Expression[];
  having?: Expression;
  orderBy: OrderItem[];
  limit?: number;
  offset?: number;
};

const COMPARISONS = new Set(["=", "!=", "<>", "<", "<=", ">", ">="]);

class Parser {
  private tokens: Token[];
  private pos = 0;

  constructor(sql: string) {
    this.tokens = tokenize(sql);
  }

  private peek(offset = 0): Token {
    return this.tokens[Math.min(this.pos + offset, this.tokens.length - 1)];
  }

  private next(): Token {
    const token = this.peek();
    if (token.type !== "eof") this.pos += 1;
    return token;
  }

  private at(upper: string): boolean {
    const token = this.peek();
    return token.type !== "eof" && token.upper === upper;
  }

  private accept(upper: string): boolean {
    if (!this.at(upper)) return false;
    this.pos += 1;
    return true;
  }

  private expect(upper: string, what = upper): Token {
    if (!this.at(upper)) {
      const token = this.peek();
      const found = token.type === "eof" ? "end of query" : `"${token.value}"`;
      throw new SqlError(`Expected ${what} but found ${found}`, token.start);
    }
    return this.next();
  }

  private identifier(what: string): { name: string; start: number } {
    const token = this.peek();
    if (token.type === "identifier" || token.type === "quoted-identifier") {
      this.pos += 1;
      return { name: token.value, start: token.start };
    }
    const found = token.type === "eof" ? "end of query" : `"${token.value}"`;
    throw new SqlError(`Expected ${what} but found ${found}`, token.start);
  }

  parse(): SelectStatement {
    const statement = this.parseSelect();
    this.accept(";");
    const token = this.peek();
    if (token.type !== "eof") {
      throw new SqlError(
        `Unexpected "${token.value}" after the end of the query`,
        token.start,
        "This console runs one SELECT at a time."
      );
    }
    return statement;
  }

  private parseSelect(): SelectStatement {
    const first = this.peek();
    if (!this.at("SELECT")) {
      throw new SqlError(
        "Queries have to start with SELECT",
        first.start,
        "This console is read-only -- no INSERT, UPDATE or DELETE."
      );
    }
    this.next();

    const distinct = this.accept("DISTINCT");
    const items = this.parseSelectItems();
    this.expect("FROM");
    const from = this.parseTableRef();

    const joins: Join[] = [];
    for (;;) {
      const isLeft = this.at("LEFT");
      if (!isLeft && !this.at("INNER") && !this.at("JOIN")) break;
      if (isLeft) this.next();
      else this.accept("INNER");
      this.expect("JOIN");
      const table = this.parseTableRef();
      this.expect("ON");
      joins.push({ type: isLeft ? "left" : "inner", table, on: this.parseExpression() });
    }

    const where = this.accept("WHERE") ? this.parseExpression() : undefined;

    const groupBy: Expression[] = [];
    if (this.accept("GROUP")) {
      this.expect("BY");
      do {
        groupBy.push(this.parseExpression());
      } while (this.accept(","));
    }

    const having = this.accept("HAVING") ? this.parseExpression() : undefined;

    const orderBy: OrderItem[] = [];
    if (this.accept("ORDER")) {
      this.expect("BY");
      do {
        const expression = this.parseExpression();
        let direction: "asc" | "desc" = "asc";
        if (this.accept("DESC")) direction = "desc";
        else this.accept("ASC");
        orderBy.push({ expression, direction });
      } while (this.accept(","));
    }

    let limit: number | undefined;
    let offset: number | undefined;
    if (this.accept("LIMIT")) limit = this.parseInteger("a row count after LIMIT");
    if (this.accept("OFFSET")) offset = this.parseInteger("a row count after OFFSET");

    return { distinct, items, from, joins, where, groupBy, having, orderBy, limit, offset };
  }

  private parseInteger(what: string): number {
    const token = this.peek();
    if (token.type !== "number") {
      throw new SqlError(`Expected ${what}`, token.start);
    }
    this.pos += 1;
    const value = Number(token.value);
    if (!Number.isInteger(value) || value < 0) {
      throw new SqlError(`Expected ${what}`, token.start);
    }
    return value;
  }

  private parseSelectItems(): SelectItem[] {
    const items: SelectItem[] = [];
    do {
      if (this.peek().value === "*") {
        this.next();
        items.push({ kind: "star" });
        continue;
      }
      // table.*
      const token = this.peek();
      if (
        (token.type === "identifier" || token.type === "quoted-identifier") &&
        this.peek(1).value === "." &&
        this.peek(2).value === "*"
      ) {
        this.pos += 3;
        items.push({ kind: "star", table: token.value });
        continue;
      }

      const expression = this.parseExpression();
      let alias: string | undefined;
      if (this.accept("AS")) {
        alias = this.identifier("an alias after AS").name;
      } else {
        const ahead = this.peek();
        if (ahead.type === "identifier" || ahead.type === "quoted-identifier") {
          this.pos += 1;
          alias = ahead.value;
        }
      }
      items.push({ kind: "expression", expression, alias });
    } while (this.accept(","));
    return items;
  }

  private parseTableRef(): TableRef {
    const { name, start } = this.identifier("a table name");
    let alias: string | undefined;
    if (this.accept("AS")) {
      alias = this.identifier("an alias after AS").name;
    } else {
      const ahead = this.peek();
      if (ahead.type === "identifier" || ahead.type === "quoted-identifier") {
        this.pos += 1;
        alias = ahead.value;
      }
    }
    return { name, alias, start };
  }

  parseExpression(): Expression {
    return this.parseOr();
  }

  private parseOr(): Expression {
    let left = this.parseAnd();
    while (this.at("OR")) {
      const token = this.next();
      left = { kind: "binary", op: "OR", left, right: this.parseAnd(), start: token.start };
    }
    return left;
  }

  private parseAnd(): Expression {
    let left = this.parseNot();
    while (this.at("AND")) {
      const token = this.next();
      left = { kind: "binary", op: "AND", left, right: this.parseNot(), start: token.start };
    }
    return left;
  }

  private parseNot(): Expression {
    if (this.at("NOT")) {
      this.next();
      return { kind: "unary", op: "NOT", operand: this.parseNot() };
    }
    return this.parseComparison();
  }

  private parseComparison(): Expression {
    const operand = this.parseAdditive();

    if (this.at("IS")) {
      this.next();
      const negated = this.accept("NOT");
      this.expect("NULL");
      return { kind: "is-null", negated, operand };
    }

    const negated = this.accept("NOT");

    if (this.at("IN")) {
      this.next();
      this.expect("(", "( after IN");
      const list: Expression[] = [];
      if (!this.at(")")) {
        do {
          list.push(this.parseExpression());
        } while (this.accept(","));
      }
      this.expect(")", ") to close the IN list");
      return { kind: "in", negated, operand, list };
    }

    if (this.at("BETWEEN")) {
      this.next();
      const low = this.parseAdditive();
      this.expect("AND", "AND in the BETWEEN range");
      const high = this.parseAdditive();
      return { kind: "between", negated, operand, low, high };
    }

    if (this.at("LIKE")) {
      const token = this.next();
      const right = this.parseAdditive();
      const like: Expression = { kind: "binary", op: "LIKE", left: operand, right, start: token.start };
      return negated ? { kind: "unary", op: "NOT", operand: like } : like;
    }

    if (negated) {
      throw new SqlError("Expected IN, BETWEEN or LIKE after NOT", this.peek().start);
    }

    const token = this.peek();
    if (token.type === "operator" && COMPARISONS.has(token.value)) {
      this.next();
      const op = token.value === "<>" ? "!=" : token.value;
      return { kind: "binary", op, left: operand, right: this.parseAdditive(), start: token.start };
    }

    return operand;
  }

  private parseAdditive(): Expression {
    let left = this.parseMultiplicative();
    for (;;) {
      const token = this.peek();
      if (token.type === "operator" && (token.value === "+" || token.value === "-" || token.value === "||")) {
        this.next();
        left = {
          kind: "binary",
          op: token.value,
          left,
          right: this.parseMultiplicative(),
          start: token.start,
        };
        continue;
      }
      return left;
    }
  }

  private parseMultiplicative(): Expression {
    let left = this.parseUnary();
    for (;;) {
      const token = this.peek();
      if (token.type === "operator" && (token.value === "*" || token.value === "/" || token.value === "%")) {
        this.next();
        left = { kind: "binary", op: token.value, left, right: this.parseUnary(), start: token.start };
        continue;
      }
      return left;
    }
  }

  private parseUnary(): Expression {
    const token = this.peek();
    if (token.type === "operator" && token.value === "-") {
      this.next();
      return { kind: "unary", op: "-", operand: this.parseUnary() };
    }
    return this.parsePrimary();
  }

  private parsePrimary(): Expression {
    const token = this.peek();

    if (token.type === "number") {
      this.next();
      return { kind: "literal", value: Number(token.value) };
    }
    if (token.type === "string") {
      this.next();
      return { kind: "literal", value: token.value };
    }
    if (this.at("TRUE")) {
      this.next();
      return { kind: "literal", value: true };
    }
    if (this.at("FALSE")) {
      this.next();
      return { kind: "literal", value: false };
    }
    if (this.at("NULL")) {
      this.next();
      return { kind: "literal", value: null };
    }
    if (token.value === "(") {
      this.next();
      const expression = this.parseExpression();
      this.expect(")", ") to close the group");
      return expression;
    }

    if (token.type === "identifier" || token.type === "quoted-identifier") {
      // function call
      if (this.peek(1).value === "(") {
        this.pos += 2;
        const name = token.value.toUpperCase();
        let distinct = false;
        let star = false;
        const args: Expression[] = [];
        if (this.peek().value === "*") {
          this.next();
          star = true;
        } else if (!this.at(")")) {
          distinct = this.accept("DISTINCT");
          do {
            args.push(this.parseExpression());
          } while (this.accept(","));
        }
        this.expect(")", `) to close ${name}(`);
        return { kind: "function", name, distinct, star, args, start: token.start };
      }

      // table.column
      if (this.peek(1).value === "." ) {
        const table = token.value;
        this.pos += 2;
        const column = this.identifier("a column name after the dot");
        return { kind: "column", table, name: column.name, start: token.start };
      }

      this.next();
      return { kind: "column", name: token.value, start: token.start };
    }

    const found = token.type === "eof" ? "end of query" : `"${token.value}"`;
    throw new SqlError(`Expected a value but found ${found}`, token.start);
  }
}

export function parse(sql: string): SelectStatement {
  return new Parser(sql).parse();
}
