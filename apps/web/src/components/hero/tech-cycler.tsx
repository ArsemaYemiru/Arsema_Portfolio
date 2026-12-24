"use client";

import { useEffect, useState } from "react";
import { heroStack } from "@/data/site";

export function TechCycler() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % heroStack.length), 2800);
    return () => window.clearInterval(id);
  }, [paused]);

  return (
    <div
      className="inline-flex h-9 items-center gap-2.5 overflow-hidden rounded-full border border-sky/20 bg-sky/[0.05] pr-4 pl-1.5"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <span className="grid size-6 place-items-center rounded-full bg-sky/15" aria-hidden="true">
        <span className="size-1.5 rounded-full bg-sky shadow-[0_0_0_3px_rgb(123_208_255/0.18)]" />
      </span>
      <span className="sr-only">Core stacks: {heroStack.join("; ")}</span>
      <span className="relative block h-5 min-w-[15.5rem] font-mono text-[0.75rem] leading-5 text-sky" aria-hidden="true">
        <span key={index} className="absolute inset-0 animate-fade-up whitespace-nowrap">
          {heroStack[index]}
        </span>
      </span>
    </div>
  );
}
