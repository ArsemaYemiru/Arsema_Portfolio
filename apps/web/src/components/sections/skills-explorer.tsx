"use client";

import { useRef, useState } from "react";
import { domainsForTab, skillTabs, type SkillTab } from "@/data/skills";
import { cn } from "@/lib/utils";

export function SkillsExplorer() {
  const [tab, setTab] = useState<SkillTab>("all");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const domains = domainsForTab(tab);

  function onKeyDown(e: React.KeyboardEvent, index: number) {
    let next = index;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (index + 1) % skillTabs.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (index - 1 + skillTabs.length) % skillTabs.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = skillTabs.length - 1;
    else return;
    e.preventDefault();
    setTab(skillTabs[next].id);
    tabRefs.current[next]?.focus();
  }

  return (
    <div>
      <div className="-mx-5 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0 [scrollbar-width:none]">
        <div role="tablist" aria-label="Skill domains" className="inline-flex gap-1 rounded-full border border-line bg-recess p-1">
          {skillTabs.map((t, i) => {
            const selected = t.id === tab;
            const count = domainsForTab(t.id).reduce((n, d) => n + d.skills.length, 0);
            return (
              <button
                key={t.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                role="tab"
                id={`skill-tab-${t.id}`}
                aria-selected={selected}
                aria-controls="skill-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => setTab(t.id)}
                onKeyDown={(e) => onKeyDown(e, i)}
                className={cn(
                  "flex min-h-10 items-center gap-2 rounded-full px-4 text-[0.82rem] font-semibold whitespace-nowrap transition-colors",
                  selected ? "bg-raised text-text shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)]" : "text-text-3 hover:text-text",
                )}
              >
                {t.label}
                <span className={cn("font-mono text-[0.68rem]", selected ? "text-amber" : "text-text-3")}>{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        id="skill-panel"
        role="tabpanel"
        aria-labelledby={`skill-tab-${tab}`}
        tabIndex={0}
        className="mt-8 grid gap-3 rounded-[16px] sm:grid-cols-2 lg:grid-cols-3"
      >
        {domains.map((d, i) => (
          <article
            key={`${tab}-${d.id}`}
            className={cn(
              "lift group animate-fade-up rounded-[16px] border border-line bg-card p-6",
              tab === "all" && i === 0 && "lg:col-span-2",
            )}
            style={{ animationDelay: `${i * 45}ms` }}
          >
            <header className="flex items-start justify-between gap-4">
              <div>
                <span className="font-mono text-[0.7rem] text-amber">{d.index}</span>
                <h3 className="mt-2 font-display text-xl font-bold">{d.title}</h3>
              </div>
              <span className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[0.68rem] text-text-3">
                {d.skills.length} {d.skills.length === 1 ? "tool" : "tools"}
              </span>
            </header>
            <p className="mt-3 text-sm leading-relaxed text-text-2">{d.description}</p>
            <ul className="mt-5 flex flex-wrap gap-2" aria-label={`${d.title} technologies`}>
              {d.skills.map((s) => (
                <li
                  key={s}
                  className="rounded-full border border-line-strong bg-raised px-3 py-1 text-[0.75rem] font-medium text-text-2 transition-colors hover:border-amber/40 hover:bg-amber/[0.08] hover:text-amber"
                >
                  {s}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}
