import { cn } from "@/lib/utils";
import { SplitReveal } from "./split-reveal";

export function TechPill({ children, tone = "default", className }: { children: React.ReactNode; tone?: "default" | "amber" | "sky"; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-[0.72rem] font-medium leading-5 whitespace-nowrap transition-colors",
        tone === "default" && "border-line-strong bg-raised text-text-2",
        tone === "amber" && "border-amber/25 bg-amber/[0.07] text-amber",
        tone === "sky" && "border-sky/25 bg-sky/[0.07] text-sky",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function SectionHeading({
  id,
  eyebrow,
  index,
  title,
  subtitle,
  className,
}: {
  id: string;
  eyebrow: string;
  index: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("mb-10 md:mb-14", className)}>
      <p className="label-mono mb-5 flex items-center gap-3 text-text-3">
        <span className="text-amber">{index}</span>
        <span className="h-px w-8 bg-line-strong" aria-hidden="true" />
        {eyebrow}
      </p>
      <h2 id={id} className="max-w-3xl font-display text-[clamp(2rem,4.6vw,3.6rem)] leading-[1.02] font-bold tracking-[-0.02em] text-balance">
        {typeof title === "string" ? <SplitReveal text={title} /> : title}
      </h2>
      {subtitle && <p className="mt-4 max-w-xl text-base leading-relaxed text-text-2">{subtitle}</p>}
    </header>
  );
}

export function Container({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-10", className)}>{children}</div>;
}
