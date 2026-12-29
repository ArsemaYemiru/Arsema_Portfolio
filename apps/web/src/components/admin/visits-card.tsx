"use client";

import { useState } from "react";
import { useApi } from "@/lib/admin-api";
import type { VisitStats } from "@/lib/types";
import { cn } from "@/lib/utils";
import { RecentVisits } from "./recent-visits";
import { Card, ErrorBlock, LoadingBlock } from "./ui";

const formatDay = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const people = (n: number) => `${n.toLocaleString("en-US")} ${n === 1 ? "visitor" : "visitors"}`;
const opens = (n: number) => `opened ${n.toLocaleString("en-US")} ${n === 1 ? "time" : "times"}`;

/** How many people opened the site: headline counts and the last 30 days. */
export function VisitsCard() {
  const { data, error, reload } = useApi<VisitStats>("/admin/visits");
  if (error)
    return (
      <div className="mt-3">
        <ErrorBlock message={error} onRetry={reload} />
      </div>
    );
  return (
    <Card className="mt-3 p-5">
      <h2 className="font-display text-lg font-bold">Visitors</h2>
      {!data ? (
        <LoadingBlock />
      ) : (
        <>
          <p className="mt-1 text-sm text-text-2">People who opened your portfolio. Your own visits and search-engine bots aren&apos;t counted.</p>
          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4">
            {[
              { label: "Today", value: data.today },
              { label: "Last 7 days", value: data.week },
              { label: "Last 30 days", value: data.month },
              { label: "All time", value: data.total },
            ].map((s) => (
              <div key={s.label} className="flex flex-col-reverse justify-end">
                <dd className="mt-1 font-display text-3xl font-bold">{s.value.toLocaleString("en-US")}</dd>
                <dt className="label-mono text-[0.62rem] text-text-3">{s.label}</dt>
              </div>
            ))}
          </dl>
          {data.total === 0 ? (
            <p className="mt-6 border-t border-line pt-5 text-sm text-text-3">No visits yet. The daily chart appears after the first one.</p>
          ) : (
            <DailyChart days={data.days} views={data.views} />
          )}
          <RecentVisits visits={data.recent ?? []} />
        </>
      )}
    </Card>
  );
}

function DailyChart({ days, views }: { days: VisitStats["days"]; views: number }) {
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(1, ...days.map((d) => d.visitors));
  const shown = active === null ? null : days[active];

  return (
    <div className="mt-6 border-t border-line pt-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm">
        <h3 className="font-semibold">Visitors per day</h3>
        <p className="text-text-2">{shown ? `${formatDay(shown.day)}: ${people(shown.visitors)}, ${opens(shown.views)}` : `Page ${opens(views)} in total`}</p>
      </div>
      <div className="mt-4 flex gap-3" aria-hidden="true">
        <div className="flex h-32 flex-col justify-between text-right font-mono text-[0.65rem] leading-none text-text-3">
          <span>{max}</span>
          <span>0</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex h-32 border-t border-b border-t-line border-b-line-strong" onPointerLeave={() => setActive(null)}>
            {days.map((d, i) => (
              // The whole column reacts, not only the bar, so short days are easy to hit.
              <div key={d.day} className="flex h-full flex-1 items-end px-px" onPointerEnter={() => setActive(i)} onPointerDown={() => setActive(i)}>
                <div
                  className={cn("w-full rounded-t-[4px] bg-amber transition-opacity", active !== null && active !== i && "opacity-40")}
                  style={{ height: `${(d.visitors / max) * 100}%`, minHeight: d.visitors ? 3 : 0 }}
                />
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between font-mono text-[0.65rem] text-text-3">
            <span>{formatDay(days[0].day)}</span>
            <span>{formatDay(days[Math.floor(days.length / 2)].day)}</span>
            <span>Today</span>
          </div>
        </div>
      </div>
      <details className="mt-4 text-sm">
        <summary className="w-fit cursor-pointer text-text-3 hover:text-text">Show as a table</summary>
        <div className="mt-3 max-h-64 overflow-y-auto">
          <table className="w-full max-w-md text-left">
            <thead className="text-text-3">
              <tr>
                <th className="py-1 font-medium">Day</th>
                <th className="py-1 text-right font-medium">Visitors</th>
                <th className="py-1 text-right font-medium">Page opens</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {[...days].reverse().map((d) => (
                <tr key={d.day} className="border-t border-line">
                  <td className="py-1.5">{formatDay(d.day)}</td>
                  <td className="py-1.5 text-right">{d.visitors}</td>
                  <td className="py-1.5 text-right">{d.views}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
