"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

type Kind = "normal" | "dupe" | "fraud";

type Stage = {
  id: string;
  label: string;
  detail: string;
};

const STAGES: Stage[] = [
  {
    id: "source",
    label: "Kafka",
    detail:
      "Transaction events land on a Kafka topic. Because Kafka keeps them for a retention window, a consumer that falls behind can replay from where it left off instead of losing events.",
  },
  {
    id: "validate",
    label: "Validate",
    detail:
      "Every event is checked against the expected schema and envelope. Malformed records are routed to a separate invalid topic rather than being allowed to poison everything downstream.",
  },
  {
    id: "dedupe",
    label: "Dedupe",
    detail:
      "The same transaction id can arrive more than once. Repeats are dropped here so a customer's five-minute features don't count the same purchase twice.",
  },
  {
    id: "window",
    label: "5-min windows",
    detail:
      "Flink keeps rolling five-minute windows per customer and per merchant. This is the part that pushed me to Flink instead of Spark Structured Streaming, which only approximates it with micro-batches.",
  },
  {
    id: "sink",
    label: "Iceberg",
    detail:
      "Clean events and the features built from them are written into Iceberg tables, so the streaming output and the nightly batch output are queryable side by side with plain SQL.",
  },
];

const ALERTS: Stage = {
  id: "alerts",
  label: "Fraud alerts",
  detail:
    "When a window's features trip a fraud rule, the event is published to an alerts topic in the same run, rather than waiting for the next batch to notice.",
};

const ROUTES: Record<Kind, string[]> = {
  normal: ["source", "validate", "dedupe", "window", "sink"],
  dupe: ["source", "validate", "dedupe"],
  fraud: ["source", "validate", "dedupe", "window", "alerts"],
};

const EDGES: [string, string][] = [
  ["source", "validate"],
  ["validate", "dedupe"],
  ["dedupe", "window"],
  ["window", "sink"],
  ["window", "alerts"],
];

const EMIT_INTERVAL = 0.15;
const SEGMENTS_PER_SECOND = 1;
const MAX_EVENTS = 100;

type FlowEvent = {
  kind: Kind;
  route: string[];
  seg: number;
  t: number;
  fade: number;
  speed: number;
};

