"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { runQuery, type QueryResult } from "@/lib/sql/execute";
import { database, presets, schema } from "@/lib/sql/dataset";
import { SqlError, tokenize } from "@/lib/sql/tokenizer";
import type { Value } from "@/lib/sql/types";

type Failure = { message: string; position: number; hint?: string };

type Outcome = { result: QueryResult | null; failure: Failure | null };

function execute(query: string): Outcome {
  try {
    return { result: runQuery(query, database), failure: null };
  } catch (error) {
    return {
      result: null,
      failure:
        error instanceof SqlError
          ? { message: error.message, position: error.position, hint: error.hint }
          : { message: error instanceof Error ? error.message : "Query failed", position: 0 },
    };
  }
}

const subscribeNever = () => () => {};

const TOKEN_CLASS: Record<string, string> = {
  keyword: "text-accent",
  string: "text-signal",
  number: "text-fg",
  "quoted-identifier": "text-signal",
  operator: "text-muted",
  punct: "text-muted",
  identifier: "text-fg",
};

/** Reuses the query lexer to colour the editor, so both agree on what a keyword is. */
function highlight(sql: string) {
  let tokens;
  try {
    tokens = tokenize(sql);
  } catch {
    return [<span key="plain">{sql}</span>];
  }

  const parts = [];
  let cursor = 0;
  for (const token of tokens) {
    if (token.type === "eof") break;
    if (token.start > cursor) {
      const gap = sql.slice(cursor, token.start);
      // Whatever the lexer skipped is whitespace or a comment.
      parts.push(
        <span key={`gap-${cursor}`} className={gap.trim() ? "italic text-muted" : undefined}>
          {gap}
        </span>
      );
    }
    parts.push(
      <span key={`tok-${token.start}`} className={TOKEN_CLASS[token.type] ?? "text-fg"}>
        {sql.slice(token.start, token.end)}
      </span>
    );
    cursor = token.end;
  }
  if (cursor < sql.length) parts.push(<span key="tail">{sql.slice(cursor)}</span>);
  return parts;
}

function lineAndColumn(sql: string, position: number) {
  const before = sql.slice(0, position);
  const line = before.split("\n").length;
  const column = position - (before.lastIndexOf("\n") + 1) + 1;
  return { line, column };
}

function formatValue(value: Value) {
  if (value === null) return "NULL";
  if (typeof value === "number") {
    return Number.isInteger(value) ? value.toLocaleString() : value.toFixed(2);
  }
  return String(value);
}

