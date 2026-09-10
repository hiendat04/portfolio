/** Executes a parsed SELECT against the in-memory tables, recording a plan. */

import { SqlError } from "@/lib/sql/tokenizer";
import {
  parse,
  type Expression,
  type OrderItem,
  type SelectStatement,
} from "@/lib/sql/parser";
import type { Database, Value } from "@/lib/sql/types";

type ExecRow = Record<string, Value>;

type Source = { alias: string; columns: string[] };

export type PlanStep = { op: string; detail: string; rows: number };

export type QueryResult = {
  columns: string[];
  types: ("number" | "text" | "boolean" | "null")[];
  rows: Value[][];
  elapsedMs: number;
  plan: PlanStep[];
  scanned: number;
};

const AGGREGATES = new Set(["COUNT", "SUM", "AVG", "MIN", "MAX"]);
const MAX_OUTPUT_ROWS = 500;
/** A cartesian join across these tables would otherwise lock up the tab. */
const MAX_JOIN_ROWS = 200_000;

function key(expression: Expression): string {
  switch (expression.kind) {
    case "literal":
      return `lit:${JSON.stringify(expression.value)}`;
    case "column":
      return `col:${(expression.table ? `${expression.table}.` : "")}${expression.name}`.toLowerCase();
    case "function":
      return `fn:${expression.name}:${expression.distinct}:${expression.star}:${expression.args
        .map(key)
        .join(",")}`;
    case "unary":
      return `un:${expression.op}:${key(expression.operand)}`;
    case "binary":
      return `bin:${expression.op}:${key(expression.left)}:${key(expression.right)}`;
    case "in":
      return `in:${expression.negated}:${key(expression.operand)}:${expression.list.map(key).join(",")}`;
    case "between":
      return `bt:${expression.negated}:${key(expression.operand)}:${key(expression.low)}:${key(expression.high)}`;
    case "is-null":
      return `isnull:${expression.negated}:${key(expression.operand)}`;
  }
}

function label(expression: Expression): string {
  switch (expression.kind) {
    case "literal":
      return expression.value === null ? "NULL" : String(expression.value);
    case "column":
      return expression.table ? `${expression.table}.${expression.name}` : expression.name;
    case "function": {
      const inner = expression.star
        ? "*"
        : `${expression.distinct ? "DISTINCT " : ""}${expression.args.map(label).join(", ")}`;
      return `${expression.name.toLowerCase()}(${inner})`;
    }
    case "unary":
      return expression.op === "-" ? `-${label(expression.operand)}` : `not ${label(expression.operand)}`;
    case "binary":
      return `${label(expression.left)} ${expression.op.toLowerCase()} ${label(expression.right)}`;
    case "in":
      return `${label(expression.operand)} in (...)`;
    case "between":
      return `${label(expression.operand)} between ...`;
    case "is-null":
      return `${label(expression.operand)} is${expression.negated ? " not" : ""} null`;
  }
}

function collectAggregates(expression: Expression, into: Expression[]) {
  if (expression.kind === "function" && AGGREGATES.has(expression.name)) {
    into.push(expression);
    return;
  }
  switch (expression.kind) {
    case "function":
      expression.args.forEach((arg) => collectAggregates(arg, into));
      break;
    case "unary":
      collectAggregates(expression.operand, into);
      break;
    case "binary":
      collectAggregates(expression.left, into);
      collectAggregates(expression.right, into);
      break;
    case "in":
      collectAggregates(expression.operand, into);
      expression.list.forEach((item) => collectAggregates(item, into));
      break;
    case "between":
      collectAggregates(expression.operand, into);
      collectAggregates(expression.low, into);
      collectAggregates(expression.high, into);
      break;
    case "is-null":
      collectAggregates(expression.operand, into);
      break;
    default:
      break;
  }
}

function nearest(name: string, candidates: string[]): string | undefined {
  const lower = name.toLowerCase();
  let best: string | undefined;
  let bestScore = 0;
  for (const candidate of candidates) {
    const other = candidate.toLowerCase();
    let score = 0;
    if (other.startsWith(lower) || lower.startsWith(other)) score = Math.min(other.length, lower.length);
    else if (other.includes(lower) || lower.includes(other)) score = Math.min(other.length, lower.length) - 1;
    if (score > bestScore) {
      bestScore = score;
      best = candidate;
    }
  }
  return bestScore >= 3 ? best : undefined;
}

