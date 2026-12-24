"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export const PREVIEW_W = 720;
export const PREVIEW_H = 450;

/**
 * Renders a fixed-size (720×450) interface preview scaled to the container width.
 * `cropHeight` (px, in container space) shows only the top portion, for compact cards.
 */
export function ScaledFrame({
  children,
  cropHeight,
  className,
}: {
  children: React.ReactNode;
  cropHeight?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setScale(el.clientWidth / PREVIEW_W);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={cn("relative w-full overflow-hidden", className)}
      style={cropHeight ? { height: cropHeight } : { aspectRatio: `${PREVIEW_W} / ${PREVIEW_H}` }}
    >
      <div
        className="absolute top-0 left-0 origin-top-left transition-opacity duration-300"
        style={{
          width: PREVIEW_W,
          height: PREVIEW_H,
          transform: `scale(${scale ?? 1})`,
          opacity: scale === null ? 0 : 1,
        }}
      >
        {children}
      </div>
    </div>
  );
}

export function SampleDataBadge({ tone = "dark" }: { tone?: "dark" | "light" }) {
  return (
    <span
      className={cn(
        "absolute right-2 bottom-2 z-10 rounded-full px-2 py-[2px] font-mono text-[8px] tracking-[0.08em] uppercase",
        tone === "dark" ? "bg-black/50 text-white/55" : "bg-black/[0.06] text-black/45",
      )}
    >
      Illustrative UI · sample data
    </span>
  );
}