export function SqlConsole() {
  const [sql, setSql] = useState(presets[0].sql);
  const [note, setNote] = useState<string | null>(presets[0].note);
  // The first preset runs during render, so the rows are in the HTML the
  // server sends -- the console is readable before any JavaScript arrives.
  const [outcome, setOutcome] = useState<Outcome>(() => execute(presets[0].sql));
  const [showPlan, setShowPlan] = useState(false);
  const [showSchema, setShowSchema] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Timings are the one part that cannot match between server and client.
  const hydrated = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false
  );

  const { result, failure } = outcome;

  const run = useCallback((query: string) => {
    setOutcome(execute(query));
  }, []);

  // Keep the editor tall enough for the query it holds.
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.max(el.scrollHeight, 132)}px`;
  }, [sql]);

  const totals = useMemo(
    () => schema.reduce((sum, table) => sum + table.rows.length, 0),
    []
  );

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      run(sql);
    }
  }

  function loadPreset(preset: (typeof presets)[number]) {
    setSql(preset.sql);
    setNote(preset.note);
    run(preset.sql);
  }

  const caret = failure ? lineAndColumn(sql, failure.position) : null;

  return (
    <section id="query" className="scroll-mt-24">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="text-lg font-semibold text-fg">Query the lakehouse</h2>
        <p className="text-xs text-muted">
          {totals.toLocaleString()} rows · runs in your browser
        </p>
      </div>
      <p className="mt-3 leading-relaxed text-muted">
        The whole point of putting Iceberg on top of these pipelines was being
        able to interrogate the output with plain SQL instead of hunting
        through Parquet by hand. So here it is: a sample of the same tables,
        and a SQL engine I wrote for this page. Bronze still carries its
        duplicates, Silver is deduplicated, and the five-minute windows are the
        ones the fraud rules actually read. Run anything you like.
      </p>

      <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex gap-2 overflow-x-auto border-b border-border px-3 py-2.5 sm:flex-wrap sm:overflow-x-visible">
          {presets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => loadPreset(preset)}
              className={`shrink-0 rounded-full border px-3 py-1 text-xs transition-colors ${
                sql === preset.sql
                  ? "border-accent text-accent"
                  : "border-border text-muted hover:border-accent hover:text-accent"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <div className="grid font-mono text-[13px] leading-6">
            <pre
              aria-hidden="true"
              className="pointer-events-none col-start-1 row-start-1 overflow-hidden whitespace-pre-wrap break-words px-4 py-3.5"
            >
              {highlight(sql)}
            </pre>
            <textarea
              ref={textareaRef}
              value={sql}
              onChange={(e) => {
                setSql(e.target.value);
                setNote(null);
              }}
              onKeyDown={onKeyDown}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              aria-label="SQL query"
              className="col-start-1 row-start-1 w-full resize-none overflow-hidden whitespace-pre-wrap break-words bg-transparent px-4 py-3.5 text-transparent caret-fg outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-2.5">
          <p className="text-xs text-muted">
            {note ?? "Editing — press ⌘↵ to run"}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSchema((open) => !open)}
              aria-expanded={showSchema}
              className="rounded-full border border-border px-3 py-1 text-xs text-muted transition-colors hover:border-accent hover:text-accent"
            >
              {showSchema ? "Hide schema" : "Schema"}
            </button>
            <button
              type="button"
              onClick={() => run(sql)}
              className="rounded-full bg-accent px-3.5 py-1 text-xs font-medium text-accent-fg transition-opacity hover:opacity-90"
            >
              Run ⌘↵
            </button>
          </div>
        </div>

        {showSchema && (
          <div className="grid gap-px border-t border-border bg-border sm:grid-cols-2">
            {schema.map((table) => (
              <div key={table.name} className="bg-card p-4 sm:last:col-span-2">
                <div className="flex items-baseline gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const next = `SELECT *\nFROM ${table.name}\nLIMIT 20;`;
                      setSql(next);
                      setNote(table.description);
                      run(next);
                    }}
                    className="font-mono text-xs text-accent hover:underline"
                  >
                    {table.name}
                  </button>
                  <span className="text-[10px] uppercase tracking-wide text-muted">
                    {table.stage} · {table.rows.length.toLocaleString()} rows
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">
                  {table.description}
                </p>
                <p className="mt-2 font-mono text-[11px] leading-relaxed text-muted">
                  {table.columns.map((column) => column.name).join(", ")}
                </p>
              </div>
            ))}
          </div>
        )}

        {failure && (
          <div role="alert" className="border-t border-border px-4 py-3">
            <p className="font-mono text-xs text-signal">
              {failure.message}
              {caret && (
                <span className="text-muted">
                  {" "}
                  (line {caret.line}, column {caret.column})
                </span>
              )}
            </p>
            {failure.hint && (
              <p className="mt-1 text-xs text-muted">{failure.hint}</p>
            )}
          </div>
        )}

        {result && !failure && (
          <>
            <div className="max-h-80 overflow-auto border-t border-border">
              <table className="w-full border-collapse text-left font-mono text-xs">
                <thead className="sticky top-0 bg-card">
                  <tr>
                    {result.columns.map((column, i) => (
                      <th
                        key={`${column}-${i}`}
                        scope="col"
                        className={`whitespace-nowrap border-b border-border px-4 py-2 font-medium text-muted ${
                          result.types[i] === "number" ? "text-right" : ""
                        }`}
                      >
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.rows.map((row, rowIndex) => (
                    <tr key={rowIndex} className="even:bg-bg/40">
                      {row.map((value, columnIndex) => (
                        <td
                          key={columnIndex}
                          className={`whitespace-nowrap px-4 py-1.5 tabular-nums ${
                            value === null ? "text-muted/60" : "text-fg"
                          } ${result.types[columnIndex] === "number" ? "text-right" : ""}`}
                        >
                          {formatValue(value)}
                        </td>
                      ))}
                    </tr>
                  ))}
                  {result.rows.length === 0 && (
                    <tr>
                      <td
                        colSpan={Math.max(result.columns.length, 1)}
                        className="px-4 py-6 text-center text-muted"
                      >
                        No rows matched.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-2.5">
              <p aria-live="polite" className="text-xs text-muted">
                <span className="font-medium tabular-nums text-fg">
                  {result.rows.length.toLocaleString()}
                </span>{" "}
                {result.rows.length === 1 ? "row" : "rows"} ·{" "}
                {hydrated && (
                  <>
                    <span className="tabular-nums">
                      {result.elapsedMs.toFixed(1)} ms
                    </span>{" "}
                    ·{" "}
                  </>
                )}
                <span className="tabular-nums">{result.scanned.toLocaleString()}</span> scanned
              </p>
              <button
                type="button"
                onClick={() => setShowPlan((open) => !open)}
                aria-expanded={showPlan}
                className="rounded-full border border-border px-3 py-1 text-xs text-muted transition-colors hover:border-accent hover:text-accent"
              >
                {showPlan ? "Hide plan" : "Explain"}
              </button>
            </div>

            {showPlan && (
              <ol className="border-t border-border px-4 py-3 font-mono text-xs text-muted">
                {result.plan.map((step, index) => (
                  <li
                    key={index}
                    className="flex gap-2 py-0.5"
                    style={{ paddingLeft: index * 10 }}
                  >
                    <span className="text-muted/60">└</span>
                    <span className="text-accent">{step.op}</span>
                    <span className="flex-1 truncate">{step.detail}</span>
                    <span className="tabular-nums text-fg">
                      {step.rows.toLocaleString()} rows
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </>
        )}
      </div>

      <p className="mt-3 text-xs leading-relaxed text-muted">
        The rows are generated in your browser from a fixed seed, not pulled
        from the real cluster — but they carry the same defects the real
        pipeline handles, and the numbers reconcile:{" "}
        <span className="tabular-nums">
          {database["transactions_raw"].rows.length.toLocaleString()}
        </span>{" "}
        raw events, minus{" "}
        <span className="tabular-nums">{database["invalid_events"].rows.length}</span>{" "}
        rejected and{" "}
        <span className="tabular-nums">
          {database["transactions_raw"].rows.length -
            new Set(database["transactions_raw"].rows.map((row) => row.tx_id)).size}
        </span>{" "}
        duplicates, leaves{" "}
        <span className="tabular-nums">
          {database["transactions"].rows.length.toLocaleString()}
        </span>{" "}
        in Silver.
      </p>
    </section>
  );
}
