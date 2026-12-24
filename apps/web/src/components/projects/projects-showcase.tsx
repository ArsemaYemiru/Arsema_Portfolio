"use client";

import { useRef, useState } from "react";
import { countByCategory, projectCategories, projects, type Project, type ProjectCategory } from "@/data/projects";
import { cn, prefersReducedMotion } from "@/lib/utils";
import { ProjectSpotlight } from "./project-spotlight";
import { ProjectCard } from "./project-card";

type Filter = "all" | ProjectCategory;

export function ProjectsShowcase() {
  const [filter, setFilter] = useState<Filter>("all");
  const [selectedId, setSelectedId] = useState<Project["id"]>(projects[0].id);
  const spotlightRef = useRef<HTMLDivElement>(null);

  const visible = filter === "all" ? projects : projects.filter((p) => p.category === filter);
  // Keep the spotlight synchronised with what the filter shows.
  const active = visible.find((p) => p.id === selectedId) ?? visible[0];

  function changeFilter(f: Filter) {
    setFilter(f);
    const nextVisible = f === "all" ? projects : projects.filter((p) => p.category === f);
    if (!nextVisible.some((p) => p.id === selectedId)) setSelectedId(nextVisible[0].id);
  }

  function preview(id: Project["id"]) {
    setSelectedId(id);
    spotlightRef.current?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
    // Move focus to the spotlight tab for keyboard and screen-reader users.
    window.setTimeout(() => document.getElementById(`spot-tab-${id}`)?.focus({ preventScroll: true }), 50);
  }

  const featured = visible.find((p) => p.id === "kayon");
  const rest = visible.filter((p) => p.id !== "kayon");

  return (
    <div>
      <div role="group" aria-label="Filter projects by category" className="mb-6 flex flex-wrap gap-2">
        {projectCategories.map((c) => {
          const pressed = c.id === filter;
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={pressed}
              onClick={() => changeFilter(c.id)}
              className={cn(
                "inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-[0.82rem] font-semibold transition-colors",
                pressed ? "border-amber bg-amber text-[#1a1306]" : "border-line-strong bg-card text-text-2 hover:text-text",
              )}
            >
              {c.label}
              <span className={cn("font-mono text-[0.7rem]", pressed ? "text-[#1a1306]/70" : "text-text-3")}>({countByCategory(c.id)})</span>
            </button>
          );
        })}
      </div>

      <div ref={spotlightRef} className="scroll-mt-24">
        <ProjectSpotlight visible={visible} active={active} onSelect={setSelectedId} />
      </div>

      <p className="sr-only" aria-live="polite">
        Showing {visible.length} {visible.length === 1 ? "project" : "projects"}
      </p>

      <div key={filter} className="mt-3 grid gap-3 md:grid-cols-2">
        {featured && (
          <div className="md:col-span-2">
            <ProjectCard project={featured} featured isActive={active.id === featured.id} onPreview={preview} />
          </div>
        )}
        {rest.map((p, i) => (
          <ProjectCard
            key={p.id}
            project={p}
            isActive={active.id === p.id}
            onPreview={preview}
            style={{ animationDelay: `${(i + 1) * 60}ms` }}
          />
        ))}
      </div>
    </div>
  );
}