function toNumber(value: Value, position: number): number | null {
  if (value === null) return null;
  if (typeof value === "number") return value;
  if (typeof value === "boolean") return value ? 1 : 0;
  throw new SqlError(`Cannot do arithmetic on the text value ${JSON.stringify(value)}`, position);
}

function compare(a: Value, b: Value): number {
  if (typeof a === "number" && typeof b === "number") return a - b;
  if (typeof a === "boolean" || typeof b === "boolean") return Number(a) - Number(b);
  return String(a) < String(b) ? -1 : String(a) > String(b) ? 1 : 0;
}

function likeToRegExp(pattern: string): RegExp {
  const escaped = pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`^${escaped.replace(/%/g, ".*").replace(/_/g, ".")}$`, "s");
}

class Evaluator {
  private sources: Source[];
  private aggregateValues?: Map<string, Value>;

  constructor(sources: Source[], aggregateValues?: Map<string, Value>) {
    this.sources = sources;
    this.aggregateValues = aggregateValues;
  }

  resolveColumn(table: string | undefined, name: string, position: number): string {
    const wanted = name.toLowerCase();
    if (table) {
      const source = this.sources.find((s) => s.alias.toLowerCase() === table.toLowerCase());
      if (!source) {
        throw new SqlError(
          `There is no table or alias named "${table}" in this query`,
          position,
          `Available: ${this.sources.map((s) => s.alias).join(", ")}`
        );
      }
      if (!source.columns.some((column) => column.toLowerCase() === wanted)) {
        throw new SqlError(
          `Table "${source.alias}" has no column "${name}"`,
          position,
          nearest(name, source.columns) && `Did you mean ${nearest(name, source.columns)}?`
        );
      }
      return `${source.alias.toLowerCase()}.${wanted}`;
    }

    const matches = this.sources.filter((source) =>
      source.columns.some((column) => column.toLowerCase() === wanted)
    );
    if (matches.length === 0) {
      const all = this.sources.flatMap((source) => source.columns);
      const suggestion = nearest(name, all);
      throw new SqlError(
        `Unknown column "${name}"`,
        position,
        suggestion ? `Did you mean ${suggestion}?` : `Available columns: ${all.join(", ")}`
      );
    }
    if (matches.length > 1) {
      throw new SqlError(
        `Column "${name}" is ambiguous`,
        position,
        `It exists in ${matches.map((m) => m.alias).join(" and ")} -- qualify it, like ${matches[0].alias}.${name}`
      );
    }
    return `${matches[0].alias.toLowerCase()}.${wanted}`;
  }

  evaluate(expression: Expression, row: ExecRow): Value {
    switch (expression.kind) {
      case "literal":
        return expression.value;

      case "column": {
        const path = this.resolveColumn(expression.table, expression.name, expression.start);
        return path in row ? row[path] : null;
      }

      case "function": {
        if (AGGREGATES.has(expression.name)) {
          const found = this.aggregateValues?.get(key(expression));
          if (found === undefined) {
            throw new SqlError(
              `${expression.name}() can only be used with GROUP BY or over the whole result`,
              expression.start
            );
          }
          return found;
        }
        return this.scalar(expression.name, expression, row);
      }

      case "unary": {
        if (expression.op === "NOT") {
          const value = this.evaluate(expression.operand, row);
          return value === null ? null : !truthy(value);
        }
        const value = this.evaluate(expression.operand, row);
        const numeric = toNumber(value, 0);
        return numeric === null ? null : -numeric;
      }

      case "binary":
        return this.binary(expression.op, expression.left, expression.right, row, expression.start);

      case "in": {
        const target = this.evaluate(expression.operand, row);
        if (target === null) return null;
        const matched = expression.list.some((item) => {
          const value = this.evaluate(item, row);
          return value !== null && compare(target, value) === 0;
        });
        return expression.negated ? !matched : matched;
      }

      case "between": {
        const target = this.evaluate(expression.operand, row);
        const low = this.evaluate(expression.low, row);
        const high = this.evaluate(expression.high, row);
        if (target === null || low === null || high === null) return null;
        const inside = compare(target, low) >= 0 && compare(target, high) <= 0;
        return expression.negated ? !inside : inside;
      }

      case "is-null": {
        const value = this.evaluate(expression.operand, row);
        return expression.negated ? value !== null : value === null;
      }
    }
  }

