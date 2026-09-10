/**
 * A sample of the FraudStream lakehouse, generated deterministically in the
 * browser. The tables are shaped like the real Iceberg ones: a raw Bronze
 * topic dump that still carries duplicates and malformed events, the validated
 * Silver table, the 5-minute Gold feature windows Flink emits, and the alerts
 * the rules raise off those windows.
 */

import type { Database, Table, Value } from "@/lib/sql/types";

const SEED = 0x5f3759df;
const WINDOW_MS = 5 * 60 * 1000;
const START = Date.UTC(2025, 2, 14, 9, 0, 0);

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function random() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const MERCHANTS: [string, string][] = [
  ["Amazon", "retail"],
  ["Whole Foods", "grocery"],
  ["Shell", "fuel"],
  ["Delta Air Lines", "travel"],
  ["Steam", "digital"],
  ["Uber", "transport"],
  ["Best Buy", "electronics"],
  ["Target", "retail"],
  ["Starbucks", "food"],
  ["Apple", "digital"],
  ["Walgreens", "pharmacy"],
  ["Marriott", "travel"],
];

const COUNTRIES = ["US", "US", "US", "US", "CA", "GB", "DE", "VN"];

type Tx = {
  tx_id: string;
  card_id: string;
  merchant: string;
  category: string;
  amount: number;
  country: string;
  ts: string;
};

function stamp(ms: number): string {
  return new Date(ms).toISOString().replace("T", " ").slice(0, 19);
}

/** "2025-03-14 09:04:12" is not ISO 8601, and parsing it is engine-specific. */
function parseStamp(ts: string): number {
  return Date.parse(`${ts.replace(" ", "T")}Z`);
}

function windowStart(ms: number): string {
  return stamp(Math.floor(ms / WINDOW_MS) * WINDOW_MS);
}

