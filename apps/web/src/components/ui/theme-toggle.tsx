"use client";

import { toggleTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

/** Switches between dark and light. CSS picks the icon, so it is right before React loads. */
export function ThemeToggle({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Switch between dark and light theme"
      title="Switch theme"
      className={cn("grid size-10 place-items-center rounded-full border border-line-strong text-text transition-colors hover:bg-hover hover:text-amber", className)}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className="size-5" aria-hidden="true">
        <g className="theme-sun">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" />
        </g>
        <path className="theme-moon" d="M20 14.2A8 8 0 0 1 9.8 4 8 8 0 1 0 20 14.2z" />
      </svg>
    </button>
  );
}