  private scalar(name: string, expression: Expression & { kind: "function" }, row: ExecRow): Value {
    const args = expression.args.map((arg) => this.evaluate(arg, row));
    switch (name) {
      case "ROUND": {
        const value = toNumber(args[0] ?? null, expression.start);
        if (value === null) return null;
        const digits = args.length > 1 ? Number(args[1]) : 0;
        const factor = 10 ** digits;
        return Math.round(value * factor) / factor;
      }
      case "ABS": {
        const value = toNumber(args[0] ?? null, expression.start);
        return value === null ? null : Math.abs(value);
      }
      case "LOWER":
        return args[0] === null || args[0] === undefined ? null : String(args[0]).toLowerCase();
      case "UPPER":
        return args[0] === null || args[0] === undefined ? null : String(args[0]).toUpperCase();
      case "LENGTH":
        return args[0] === null || args[0] === undefined ? null : String(args[0]).length;
      case "COALESCE":
        return args.find((value) => value !== null) ?? null;
      default:
        throw new SqlError(
          `Unknown function ${name}()`,
          expression.start,
          "Supported: count, sum, avg, min, max, round, abs, lower, upper, length, coalesce"
        );
    }
  }

  private binary(
    op: string,
    leftExpr: Expression,
    rightExpr: Expression,
    row: ExecRow,
    position: number
  ): Value {
    if (op === "AND" || op === "OR") {
      const left = this.evaluate(leftExpr, row);
      const right = this.evaluate(rightExpr, row);
      // Three-valued logic, the way a real engine treats NULL.
      if (op === "AND") {
        if (left === false || right === false) return false;
        if (left === null || right === null) return null;
        return truthy(left) && truthy(right);
      }
      if (truthy(left) || truthy(right)) return true;
      if (left === null || right === null) return null;
      return false;
    }

    const left = this.evaluate(leftExpr, row);
    const right = this.evaluate(rightExpr, row);

    if (op === "LIKE") {
      if (left === null || right === null) return null;
      return likeToRegExp(String(right)).test(String(left));
    }
    if (op === "||") {
      if (left === null || right === null) return null;
      return `${left}${right}`;
    }
    if (left === null || right === null) return null;

    switch (op) {
      case "=":
        return compare(left, right) === 0;
      case "!=":
        return compare(left, right) !== 0;
      case "<":
        return compare(left, right) < 0;
      case "<=":
        return compare(left, right) <= 0;
      case ">":
        return compare(left, right) > 0;
      case ">=":
        return compare(left, right) >= 0;
      default:
        break;
    }

    const a = toNumber(left, position);
    const b = toNumber(right, position);
    if (a === null || b === null) return null;
    switch (op) {
      case "+":
        return a + b;
      case "-":
        return a - b;
      case "*":
        return a * b;
      case "/":
        return b === 0 ? null : a / b;
      case "%":
        return b === 0 ? null : a % b;
      default:
        throw new SqlError(`Unsupported operator ${op}`, position);
    }
  }
}

function truthy(value: Value): boolean {
  return value === true || (typeof value === "number" && value !== 0);
}

function aggregate(
  expression: Expression & { kind: "function" },
  rows: ExecRow[],
  evaluator: Evaluator
): Value {
  if (expression.name === "COUNT" && expression.star) return rows.length;

  const arg = expression.args[0];
  if (!arg) {
    throw new SqlError(`${expression.name}() needs a column`, expression.start);
  }

  let values = rows.map((row) => evaluator.evaluate(arg, row)).filter((value) => value !== null);
  if (expression.distinct) {
    values = [...new Map(values.map((value) => [JSON.stringify(value), value])).values()];
  }

  switch (expression.name) {
    case "COUNT":
      return values.length;
    case "MIN":
      return values.length ? values.reduce((a, b) => (compare(a, b) <= 0 ? a : b)) : null;
    case "MAX":
      return values.length ? values.reduce((a, b) => (compare(a, b) >= 0 ? a : b)) : null;
    case "SUM":
    case "AVG": {
      if (!values.length) return null;
      let total = 0;
      for (const value of values) {
        const numeric = toNumber(value, expression.start);
        if (numeric === null) continue;
        total += numeric;
      }
      return expression.name === "SUM" ? total : total / values.length;
    }
    default:
      throw new SqlError(`Unknown aggregate ${expression.name}()`, expression.start);
  }
}

