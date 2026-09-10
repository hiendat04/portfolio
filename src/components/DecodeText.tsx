"use client";

import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>#$%&*";
const STAGGER_MS = 45;
const SETTLE_MS = 260;

/**
 * Resolves text out of noise the first time it scrolls into view, the way a
 * record settles once it has been parsed.
 */
export function DecodeText({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(text);
  const shouldReduceMotion = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || shouldReduceMotion) return;

    let raf = 0;
    let start = 0;

    function tick(now: number) {
      if (!start) start = now;
      const elapsed = now - start;
      let done = true;
      let next = "";

      for (let i = 0; i < text.length; i += 1) {
        const char = text[i];
        if (char === " ") {
          next += " ";
          continue;
        }
        if (elapsed >= i * STAGGER_MS + SETTLE_MS) {
          next += char;
        } else {
          done = false;
          next += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
      }

      setDisplay(next);
      if (!done) raf = requestAnimationFrame(tick);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.disconnect();
          raf = requestAnimationFrame(tick);
        }
      },
      { threshold: 0.6 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [text, shouldReduceMotion]);

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{shouldReduceMotion ? text : display}</span>
    </span>
  );
}
