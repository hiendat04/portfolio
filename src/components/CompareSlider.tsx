"use client";

import { useEffect, useRef, useState, type PointerEvent, type RefObject } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

type CompareSliderProps = {
  beforeSrc: string;
  beforeAlt: string;
  beforeLabel: string;
  afterSrc: string;
  afterAlt: string;
  afterLabel: string;
  aspectWidth: number;
  aspectHeight: number;
};

function useDragCompare(initial: number) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(initial);

  function updateFromClientX(clientX: number) {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(100, Math.max(0, pct)));
  }

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (e.buttons !== 1) return;
    updateFromClientX(e.clientX);
  }

  return { containerRef, position, setPosition, handlePointerDown, handlePointerMove };
}

function CompareFrame({
  beforeSrc,
  beforeAlt,
  beforeLabel,
  afterSrc,
  afterAlt,
  afterLabel,
  position,
  containerRef,
  onPointerDown,
  onPointerMove,
  sizes,
}: {
  beforeSrc: string;
  beforeAlt: string;
  beforeLabel: string;
  afterSrc: string;
  afterAlt: string;
  afterLabel: string;
  position: number;
  containerRef: RefObject<HTMLDivElement | null>;
  onPointerDown: (e: PointerEvent<HTMLDivElement>) => void;
  onPointerMove: (e: PointerEvent<HTMLDivElement>) => void;
  sizes: string;
}) {
  return (
    <div
      ref={containerRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      className="relative h-full w-full touch-none select-none overflow-hidden rounded-2xl border border-border"
    >
      <Image
        src={afterSrc}
        alt={afterAlt}
        fill
        sizes={sizes}
        className="object-cover object-top"
        draggable={false}
      />
      <div
        className="absolute inset-0"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <Image
          src={beforeSrc}
          alt={beforeAlt}
          fill
          sizes={sizes}
          className="object-cover object-top"
          draggable={false}
        />
      </div>

      <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-xs font-medium text-white">
        {beforeLabel}
      </span>
      <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-xs font-medium text-white">
        {afterLabel}
      </span>

      <div
        className="pointer-events-none absolute bottom-0 top-0 w-0.5 bg-white"
        style={{ left: `${position}%` }}
      >
        <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-fg shadow-md">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M5 3 1 8l4 5M11 3l4 5-4 5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}

export function CompareSlider({
  beforeSrc,
  beforeAlt,
  beforeLabel,
  afterSrc,
  afterAlt,
  afterLabel,
  aspectWidth,
  aspectHeight,
}: CompareSliderProps) {
  const thumb = useDragCompare(50);
  const zoomed = useDragCompare(50);
  const [isOpen, setIsOpen] = useState(false);
  const shouldReduceMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <>
      <div
        className="relative w-full"
        style={{ aspectRatio: `${aspectWidth} / ${aspectHeight}` }}
      >
        <CompareFrame
          beforeSrc={beforeSrc}
          beforeAlt={beforeAlt}
          beforeLabel={beforeLabel}
          afterSrc={afterSrc}
          afterAlt={afterAlt}
          afterLabel={afterLabel}
          position={thumb.position}
          containerRef={thumb.containerRef}
          onPointerDown={thumb.handlePointerDown}
          onPointerMove={thumb.handlePointerMove}
          sizes="(min-width: 640px) 50vw, 100vw"
        />
        <button
          type="button"
          onClick={() => {
            zoomed.setPosition(thumb.position);
            setIsOpen(true);
          }}
          aria-label="Zoom in to compare full size"
          className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-white transition hover:bg-black/85"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M6 2H2v4M10 2h4v4M6 14H2v-4M10 14h4v-4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            onClick={() => setIsOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm sm:p-8"
          >
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close"
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-2xl leading-none text-white transition hover:bg-white/20"
            >
              &times;
            </button>
            <motion.div
              initial={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.94 }}
              animate={shouldReduceMotion ? undefined : { opacity: 1, scale: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl"
              style={{ aspectRatio: `${aspectWidth} / ${aspectHeight}`, maxHeight: "85vh" }}
            >
              <CompareFrame
                beforeSrc={beforeSrc}
                beforeAlt={beforeAlt}
                beforeLabel={beforeLabel}
                afterSrc={afterSrc}
                afterAlt={afterAlt}
                afterLabel={afterLabel}
                position={zoomed.position}
                containerRef={zoomed.containerRef}
                onPointerDown={zoomed.handlePointerDown}
                onPointerMove={zoomed.handlePointerMove}
                sizes="90vw"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