function outputName(item: { alias?: string; expression: Expression }): string {
  if (item.alias) return item.alias;
  if (item.expression.kind === "column") return item.expression.name;
  return label(item.expression);
}

function substituteAliases(
  expression: Expression,
  aliases: Map<string, Expression>
): Expression {
  switch (expression.kind) {
    case "column": {
      if (expression.table) return expression;
      const aliased = aliases.get(expression.name.toLowerCase());
      // Only one level deep: an alias maps to what SELECT already computed.
      return aliased ?? expression;
    }
    case "function":
      return { ...expression, args: expression.args.map((a) => substituteAliases(a, aliases)) };
    case "unary":
      return { ...expression, operand: substituteAliases(expression.operand, aliases) };
    case "binary":
      return {
        ...expression,
        left: substituteAliases(expression.left, aliases),
        right: substituteAliases(expression.right, aliases),
      };
    case "in":
      return {
        ...expression,
        operand: substituteAliases(expression.operand, aliases),
        list: expression.list.map((item) => substituteAliases(item, aliases)),
      };
    case "between":
      return {
        ...expression,
        operand: substituteAliases(expression.operand, aliases),
        low: substituteAliases(expression.low, aliases),
        high: substituteAliases(expression.high, aliases),
      };
    case "is-null":
      return { ...expression, operand: substituteAliases(expression.operand, aliases) };
    default:
      return expression;
  }
}

