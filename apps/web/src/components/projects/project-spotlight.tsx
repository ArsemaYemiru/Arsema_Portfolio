"use client";

import { useRef } from "react";
import type { GithubProject } from "@/lib/types";
import { TechPill } from "@/components/ui/primitives";
import { ArrowUpRightIcon, ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { hostOf, ProjectMedia, projectNumber } from "./project-media";

type Props = {
  visible: GithubProject[];
  active: GithubProject;
  onSelect: (id: string) => void;
};

export function ProjectSpotlight({ visible, active, onSelect }: Props) {
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const index = visible.findIndex((p) => p.id === active.id);
  const number = projectNumber(index);
  const eyebrow = active.label ?? active.category;

  function step(delta: number) {
    const next = visible[(index + delta + visible.length) % visible.length];
    onSelect(next.id);
    return next;
  }

  function onTabKey(e: React.KeyboardEvent) {
    let next: GithubProject | undefined;
    if (e.key === "ArrowRight") next = step(1);
    else if (e.key === "ArrowLeft") next = step(-1);
    else if (e.key === "Home") next = visible[0];
    else if (e.key === "End") next = visible[visible.length - 1];
    if (!next) return;
    e.preventDefault();
    onSelect(next.id);
    tabRefs.current[next.id]?.focus();
  }

  return (
    <div className="overflow-hidden rounded-[16px] border border-line bg-card">
      {/* control bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-6">
        <div role="tablist" aria-label="Spotlight project" className="flex flex-wrap gap-1.5">
          {visible.map((p, i) => {
            const selected = p.id === active.id;
            return (
              <button
                key={p.id}
                ref={(el) => {
                  tabRefs.current[p.id] = el;
                }}
                role="tab"
                id={`spot-tab-${p.id}`}
                aria-selected={selected}
                aria-controls="spotlight-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => onSelect(p.id)}
                onKeyDown={onTabKey}
                title={p.title}
                className={cn(
                  "group flex min-h-10 items-center gap-2 rounded-full border px-3 font-mono text-xs transition-colors",
                  selected ? "border-amber/40 bg-amber/[0.08] text-amber" : "border-line text-text-3 hover:border-line-strong hover:text-text",
                )}
              >
                {projectNumber(i)}
                <span className={cn("hidden max-w-36 truncate font-sans text-[0.75rem] font-medium md:inline", selected ? "text-text" : "")}>{p.title}</span>
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs text-text-3" aria-hidden="true">
            {String(index + 1).padStart(2, "0")} / {String(visible.length).padStart(2, "0")}
          </span>
          <button
            type="button"
            onClick={() => step(-1)}
            disabled={visible.length < 2}
            aria-label="Previous project"
            className="grid size-10 place-items-center rounded-full border border-line-strong text-text-2 transition-colors hover:bg-hover hover:text-text disabled:opacity-30"
          >
            <ChevronLeftIcon className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            disabled={visible.length < 2}
            aria-label="Next project"
            className="grid size-10 place-items-center rounded-full border border-line-strong text-text-2 transition-colors hover:bg-hover hover:text-text disabled:opacity-30"
          >
            <ChevronRightIcon className="size-4" />
          </button>
        </div>
      </div>

      <div
        id="spotlight-panel"
        role="tabpanel"
        aria-labelledby={`spot-tab-${active.id}`}
        className="grid lg:grid-cols-[0.82fr_1.18fr]"
      >
        {/* details */}
        <div key={`info-${active.id}`} className="relative flex animate-fade-up flex-col p-6 sm:p-8">
          <span
            className="pointer-events-none absolute top-2 right-5 font-display text-[6.5rem] leading-none font-extrabold text-transparent [-webkit-text-stroke:1px_rgb(255_255_255/0.07)] select-none"
            aria-hidden="true"
          >
            {number}
          </span>
          <p className="label-mono text-amber">
            Project {number}
            {eyebrow && ` · ${eyebrow}`}
          </p>
          <h3 className="mt-4 max-w-[18ch] font-display text-3xl leading-[1.05] font-bold md:text-[2.4rem]">{active.title}</h3>

          {(active.period || active.role) && (
            <dl className="mt-6 grid grid-cols-2 gap-3 border-y border-line py-4">
              {active.period && (
                <div>
                  <dt className="label-mono text-[0.6rem] text-text-3">Period</dt>
                  <dd className="mt-1 font-mono text-[0.8rem] text-text">{active.period}</dd>
                </div>
              )}
              {active.role && (
                <div>
                  <dt className="label-mono text-[0.6rem] text-text-3">Role</dt>
                  <dd className="mt-1 text-[0.85rem] font-medium text-text">{active.role}</dd>
                </div>
              )}
            </dl>
          )}

          {active.summary && <p className="mt-5 leading-relaxed text-text-2">{active.summary}</p>}

          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technologies">
            {active.tags.map((t) => (
              <li key={t}>
                <TechPill tone="amber">{t}</TechPill>
              </li>
            ))}
          </ul>

          {active.homepage && (
            <a
              href={active.homepage}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-flex w-fit items-center gap-2 border-b border-amber/40 pb-1 text-sm font-semibold text-amber transition-colors hover:border-amber"
            >
              Visit {hostOf(active.homepage)}
              <ArrowUpRightIcon className="size-4" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          )}
        </div>

        {/* preview */}
        <div className="relative border-t border-line bg-recess p-3 sm:p-5 lg:border-t-0 lg:border-l">
          <div className="mb-3 flex items-center justify-between px-1">
            <span className="label-mono text-text-3">{active.images?.length ? "Pictures" : "Interface preview"}</span>
            <span className="label-mono text-sky">{active.tagline}</span>
          </div>
          <div
            key={`preview-${active.id}`}
            className="animate-fade-up overflow-hidden rounded-[12px] border border-line-strong shadow-[0_30px_60px_-30px_rgb(0_0_0/0.8)]"
          >
            <ProjectMedia project={active} sizes="(min-width: 1024px) 680px, 100vw" />
          </div>
        </div>
      </div>
    </div>
  );
}
