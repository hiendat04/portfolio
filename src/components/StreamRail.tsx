"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { navLinks } from "@/content/nav";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

/**
 * A fixed spine down the left margin that treats the page itself as a stream:
 * every section is a stage, and scrolling is the throughput. Sit still and the
 * stream idles; scroll and it surges.
 */

type Kind = "event" | "dupe" | "flagged";

type Packet = {
  kind: Kind;
  y: number;
  prevY: number;
  speed: number;
  fade: number;
  dropAt: number;
  sunk: boolean;
};

const RAIL_X = 34;
const NODE_SIZE = 9;
const TOP_RATIO = 0.17;
const BOTTOM_RATIO = 0.84;
const MAX_PACKETS = 90;
const IDLE_RATE = 2.2;
const MAX_RATE = 26;
const BASE_SPEED = 72;
const PULSE_MS = 550;
const STORAGE_KEY = "stream-rail-paused";

/**
 * Pause state lives outside React so both the rail's own button and the
 * command palette can flip it through one `toggle-stream-rail` event.
 */
let pausedValue: boolean | null = null;
const listeners = new Set<() => void>();

function readPaused() {
  if (pausedValue === null) {
    try {
      pausedValue = window.localStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      pausedValue = false;
    }
  }
  return pausedValue;
}

function onToggle() {
  pausedValue = !readPaused();
  try {
    window.localStorage.setItem(STORAGE_KEY, pausedValue ? "1" : "0");
  } catch {
    /* storage unavailable */
  }
  for (const listener of listeners) listener();
}

function subscribePaused(listener: () => void) {
  if (listeners.size === 0) {
    window.addEventListener("toggle-stream-rail", onToggle);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener("toggle-stream-rail", onToggle);
    }
  };
}

