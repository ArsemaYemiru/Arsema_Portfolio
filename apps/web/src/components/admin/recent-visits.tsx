"use client";

import { useState } from "react";
import { formatDate } from "@/lib/admin-api";
import type { VisitStats } from "@/lib/types";
import { Badge, Button } from "./ui";

const countryNames = new Intl.DisplayNames(["en"], { type: "region" });

/** Who came by, as far as a website can tell. Hidden until there is a visit with details. */
export function RecentVisits({ visits }: { visits: VisitStats["recent"] }) {
  const [all, setAll] = useState(false);
  if (visits.length === 0) return null;
  const shown = all ? visits : visits.slice(0, 10);
  return (
    <section className="mt-6 border-t border-line pt-5">
      <h3 className="text-sm font-semibold">Recent visits</h3>
      <ul className="mt-3">
        {shown.map((v) => (
          <li key={v.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-line py-3 text-sm first:border-t-0">
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2 font-medium">
                {v.country ? countryNames.of(v.country) : "Unknown country"}
                {v.ref && <Badge tone="amber">Link: {v.ref}</Badge>}
                {v.returning && <Badge tone="sky">Returning</Badge>}
              </p>
              <p className="mt-0.5 text-text-2">
                {v.source ? `From ${v.source}` : "Opened directly"} · {v.device ?? "Unknown device"}
              </p>
            </div>
            <p className="text-text-3">
              {formatDate(v.lastAt, true)}
              {v.views > 1 && ` · ${v.views} opens`}
            </p>
          </li>
        ))}
      </ul>
      {visits.length > 10 && (
        <Button size="sm" className="mt-2" onClick={() => setAll((a) => !a)}>
          {all ? "Show fewer" : `Show all ${visits.length}`}
        </Button>
      )}
    </section>
  );
}
