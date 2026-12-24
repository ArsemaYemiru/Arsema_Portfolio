"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, usePrefersReducedMotion } from "@/lib/motion";

/**
 * Reveals a heading word by word as it enters the viewport. Text is fully
 * visible without JS and for reduced motion; screen readers get the plain string.
 */
export function SplitReveal({ text, stagger = 55 }: { text: string; stagger?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { rootMargin: "0px 0px -12% 0px" });
  const reduce = usePrefersReducedMotion();
  // "idle" (visible, pre-hydration) → "armed" (hidden, waiting) → "shown"
  const [phase, setPhase] = useState<"idle" | "armed" | "shown">("idle");

  useEffect(() => {
    if (reduce) return;
    const el = ref.current;
    if (!el) return;
    // Only hide headings that are still below the fold, so nothing visible blinks.
    const below = el.getBoundingClientRect().top > window.innerHeight * 0.9;
    const id = requestAnimationFrame(() => setPhase(below ? "armed" : "shown"));
    return () => cancelAnimationFrame(id);
  }, [reduce]);

  useEffect(() => {
    if (inView && phase === "armed") {
      const id = requestAnimationFrame(() => setPhase("shown"));
      return () => cancelAnimationFrame(id);
    }
  }, [inView, phase]);

  const words = text.split(/(\s+)/);
  let index = 0;
  return (
    <span ref={ref} aria-label={text}>
      {words.map((w, i) => {
        if (/^\s+$/.test(w)) return w;
        const delay = index++ * stagger;
        return (
          <span key={i} aria-hidden="true" className="inline-block overflow-hidden pb-[0.08em] align-bottom">
            <span
              className="inline-block transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.25,1,0.5,1)]"
              style={{
                transform: phase === "armed" ? "translateY(105%)" : "translateY(0)",
                opacity: phase === "armed" ? 0 : 1,
                transitionDelay: phase === "shown" ? `${delay}ms` : "0ms",
              }}
            >
              {w}
            </span>
          </span>
        );
      })}
    </span>
  );
}