export function PipelineFlow() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nodesRef = useRef(new Map<string, HTMLElement>());
  const pointsRef = useRef(new Map<string, { x: number; y: number }>());
  const countsRef = useRef({ processed: 0, dupes: 0, alerts: 0 });
  const activeRef = useRef<string | null>(null);
  const colorsRef = useRef({
    line: "#e4e4e7",
    accent: "#4c5fd5",
    signal: "#b45309",
    muted: "#6b7280",
  });

  const [counts, setCounts] = useState({ processed: 0, dupes: 0, alerts: 0 });
  const [hovered, setHovered] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const active = pinned ?? hovered;

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  const registerNode = useCallback((id: string) => {
    return (el: HTMLElement | null) => {
      if (el) nodesRef.current.set(id, el);
      else nodesRef.current.delete(id);
    };
  }, []);

  const measure = useCallback(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const rect = container.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;

    const ctx = canvas.getContext("2d");
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const points = pointsRef.current;
    points.clear();
    for (const [id, el] of nodesRef.current) {
      const nodeRect = el.getBoundingClientRect();
      points.set(id, {
        x: nodeRect.left - rect.left + nodeRect.width / 2,
        y: nodeRect.top - rect.top + nodeRect.height / 2,
      });
    }
  }, []);

  const readColors = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const styles = getComputedStyle(container);
    const pick = (name: string, fallback: string) =>
      styles.getPropertyValue(name).trim() || fallback;
    colorsRef.current = {
      line: pick("--color-border", "#e4e4e7"),
      accent: pick("--color-accent", "#4c5fd5"),
      signal: pick("--color-signal", "#b45309"),
      muted: pick("--color-muted", "#6b7280"),
    };
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    measure();
    readColors();

    const events: FlowEvent[] = [];
    let visible = true;
    let sinceEmit = 0;
    let last = performance.now();
    let raf = 0;

    function pointFor(ev: FlowEvent) {
      const points = pointsRef.current;
      const from = points.get(ev.route[ev.seg]);
      if (!from) return null;
      const next = ev.route[ev.seg + 1];
      const to = next ? points.get(next) : undefined;
      if (!to) return from;
      return {
        x: from.x + (to.x - from.x) * ev.t,
        y: from.y + (to.y - from.y) * ev.t,
      };
    }

    function square(x: number, y: number, size: number) {
      const half = size / 2;
      ctx!.beginPath();
      if (typeof ctx!.roundRect === "function") {
        ctx!.roundRect(x - half, y - half, size, size, 2);
      } else {
        ctx!.rect(x - half, y - half, size, size);
      }
      ctx!.fill();
    }

    function draw() {
      const rect = canvas!.getBoundingClientRect();
      ctx!.clearRect(0, 0, rect.width, rect.height);

      const points = pointsRef.current;
      const colors = colorsRef.current;
      const activeId = activeRef.current;

      ctx!.lineWidth = 1.25;
      for (const [a, b] of EDGES) {
        const pa = points.get(a);
        const pb = points.get(b);
        if (!pa || !pb) continue;
        const touchesActive = activeId !== null && (a === activeId || b === activeId);
        ctx!.strokeStyle = touchesActive ? colors.accent : colors.muted;
        ctx!.globalAlpha = touchesActive ? 0.85 : 0.32;
        ctx!.beginPath();
        ctx!.moveTo(pa.x, pa.y);
        ctx!.lineTo(pb.x, pb.y);
        ctx!.stroke();
      }
      ctx!.globalAlpha = 1;

      for (const ev of events) {
        const point = pointFor(ev);
        if (!point) continue;
        ctx!.globalAlpha = Math.max(0, Math.min(1, ev.fade));
        const color =
          ev.kind === "fraud"
            ? colors.signal
            : ev.kind === "dupe"
              ? colors.muted
              : colors.accent;
        ctx!.fillStyle = color;
        ctx!.shadowColor = color;
        ctx!.shadowBlur = ev.kind === "fraud" ? 9 : ev.kind === "dupe" ? 0 : 6;
        square(point.x, point.y, ev.kind === "fraud" ? 8 : 7);
      }
      ctx!.shadowBlur = 0;
      ctx!.globalAlpha = 1;
    }

    function drawStatic() {
      const rect = canvas!.getBoundingClientRect();
      ctx!.clearRect(0, 0, rect.width, rect.height);
      const points = pointsRef.current;
      const colors = colorsRef.current;

      ctx!.lineWidth = 1.25;
      for (const [a, b] of EDGES) {
        const pa = points.get(a);
        const pb = points.get(b);
        if (!pa || !pb) continue;
        ctx!.strokeStyle = colors.muted;
        ctx!.globalAlpha = 0.32;
        ctx!.beginPath();
        ctx!.moveTo(pa.x, pa.y);
        ctx!.lineTo(pb.x, pb.y);
        ctx!.stroke();
        ctx!.globalAlpha = 1;
        ctx!.fillStyle = a === "window" && b === "alerts" ? colors.signal : colors.accent;
        for (const t of [0.35, 0.65]) {
          square(pa.x + (pb.x - pa.x) * t, pa.y + (pb.y - pa.y) * t, 7);
        }
      }
    }

    function spawn() {
      if (events.length >= MAX_EVENTS) return;
      const roll = Math.random();
      const kind: Kind = roll < 0.08 ? "fraud" : roll < 0.2 ? "dupe" : "normal";
      events.push({
        kind,
        route: ROUTES[kind],
        seg: 0,
        t: 0,
        fade: 1,
        speed: 0.78 + Math.random() * 0.5,
      });
    }

    function arrive(ev: FlowEvent) {
      const node = ev.route[ev.seg];
      if (node === "dedupe") {
        countsRef.current.processed += 1;
        if (ev.kind === "dupe") countsRef.current.dupes += 1;
      }
      if (node === "alerts") countsRef.current.alerts += 1;
    }

    function advance(dt: number) {
      for (let i = events.length - 1; i >= 0; i -= 1) {
        const ev = events[i];
        if (ev.seg >= ev.route.length - 1) {
          ev.fade -= dt * 2.5;
          if (ev.fade <= 0) events.splice(i, 1);
          continue;
        }
        ev.t += dt * SEGMENTS_PER_SECOND * ev.speed;
        while (ev.t >= 1 && ev.seg < ev.route.length - 1) {
          ev.t -= 1;
          ev.seg += 1;
          arrive(ev);
        }
      }
    }

    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!visible || document.hidden) return;
      sinceEmit += dt;
      while (sinceEmit >= EMIT_INTERVAL) {
        sinceEmit -= EMIT_INTERVAL;
        spawn();
      }
      advance(dt);
      draw();
    }

    const resizeObserver = new ResizeObserver(() => {
      measure();
      if (shouldReduceMotion) drawStatic();
    });
    resizeObserver.observe(container);

    const themeObserver = new MutationObserver(() => {
      readColors();
      if (shouldReduceMotion) drawStatic();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) visible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    let flushTimer: ReturnType<typeof setInterval> | undefined;

    if (shouldReduceMotion) {
      drawStatic();
    } else {
      raf = requestAnimationFrame(frame);
      flushTimer = setInterval(() => {
        setCounts({ ...countsRef.current });
      }, 250);
    }

    return () => {
      cancelAnimationFrame(raf);
      if (flushTimer) clearInterval(flushTimer);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      intersectionObserver.disconnect();
    };
  }, [measure, readColors, shouldReduceMotion]);

  const activeStage =
    active === ALERTS.id ? ALERTS : STAGES.find((stage) => stage.id === active);

  return (
    <section id="pipeline" className="border-y border-border py-16">
      <div className="mx-auto max-w-4xl px-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h2 className="text-base font-medium text-fg">
            A transaction moving through FraudStream
          </h2>
          <p className="text-xs text-muted">Simulated replay of the streaming path</p>
        </div>

        <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-card">
          <div
            ref={containerRef}
            className="relative px-5 py-8 sm:px-8 sm:py-10"
            style={{
              backgroundImage:
                "radial-gradient(circle, rgb(var(--color-accent-rgb) / 0.16) 1px, transparent 1px)",
              backgroundSize: "22px 22px",
            }}
          >
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
            />
            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-2">
              {STAGES.map((stage) => (
                <div
                  key={stage.id}
                  className="flex w-full flex-col gap-4 sm:w-auto sm:items-center"
                >
                  <StageNode
                    stage={stage}
                    tone="accent"
                    active={active === stage.id}
                    dimmed={active !== null && active !== stage.id}
                    pinned={pinned === stage.id}
                    nodeRef={registerNode(stage.id)}
                    onHover={setHovered}
                    onPin={setPinned}
                    className="w-full sm:w-auto"
                  />
                  {stage.id === "window" && (
                    <div className="flex justify-end sm:mt-8 sm:block">
                      <StageNode
                        stage={ALERTS}
                        tone="signal"
                        active={active === ALERTS.id}
                        dimmed={active !== null && active !== ALERTS.id}
                        pinned={pinned === ALERTS.id}
                        nodeRef={registerNode(ALERTS.id)}
                        onHover={setHovered}
                        onPin={setPinned}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="relative mt-6 flex flex-wrap gap-x-5 gap-y-1.5 sm:absolute sm:bottom-5 sm:left-8 sm:mt-0">
              <Swatch className="bg-accent" label="event" />
              <Swatch className="bg-muted" label="duplicate" />
              <Swatch className="bg-signal" label="flagged" />
            </div>
          </div>

          <div className="border-t border-border px-5 py-3 sm:px-8">
            {shouldReduceMotion ? (
              <p className="text-xs text-muted">
                Motion is paused to match your system settings.
              </p>
            ) : (
              <div className="flex flex-wrap gap-x-7 gap-y-1">
                <Counter value={counts.processed} label="processed" />
                <Counter value={counts.dupes} label="duplicates dropped" />
                <Counter value={counts.alerts} label="alerts raised" tone="signal" />
              </div>
            )}
          </div>
        </div>

        <p className="mt-5 min-h-[3.5rem] max-w-2xl text-sm leading-relaxed text-muted">
          {activeStage
            ? activeStage.detail
            : "Hover or tap a stage to see what happens to an event there."}
        </p>
      </div>
    </section>
  );
}

function StageNode({
  stage,
  tone,
  active,
  dimmed,
  pinned,
  nodeRef,
  onHover,
  onPin,
  className = "",
}: {
  stage: Stage;
  tone: "accent" | "signal";
  active: boolean;
  dimmed: boolean;
  pinned: boolean;
  nodeRef: (el: HTMLElement | null) => void;
  onHover: (id: string | null) => void;
  onPin: (id: string | null) => void;
  className?: string;
}) {
  const activeStyles =
    tone === "signal"
      ? "border-signal text-signal"
      : "border-accent text-accent";

  return (
    <button
      ref={nodeRef}
      type="button"
      aria-pressed={pinned}
      onMouseEnter={() => onHover(stage.id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(stage.id)}
      onBlur={() => onHover(null)}
      onClick={() => onPin(pinned ? null : stage.id)}
      className={`rounded-xl border bg-card px-3.5 py-2 text-sm whitespace-nowrap transition ${
        active ? activeStyles : "border-border text-fg"
      } ${dimmed ? "opacity-45" : "opacity-100"} ${className}`}
    >
      {stage.label}
    </button>
  );
}

function Swatch({ className, label }: { className: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5 text-xs text-muted">
      <span className={`h-2 w-2 rounded-[2px] ${className}`} aria-hidden="true" />
      {label}
    </span>
  );
}

function Counter({
  value,
  label,
  tone,
}: {
  value: number;
  label: string;
  tone?: "signal";
}) {
  return (
    <span className="flex items-baseline gap-1.5">
      <span
        className={`text-sm font-semibold tabular-nums ${
          tone === "signal" ? "text-signal" : "text-fg"
        }`}
      >
        {value.toLocaleString()}
      </span>
      <span className="text-xs text-muted">{label}</span>
    </span>
  );
}