export function runQuery(sql: string, database: Database): QueryResult {
  const started = performance.now();
  const statement: SelectStatement = parse(sql);
  const plan: PlanStep[] = [];

  function tableFor(name: string, position: number) {
    const found = database[name.toLowerCase()];
    if (!found) {
      const suggestion = nearest(name, Object.keys(database));
      throw new SqlError(
        `There is no table named "${name}"`,
        position,
        suggestion
          ? `Did you mean ${suggestion}?`
          : `Tables: ${Object.keys(database).join(", ")}`
      );
    }
    return found;
  }

  // --- scan
  const base = tableFor(statement.from.name, statement.from.start);
  const baseAlias = statement.from.alias ?? base.name;
  const sources: Source[] = [{ alias: baseAlias, columns: base.columns.map((c) => c.name) }];

  let rows: ExecRow[] = base.rows.map((row) => {
    const out: ExecRow = {};
    for (const column of base.columns) {
      out[`${baseAlias.toLowerCase()}.${column.name.toLowerCase()}`] = row[column.name] ?? null;
    }
    return out;
  });
  let scanned = rows.length;
  plan.push({ op: "scan", detail: base.name, rows: rows.length });

  // --- joins
  for (const join of statement.joins) {
    const table = tableFor(join.table.name, join.table.start);
    const alias = join.table.alias ?? table.name;
    sources.push({ alias, columns: table.columns.map((c) => c.name) });
    scanned += table.rows.length;

    const joinEvaluator = new Evaluator(sources);
    const right: ExecRow[] = table.rows.map((row) => {
      const out: ExecRow = {};
      for (const column of table.columns) {
        out[`${alias.toLowerCase()}.${column.name.toLowerCase()}`] = row[column.name] ?? null;
      }
      return out;
    });

    const joined: ExecRow[] = [];
    const empty: ExecRow = {};
    for (const column of table.columns) {
      empty[`${alias.toLowerCase()}.${column.name.toLowerCase()}`] = null;
    }

    for (const leftRow of rows) {
      let matched = false;
      for (const rightRow of right) {
        const candidate = { ...leftRow, ...rightRow };
        if (truthy(joinEvaluator.evaluate(join.on, candidate))) {
          joined.push(candidate);
          matched = true;
          if (joined.length > MAX_JOIN_ROWS) {
            throw new SqlError(
              `Joining ${table.name} this way produces more than ${MAX_JOIN_ROWS.toLocaleString()} rows`,
              join.table.start,
              "Add a narrower ON condition -- this one matches almost every pair of rows."
            );
          }
        }
      }
      if (!matched && join.type === "left") joined.push({ ...leftRow, ...empty });
    }

    rows = joined;
    plan.push({
      op: join.type === "left" ? "left join" : "join",
      detail: `${table.name} on ${label(join.on)}`,
      rows: rows.length,
    });
  }

  const evaluator = new Evaluator(sources);

  // --- where
  if (statement.where) {
    const before = rows.length;
    rows = rows.filter((row) => truthy(evaluator.evaluate(statement.where!, row)));
    plan.push({
      op: "filter",
      detail: `where ${label(statement.where)} (${before} in)`,
      rows: rows.length,
    });
  }

  // --- expand star items into concrete expressions
  type ResolvedItem = { name: string; expression: Expression };
  const items: ResolvedItem[] = [];
  for (const item of statement.items) {
    if (item.kind === "star") {
      const wanted = item.table
        ? sources.filter((source) => source.alias.toLowerCase() === item.table!.toLowerCase())
        : sources;
      if (item.table && wanted.length === 0) {
        throw new SqlError(`There is no table or alias named "${item.table}"`, statement.from.start);
      }
      for (const source of wanted) {
        for (const column of source.columns) {
          items.push({
            name: column,
            expression: {
              kind: "column",
              table: sources.length > 1 ? source.alias : undefined,
              name: column,
              start: 0,
            },
          });
        }
      }
      continue;
    }
    items.push({ name: outputName(item), expression: item.expression });
  }

  // HAVING and ORDER BY may lean on the names SELECT just introduced.
  const aliases = new Map(items.map((item) => [item.name.toLowerCase(), item.expression]));
  const having = statement.having
    ? substituteAliases(statement.having, aliases)
    : undefined;

  const aggregateExpressions: Expression[] = [];
  for (const item of items) collectAggregates(item.expression, aggregateExpressions);
  if (having) collectAggregates(having, aggregateExpressions);
  for (const order of statement.orderBy) collectAggregates(order.expression, aggregateExpressions);

  const grouped = statement.groupBy.length > 0 || aggregateExpressions.length > 0;
  const groupKeys = new Set(statement.groupBy.map(key));

  function ensureGrouped(expression: Expression) {
    if (groupKeys.has(key(expression))) return;
    if (expression.kind === "function" && AGGREGATES.has(expression.name)) return;
    switch (expression.kind) {
      case "literal":
        return;
      case "column":
        throw new SqlError(
          `Column "${expression.name}" has to appear in GROUP BY or inside an aggregate`,
          expression.start,
          statement.groupBy.length
            ? `Grouped by: ${statement.groupBy.map(label).join(", ")}`
            : "This query aggregates every row into one, so plain columns have nothing to show."
        );
      case "function":
        expression.args.forEach(ensureGrouped);
        return;
      case "unary":
        ensureGrouped(expression.operand);
        return;
      case "binary":
        ensureGrouped(expression.left);
        ensureGrouped(expression.right);
        return;
      case "in":
        ensureGrouped(expression.operand);
        expression.list.forEach(ensureGrouped);
        return;
      case "between":
        ensureGrouped(expression.operand);
        ensureGrouped(expression.low);
        ensureGrouped(expression.high);
        return;
      case "is-null":
        ensureGrouped(expression.operand);
    }
  }

  type OutputRow = { values: Value[]; source: ExecRow; aggregates: Map<string, Value> };
  let output: OutputRow[];

  if (grouped) {
    for (const item of items) ensureGrouped(item.expression);
    if (having) ensureGrouped(having);

    const groups = new Map<string, ExecRow[]>();
    if (statement.groupBy.length === 0) {
      groups.set("", rows);
    } else {
      for (const row of rows) {
        const groupKey = JSON.stringify(
          statement.groupBy.map((expression) => evaluator.evaluate(expression, row))
        );
        const bucket = groups.get(groupKey);
        if (bucket) bucket.push(row);
        else groups.set(groupKey, [row]);
      }
    }

    output = [];
    for (const bucket of groups.values()) {
      const values = new Map<string, Value>();
      for (const expression of aggregateExpressions) {
        values.set(
          key(expression),
          aggregate(expression as Expression & { kind: "function" }, bucket, evaluator)
        );
      }
      const groupEvaluator = new Evaluator(sources, values);
      const representative = bucket[0] ?? {};
      output.push({
        values: items.map((item) => groupEvaluator.evaluate(item.expression, representative)),
        source: representative,
        aggregates: values,
      });
    }

    plan.push({
      op: "aggregate",
      detail: statement.groupBy.length
        ? `group by ${statement.groupBy.map(label).join(", ")}`
        : "whole result",
      rows: output.length,
    });

    if (having) {
      const before = output.length;
      output = output.filter((row) =>
        truthy(new Evaluator(sources, row.aggregates).evaluate(having, row.source))
      );
      plan.push({
        op: "filter",
        detail: `having ${label(having)} (${before} in)`,
        rows: output.length,
      });
    }
  } else {
    output = rows.map((row) => ({
      values: items.map((item) => evaluator.evaluate(item.expression, row)),
      source: row,
      aggregates: new Map(),
    }));
  }

  // --- distinct
  if (statement.distinct) {
    const seen = new Set<string>();
    const deduped: OutputRow[] = [];
    for (const row of output) {
      const signature = JSON.stringify(row.values);
      if (seen.has(signature)) continue;
      seen.add(signature);
      deduped.push(row);
    }
    plan.push({ op: "distinct", detail: `${output.length} in`, rows: deduped.length });
    output = deduped;
  }

  // --- order by
  if (statement.orderBy.length) {
    const aliasIndex = new Map(items.map((item, index) => [item.name.toLowerCase(), index]));

    function sortValue(order: OrderItem, row: OutputRow): Value {
      if (order.expression.kind === "column" && !order.expression.table) {
        const index = aliasIndex.get(order.expression.name.toLowerCase());
        if (index !== undefined) return row.values[index];
      }
      return new Evaluator(sources, row.aggregates).evaluate(order.expression, row.source);
    }

    output = [...output].sort((a, b) => {
      for (const order of statement.orderBy) {
        const left = sortValue(order, a);
        const right = sortValue(order, b);
        if (left === null && right === null) continue;
        if (left === null) return 1;
        if (right === null) return -1;
        const result = compare(left, right);
        if (result !== 0) return order.direction === "desc" ? -result : result;
      }
      return 0;
    });

    plan.push({
      op: "sort",
      detail: statement.orderBy
        .map((order) => `${label(order.expression)} ${order.direction}`)
        .join(", "),
      rows: output.length,
    });
  }

  // --- offset / limit
  if (statement.offset) {
    output = output.slice(statement.offset);
    plan.push({ op: "offset", detail: String(statement.offset), rows: output.length });
  }
  if (statement.limit !== undefined) {
    output = output.slice(0, statement.limit);
    plan.push({ op: "limit", detail: String(statement.limit), rows: output.length });
  }

  const truncated = output.length > MAX_OUTPUT_ROWS;
  const finalRows = truncated ? output.slice(0, MAX_OUTPUT_ROWS) : output;
  if (truncated) {
    plan.push({
      op: "truncate",
      detail: `console shows the first ${MAX_OUTPUT_ROWS}`,
      rows: MAX_OUTPUT_ROWS,
    });
  }

  const types = items.map((_, index) => {
    const sample = finalRows.find((row) => row.values[index] !== null);
    const value = sample?.values[index];
    if (typeof value === "number") return "number" as const;
    if (typeof value === "boolean") return "boolean" as const;
    if (typeof value === "string") return "text" as const;
    return "null" as const;
  });

  return {
    columns: items.map((item) => item.name),
    types,
    rows: finalRows.map((row) => row.values),
    elapsedMs: performance.now() - started,
    plan,
    scanned,
  };
}
