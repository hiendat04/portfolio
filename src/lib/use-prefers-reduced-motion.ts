"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/**
 * framer-motion's useReducedMotion reads the media query during the first
 * client render, which mismatches the server's markup. Going through
 * useSyncExternalStore lets the server render as if motion is allowed and lets
 * the client settle after hydration instead of throwing.
 */
export function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false
  );
}
