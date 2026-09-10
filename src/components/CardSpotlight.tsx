"use client";

import type { ReactNode } from "react";
import { useRef } from "react";

/**
 * Tracks the pointer across a card and lights the surface under it, matching
 * the spotlight in the hero.
 */
export function CardSpotlight({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--card-x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--card-y", `${e.clientY - rect.top}px`);
  }

  return (
    <div
      ref={ref}
      onPointerMove={onPointerMove}
      className="group relative h-full [--card-x:50%] [--card-y:0px]"
    >
      {children}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(240px circle at var(--card-x) var(--card-y), rgb(var(--color-accent-rgb) / 0.14), transparent 70%)",
        }}
      />
    </div>
  );
}
