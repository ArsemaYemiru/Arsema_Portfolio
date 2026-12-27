"use client";

import { useRef, useState } from "react";
import { processSteps } from "@/data/process";
import { useInView, usePrefersReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { ProcessScene } from "./process-scenes";

/**
 * Idea to launch in five steps. It plays by itself while on screen and waits while
 * the visitor hovers or focuses it; picking a step stops it there.
 */
export function WorkProcess() {
  const ref = useRef<HTMLElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);
  const inView = useInView(ref, { rootMargin: "0px 0px -20% 0px", once: false });
  // With reduced motion there is no timer at all: the visitor picks the steps.
  const reduce = usePrefersReducedMotion();
  const auto = playing && !reduce;
  const step = processSteps[index];

  function pick(i: number) {
    setPlaying(false);
    setIndex(i);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    const last = processSteps.length - 1;
    const next =
      e.key === "ArrowRight" ? (index === last ? 0 : index + 1) : e.key === "ArrowLeft" ? (index === 0 ? last : index - 1) : e.key === "Home" ? 0 : e.key === "End" ? last : null;
    if (next === null) return;
    e.preventDefault();
    pick(next);
    tabs.current[next]?.focus();
  }

  return (
    <figure ref={ref} className="relative flex flex-col rounded-[16px] border border-line bg-recess p-5 md:col-span-6 lg:col-span-5 lg:row-span-2">
      <figcaption className="label-mono flex min-h-8 items-center justify-between text-text-3">
        How I work
        {!reduce && (
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="label-mono -mr-1 inline-flex min-h-8 items-center gap-2 rounded-full px-2 text-sky transition-colors hover:text-text"
          >
            <svg viewBox="0 0 10 10" className="size-2.5" fill="currentColor" aria-hidden="true">
              {playing ? <path d="M1.5 1h2.4v8H1.5zM6.1 1h2.4v8H6.1z" /> : <path d="M2 .8v8.4L9 5z" />}
            </svg>
            {playing ? "Pause" : "Play"}
          </button>
        )}
      </figcaption>

      <div
        className="flex flex-1 flex-col"
        onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onFocus={(e) => e.target.matches(":focus-visible") && setHeld(true)}
        onBlur={() => setHeld(false)}
      >
        <div className="my-auto py-4">
          <ProcessScene key={step.id} step={step.id} />
        </div>

        <div role="tablist" aria-label="Steps from idea to launch" onKeyDown={onKeyDown} className="grid grid-cols-5 gap-1.5">
          {processSteps.map((s, i) => {
            const selected = i === index;
            return (
              <button
                key={s.id}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`process-tab-${s.id}`}
                aria-selected={selected}
                aria-controls="process-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => pick(i)}
                className={cn("group min-h-12 pt-2 text-left text-[0.75rem] font-semibold transition-colors", selected ? "text-amber" : i < index ? "text-text-2 hover:text-text" : "text-text-3 hover:text-text")}
              >
                <span className="mb-2 block h-1 overflow-hidden rounded-full bg-white/10 transition-colors group-hover:bg-white/20" aria-hidden="true">
                  <span
                    // Remounts when the step or mode changes, so the bar always fills from the start.
                    key={`${selected}-${auto}`}
                    className={cn("block h-full origin-left rounded-full bg-amber", i > index && "scale-x-0", selected && auto && "process-timer")}
                    style={selected && auto ? { animationPlayState: inView && !held ? "running" : "paused" } : undefined}
                    onAnimationEnd={() => setIndex((index + 1) % processSteps.length)}
                  />
                </span>
                {s.label}
              </button>
            );
          })}
        </div>

        {/* All five texts share one grid cell, so the card keeps the height of the longest. */}
        <div id="process-panel" role="tabpanel" aria-labelledby={`process-tab-${step.id}`} className="mt-4 grid border-t border-line pt-4">
          {processSteps.map((s, i) => (
            <div key={s.id} className={cn("col-start-1 row-start-1", i === index ? "animate-fade-up" : "invisible")}>
              <h3 className="font-display text-xl font-bold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-2">{s.body}</p>
              <p className="mt-3 flex items-baseline gap-2 text-sm text-text">
                <span className="text-amber" aria-hidden="true">
                  →
                </span>
                {s.result}
              </p>
            </div>
          ))}
        </div>
      </div>
    </figure>
  );
}