function build() {
  const random = mulberry32(SEED);
  const pick = <T,>(items: T[]): T => items[Math.floor(random() * items.length)];
  const shuffled = <T,>(items: T[]): T[] => {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const cards = Array.from({ length: 40 }, (_, i) => `card_${String(i + 1).padStart(4, "0")}`);
  const clean: Tx[] = [];
  let counter = 0;

  const nextId = () => `tx_${String(++counter).padStart(5, "0")}`;

  // Ordinary traffic across a two-hour slice.
  for (let i = 0; i < 900; i += 1) {
    const [merchant, category] = pick(MERCHANTS);
    clean.push({
      tx_id: nextId(),
      card_id: pick(cards),
      merchant,
      category,
      amount: Math.round((4 + random() * 240) * 100) / 100,
      country: pick(COUNTRIES),
      ts: stamp(START + Math.floor(random() * 120 * 60 * 1000)),
    });
  }

  // Card-testing bursts: one card, many merchants, inside a single window.
  const suspect = [cards[6], cards[13], cards[21], cards[34]];
  suspect.forEach((card, index) => {
    const base = START + (12 + index * 23) * 60 * 1000;
    const merchants = shuffled(MERCHANTS).slice(0, 5 + index);
    merchants.forEach((entry, position) => {
      const [merchant, category] = entry;
      clean.push({
        tx_id: nextId(),
        card_id: card,
        merchant,
        category,
        amount: Math.round((1 + random() * 9) * 100) / 100,
        country: index === 2 ? "VN" : "US",
        ts: stamp(base + position * 27 * 1000),
      });
    });
  });

  // A few large foreign charges, the other rule that fires.
  for (let i = 0; i < 6; i += 1) {
    const [merchant, category] = pick(MERCHANTS);
    clean.push({
      tx_id: nextId(),
      card_id: pick(cards),
      merchant,
      category,
      amount: Math.round((1800 + random() * 4200) * 100) / 100,
      country: pick(["GB", "DE", "VN"]),
      ts: stamp(START + Math.floor(random() * 120 * 60 * 1000)),
    });
  }

  clean.sort((a, b) => (a.ts < b.ts ? -1 : a.ts > b.ts ? 1 : 0));

  // Bronze: what actually lands on the topic, replays and all.
  const raw: Record<string, Value>[] = [];
  const invalid: Record<string, Value>[] = [];

  for (const tx of clean) {
    raw.push({ ...tx });

    // At-least-once delivery means some events arrive twice.
    if (random() < 0.045) {
      raw.push({ ...tx, ts: stamp(parseStamp(tx.ts) + Math.floor(random() * 4000)) });
    }
  }

  // Malformed events that validation routes to the invalid topic.
  const defects: [string, (tx: Tx) => Record<string, Value>][] = [
    ["missing amount", (tx) => ({ ...tx, amount: null })],
    ["missing card_id", (tx) => ({ ...tx, card_id: null })],
    ["negative amount", (tx) => ({ ...tx, amount: -Math.abs(tx.amount) })],
    ["unknown country code", (tx) => ({ ...tx, country: "ZZ" })],
  ];

  for (let i = 0; i < 26; i += 1) {
    const [reason, mutate] = defects[i % defects.length];
    const source = clean[Math.floor(random() * clean.length)];
    const broken = mutate({ ...source, tx_id: nextId() });
    raw.push(broken);
    invalid.push({ tx_id: broken.tx_id, reason, ts: broken.ts });
  }

  raw.sort((a, b) => (String(a.ts) < String(b.ts) ? -1 : String(a.ts) > String(b.ts) ? 1 : 0));

  // Silver: validated, then deduplicated on tx_id.
  const rejected = new Set(invalid.map((row) => row.tx_id));
  const seen = new Set<string>();
  const silver: Record<string, Value>[] = [];
  for (const row of raw) {
    const id = String(row.tx_id);
    if (rejected.has(id) || seen.has(id)) continue;
    seen.add(id);
    silver.push({ ...row });
  }

  // Gold: the 5-minute per-card windows Flink emits.
  type Bucket = {
    card_id: string;
    window_start: string;
    merchants: Set<string>;
    countries: Set<string>;
    tx_count: number;
    total_amount: number;
    max_amount: number;
  };
  const buckets = new Map<string, Bucket>();
  for (const row of silver) {
    const start = windowStart(parseStamp(String(row.ts)));
    const card = String(row.card_id);
    const bucketKey = `${card}|${start}`;
    let bucket = buckets.get(bucketKey);
    if (!bucket) {
      bucket = {
        card_id: card,
        window_start: start,
        merchants: new Set(),
        countries: new Set(),
        tx_count: 0,
        total_amount: 0,
        max_amount: 0,
      };
      buckets.set(bucketKey, bucket);
    }
    const amount = Number(row.amount);
    bucket.merchants.add(String(row.merchant));
    bucket.countries.add(String(row.country));
    bucket.tx_count += 1;
    bucket.total_amount += amount;
    bucket.max_amount = Math.max(bucket.max_amount, amount);
  }

  const features = [...buckets.values()]
    .sort((a, b) =>
      a.window_start === b.window_start
        ? a.card_id < b.card_id
          ? -1
          : 1
        : a.window_start < b.window_start
          ? -1
          : 1
    )
    .map((bucket) => ({
      card_id: bucket.card_id,
      window_start: bucket.window_start,
      tx_count: bucket.tx_count,
      distinct_merchants: bucket.merchants.size,
      distinct_countries: bucket.countries.size,
      total_amount: Math.round(bucket.total_amount * 100) / 100,
      max_amount: Math.round(bucket.max_amount * 100) / 100,
    }));

  // The rules, applied to the windows.
  const alerts: Record<string, Value>[] = [];
  let alertCounter = 0;
  for (const row of features) {
    if (row.distinct_merchants >= 3 && row.tx_count >= 5) {
      alerts.push({
        alert_id: `al_${String(++alertCounter).padStart(4, "0")}`,
        card_id: row.card_id,
        window_start: row.window_start,
        rule: "card_testing_velocity",
        score: Math.min(0.99, Math.round((0.4 + row.distinct_merchants * 0.09) * 100) / 100),
      });
    }
    if (row.max_amount >= 1800) {
      alerts.push({
        alert_id: `al_${String(++alertCounter).padStart(4, "0")}`,
        card_id: row.card_id,
        window_start: row.window_start,
        rule: "high_value_charge",
        score: Math.min(0.99, Math.round((0.5 + row.max_amount / 12000) * 100) / 100),
      });
    }
  }

  return { raw, invalid, silver, features, alerts };
}

const { raw, invalid, silver, features, alerts } = build();

const tables: Table[] = [
  {
    name: "transactions_raw",
    stage: "Bronze",
    description:
      "Straight off the Kafka topic. At-least-once delivery means some events show up more than once, and malformed ones are still in here.",
    columns: [
      { name: "tx_id", type: "text" },
      { name: "card_id", type: "text" },
      { name: "merchant", type: "text" },
      { name: "category", type: "text" },
      { name: "amount", type: "number" },
      { name: "country", type: "text" },
      { name: "ts", type: "timestamp" },
    ],
    rows: raw,
  },
  {
    name: "invalid_events",
    stage: "Bronze",
    description:
      "Events validation routed to the invalid topic instead of letting them poison everything downstream.",
    columns: [
      { name: "tx_id", type: "text" },
      { name: "reason", type: "text" },
      { name: "ts", type: "timestamp" },
    ],
    rows: invalid,
  },
  {
    name: "transactions",
    stage: "Silver",
    description: "Validated and deduplicated on tx_id. This is the table everything downstream trusts.",
    columns: [
      { name: "tx_id", type: "text" },
      { name: "card_id", type: "text" },
      { name: "merchant", type: "text" },
      { name: "category", type: "text" },
      { name: "amount", type: "number" },
      { name: "country", type: "text" },
      { name: "ts", type: "timestamp" },
    ],
    rows: silver,
  },
  {
    name: "card_features_5m",
    stage: "Gold",
    description:
      "The rolling five-minute windows per card that Flink emits. This is the part that pushed me to Flink over Spark Structured Streaming.",
    columns: [
      { name: "card_id", type: "text" },
      { name: "window_start", type: "timestamp" },
      { name: "tx_count", type: "number" },
      { name: "distinct_merchants", type: "number" },
      { name: "distinct_countries", type: "number" },
      { name: "total_amount", type: "number" },
      { name: "max_amount", type: "number" },
    ],
    rows: features,
  },
  {
    name: "fraud_alerts",
    stage: "Gold",
    description: "What the rules raised off those windows, published back to an alerts topic.",
    columns: [
      { name: "alert_id", type: "text" },
      { name: "card_id", type: "text" },
      { name: "window_start", type: "timestamp" },
      { name: "rule", type: "text" },
      { name: "score", type: "number" },
    ],
    rows: alerts,
  },
];

export const database: Database = Object.fromEntries(
  tables.map((table) => [table.name, table])
);

export const schema = tables;

export const presets = [
  {
    label: "Duplicates Bronze carried",
    note: "The same transaction landing twice is the whole reason a dedupe stage exists.",
    sql: `SELECT tx_id, COUNT(*) AS copies
FROM transactions_raw
GROUP BY tx_id
HAVING copies > 1
ORDER BY copies DESC, tx_id
LIMIT 10;`,
  },
  {
    label: "What validation rejected",
    note: "Malformed events go to their own topic, so I can count them instead of guessing.",
    sql: `SELECT reason, COUNT(*) AS events
FROM invalid_events
GROUP BY reason
ORDER BY events DESC;`,
  },
  {
    label: "The velocity rule, in SQL",
    note: "One card hitting several merchants inside one five-minute window is card testing.",
    sql: `SELECT card_id, window_start, tx_count, distinct_merchants
FROM card_features_5m
WHERE distinct_merchants >= 3 AND tx_count >= 5
ORDER BY distinct_merchants DESC, tx_count DESC
LIMIT 12;`,
  },
  {
    label: "Alerts joined to their window",
    note: "Streaming output and the features behind it live in the same catalog, so this is one join.",
    sql: `SELECT a.rule, a.card_id, f.tx_count, f.distinct_merchants,
       ROUND(f.total_amount, 2) AS spend
FROM fraud_alerts a
JOIN card_features_5m f
  ON a.card_id = f.card_id AND a.window_start = f.window_start
ORDER BY spend DESC
LIMIT 10;`,
  },
  {
    label: "Top merchants by volume",
    note: "The boring query -- but it proves batch and streaming output sit in one queryable place.",
    sql: `SELECT merchant, COUNT(*) AS tx, ROUND(SUM(amount), 2) AS volume
FROM transactions
GROUP BY merchant
ORDER BY volume DESC
LIMIT 8;`,
  },
  {
    label: "Did dedupe drop real rows?",
    note: "Bronze minus invalid should equal Silver plus the duplicates. Check my work.",
    sql: `SELECT COUNT(*) AS bronze_rows,
       COUNT(DISTINCT tx_id) AS distinct_ids
FROM transactions_raw;`,
  },
];
