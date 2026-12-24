"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, usePrefersReducedMotion } from "@/lib/motion";

/** Counts a stat like "5+" up from 0 when it scrolls into view. Renders the final value without JS. */
export function CountUp({ value, duration = 1400 }: { value: string; duration?: number }) {
  const match = value.match(/^(\D*)(\d+)(.*)$/);
  const countable = match !== null;
  const target = match ? Number(match[2]) : 0;
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref);
  const reduce = usePrefersReducedMotion();
  const [current, setCurrent] = useState<number | null>(null);

  useEffect(() => {
    if (!countable || reduce || !inView) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 4);
      setCurrent(Math.round(eased * target));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduce, target, duration, countable]);

  if (!match) return <span>{value}</span>;
  const shown = current ?? target;
  return (
    <span ref={ref} aria-label={value}>
      <span aria-hidden="true">
        {match[1]}
        <span className="tabular-nums">{shown}</span>
        {match[3]}
      </span>
    </span>
  );
}
