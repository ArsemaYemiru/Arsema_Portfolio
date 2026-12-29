"use client";

import { useState } from "react";
import { contact } from "@/data/site";
import type { GithubProject } from "@/lib/types";
import { cn } from "@/lib/utils";
import { projectNumber } from "./project-media";
import { ProjectSpotlight } from "./project-spotlight";
import { ProjectCard } from "./project-card";

/** Projects added in the dashboard: a spotlight on one, and a card for each. */
export function ProjectsShowcase({ projects }: { projects: GithubProject[] }) {
  // null shows everything.
  const [filter, setFilter] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (projects.length === 0) {
    return (
      <div className="rounded-[16px] border border-dashed border-line-strong bg-card/60 px-6 py-14 text-center">
        <p className="font-display text-xl font-bold">Projects are on their way</p>
        <p className="mt-2 text-sm text-text-2">
          In the meantime, take a look at{" "}
          <a href={contact.github} target="_blank" rel="noopener noreferrer" className="font-semibold text-amber hover:underline">
            my GitHub<span className="sr-only"> (opens in a new tab)</span>
          </a>
          .
        </p>
      </div>
    );
  }

  const categories = [...new Set(projects.flatMap((p) => p.category ?? []))];
  const filters = [{ id: null, label: "All", count: projects.length }, ...categories.map((c) => ({ id: c, label: c, count: projects.filter((p) => p.category === c).length }))];
  const visible = filter === null ? projects : projects.filter((p) => p.category === filter);
  // Keep the spotlight synchronised with what the filter shows.
  const active = visible.find((p) => p.id === selectedId) ?? visible[0];

  return (
    <div>
      <div role="group" aria-label="Filter projects by category" className={cn("mb-6 flex flex-wrap gap-2", categories.length < 2 && "hidden")}>
        {filters.map((c) => {
          const pressed = c.id === filter;
          return (
            <button
              key={c.id ?? "all"}
              type="button"
              aria-pressed={pressed}
              onClick={() => setFilter(c.id)}
              className={cn(
                "inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-[0.82rem] font-semibold transition-colors",
                pressed ? "border-amber bg-amber text-[#1a1306]" : "border-line-strong bg-card text-text-2 hover:text-text",
              )}
            >
              {c.label}
              <span className={cn("font-mono text-[0.7rem]", pressed ? "text-[#1a1306]/70" : "text-text-3")}>({c.count})</span>
            </button>
          );
        })}
      </div>

      <ProjectSpotlight visible={visible} active={active} onSelect={setSelectedId} />

      <p className="sr-only" aria-live="polite">
        Showing {visible.length} {visible.length === 1 ? "project" : "projects"}
      </p>

      <div key={filter ?? "all"} className="mt-3 grid gap-3 md:grid-cols-2">
        {visible.map((p, i) => (
          <div key={p.id} className={cn("grid", p.featured && "md:col-span-2")}>
            <ProjectCard project={p} number={projectNumber(i)} featured={p.featured} isActive={active.id === p.id} style={{ animationDelay: `${i * 60}ms` }} />
          </div>
        ))}
      </div>
    </div>
  );
}
