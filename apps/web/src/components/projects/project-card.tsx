"use client";

import { useId, useRef, useState } from "react";
import { useTilt } from "@/lib/motion";
import type { Project } from "@/data/projects";
import { previews } from "@/components/previews";
import { ScaledFrame } from "@/components/previews/scaled-frame";
import { TechPill } from "@/components/ui/primitives";
import { ArrowUpRightIcon, ChevronDownIcon, PlayIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

type Props = {
  project: Project;
  featured?: boolean;
  isActive: boolean;
  onPreview: (id: Project["id"]) => void;
  style?: React.CSSProperties;
};

export function ProjectCard({ project, featured = false, isActive, onPreview, style }: Props) {
  const [open, setOpen] = useState(false);
  const drawerId = useId();
  const Preview = previews[project.id];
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
        <div className="w-full overflow-hidden rounded-[10px] border border-line-strong" aria-hidden="true" inert>
          <ScaledFrame cropHeight={featured ? undefined : 180}>
            <Preview />
          </ScaledFrame>
        </div>
        {!featured && <div className="pointer-events-none absolute inset-x-3 bottom-3 h-12 rounded-b-[10px] bg-gradient-to-t from-recess to-transparent" />}
      </div>

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <div className="flex items-center justify-between gap-3">
          <span className="label-mono text-amber">{project.categoryLabel}</span>
          <span className="font-mono text-xs text-text-3">{project.number}</span>
        </div>
        <h3 id={`${drawerId}-title`} className={cn("mt-3 font-display font-bold", featured ? "text-3xl md:text-4xl" : "text-2xl")}>
          {project.title}
        </h3>
        <p className="mt-1.5 font-mono text-xs text-text-3">
          {project.period} · {project.role}
        </p>
        <p className="mt-4 text-[0.95rem] leading-relaxed text-text-2">{project.description}</p>

        <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technologies">
          {project.technologies.map((t) => (
            <li key={t}>
              <TechPill>{t}</TechPill>
            </li>
          ))}
        </ul>

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-6">
          <button
            type="button"
            onClick={() => onPreview(project.id)}
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-raised px-4 text-[0.8rem] font-semibold text-text transition-colors hover:bg-amber hover:text-[#1a1306]"
            aria-label={`Preview ${project.title} in the spotlight`}
          >
            <PlayIcon className="size-4" />
            Preview
          </button>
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
          {project.link && (
            <a
              href={project.link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-1.5 px-2 text-[0.8rem] font-semibold text-amber hover:underline"
            >
              {project.link.label}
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
