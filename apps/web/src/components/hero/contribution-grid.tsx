"use client";

import { useRef } from "react";
import type { ContributionDay } from "@/lib/types";
import { useInView } from "@/lib/motion";
import { cn } from "@/lib/utils";

const levelClass = ["bg-white/[0.05]", "bg-amber/25", "bg-amber/45", "bg-amber/70", "bg-amber"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** GitHub-style levels: 0 for none, then quartiles of the non-zero days. */
function levels(days: ContributionDay[]) {
  const sorted = days
    .map((d) => d.count)
    .filter((c) => c > 0)
    .sort((a, b) => a - b);
  const q = (p: number) => sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))] ?? 1;
  const [q1, q2, q3] = [q(0.25), q(0.5), q(0.75)];
  return (c: number) => (c === 0 ? 0 : c <= q1 ? 1 : c <= q2 ? 2 : c <= q3 ? 3 : 4);
}

function label(d: ContributionDay) {
  const date = new Date(`${d.date}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
  return `${d.count === 0 ? "No" : d.count} contribution${d.count === 1 ? "" : "s"} on ${date}`;
}

/**
 * Weeks as columns, Sunday at the top, like the GitHub profile. Columns fade in
 * left to right the first time the grid scrolls into view.
 */
export function ContributionGrid({ days, weeks, className }: { days: ContributionDay[]; weeks: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const shown = useInView(ref, { rootMargin: "0px" });

  // Keep the last `weeks` full columns, starting on a Sunday.
  const last = days.at(-1);
  const lastDow = last ? new Date(`${last.date}T00:00:00Z`).getUTCDay() : 6;
  const visible = days.slice(-((weeks - 1) * 7 + lastDow + 1));
  const level = levels(visible);
  const columns: ContributionDay[][] = [];
  for (let i = 0; i < visible.length; i += 7) columns.push(visible.slice(i, i + 7));

  // Month label above the first column of each month. Months are 4+ columns apart, so only the
  // partial month in column 0 can collide with the next label: drop it when that one is close.
  const month = (i: number) => new Date(`${columns[i][0].date}T00:00:00Z`).getUTCMonth();
  const starts = columns.map((_, i) => i === 0 || month(i) !== month(i - 1));
  const firstStart = starts.indexOf(true, 1);
  const monthLabels = columns.map((_, i) =>
    starts[i] && i < columns.length - 2 && !(i === 0 && firstStart !== -1 && firstStart < 3) ? MONTHS[month(i)] : "",
  );

  const total = visible.reduce((s, d) => s + d.count, 0);

  return (
    <div ref={ref} className={cn("min-w-0", className)}>
      <p className="sr-only">
        {total} contributions in the last {weeks} weeks, on {visible.filter((d) => d.count > 0).length} different days.
      </p>
      <div aria-hidden="true" className="grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}>
        {monthLabels.map((m, i) => (
          <span key={`m${i}`} className="h-4 overflow-visible font-mono text-[0.6rem] whitespace-nowrap text-text-3">
            {m}
          </span>
        ))}
        {columns.map((col, i) => (
          <div
            key={col[0].date}
            className={cn("grid grid-rows-7 gap-[3px] transition-opacity duration-500 motion-reduce:transition-none", shown ? "opacity-100" : "opacity-0")}
            style={{ transitionDelay: shown ? `${i * 18}ms` : "0ms" }}
          >
            {col.map((d) => (
              <span key={d.date} title={label(d)} className={cn("aspect-square w-full rounded-[2px]", levelClass[level(d.count)])} />
            ))}
          </div>
        ))}
      </div>
      <div aria-hidden="true" className="mt-2 flex items-center justify-end gap-1 font-mono text-[0.6rem] text-text-3">
        Less
        {levelClass.map((c) => (
          <span key={c} className={cn("size-2.5 rounded-[2px]", c)} />
        ))}
        More
      </div>
    </div>
  );
}
