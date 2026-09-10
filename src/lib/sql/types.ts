export type Value = string | number | boolean | null;

export type ColumnType = "number" | "text" | "timestamp";

export type Column = {
  name: string;
  type: ColumnType;
  note?: string;
};

export type Table = {
  name: string;
  /** Which pipeline stage produced this table, in the case study's terms. */
  stage: string;
  description: string;
  columns: Column[];
  rows: Record<string, Value>[];
};

export type Database = Record<string, Table>;
