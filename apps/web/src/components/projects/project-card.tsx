"use client";

import { useId, useRef, useState } from "react";
import { useTilt } from "@/lib/motion";
import type { GithubProject } from "@/lib/types";
import { TechPill } from "@/components/ui/primitives";
import { ArrowUpRightIcon, ChevronDownIcon, GithubIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { hostOf, ProjectMedia } from "./project-media";

type Props = {
  project: GithubProject;
  number: string;
  featured?: boolean;
  isActive: boolean;
  style?: React.CSSProperties;
};

export function ProjectCard({ project, number, featured = false, isActive, style }: Props) {
  const [open, setOpen] = useState(false);
  const drawerId = useId();
  const cardRef = useRef<HTMLElement>(null);
  useTilt(cardRef, 2.5);

  return (
    <article
      ref={cardRef}
      aria-labelledby={`${drawerId}-title`}
      style={style}
      className={cn(
        "lift tilt-card group/card flex animate-fade-up flex-col overflow-hidden rounded-[16px] border bg-card",
        isActive ? "border-amber/30" : "border-line",
        featured && "lg:grid lg:grid-cols-[1fr_1.05fr]",
      )}
    >
      {/* mini preview */}
      <div className={cn("relative border-b border-line bg-recess p-3", featured && "lg:order-2 lg:flex lg:items-center lg:border-b-0 lg:border-l lg:p-6")}>
        <div className="w-full overflow-hidden rounded-[10px] border border-line-strong">
          <ProjectMedia project={project} cropHeight={featured ? undefined : 180} sizes="(min-width: 768px) 580px, 100vw" />
        </div>
        {!featured && !project.images?.length && <div className="pointer-events-none absolute inset-x-3 bottom-3 h-12 rounded-b-[10px] bg-gradient-to-t from-recess to-transparent" />}
      </div>

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <div className="flex items-center justify-between gap-3">
          <span className="label-mono text-amber">{project.label ?? project.category}</span>
          <span className="font-mono text-xs text-text-3">{number}</span>
        </div>
        <h3 id={`${drawerId}-title`} className={cn("mt-3 font-display font-bold", featured ? "text-3xl md:text-4xl" : "text-2xl")}>
          {project.title}
        </h3>
        {(project.period || project.role) && <p className="mt-1.5 font-mono text-xs text-text-3">{[project.period, project.role].filter(Boolean).join(" · ")}</p>}
        {project.summary && <p className="mt-4 text-[0.95rem] leading-relaxed text-text-2">{project.summary}</p>}

        <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technologies">
          {project.tags.map((t) => (
            <li key={t}>
              <TechPill>{t}</TechPill>
            </li>
          ))}
        </ul>

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-6">
          {project.workflows.length > 0 && (
            <button
              type="button"
              aria-expanded={open}
              aria-controls={drawerId}
              onClick={() => setOpen((o) => !o)}
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line-strong px-4 text-[0.8rem] font-semibold text-text-2 transition-colors hover:text-text"
            >
              {open ? "Hide Workflows" : "View Workflows"}
              <ChevronDownIcon className={cn("size-4 transition-transform duration-300", open && "rotate-180")} />
            </button>
          )}
          {project.htmlUrl && (
            <a href={project.htmlUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-1.5 px-2 text-[0.8rem] font-semibold text-text hover:text-amber">
              <GithubIcon className="size-4" /> Code
              <span className="sr-only">for {project.title} (opens in a new tab)</span>
            </a>
          )}
          {project.homepage && (
            <a
              href={project.homepage}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-1.5 px-2 text-[0.8rem] font-semibold text-amber hover:underline"
            >
              {hostOf(project.homepage)}
              <ArrowUpRightIcon className="size-3.5" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          )}
        </div>

        <div id={drawerId} className="drawer" data-open={open} inert={!open}>
          <div>
            <ol className="mt-5 space-y-3 border-t border-line pt-5">
              {project.workflows.map((w, i) => (
                <li key={w} className="flex gap-3 text-sm leading-relaxed text-text-2">
                  <span className="mt-0.5 font-mono text-[0.7rem] text-amber">{String(i + 1).padStart(2, "0")}</span>
                  {w}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </article>
  );
}