export function StreamRail() {
  const asideRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nodeYsRef = useRef<number[]>([]);
  const activeRef = useRef(0);
  const progressRef = useRef(0);
  const countsRef = useRef({ processed: 0, dropped: 0, flagged: 0, rate: 0 });
  const colorsRef = useRef({
    accent: "#4c5fd5",
    signal: "#b45309",
    muted: "#6b7280",
  });

  const [bounds, setBounds] = useState({ top: 0, bottom: 0 });
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const paused = useSyncExternalStore(
    subscribePaused,
    readPaused,
    () => false
  );
  const [counts, setCounts] = useState({ processed: 0, dropped: 0, flagged: 0, rate: 0 });
  const shouldReduceMotion = usePrefersReducedMotion();

  const still = shouldReduceMotion || paused;

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  const measure = useCallback(() => {
    const canvas = canvasRef.current;
    const aside = asideRef.current;
    if (!canvas || !aside) return;

    const rect = aside.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;
    const ctx = canvas.getContext("2d");
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const top = rect.height * TOP_RATIO;
    const bottom = rect.height * BOTTOM_RATIO;
    const count = navLinks.length;
    nodeYsRef.current = navLinks.map(
      (_, i) => top + ((bottom - top) * i) / (count - 1)
    );
    setBounds({ top, bottom });
  }, []);

  const readColors = useCallback(() => {
    const aside = asideRef.current;
    if (!aside) return;
    const styles = getComputedStyle(aside);
    const pick = (name: string, fallback: string) =>
      styles.getPropertyValue(name).trim() || fallback;
    colorsRef.current = {
      accent: pick("--color-accent", "#4c5fd5"),
      signal: pick("--color-signal", "#b45309"),
      muted: pick("--color-muted", "#6b7280"),
    };
  }, []);

  // Which section is on screen, and how far down the page we are.
  useEffect(() => {
    const sections = navLinks
      .map((link) => document.getElementById(link.id))
      .filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = navLinks.findIndex((link) => link.id === entry.target.id);
          if (index >= 0) setActive(index);
        }
      },
      { rootMargin: "-45% 0px -45% 0px" }
    );
    for (const section of sections) observer.observe(section);

    function onScroll() {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const value = docHeight > 0 ? window.scrollY / docHeight : 0;
      progressRef.current = value;
      setProgress(value);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const aside = asideRef.current;
    if (!canvas || !aside) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    measure();
    readColors();

    const packets: Packet[] = [];
    const pulses = new Map<number, number>();
    let raf = 0;
    let last = performance.now();
    let lastScrollY = window.scrollY;
    let surge = 0;
    let sinceEmit = 0;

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

    function drawSpine() {
      const height = canvas!.getBoundingClientRect().height;
      const top = height * TOP_RATIO;
      const bottom = height * BOTTOM_RATIO;
      const colors = colorsRef.current;

      ctx!.lineCap = "round";
      ctx!.lineWidth = 1.5;
      ctx!.strokeStyle = colors.muted;
      ctx!.globalAlpha = 0.28;
      ctx!.beginPath();
      ctx!.moveTo(RAIL_X, top);
      ctx!.lineTo(RAIL_X, bottom);
      ctx!.stroke();

      ctx!.strokeStyle = colors.accent;
      ctx!.globalAlpha = 0.75;
      ctx!.beginPath();
      ctx!.moveTo(RAIL_X, top);
      ctx!.lineTo(RAIL_X, top + (bottom - top) * progressRef.current);
      ctx!.stroke();
      ctx!.globalAlpha = 1;
      return { top, bottom };
    }

    function drawStatic() {
      const rect = canvas!.getBoundingClientRect();
      ctx!.clearRect(0, 0, rect.width, rect.height);
      const { top, bottom } = drawSpine();
      ctx!.fillStyle = colorsRef.current.accent;
      ctx!.globalAlpha = 0.55;
      for (let i = 1; i < 8; i += 1) {
        square(RAIL_X, top + ((bottom - top) * i) / 8, 6);
      }
      ctx!.globalAlpha = 1;
    }

    function draw(now: number) {
      const rect = canvas!.getBoundingClientRect();
      ctx!.clearRect(0, 0, rect.width, rect.height);
      drawSpine();

      const colors = colorsRef.current;

      for (const [index, at] of pulses) {
        const age = (now - at) / PULSE_MS;
        if (age >= 1) {
          pulses.delete(index);
          continue;
        }
        const y = nodeYsRef.current[index];
        if (y === undefined) continue;
        ctx!.strokeStyle =
          index === activeRef.current ? colors.accent : colors.muted;
        ctx!.globalAlpha = (1 - age) * 0.6;
        ctx!.lineWidth = 1.25;
        ctx!.beginPath();
        ctx!.arc(RAIL_X, y, 6 + age * 12, 0, Math.PI * 2);
        ctx!.stroke();
      }
      ctx!.globalAlpha = 1;

      for (const packet of packets) {
        ctx!.globalAlpha = Math.max(0, Math.min(1, packet.fade));
        const color =
          packet.kind === "flagged"
            ? colors.signal
            : packet.kind === "dupe"
              ? colors.muted
              : colors.accent;
        ctx!.fillStyle = color;
        ctx!.shadowColor = color;
        ctx!.shadowBlur = packet.kind === "flagged" ? 10 : packet.kind === "dupe" ? 0 : 6;
        square(RAIL_X, packet.y, packet.kind === "flagged" ? 7 : 6);
      }
      ctx!.shadowBlur = 0;
      ctx!.globalAlpha = 1;
    }

    function spawn(top: number, bottom: number) {
      if (packets.length >= MAX_PACKETS) return;
      const roll = Math.random();
      const kind: Kind = roll < 0.07 ? "flagged" : roll < 0.2 ? "dupe" : "event";
      packets.push({
        kind,
        y: top,
        prevY: top,
        speed: BASE_SPEED * (0.82 + Math.random() * 0.45),
        fade: 1,
        dropAt: top + (bottom - top) * (0.2 + Math.random() * 0.55),
        sunk: false,
      });
    }

    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (document.hidden || dt <= 0) return;

      const height = canvas!.getBoundingClientRect().height;
      const top = height * TOP_RATIO;
      const bottom = height * BOTTOM_RATIO;

      // Scroll velocity drives the stream: the reader is the producer.
      const scrollY = window.scrollY;
      const instant = Math.abs(scrollY - lastScrollY) / dt;
      lastScrollY = scrollY;
      surge += (instant - surge) * Math.min(1, dt * 9);

      const rate = IDLE_RATE + Math.min(surge / 45, MAX_RATE);
      const speedFactor = 1 + Math.min(surge / 260, 3.5);
      countsRef.current.rate = rate;

      sinceEmit += dt;
      const interval = 1 / rate;
      while (sinceEmit >= interval) {
        sinceEmit -= interval;
        spawn(top, bottom);
      }

      const nodeYs = nodeYsRef.current;
      for (let i = packets.length - 1; i >= 0; i -= 1) {
        const packet = packets[i];
        packet.prevY = packet.y;
        packet.y += packet.speed * speedFactor * dt;

        for (let n = 0; n < nodeYs.length; n += 1) {
          const ny = nodeYs[n];
          if (packet.prevY < ny && packet.y >= ny && packet.fade > 0.2) {
            pulses.set(n, now);
          }
        }

        if (packet.kind === "dupe" && packet.y >= packet.dropAt) {
          packet.fade -= dt * 3.2;
          if (packet.fade <= 0) {
            countsRef.current.dropped += 1;
            packets.splice(i, 1);
          }
          continue;
        }

        if (packet.y >= bottom) {
          if (!packet.sunk) {
            packet.sunk = true;
            countsRef.current.processed += 1;
            if (packet.kind === "flagged") countsRef.current.flagged += 1;
          }
          packet.fade -= dt * 3.5;
          if (packet.fade <= 0) packets.splice(i, 1);
        }
      }

      draw(now);
    }

    const resizeObserver = new ResizeObserver(() => {
      measure();
      if (still) drawStatic();
    });
    resizeObserver.observe(aside);

    const themeObserver = new MutationObserver(() => {
      readColors();
      if (still) drawStatic();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    let flushTimer: ReturnType<typeof setInterval> | undefined;

    if (still) {
      drawStatic();
    } else {
      // Seed the spine so the stream is already mid-flight on arrival.
      const height = canvas.getBoundingClientRect().height;
      const top = height * TOP_RATIO;
      const bottom = height * BOTTOM_RATIO;
      for (let i = 0; i < 14; i += 1) {
        spawn(top, bottom);
        const packet = packets[packets.length - 1];
        if (packet) {
          packet.y = top + (bottom - top) * Math.random();
          packet.prevY = packet.y;
        }
      }
      raf = requestAnimationFrame(frame);
      flushTimer = setInterval(() => setCounts({ ...countsRef.current }), 200);
    }

    return () => {
      cancelAnimationFrame(raf);
      if (flushTimer) clearInterval(flushTimer);
      resizeObserver.disconnect();
      themeObserver.disconnect();
    };
  }, [measure, readColors, still]);

  // Redraw the progress fill while paused so the spine still tracks the page.
  useEffect(() => {
    if (!still) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    const top = rect.height * TOP_RATIO;
    const bottom = rect.height * BOTTOM_RATIO;
    const colors = colorsRef.current;

    ctx.clearRect(0, 0, rect.width, rect.height);
    ctx.lineCap = "round";
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = colors.muted;
    ctx.globalAlpha = 0.28;
    ctx.beginPath();
    ctx.moveTo(RAIL_X, top);
    ctx.lineTo(RAIL_X, bottom);
    ctx.stroke();
    ctx.strokeStyle = colors.accent;
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.moveTo(RAIL_X, top);
    ctx.lineTo(RAIL_X, top + (bottom - top) * progress);
    ctx.stroke();
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = colors.accent;
    for (let i = 1; i < 8; i += 1) {
      const y = top + ((bottom - top) * i) / 8;
      ctx.beginPath();
      ctx.rect(RAIL_X - 3, y - 3, 6, 6);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }, [still, progress, bounds]);

  function goTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    history.pushState(null, "", `#${id}`);
  }

  const nodeYs = navLinks.map((_, i) =>
    bounds.bottom > bounds.top
      ? bounds.top + ((bounds.bottom - bounds.top) * i) / (navLinks.length - 1)
      : 0
  );

  return (
    <aside
      ref={asideRef}
      aria-label="Section stream"
      className={`pointer-events-none fixed left-0 top-0 z-40 hidden h-dvh w-44 transition-opacity duration-500 xl:block ${
        bounds.bottom > 0 ? "opacity-100" : "opacity-0"
      }`}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0" />

      {navLinks.map((link, i) => {
        const isActive = i === active;
        const isPassed = i < active;
        const showLabel = isActive || hovered === i;
        return (
          <button
            key={link.id}
            type="button"
            onClick={() => goTo(link.id)}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered(i)}
            onBlur={() => setHovered(null)}
            aria-current={isActive ? "true" : undefined}
            className="pointer-events-auto absolute flex items-center gap-3 rounded-md py-1 pr-2 text-left outline-offset-4 focus-visible:outline-2 focus-visible:outline-accent"
            style={{
              top: nodeYs[i],
              left: RAIL_X - NODE_SIZE / 2,
              transform: "translateY(-50%)",
            }}
          >
            <span
              className={`h-[9px] w-[9px] shrink-0 rounded-[2px] border transition-all duration-300 ${
                isActive
                  ? "scale-125 border-accent bg-accent"
                  : isPassed
                    ? "border-accent bg-bg"
                    : "border-border bg-bg"
              }`}
              aria-hidden="true"
            />
            <span
              className={`whitespace-nowrap text-[11px] uppercase tracking-[0.14em] transition-all duration-300 ${
                showLabel
                  ? "translate-x-0 opacity-100"
                  : "-translate-x-1 opacity-0"
              } ${isActive ? "text-fg" : "text-muted"}`}
            >
              {link.label}
            </span>
          </button>
        );
      })}

      <div
        className="pointer-events-auto absolute left-[14px] w-36"
        style={{ top: `calc(${BOTTOM_RATIO * 100}% + 26px)` }}
      >
        {still ? (
          <p className="text-[10px] leading-relaxed text-muted">
            {shouldReduceMotion ? "Stream paused to match your system settings." : "Stream paused."}
          </p>
        ) : (
          <div className="space-y-0.5 text-[10px] leading-relaxed text-muted">
            <div className="flex items-baseline gap-1.5">
              <span className="font-medium tabular-nums text-fg">
                {counts.processed.toLocaleString()}
              </span>
              <span>processed</span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-medium tabular-nums text-fg">
                {counts.rate.toFixed(1)}
              </span>
              <span>events/s</span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-medium tabular-nums text-signal">
                {counts.flagged.toLocaleString()}
              </span>
              <span>flagged</span>
            </div>
            <p className="pt-1 text-[10px] text-muted/70">
              throughput follows your scroll
            </p>
          </div>
        )}
        {!shouldReduceMotion && (
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("toggle-stream-rail"))}
            className="mt-2 rounded-full border border-border px-2 py-0.5 text-[10px] text-muted transition-colors hover:border-accent hover:text-accent"
          >
            {paused ? "Resume stream" : "Pause stream"}
          </button>
        )}
      </div>
    </aside>
  );
}
