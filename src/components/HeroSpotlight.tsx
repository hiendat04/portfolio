"use client";

import { useEffect, useRef } from "react";

export function HeroSpotlight() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const parent = el.parentElement;
    if (!parent) return;

    function onMouseMove(e: MouseEvent) {
      const rect = parent!.getBoundingClientRect();
      el!.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
      el!.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
    }

    parent.addEventListener("mousemove", onMouseMove);
    return () => parent.removeEventListener("mousemove", onMouseMove);
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      style={{
        background:
          "radial-gradient(600px circle at var(--spot-x, 50%) var(--spot-y, 10%), rgb(var(--color-accent-rgb) / 0.12), transparent 70%)",
      }}
    />
  );
}
